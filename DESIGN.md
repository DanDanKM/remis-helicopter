# Remi's Helicopter — design (agreed 08/12/2026)

## World
Remi flies her helicopter around the Top End, from home to further away, with Felix as co-pilot. Seven stops on a cartoon map:
1. **Home**: first take-off over the backyard (mango tree, clothesline, house on stilts)
2. **Darwin Harbour**: boats, the wharf, Dad's boat check from the air
3. **Mindil Beach**: sunset, palms, markets
4. **Litchfield**: waterfalls and magnetic termite mounds
5. **Kakadu**: wetlands, crocs, magpie geese, escarpment
6. **Tiwi Islands**: over the sea, turtles and dolphins
7. **Night flight home**: stars, lanterns, the lit-up house

## Hero + buddy
The child is the pilot (their colour on the helicopter's window; Remi has pigtails, everyone wears a pilot headset).
The helicopter is **Whirly** (placeholder name, no voice of its own), with a face on the nose. Open: the real toy helicopter's name and colour (`game.heli`, `game.buddy`).

## Friends (picked 08/12)
Each stop has a host who says hello, helps when a child is stuck, and cheers at the end (`<id>_hi/_help/_yay` lines, own voice each):
| Friend | Voice | Hosts |
|---|---|---|
| Charlie the buffalo 🐃 | Charlie (Aussie bloke) | Litchfield, Kakadu |
| Joshie the turtle 🐢 | Josh (young Aussie) | Darwin Harbour, Tiwi Islands |
| Samuel the frog 🐸 | Samuel (calm Aussie) | Mindil Beach |
| Amelia the baby doll (drawn) | Amelia (bright Aussie) | Home, Night flight home |
On the night flight home all four wave from the ground. Narrator: Matilda (eleven_v3).

## Mini games (each with a normal and an easy level)
| Mode | Verb | Normal (Felix, friends 5-9) | Easy (Remi, friends aged 4) |
|---|---|---|---|
| lift | steer + count | fly through 6 rings (8 from age 6), count out loud; night = stars | 3 balloons drift to the helicopter |
| winch | rescue | rope down to the right hat / shape / letter, 5 rescues | 3 coloured hats |
| drop | deliver | house number 1-5 (1-10 from 6) with matching lit windows | 3 coloured roofs |
| pop | pop | balloons with letters | 3 colours, big and slow |
| spot | spot | find the animal from above, then a fun fact | 3 big animals |
| wash | scrub + count | 7 mud splats (10 from 6) | 3 big splats |
| land | gentle control | hold to slow, land softly on the H | tap and the autopilot lands |

Nobody gets stuck: after a couple of misses the wrong answers fade, and Whirly helps if nothing happens for a while.

## Learning strands
Colours, shapes, letters (find the letter), counting to 5 / 10, number recognition (house numbers + windows), Top End animals with one spoken fact each, up/down/gentle (landing). About 70% play, 30% learning.

## Rewards
Stars per stop (fewer oopses = more stars), ⭐ coins per step. Later: sticker book of animals spotted, paint and stickers for the helicopter, daily surprise.

## Voices + music
Matilda (Aussie narrator, eleven_v3) for everything; a cheerful local character voice for Whirly's `b_` lines, picked from samples (never American). Music: a breezy map tune and a bouncy flying tune.

## Culture
Acknowledges Larrakia Country and all First Nations people of the Top End on the menu. No First Nations language words unless the community says yes (they'd go in the gitignored `local-lines.js`).
