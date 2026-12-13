# 03 — Assets, Skins and Cosmetics

Counts are for **Version 1 = District 1 (5 cases)**. Multiply for later districts.

## 1. Art style guide
- **Scenes:** painted 2D, cluttered but readable. Warm-to-cold palette per district (Harbor = teal/rust, Neon = magenta/cyan).
- **Characters:** semi-realistic 2D comic style, waist-up busts, thick outlines, 6–8 expressions each.
- **UI:** a "detective case file" look, with paper folders, tape, stamps and a brass/teal accent. *Not* the dark blue metal style of the reference.
- **Fonts:** a typewriter-style font for titles, a clean sans-serif for dialogue (both free, OFL-licensed).

## 2. Crime scenes (hidden-object backgrounds)
Per scene you need:
- 1 **base background** (1920×1080 or 2560×1440)
- **25–40 hidden objects** as separate PNG layers with transparency (so each object can be found, hidden or moved)
- A **night variant** (color-graded) plus a **change variant** for spot-the-change mode
- A **hit-mask** per object (a polygon for tap detection)

**District 1 scene list (15 scenes, 3 per case):**
Fish market stall · Ship cargo hold · Lighthouse lamp room · Dock warehouse · Captain's cabin · Seafood restaurant kitchen ·
Industrial freezer · Sailing club bar · Boathouse · Shipyard welding bay · Harbor police office · Pawn shop ·
Rusty crane cabin · Bait-and-tackle shop · Pier under the boardwalk

**Common hidden objects library** (reusable across scenes, around 200 to start):
Knife, wrench, glasses, sock, coin, key, lipstick, watch, phone, rubber duck, fish hook, rope, lantern, compass, cigarette,
bottle, padlock, chess piece, umbrella, banana, teddy bear, dice, scissors, hammer, candle, feather, skull, playing card...
Each object needs: name, icon (128×128), in-scene sprite, and a category tag (tool / food / clothing / toy / weapon).

## 3. Characters
| Asset | Count (v1) | Details |
|---|---|---|
| Main cast busts | 6 | 8 expressions each: neutral, happy, angry, sad, surprised, thinking, smug, scared |
| Suspects | ~20 (4 per case) | 4 expressions + a **mugshot** version (height-chart background) |
| Victims | 5 | "Body" art (non-graphic, covered or stylized) + a photo for the case board |
| Killer confession pose | 5 | Dramatic pose for the arrest/court scene |
| Player avatar | modular | Base body × skin tones, hair, face, outfit layers (see Skins) |

**Suspect profile data:** name, job, age, height, weight, eye color, blood type, and the 5 trait icons.

## 4. Evidence and mini-game assets
- **Evidence items:** ~15 per case (whole + broken/dirty states), 512×512.
- **Examine mini-game boards:** torn-piece sets, a rub-reveal surface, keypad/phone screens, fingerprint/DNA cards.
- **Lab equipment backgrounds:** microscope view, DNA screen, computer screen.
- **Trait icons (around 40):** glasses, tattoo, left-handed, blood type A/B/O/AB, hat, perfume, cat owner, coffee drinker, gum chewer...

## 5. UI kit
- Top bar: energy, coins, stars, XP/level, settings.
- Case board, chapter progress bar, task list cards (cost icons: energy / star).
- Scene HUD: item list bar, score, combo meter, hint button, booster slots, timer.
- Result screen: "Scene Cleared!" stamp, score counter, 5-star bar, rewards.
- Dialogue box: name plate, portraits left/right, highlighted key words, evidence-card strip, free-text input field.
- Lineup/arrest screen, courtroom screen, evidence inventory grid, lab queue, shop, avatar editor, map of districts.
- Popups: level up, new case, new suspect, trait found, "Not enough energy".
- Transition: a **travel screen** (car driving along the harbor road with avatar bubbles). Draw your own car and road.

## 6. Audio
| Type | List |
|---|---|
| **Music (loops)** | Main theme · Case board (tense jazz) · Crime scene (ambient mystery, one per district) · Interrogation (low bass pulse) · Arrest/Court (dramatic) · Victory sting · Defeat sting |
| **SFX** | Correct find (chime), wrong tap (thud), combo rising tones, star earned, camera shutter, paper rustle, lab beep, stamp, typewriter, police siren, door, footsteps, crowd murmur |
| **Voice (optional)** | Short barks per main character ("Nice catch!", "Let's go!", "Hmm…"). AI text-to-speech can make suspect voices (see 04) |

## 7. Skins and cosmetics (monetization-friendly, no pay-to-win)
### 7.1 Player avatar wardrobe
- **Outfits:** Rookie uniform, trench coat, noir suit, forensic lab coat, undercover hoodie, sailor jacket (Harbor), sequin jacket (Neon).
- **Hats:** fedora, police cap, beanie, deerstalker, captain hat.
- **Accessories:** badge styles, glasses, scarves, earpieces, a police dog companion (several breeds).
- **Hair and faces:** 20+ hairstyles, skin tones, facial hair, makeup.

### 7.2 Gameplay skins (visual only)
- **Magnifier skins:** brass, chrome, neon, gold, pirate spyglass.
- **Flashlight skins** (night mode): warm, UV-purple, lantern.
- **Hint sparkle effects:** stars, bubbles, fireflies, fingerprints.
- **Case board themes:** cork board, chalkboard, holo-screen, ship's map table.
- **Vehicle skins** (travel screen): classic cruiser, vintage coupe, harbor patrol boat, motorbike.
- **Office decor:** your desk at the precinct (trophies from solved cases, plants, posters).

### 7.3 Seasonal and event sets
Halloween "Ghost Ship", Winter "Frozen Harbor", Valentine's "Crime of Passion" (light-hearted), anniversary gold set.

## 8. Asset production checklist (V1 rough totals)
| Category | Approx. count |
|---|---|
| Scene backgrounds (+ variants) | 15 × 3 = 45 |
| Hidden-object sprites | ~200 unique |
| Character busts (with expressions) | ~170 images |
| Evidence items | ~75 |
| UI screens/components | ~60 |
| Avatar cosmetic pieces | ~80 |
| Music tracks | 8–10 |
| SFX | ~40 |

## 9. Asset folder layout (suggested)
```
assets/
  scenes/<district>/<scene_id>/{bg.png, bg_night.png, objects/*.png, masks.json}
  characters/<char_id>/{neutral.png, angry.png, ..., mugshot.png}
  evidence/<case_id>/*.png
  ui/{icons, buttons, panels, fonts}
  avatar/{body, hair, outfit, hat, accessory}/
  audio/{music, sfx, voice}/
data/
  cases/<case_id>.json      # story, clues, suspects, traits, dialogue
  objects.json              # hidden-object library
```

## 10. Rights and licensing
- Make every asset yourself, commission it, or use properly licensed packs (check each license allows commercial use).
- AI-generated art: check the tool's terms, keep the prompts, and **never** prompt with "in the style of Criminal Case" or with real people's names.
