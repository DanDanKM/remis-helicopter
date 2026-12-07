# Remi's Helicopter

Fly around the Top End with Remi! Play it at https://dandankm.github.io/remis-helicopter/ (built with the kids-game-builder skill, on the Croc Crossing engine).

## What's in it
- **7 stops** on a cartoon Top End map: Home, Darwin Harbour, Mindil Beach, Litchfield, Kakadu, Tiwi Islands, and the night flight home.
- **7 mini games**, each with an easy level for the littlest (and friends aged 4): lift off (count the rings), winch rescue (hats, shapes, letters), parcel drop (house numbers), balloon pop (letters), spot from the sky (Top End animals and a fact each), wash the chopper (counting) and a gentle landing.
- **Friends** who host the stops in their own voices: Charlie the buffalo, Joshie the turtle, Samuel the frog and Tutu the baby doll. Matilda narrates.
- A profile each for Felix and Remi, play together, a Friend profile, stars, a grown-ups' lock with a play-time limit and progress, and quiet mode (captions).

## Put it on an iPad (works offline)
1. Open the link in **Safari** on wifi.
2. Share ⬆️ → **Add to Home Screen** → Add.
3. Open it from the home screen and wait on the menu until it says **"✈️ Ready to play offline ✓"**.
4. Plane mode is fine from then on. Updates arrive next time it's opened on wifi. If sound stops, tap the screen once.

On a PC: open the link in Chrome or Edge (the install icon in the address bar makes it an app).

## Friends (ages 4 to 9)
⚙️ (grown-ups' sum) → Share with friends shows a QR code, or print `share.html`. The friend link only shows the 🙂 Friend button; friends pick their age (4 = easy level, 7-9 = everything unlocked).

## How it's made
| File | What |
|---|---|
| `content.js` | all game data and every spoken line (strict JSON) |
| `engine.js` | shared engine: audio, voices, music, input, profiles, settings, share, offline, levels |
| `world.js` | this game's drawings: the helicopter, scenery per stop, the friends |
| `modes/*.js` | one mini game per file (`G.modes.<id>`) |
| `tools/Build-Lines.ps1` | content.js → lines.js |
| `tools/Generate-Voices.ps1` | lines.js → voice/*.mp3 + voice/index.json (ElevenLabs; voices in tools/voices.json) |
| `tools/Make-Music.ps1` | backing tracks from tools/music.json |
| `tools/Preflight.ps1` | checks before every push |
| `sw.js` | offline cache: bump `SHELL` on every push |

Add a line: put it in content.js → Build-Lines → Generate-Voices. Add a mini game: copy `modes/pop.js`, register it in index.html and sw.js FILES, list it in a level's `steps`.

## Voices
Narrator and characters are ElevenLabs voices picked by ear (no American accents). Tricky words are sounded out for the voice only (`say` in tools/voices.json). Words not yet cleared for publishing live in the gitignored `local-lines.js`.
