# Makes original instrumental backing tracks with ElevenLabs Music into music\ from tools\music.json.
# Only missing tracks are made; -Force remakes. The engine trims each track and beat-matches a seamless loop, so 60 s is plenty.
# Key: the ELEVENLABS_API_KEY User variable.
param([switch]$Force)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$key = $env:ELEVENLABS_API_KEY; if (-not $key) { $key = [Environment]::GetEnvironmentVariable('ELEVENLABS_API_KEY', 'User') }
if (-not $key) { throw 'Save your key first: setx ELEVENLABS_API_KEY "sk_..."' }
$cfg = Get-Content (Join-Path $PSScriptRoot 'music.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$dir = Join-Path $root 'music'; New-Item -ItemType Directory -Force $dir | Out-Null
$sec = if ($cfg.seconds) { [int]$cfg.seconds } else { 60 }
foreach ($p in $cfg.tracks.PSObject.Properties) {
  $file = Join-Path $dir "$($p.Name).mp3"
  if ((Test-Path $file) -and -not $Force) { "kept $($p.Name)"; continue }
  $body = @{ prompt = "$($p.Value) $($cfg.style)"; music_length_ms = $sec * 1000; force_instrumental = $true } | ConvertTo-Json
  try {
    Invoke-WebRequest -Uri 'https://api.elevenlabs.io/v1/music' -Method Post -Headers @{ 'xi-api-key' = $key } -ContentType 'application/json' -Body $body -OutFile "$file.tmp" -TimeoutSec 300 -UseBasicParsing
    Move-Item "$file.tmp" $file -Force
    "made $($p.Name) $([math]::Round((Get-Item $file).Length / 1KB)) KB"
  } catch { if (Test-Path "$file.tmp") { Remove-Item "$file.tmp" }; "FAILED $($p.Name) : $($_.ErrorDetails.Message) $($_.Exception.Message)" }
}
"Track names must match content.js game.music (and sw.js FILES pre-caches map + game)."
