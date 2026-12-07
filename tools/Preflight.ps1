# Checks before every push. Exit code 1 if anything would break the live game or publish something private.
# Run: powershell -ExecutionPolicy Bypass -File tools\Preflight.ps1
$root = Split-Path $PSScriptRoot -Parent
$fail = @(); $warn = @(); $ok = @()
function ReadObj($file) { if (-not [IO.Path]::IsPathRooted($file)) { $file = Join-Path $root $file }; $raw = [IO.File]::ReadAllText($file, [Text.Encoding]::UTF8); $raw.Substring($raw.IndexOf('{'), $raw.LastIndexOf('}') - $raw.IndexOf('{') + 1) | ConvertFrom-Json }
Push-Location $root
try {
  # 1. content.js is strict JSON (Build-Lines and Generate-Voices read it)
  try { $C = ReadObj 'content.js'; $ok += 'content.js parses' } catch { $fail += "content.js is not strict JSON: $($_.Exception.Message)" }
  if ($C -and ($C.game.name -like '*__*' -or $C.game.url -like '*__*')) { $fail += 'content.js still has __PLACEHOLDERS__' }
  # 2. lines.js is up to date
  if (-not (Test-Path 'lines.js')) { $fail += 'lines.js missing: run tools\Build-Lines.ps1' }
  elseif ((Get-Item 'content.js').LastWriteTime -gt (Get-Item 'lines.js').LastWriteTime) { $fail += 'content.js is newer than lines.js: run tools\Build-Lines.ps1 (then Generate-Voices)' }
  else { $ok += 'lines.js up to date' }
  # 3. service worker: every page script is pre-cached, every listed file exists
  $sw = [IO.File]::ReadAllText((Join-Path $root 'sw.js'))
  $files = [regex]::Matches(($sw -split "`n" | Where-Object { $_ -match '^const FILES' }), "'([^']+)'") | ForEach-Object { $_.Groups[1].Value }
  $html = [IO.File]::ReadAllText((Join-Path $root 'index.html'))
  $scripts = [regex]::Matches($html, '<script src="([^"]+)"') | ForEach-Object { $_.Groups[1].Value } | Where-Object { $_ -notlike 'local-*' }
  foreach ($s in $scripts) { if ($files -notcontains $s) { $fail += "sw.js FILES is missing $s (it would not work offline)" } }
  foreach ($f in $files) { if ($f -ne './' -and -not (Test-Path $f)) { $fail += "sw.js FILES lists $f but it does not exist (the service worker install would fail)" } }
  if ($C) { foreach ($m in $C.game.music) { if (-not (Test-Path "music\$m.mp3")) { $warn += "music\$m.mp3 missing: run tools\Make-Music.ps1" } } }
  # 4. bump the shell version when app files changed since the last push
  $hasRemote = (git rev-parse --verify --quiet origin/main 2>$null)
  if ($hasRemote) {
    $changed = @(git diff --name-only origin/main -- $files 2>$null) + @(git ls-files --others --exclude-standard -- $files 2>$null) | Where-Object { $_ -and $_ -ne 'sw.js' }
    $bumped = (git diff origin/main -- sw.js 2>$null) -match '^\+const SHELL'
    if ($changed -and -not $bumped) { $fail += "App files changed ($($changed -join ', ')) but sw.js SHELL version was not bumped: iPads would keep the old version" }
    elseif ($changed) { $ok += 'sw.js SHELL bumped' }
  } else { $warn += 'No origin/main yet (first push?): skipped the sw.js version check' }
  # 5. voices: index matches lines
  if (Test-Path 'voice\index.json') {
    $idx = Get-Content 'voice\index.json' -Raw | ConvertFrom-Json; $ik = @($idx.PSObject.Properties | ForEach-Object { $_.Name })
    $lk = @((ReadObj 'lines.js').PSObject.Properties.Name)
    $missing = @($lk | Where-Object { $ik -notcontains $_ })
    if ($ik.Count -eq 0) { $warn += 'No voice clips yet: the PC reads lines with its own voice, the iPad shows captions. Run tools\Generate-Voices.ps1' }
    elseif ($missing.Count) { $warn += "$($missing.Count) lines have no clip (e.g. $(($missing | Select-Object -First 5) -join ', ')): run tools\Generate-Voices.ps1" }
    else { $ok += "all $($lk.Count) lines voiced" }
    if ($ik | Where-Object { $_ -like 'local_*' }) { $fail += 'voice\index.json lists local_* clips (they are private)' }
  } else { $fail += 'voice\index.json missing' }
  # 6. nothing private is tracked or staged
  $tracked = @(git ls-files 2>$null) + @(git diff --cached --name-only 2>$null)
  $priv = $tracked | Where-Object { $_ -match '^local-lines\.js$|^voice/local_|^voice-samples/' }
  if ($priv) { $fail += "Private files are in git: $($priv -join ', ')" } else { $ok += 'no private files in git' }
  $secret = git grep -I -l -E 'sk_[a-f0-9]{30,}|xi-api-key.{0,5}sk_' 2>$null
  if ($secret) { $fail += "Something that looks like an ElevenLabs key is in: $($secret -join ', ')" } else { $ok += 'no API keys in tracked files' }
  # 7. icons
  foreach ($i in 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png') { if (-not (Test-Path "icons\$i")) { $fail += "icons\$i missing: open tools/icon.html via Serve-Local and run saveAll()" } }
} finally { Pop-Location }
$ok | ForEach-Object { Write-Host "  ok    $_" -ForegroundColor Green }
$warn | ForEach-Object { Write-Host "  warn  $_" -ForegroundColor Yellow }
$fail | ForEach-Object { Write-Host "  FAIL  $_" -ForegroundColor Red }
if ($fail.Count) { Write-Host "Preflight failed ($($fail.Count))" -ForegroundColor Red; exit 1 } else { Write-Host 'Preflight passed' -ForegroundColor Green; exit 0 } # exit 0: a git check above can leave a non-zero exit code behind
