# Builds lines.js (every spoken line, keyed) from content.js. Generate-Voices.ps1 voices these keys.
# content.js must stay strict JSON after "window.CONTENT =" (quoted keys, no comments, no trailing commas), so this can read it.
# Every line the game says must come from here: modes never invent text, they only use keys.
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
function ReadObj($file) { $raw = [IO.File]::ReadAllText($file, [Text.Encoding]::UTF8); $raw.Substring($raw.IndexOf('{'), $raw.LastIndexOf('}') - $raw.IndexOf('{') + 1) | ConvertFrom-Json }
$C = ReadObj (Join-Path $root 'content.js')
$L = [ordered]@{}
function Add($k, $t) { if (-not $script:L.Contains($k)) { $script:L[$k] = $t } }

# 1. fixed lines
foreach ($p in $C.lines.PSObject.Properties) { Add $p.Name $p.Value }
# 2. one of each per kid, plus the friend profile (key: great_felix, great_guest ...)
$who = @($C.kids | ForEach-Object { @{ key = $_.name.ToLower(); say = $_.name } }) + @(@{ key = 'guest'; say = 'friend' })
foreach ($p in $C.perKid.PSObject.Properties) { foreach ($w in $who) { Add "$($p.Name)_$($w.key)" ($p.Value -replace '\{name\}', $w.say) } }
# 3. levels
foreach ($lv in $C.levels) { Add "lv_$($lv.id)" $lv.intro }
# 4. basics most games use: colours, letters, numbers
foreach ($col in $C.colours) { Add "find_$($col[0])" "Find $($col[0])!"; Add "w_$($col[0])" "$($col[0])." }
foreach ($ch in [char[]]'ABCDEFGHIJKLMNOPQRSTUVWXYZ') { Add "l_$ch" "$ch." }
$num = 'zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'
for ($n = 0; $n -le 20; $n++) { Add "n_$n" "$($num[$n])!" }
# 5. game-specific sets, always from content.js data
foreach ($a in $C.animals) { Add "spot_$($a[0])" "Find the $($a[1])!"; Add "fact_$($a[0])" $a[3] }
foreach ($s in $C.shapes) { Add "find_s_$s" "Find the $s!" }
foreach ($ch in [char[]]$C.letters) { Add "find_l_$ch" "Find the letter $ch!" }
foreach ($col in $C.colours) { Add "hat_$($col[0])" "Rescue the $($col[0]) hat!"; Add "drop_c_$($col[0])" "Drop it on the $($col[0]) house!" }
for ($n = 1; $n -le 10; $n++) { Add "drop_n_$n" "Drop it on house number $($num[$n])!" }

$json = $L | ConvertTo-Json -Compress
$out = Join-Path $root 'lines.js'
[IO.File]::WriteAllText($out, "window.LINES = $json;`n", (New-Object Text.UTF8Encoding $false))
$chars = ($L.Values | Measure-Object -Property Length -Sum).Sum
"Wrote lines.js: $($L.Count) lines, $chars characters (about $chars ElevenLabs credits to voice them all once)"
