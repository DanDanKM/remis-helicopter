# Voices every line in lines.js (and local-lines.js, if present) with ElevenLabs into voice\, then writes voice\index.json.
# Voices, models and sounded-out words come from tools\voices.json. Key: $env:ELEVENLABS_API_KEY or the User variable saved with setx.
# Only new or changed lines are made (voice\manifest.json remembers voice + model + text); clips no longer used are deleted.
# Local-only lines (local-lines.js, keys local_*) are voiced but kept out of index.json, so they are never published.
param([int]$Parallel = 4, [switch]$Force, [switch]$DryRun, [string[]]$Redo = @()) # -Redo lv_home,buf_help remakes just those (a bad take from the clip scan)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$key = $env:ELEVENLABS_API_KEY
if (-not $key) { $key = [Environment]::GetEnvironmentVariable('ELEVENLABS_API_KEY', 'User') }
if (-not $key -and -not $DryRun) { throw 'Save your key first (never paste it into chat or code): setx ELEVENLABS_API_KEY "sk_..." then open a new terminal' }
function ReadObj($file) { $raw = [IO.File]::ReadAllText($file, [Text.Encoding]::UTF8); $raw.Substring($raw.IndexOf('{'), $raw.LastIndexOf('}') - $raw.IndexOf('{') + 1) | ConvertFrom-Json }
$cfg = Get-Content (Join-Path $PSScriptRoot 'voices.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$Say = [ordered]@{}; if ($cfg.say) { $cfg.say.PSObject.Properties | ForEach-Object { $Say[$_.Name] = $_.Value } }

$lines = [ordered]@{}
(ReadObj (Join-Path $root 'lines.js')).PSObject.Properties | ForEach-Object { $lines[$_.Name] = $_.Value }
$localFile = Join-Path $root 'local-lines.js'; $localKeys = @()
if (Test-Path $localFile) { (ReadObj $localFile).PSObject.Properties | ForEach-Object {
  if ($_.Name -notlike 'local_*') { throw "local-lines.js key '$($_.Name)' must start with local_ (so .gitignore keeps its clip private)" }
  $lines[$_.Name] = $_.Value; $localKeys += $_.Name } }

$dir = Join-Path $root 'voice'; New-Item -ItemType Directory -Force $dir | Out-Null
$manPath = Join-Path $dir 'manifest.json'; $man = @{}
if (Test-Path $manPath) { (Get-Content $manPath -Raw -Encoding UTF8 | ConvertFrom-Json).PSObject.Properties | ForEach-Object { $man[$_.Name] = $_.Value } }

$keys = @($lines.Keys); $kept = 0; $todo = @()
foreach ($k in $keys) {
  $text = $lines[$k]
  $v = $cfg.narrator; foreach ($e in $cfg.voices) { if ($k -like $e.match) { $v = $e; break } }
  $vid = $v.id; $mdl = if ($v.model) { $v.model } else { 'eleven_multilingual_v2' }
  $spoken = $text; if ($v.respell -ne $false -and -not $v.language_code) { foreach ($w in $Say.Keys) { $spoken = $spoken -replace $w, $Say[$w] } }
  $sig = if ($spoken -ne $text) { "$vid|$mdl|v2|$text|say:$spoken" } else { "$vid|$mdl|v2|$text" }
  $file = Join-Path $dir "$k.mp3"
  if (-not $Force -and $Redo -notcontains $k -and (Test-Path $file) -and $man[$k] -eq $sig) { $kept++; continue }
  if ($mdl -eq 'eleven_v3') { $vs = @{ stability = 0.5; similarity_boost = 0.8 } } # v3 only takes stability 0 / 0.5 / 1 (Creative / Natural / Robust)
  else { $stab = if ($k -like 'w_*' -or $k -like 'l_*' -or $k -like 'n_*' -or $v.language_code) { 0.7 } else { 0.55 }; $vs = @{ stability = $stab; similarity_boost = 0.8; style = 0.2; speed = 0.9; use_speaker_boost = $true } }
  $b = @{ text = $spoken; model_id = $mdl; voice_settings = $vs }
  if ($v.language_code) { $b.language_code = $v.language_code }
  $todo += [pscustomobject]@{ k = $k; vid = $vid; sig = $sig; file = $file; chars = $spoken.Length; body = ($b | ConvertTo-Json -Depth 4) }
}
$chars = ($todo | Measure-Object -Property chars -Sum).Sum
Write-Host "$($todo.Count) to make ($chars characters), $kept kept"
if ($DryRun) { return }

# a few at a time. A new clip goes to .tmp first, so a failed request never loses the old clip; each request is retried once.
$work = {
  param($t, $key)
  $u = "https://api.elevenlabs.io/v1/text-to-speech/$($t.vid)?output_format=mp3_44100_128"; $tmp = $t.file + '.tmp'; $m = ''
  for ($try = 1; $try -le 2; $try++) {
    try {
      Invoke-WebRequest -Uri $u -Method Post -Headers @{ 'xi-api-key' = $key; 'Accept' = 'audio/mpeg' } -ContentType 'application/json; charset=utf-8' `
        -Body ([Text.Encoding]::UTF8.GetBytes($t.body)) -OutFile $tmp -UseBasicParsing -TimeoutSec 120
      if ((Get-Item $tmp).Length -lt 2000) { throw 'clip too small' }
      Move-Item $tmp $t.file -Force
      return @{ k = $t.k; ok = $true }
    } catch { $m = $_.Exception.Message; if (Test-Path $tmp) { Remove-Item $tmp }; if ($m -match '401|402|quota') { return @{ k = $t.k; ok = $false; err = $m; stop = $true } }; Start-Sleep -Seconds (3 * $try) }
  }
  return @{ k = $t.k; ok = $false; err = $m }
}
$made = 0; $failed = 0; $stop = $false
$pool = [RunspaceFactory]::CreateRunspacePool(1, [Math]::Max(1, $Parallel)); $pool.Open()
for ($i = 0; $i -lt $todo.Count -and -not $stop; $i += 40) {
  $batch = @($todo[$i..([Math]::Min($i + 39, $todo.Count - 1))])
  $jobs = foreach ($t in $batch) { $ps = [PowerShell]::Create(); $ps.RunspacePool = $pool; [void]$ps.AddScript($work).AddArgument($t).AddArgument($key); [pscustomobject]@{ ps = $ps; h = $ps.BeginInvoke(); t = $t } }
  foreach ($j in $jobs) {
    $r = $j.ps.EndInvoke($j.h) | Select-Object -Last 1; $j.ps.Dispose()
    if ($r.ok) { $man[$j.t.k] = $j.t.sig; $made++ } else { $failed++; Write-Warning "failed $($j.t.k) : $($r.err)"; if ($r.stop) { $stop = $true } }
  }
  Write-Host "$made made, $failed failed..."
  [IO.File]::WriteAllText($manPath, ($man | ConvertTo-Json -Compress), (New-Object Text.UTF8Encoding $false)) # save progress as we go
}
$pool.Close()
if ($stop) { Write-Warning 'Stopped: the key was refused or the credits ran out. Top up or check the key, then run again (finished clips are kept).' }

# drop clips for lines that no longer exist, then list the public ones
$keep = [Collections.Generic.HashSet[string]]::new([string[]]$keys, [StringComparer]::OrdinalIgnoreCase)
$removed = 0
Get-ChildItem $dir -Filter *.mp3 | Where-Object { -not $keep.Contains($_.BaseName) -and $_.BaseName -notlike 'local_*' } | ForEach-Object { Remove-Item $_.FullName; $man.Remove($_.BaseName); $removed++ }
$have = Get-ChildItem $dir -Filter *.mp3 | Where-Object { $keep.Contains($_.BaseName) -and $_.BaseName -notlike 'local_*' } | ForEach-Object { $_.BaseName } | Sort-Object
# index.json = { key: version }. The version is a short hash of voice + text, so a re-voiced line gets a new URL and the offline cache picks it up.
$utf8 = New-Object Text.UTF8Encoding $false
$md5 = [Security.Cryptography.MD5]::Create(); $idx = [ordered]@{}
foreach ($h in $have) { $sig = if ($man[$h]) { $man[$h] } else { $h }; $idx[$h] = -join ($md5.ComputeHash([Text.Encoding]::UTF8.GetBytes($sig))[0..3] | ForEach-Object { $_.ToString('x2') }) }
$ij = if ($idx.Count) { $idx | ConvertTo-Json -Compress } else { '{}' }
[IO.File]::WriteAllText((Join-Path $dir 'index.json'), $ij, $utf8)
[IO.File]::WriteAllText($manPath, ($man | ConvertTo-Json -Compress), $utf8)
"Made $made, kept $kept, failed $failed, removed $removed old; $($have.Count) public clips listed, $($localKeys.Count) local-only"
