# Voice samples: the same few lines in several voices / models, on one listening page, so the family can pick before
# the whole game is voiced. Reads tools\samples.json, writes voice-samples\*.mp3 + index.html (gitignored, local only).
# Existing samples are skipped, so add options and run again. Key: the ELEVENLABS_API_KEY User variable.
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$key = $env:ELEVENLABS_API_KEY; if (-not $key) { $key = [Environment]::GetEnvironmentVariable('ELEVENLABS_API_KEY', 'User') }
if (-not $key) { throw 'Save your key first: setx ELEVENLABS_API_KEY "sk_..."' }
$cfg = Get-Content (Join-Path $PSScriptRoot 'samples.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$vcfg = Get-Content (Join-Path $PSScriptRoot 'voices.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$say = [ordered]@{}; if ($vcfg.say) { $vcfg.say.PSObject.Properties | ForEach-Object { $say[$_.Name] = $_.Value } }
$dir = Join-Path $root 'voice-samples'; New-Item -ItemType Directory -Force $dir | Out-Null
$made = 0; $fail = @()
function Make($o, $l) {
  $file = Join-Path $dir ("{0}_{1}.mp3" -f $o.id, $l.id); if (Test-Path $file) { return }
  $text = $l.text; if ($o.respell) { foreach ($w in $say.Keys) { $text = $text -replace $w, $say[$w] } }
  $vs = if ($o.model -eq 'eleven_v3') { @{ stability = 0.5; similarity_boost = 0.8 } } else { @{ stability = 0.55; similarity_boost = 0.8; style = 0.2; speed = 0.9; use_speaker_boost = $true } }
  $body = @{ text = $text; model_id = $o.model; voice_settings = $vs } | ConvertTo-Json -Depth 4
  try {
    Invoke-WebRequest -Uri "https://api.elevenlabs.io/v1/text-to-speech/$($o.vid)?output_format=mp3_44100_128" -Method Post -Headers @{ 'xi-api-key' = $key; 'Accept' = 'audio/mpeg' } `
      -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes($body)) -OutFile $file -UseBasicParsing
    $script:made++
  } catch { $script:fail += "$($o.id)_$($l.id): $($_.Exception.Message)"; if (Test-Path $file) { Remove-Item $file } }
}
$html = "<!doctype html><meta charset='utf-8'><title>Voice samples</title><style>body{font-family:system-ui;margin:16px;background:#fff8ec}table{border-collapse:collapse;margin-bottom:18px}th,td{border:1px solid #ddd;padding:6px;text-align:left;font-size:14px;vertical-align:middle}th{max-width:220px}audio{width:210px}</style>"
foreach ($grp in $cfg.groups) {
  foreach ($o in $grp.options) { foreach ($l in $grp.lines) { Make $o $l } }
  $rows = foreach ($o in $grp.options) {
    $cells = foreach ($l in $grp.lines) { $f = "{0}_{1}.mp3" -f $o.id, $l.id; if (Test-Path (Join-Path $dir $f)) { "<td><audio controls preload='none' src='$f'></audio></td>" } else { '<td>(failed)</td>' } }
    "<tr><th>$($o.label)</th>$($cells -join '')</tr>"
  }
  $html += "<h2>$($grp.title)</h2><p>$($grp.note)</p><table><tr><th>Option</th>" + (($grp.lines | ForEach-Object { "<th>$($_.text)</th>" }) -join '') + "</tr>" + ($rows -join '') + "</table>"
}
[IO.File]::WriteAllText((Join-Path $dir 'index.html'), $html, (New-Object Text.UTF8Encoding $false))
"Made $made clips. Open voice-samples\index.html (or http://localhost:<port>/voice-samples/ with Serve-Local)"; $fail
