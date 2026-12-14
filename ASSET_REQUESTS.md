# ASSET_REQUESTS - Sherlock Holmes (North Quay) art manifest

Owner: CONTENT workstream. Lists every new or replacement image the prototype needs, in generation batches. Generate **one image at a time**, review it against its acceptance criteria, then deliver it under the exact filename given. Final hotspots and portrait crops are re-measured from the delivered files; the layouts below keep drift small.

## Conventions

| Kind | Format | Notes |
|---|---|---|
| Scene master | 3840x2160, 16:9, opaque, .webp (or .jpg) | Downscaled to 1280x720 for the app (the app keeps `width:1280, height:720` and re-maps hotspots from the real image). Directory `prototype/assets/scenes/`. |
| Character bust | 1600x2000, 4:5, transparent PNG | Waist-up cutout, `prototype/assets/characters/`. Filenames `<id>_neutral.png` plus a second expression `<id>_<expr>.png`. Small round avatars are cropped from the neutral master later. |
| Evidence still | 1800x1200 (3:2), opaque .webp | `prototype/assets/evidence/`. Contains **no** timestamps or text; every precise time, signature, log or waveform is rendered in-app as HTML/SVG. |
| Title / icon art | 3840x2160 and 2048x2048 | `prototype/assets/`. No typography in the art. |

Current stand-ins: `prototype/assets/scenes/*_standin.svg`, `prototype/assets/characters/*_standin.svg` and `prototype/assets/evidence/*_standin.svg` are clearly labelled development placeholders. When a real image arrives the case data swaps the path and the stand-in is deleted.

Existing art inspected: `prototype/assets/scenes/workshop_scene.jpg` and `boatshed_scene.jpg` (1280x720, painted); `prototype/assets/characters/*.jpg` (brooks, reyes, lind, anand, byte, nora, eli, sally, tom, judge, det_*/off_* player avatars, with an alt expression where the game uses one); `prototype/assets/evidence/*.jpg` (iron_bar, janet, life_ring, torn_note, victim_body); `images/PROMPTS.md` (first two scene prompts); and the prior art handoff `Image-prompts.md` (Level 2-4 scene and portrait paragraphs, reused below). The Level 1 evidence pictures and player avatars are not requested again.

Rules for every image: original design only, no copied film/TV/game/book imagery, no real-person likeness, no brands, no UI, no watermark, no lettering. Never render the phone frame or screenshot lettering. Reject missing, ambiguous, tiny or doubled target objects, and test each scene without hints on a phone-sized view. If a generated still conflicts with the case truth, regenerate it.

## Shared style paragraph (already included in full in each prompt below)

```text
Painterly cinematic realism for an original coastal-noir detective game set in a working fishing town. Moody coastal atmosphere, deep navy and teal shadows with readable detail, warm practical lighting (brass lamps, tungsten bulbs, lantern glow), weathered wood, salt-stained metal, wet reflective surfaces, soft rain or sea mist where it fits. Believable scale, crisp focus from foreground to background, no blur, no film grain overlay. Original design only: no existing film, TV, game or book imagery, no brands, no logos. Absolutely no text, lettering, numbers, signs with readable words, watermarks, UI, frames, borders, ribbons, arrows or circles drawn over the picture.
```

Scene rules (also included in each scene prompt):

```text
Scene rules: 16:9 landscape full-bleed, straight-on slightly elevated eye level, native 3840x2160. No people, no figures, no reflections of people. Every named object must be recognisable at a glance, fully visible exactly once, clearly separated from its neighbours, inside the middle 90% of the frame and at least 6% of frame width where plausible; do not repeat a named object in a reflection, a poster or a painting. Extra clutter must have clearly different silhouettes from the named objects. Leave a readable visual path across the scene.
```

Portrait rules (also included in each portrait prompt):

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture.
```

Expression-variation workflow: generate the neutral portrait first, approve it, then re-attach it for each variation with "Use this approved identity exactly. Change only the expression. Preserve head scale, posture, canvas, wardrobe, lighting and transparency." In B2-B4, entries numbered with a trailing "b" are the second expression of the portrait above them.

## Index

- **B1** Critical existing: improved Harbour Workshop and Boat Shed 7 masters, title art, Rowan Vale, improved cast cutouts (B1-01 to B1-27)
- **B2** Level 2 "The Last Crossing": ferry office, Mira, Dev, June, evidence stills
- **B3** Level 3 "The Silent Broadcast": radio studio, Inez, Arun, Bea, evidence stills
- **B4** Level 4 "The Glasshouse Alibi": conservatory, packing room, Ada, Leon, Tess, evidence stills

Batch totals: B1 27 images, B2 11, B3 9, B4 10.

---

## B1 - Critical existing assets

Do these first: they raise the quality of what players already see. Scenes must keep the exact object layout of `prototype/src/data/scenes.js`.

#### B1-01 - Harbour Workshop, high-resolution master (same layout)

- **File:** `prototype/assets/scenes/workshop_scene_4k.webp`
- **Purpose:** Replaces the 1280x720 jpg with a crisp master. Keep the exact object layout so the hotspots in prototype/src/data/scenes.js stay valid. The app copy is exported to workshop_scene.jpg (1280x720).
- **Scene / character:** Scene harbour_workshop (Level 1, case01)
- **Resolution / aspect:** 3840x2160 (export 1280x720 copy for the app) / 16:9
- **Background:** opaque
- **Reference image(s) to attach:** prototype/assets/scenes/workshop_scene.jpg (composition and object positions: copy it) and images/scene -1.png if present (lighting)

**Prompt (copy-paste):**

```text
Painterly cinematic realism for an original coastal-noir detective game set in a working fishing town. Moody coastal atmosphere, deep navy and teal shadows with readable detail, warm practical lighting (brass lamps, tungsten bulbs, lantern glow), weathered wood, salt-stained metal, wet reflective surfaces, soft rain or sea mist where it fits. Believable scale, crisp focus from foreground to background, no blur, no film grain overlay. Original design only: no existing film, TV, game or book imagery, no brands, no logos. Absolutely no text, lettering, numbers, signs with readable words, watermarks, UI, frames, borders, ribbons, arrows or circles drawn over the picture. Scene rules: 16:9 landscape full-bleed, straight-on slightly elevated eye level, native 3840x2160. No people, no figures, no reflections of people. Every named object must be recognisable at a glance, fully visible exactly once, clearly separated from its neighbours, inside the middle 90% of the frame and at least 6% of frame width where plausible; do not repeat a named object in a reflection, a poster or a painting. Extra clutter must have clearly different silhouettes from the named objects. Leave a readable visual path across the scene. This is an up-resolution repaint of the attached image: keep the composition, camera, every object, its colour and its position exactly as in the attached reference, only improve detail, sharpness, material realism and lighting. A cluttered old harbour fishing workshop at night. Warm amber light from one hanging green enamel lamp, cool blue moonlight through a window showing boats in the harbour, wet concrete floor with glossy reflections. Crime scene: yellow-and-black police tape across the window, a white chalk outline of a body on the floor with a dark blood pool by the head, small yellow numbered evidence markers (markers carry no readable digits), muddy boot prints. Clearly visible separate objects, none overlapping: a long rusty iron bar with blood on one end lying diagonally on the floor near the chalk outline; a torn yellowed paper note pinned to the wooden wall; a whiteboard; a wall calendar; a small framed sailboat picture; a black spare tire on a hook; a round brass mirror; a wire clothes hanger; an orange rag on a nail; a red bag on the wall; a security camera in a high corner; a metal shelf with a blue basket, a yellow oil bottle, a yellow bucket, a pink basket and a water bottle; a wooden workbench with a pink tub, a car number plate and a teal toolbox with a coffee mug; on the floor a motorcycle brake disc, a red tail light, a chrome exhaust pipe, a folded newspaper, a striped rug, a printed burlap sack, a wooden chair, a green bucket, a red plastic crate, orange buoys, a drain grate and a rusty chest.
```

**Required object positions** (normalised from the stand-in layout; final hotspots will be re-measured from the actual image, so small drift is fine, missing/duplicated targets are not. Distractors may differ in the final art; targets must each appear exactly once, be recognisable, fully visible, inside the middle 90% of the frame and never in a reflection. Where a stand-in rect sits within 5% of the frame edge, the final art should move that target inward to satisfy the 90% rule; the hotspot is then re-measured):

| id | Name | Role | Centre x, y (0-1) | Size (w x h of frame) | Stand-in rect px (1280x720) |
|---|---|---|---|---|---|
| `torn_note` | Paper note | object | 0.042, 0.165 | 6.9% x 17.5% | [10, 56, 88, 126] |
| `iron_bar` | Iron bar (area 1 of 2) | object | 0.470, 0.749 | 7.8% x 6.9% | [552, 514, 100, 50] |
| `iron_bar` | Iron bar (area 2 of 2) | object | 0.544, 0.804 | 8.8% x 8.1% | [640, 550, 112, 58] |
| `tire` | Spare tire | object | 0.550, 0.168 | 8.1% x 19.7% | [652, 50, 104, 142] |
| `board` | White board | object | 0.341, 0.181 | 9.8% x 22.8% | [374, 48, 126, 164] |
| `pink_tub` | Pink tub | object | 0.095, 0.408 | 14.7% x 10.0% | [28, 258, 188, 72] |
| `mirror` | Round mirror | object | 0.113, 0.269 | 7.7% x 15.0% | [96, 140, 98, 108] |
| `exhaust` | Exhaust pipe | object | 0.179, 0.744 | 17.0% x 12.8% | [120, 490, 218, 92] |
| `brake_disc` | Brake disc | object | 0.239, 0.817 | 8.8% x 10.6% | [250, 550, 112, 76] |
| `tail_light` | Tail light | object | 0.292, 0.746 | 6.3% x 6.9% | [334, 512, 80, 50] |
| `blue_basket` | Blue basket | object | 0.453, 0.256 | 6.0% x 6.7% | [541, 160, 77, 48] |
| `camera` | Security camera | object | 0.582, 0.040 | 4.5% x 5.8% | [716, 8, 58, 42] |
| `plate` | Number plate | object | 0.207, 0.404 | 7.3% x 6.4% | [218, 268, 94, 46] |
| `orange_rag` | Orange rag | object | 0.255, 0.301 | 4.1% x 14.9% | [300, 163, 52, 107] |
| `red_bag` | Red bag | object | 0.606, 0.267 | 6.4% x 20.0% | [735, 120, 82, 144] |
| `picture` | Framed picture | object | 0.139, 0.107 | 8.1% x 16.4% | [126, 18, 104, 118] |
| `calendar` | Calendar | object | 0.248, 0.143 | 7.0% x 16.9% | [273, 42, 90, 122] |
| `chair` | Wooden chair | object | 0.098, 0.697 | 18.3% x 52.2% | [8, 314, 234, 376] |
| `green_bucket` | Green bucket | object | 0.866, 0.636 | 8.7% x 15.6% | [1053, 402, 111, 112] |
| `sack` | Printed sack | object | 0.952, 0.561 | 9.5% x 27.2% | [1158, 306, 122, 196] |
| `water_bottle` | Water bottle | object | 0.442, 0.360 | 2.3% x 10.0% | [551, 223, 29, 72] |
| `newspaper` | Newspaper | object | 0.339, 0.879 | 18.8% x 19.4% | [314, 563, 240, 140] |
| `yellow_bucket` | Yellow bucket | object | 0.453, 0.485 | 6.0% x 10.8% | [541, 310, 77, 78] |
| `red_crate` | Red crate | object | 0.719, 0.575 | 11.9% x 12.2% | [844, 370, 152, 88] |
| `hanger` | Clothes hanger | object | 0.195, 0.210 | 7.2% x 9.2% | [204, 118, 92, 66] |
| `striped_mat` | Striped mat | object | 0.688, 0.917 | 44.5% x 16.7% | [596, 600, 570, 120] |
| `pink_basket` | Pink basket | object | 0.488, 0.379 | 7.2% x 5.8% | [578, 252, 92, 42] |
| `oil_bottle` | Oil bottle | object | 0.511, 0.240 | 3.0% x 9.7% | [635, 138, 38, 70] |
| `toolbox` | Teal toolbox | object | 0.329, 0.378 | 10.5% x 10.0% | [354, 236, 134, 72] |
| `mug` | Coffee mug | object | 0.366, 0.407 | 2.7% x 4.2% | [452, 278, 34, 30] |
| `buoys` | Orange buoys | object | 0.563, 0.486 | 4.7% x 16.7% | [690, 290, 60, 120] |
| `drain` | Drain grate | object | 0.878, 0.906 | 8.0% x 8.1% | [1073, 623, 102, 58] |
| `lamp` | Green lamp | object | 0.419, 0.044 | 10.0% x 8.9% | [472, 0, 128, 64] |
| `rusty_chest` | Rusty chest | object | 0.269, 0.614 | 13.4% x 13.1% | [258, 395, 172, 94] |

All objects above are searchable (the game picks 8 per run). Positions must match the reference image, which is the source of these hotspots.

**Avoid:**

- Moving or recolouring any object
- New readable text on the sack, number plate, newspaper or note (keep them blank or illegible)
- People, a visible body
- Extra copies of the iron bar or the note
- Heavy depth-of-field blur

**Acceptance criteria:**

- All TARGET objects present exactly once, recognisable at phone size (downscale to 1280x720 and check), fully visible, not overlapped by other objects, not in reflections.
- Each target sits within roughly 4% of frame width of its requested position (tolerance: a hotspot can still be re-measured from the real image).
- No readable text, lettering, numbers, logos or watermarks anywhere; no people.
- Distractor objects are clearly different silhouettes and colours from the targets.
- Lighting reads as moody coastal night or dusk with warm practical lamps; important objects are not lost in shadow.
- Delivered at 3840x2160 (or the highest native size available), opaque, with the original source file kept.
- Overlaying the 1280x720 export on the current image shows every object within about 2% of frame width of its old position.

#### B1-02 - Boat Shed 7, high-resolution master (same layout)

- **File:** `prototype/assets/scenes/boatshed_scene_4k.webp`
- **Purpose:** Replaces the 1280x720 jpg with a crisp master, identical layout so hotspots in prototype/src/data/scenes.js stay valid. App copy exported as boatshed_scene.jpg (1280x720).
- **Scene / character:** Scene boat_shed (Level 1, case01)
- **Resolution / aspect:** 3840x2160 (export 1280x720 copy for the app) / 16:9
- **Background:** opaque
- **Reference image(s) to attach:** prototype/assets/scenes/boatshed_scene.jpg (copy composition and positions) and images/scene - 2.png if present

**Prompt (copy-paste):**

```text
Painterly cinematic realism for an original coastal-noir detective game set in a working fishing town. Moody coastal atmosphere, deep navy and teal shadows with readable detail, warm practical lighting (brass lamps, tungsten bulbs, lantern glow), weathered wood, salt-stained metal, wet reflective surfaces, soft rain or sea mist where it fits. Believable scale, crisp focus from foreground to background, no blur, no film grain overlay. Original design only: no existing film, TV, game or book imagery, no brands, no logos. Absolutely no text, lettering, numbers, signs with readable words, watermarks, UI, frames, borders, ribbons, arrows or circles drawn over the picture. Scene rules: 16:9 landscape full-bleed, straight-on slightly elevated eye level, native 3840x2160. No people, no figures, no reflections of people. Every named object must be recognisable at a glance, fully visible exactly once, clearly separated from its neighbours, inside the middle 90% of the frame and at least 6% of frame width where plausible; do not repeat a named object in a reflection, a poster or a painting. Extra clutter must have clearly different silhouettes from the named objects. Leave a readable visual path across the scene. This is an up-resolution repaint of the attached image: keep the composition, camera, every object, colour and position exactly as in the attached reference; improve only detail, sharpness, materials and lighting. The inside of a large old wooden boat shed at night. Teal-blue moonlight beams through high windows, one warm hanging lantern, wet wooden floor with puddles and reflections. Crime scene: yellow-and-black police tape across the boat stand, small yellow evidence markers with no readable digits, red blood drag marks on the floor. Clearly visible separate objects, none overlapping: a white fishing boat on a wooden stand, the hull name painted as unreadable stylised brush strokes (the game labels it Janet; do not render letters); one red-and-white life ring on the wall and a second one lying on the floor stained with blood; a painted shield crest with an anchor; an old hanging restaurant sign with no readable words; a coil of rope; a yellow triangular warning sign with no text; a green tarp; a small red ladder leaning on the boat and steep red stairs to a wooden platform; a small white chest of drawers; an old black steam boiler with a gauge; a metal bowl; a metal tool tray; two red fire extinguishers; a crane hook on a chain from the roof beam; a winch wheel; an old wheelhouse cabin with a white radar dome and a searchlight and a wooden ship's steering wheel; a wooden rowboat in the bottom-right foreground; a wooden crate, a hanging chain and a sea poster.
```

**Required object positions** (normalised from the stand-in layout; final hotspots will be re-measured from the actual image, so small drift is fine, missing/duplicated targets are not. Distractors may differ in the final art; targets must each appear exactly once, be recognisable, fully visible, inside the middle 90% of the frame and never in a reflection. Where a stand-in rect sits within 5% of the frame edge, the final art should move that target inward to satisfy the 90% rule; the hotspot is then re-measured):

| id | Name | Role | Centre x, y (0-1) | Size (w x h of frame) | Stand-in rect px (1280x720) |
|---|---|---|---|---|---|
| `life_ring` | Life ring (area 1 of 2) | object | 0.085, 0.339 | 10.2% x 21.1% | [43, 168, 131, 152] |
| `life_ring` | Life ring (area 2 of 2) | object | 0.609, 0.914 | 21.3% x 17.2% | [643, 596, 272, 124] |
| `janet` | Boat named 'Janet' | object | 0.414, 0.396 | 38.4% x 37.5% | [284, 150, 492, 270] |
| `crest` | Painted crest | object | 0.177, 0.345 | 6.8% x 18.2% | [183, 183, 87, 131] |
| `red_ladder` | Red ladder (area 1 of 2) | object | 0.505, 0.482 | 6.4% x 32.5% | [606, 230, 82, 234] |
| `red_ladder` | Red ladder (area 2 of 2) | object | 0.750, 0.411 | 7.5% x 37.8% | [912, 160, 96, 272] |
| `warning_sign` | Warning sign | object | 0.092, 0.639 | 5.9% x 16.7% | [80, 400, 76, 120] |
| `green_tarp` | Green tarp | object | 0.139, 0.583 | 16.9% x 23.9% | [70, 334, 216, 172] |
| `coiled_rope` | Coiled rope (area 1 of 2) | object | 0.034, 0.525 | 6.7% x 26.1% | [0, 284, 86, 188] |
| `coiled_rope` | Coiled rope (area 2 of 2) | object | 0.973, 0.642 | 5.5% x 8.9% | [1210, 430, 70, 64] |
| `restaurant_sign` | Restaurant sign | object | 0.116, 0.126 | 14.6% x 22.5% | [55, 10, 187, 162] |
| `radar` | Radar dome | object | 0.418, 0.090 | 5.0% x 8.1% | [503, 36, 64, 58] |
| `searchlight` | Searchlight | object | 0.466, 0.100 | 3.3% x 5.6% | [576, 52, 42, 40] |
| `rowboat` | Wooden rowboat | object | 0.845, 0.808 | 30.9% x 38.3% | [884, 444, 396, 276] |
| `boiler` | Steam boiler | object | 0.945, 0.322 | 11.1% x 33.3% | [1138, 112, 142, 240] |
| `bowl` | Metal bowl | object | 0.233, 0.715 | 6.9% x 5.8% | [254, 494, 88, 42] |
| `drawers` | White drawers | object | 0.819, 0.539 | 7.8% x 13.9% | [998, 338, 100, 100] |
| `tool_tray` | Tool tray | object | 0.092, 0.822 | 18.4% x 14.4% | [0, 540, 236, 104] |
| `winch` | Winch wheel | object | 0.921, 0.560 | 4.8% x 18.1% | [1148, 338, 62, 130] |
| `crane_hook` | Crane hook | object | 0.582, 0.100 | 3.3% x 20.0% | [724, 0, 42, 144] |
| `extinguishers` | Fire extinguishers | object | 0.871, 0.582 | 5.2% x 14.7% | [1082, 366, 66, 106] |
| `steering_wheel` | Steering wheel | object | 0.418, 0.243 | 5.3% x 8.9% | [501, 143, 68, 64] |
| `lantern` | Hanging lantern | object | 0.801, 0.081 | 3.0% x 11.1% | [1006, 18, 38, 80] |
| `poster` | Sea poster | object | 0.925, 0.104 | 8.4% x 10.3% | [1130, 38, 108, 74] |
| `crate` | Wooden crate | object | 0.232, 0.622 | 4.5% x 8.9% | [268, 416, 58, 64] |
| `chain` | Hanging chain | object | 0.014, 0.257 | 2.2% x 25.3% | [4, 94, 28, 182] |

**Avoid:**

- Moving or recolouring objects
- Readable text of any kind
- People
- Duplicate life rings beyond the two specified
- Gore beyond the existing dark red drag marks

**Acceptance criteria:**

- All TARGET objects present exactly once, recognisable at phone size (downscale to 1280x720 and check), fully visible, not overlapped by other objects, not in reflections.
- Each target sits within roughly 4% of frame width of its requested position (tolerance: a hotspot can still be re-measured from the real image).
- No readable text, lettering, numbers, logos or watermarks anywhere; no people.
- Distractor objects are clearly different silhouettes and colours from the targets.
- Lighting reads as moody coastal night or dusk with warm practical lamps; important objects are not lost in shadow.
- Delivered at 3840x2160 (or the highest native size available), opaque, with the original source file kept.
- Overlaying the 1280x720 export on the current image shows every object within about 2% of frame width of its old position.

#### B1-03 - Sherlock Holmes title key art (16:9)

- **File:** `prototype/assets/title_key_art.webp`
- **Purpose:** Home/title screen background. The words "Sherlock Holmes" are typography added in-app, so the art contains no text and leaves the upper third calm for the title.
- **Scene / character:** Game brand art, fictional town North Quay
- **Resolution / aspect:** 3840x2160 / 16:9
- **Background:** opaque
- **Reference image(s) to attach:** prototype/assets/scenes/boatshed_scene.jpg and workshop_scene.jpg (palette and lamp light only), images/scene - 3.png if present

**Prompt (copy-paste):**

```text
Painterly cinematic realism for an original coastal-noir detective game set in a working fishing town. Moody coastal atmosphere, deep navy and teal shadows with readable detail, warm practical lighting (brass lamps, tungsten bulbs, lantern glow), weathered wood, salt-stained metal, wet reflective surfaces, soft rain or sea mist where it fits. Believable scale, crisp focus from foreground to background, no blur, no film grain overlay. Original design only: no existing film, TV, game or book imagery, no brands, no logos. Absolutely no text, lettering, numbers, signs with readable words, watermarks, UI, frames, borders, ribbons, arrows or circles drawn over the picture. Original coastal-noir key art for a detective game, 16:9. A rainy night on a small fishing harbour: wet cobbled quay in the foreground reflecting warm lamp light, moored trawlers and a ferry silhouette, a lighthouse beam sweeping through sea mist, a few lit windows. In the lower-left third a lone detective seen from behind and in silhouette, long coat with the collar up, holding up a large brass magnifying glass toward a faint trail of glowing footprints on the wet stones; the magnifying glass lens catches a warm amber highlight. Warm brass lamp glow against deep navy and teal shadow, strong depth, cinematic haze. Keep the top third of the frame calm and dark (sky and mist) for title typography to sit on. The detective's face is never visible. Original character design, no deerstalker hat, no pipe, no Victorian costume, no copied image of any existing detective, film or game.
```

Composition: detective silhouette centred at about (0.30, 0.68), lens highlight at about (0.40, 0.58), lighthouse at about (0.82, 0.38), calm title space across y 0.0 to 0.30.

**Avoid:**

- Any lettering, numbers or signage text
- Deerstalker, pipe, cape or Victorian London cues
- A visible face or likeness of a real person
- Blood, weapons, bodies
- UI, frame, ribbon

**Acceptance criteria:**

- No text anywhere; the top 30% is calm enough to hold white or amber 120 px typography.
- Detective reads as an original modern coastal investigator, face hidden.
- Works cropped to 1:1 and 9:16 around the detective and magnifier.
- Delivered 3840x2160 opaque.

#### B1-04 - Sherlock Holmes app icon / square art (1:1)

- **File:** `prototype/assets/title_icon_art.png`
- **Purpose:** Square variant for the app icon, share image and favicon master (replaces the generic icon.svg later).
- **Scene / character:** Game brand art
- **Resolution / aspect:** 2048x2048 / 1:1
- **Background:** opaque
- **Reference image(s) to attach:** B1-03 approved key art (identity of the style); prototype/assets/icon.svg (current icon)

**Prompt (copy-paste):**

```text
Painterly cinematic realism for an original coastal-noir detective game set in a working fishing town. Moody coastal atmosphere, deep navy and teal shadows with readable detail, warm practical lighting (brass lamps, tungsten bulbs, lantern glow), weathered wood, salt-stained metal, wet reflective surfaces, soft rain or sea mist where it fits. Believable scale, crisp focus from foreground to background, no blur, no film grain overlay. Original design only: no existing film, TV, game or book imagery, no brands, no logos. Absolutely no text, lettering, numbers, signs with readable words, watermarks, UI, frames, borders, ribbons, arrows or circles drawn over the picture. Original square app-icon artwork for a coastal-noir detective game. A single large brass magnifying glass in the centre-right, its lens showing a tiny rainy harbour night with a lighthouse beam and a warm lamp glow reflected in teal water; the brass rim catches warm light; a faint silhouette of a detective in a long coat standing small inside the lens. Deep navy and teal background fading to darkness at the corners, a few rain streaks. Bold, simple, readable at 64 px, centred with a safe margin of 12% on every side. No text, no letters, no deerstalker or pipe, no copied imagery.
```

**Avoid:**

- Text or monogram letters
- Thin details that vanish at 64 px
- Deerstalker, pipe, Victorian cues

**Acceptance criteria:**

- Recognisable as a magnifier plus harbour at 64x64.
- Safe margin 12% for maskable icon crops.
- No text; opaque square.

#### B1-05 - Rowan Vale, neutral

- **File:** `prototype/assets/characters/rival_neutral.png`
- **Purpose:** Rival detective who poses the deduction challenges. Used as speaker "rowan" (id rival) in dialogue and on the deduction screen; replaces prototype/assets/characters/rowan_standin.svg.
- **Scene / character:** Rowan Vale (they/them), rival detective, North Quay
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/rowan_standin.svg (silhouette only) and prototype/assets/characters/reyes.jpg (rendering style)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Rowan Vale, 44, non-binary (they/them), short silver curls, charcoal wool jacket over a pale shirt, amber-tinted round spectacles, a curious raised brow. Calm, sceptical, attentive expression, slight raised left brow, lips closed.
```

**Avoid:**

- Gendered styling that contradicts they/them (no beard, no obvious dress code); keep androgynous, smart-casual
- Villain cues (sneer, dark lighting from below)
- Text on clothing

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-06 - Rowan Vale, sceptical

- **File:** `prototype/assets/characters/rival_sceptical.png`
- **Purpose:** Rival detective who poses the deduction challenges. Used as speaker "rowan" (id rival) in dialogue and on the deduction screen; replaces prototype/assets/characters/rowan_standin.svg.
- **Scene / character:** Rowan Vale (they/them), rival detective, North Quay
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B1-05 approved neutral portrait (identity) plus prototype/assets/characters/reyes.jpg (style)

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: Eyebrow raised higher, one corner of the mouth slightly pulled, arms loosely crossed in the lower frame: they doubt the player's claim. Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Rowan Vale, 44, non-binary (they/them), short silver curls, charcoal wool jacket over a pale shirt, amber-tinted round spectacles, a curious raised brow. Eyebrow raised higher, one corner of the mouth slightly pulled, arms loosely crossed in the lower frame: they doubt the player's claim.
```

**Avoid:**

- Gendered styling that contradicts they/them (no beard, no obvious dress code); keep androgynous, smart-casual
- Villain cues (sneer, dark lighting from below)
- Text on clothing

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-07 - Rowan Vale, impressed

- **File:** `prototype/assets/characters/rival_impressed.png`
- **Purpose:** Rival detective who poses the deduction challenges. Used as speaker "rowan" (id rival) in dialogue and on the deduction screen; replaces prototype/assets/characters/rowan_standin.svg.
- **Scene / character:** Rowan Vale (they/them), rival detective, North Quay
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B1-05 approved neutral portrait (identity) plus prototype/assets/characters/reyes.jpg (style)

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: Eyebrows lifted, a small genuine half-smile, a slight nod of the head: grudging respect. Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Rowan Vale, 44, non-binary (they/them), short silver curls, charcoal wool jacket over a pale shirt, amber-tinted round spectacles, a curious raised brow. Eyebrows lifted, a small genuine half-smile, a slight nod of the head: grudging respect.
```

**Avoid:**

- Gendered styling that contradicts they/them (no beard, no obvious dress code); keep androgynous, smart-casual
- Villain cues (sneer, dark lighting from below)
- Text on clothing

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-08 - Captain Helen Brooks, neutral cutout

- **File:** `prototype/assets/characters/brooks_neutral.png`
- **Purpose:** Improved transparent bust to replace prototype/assets/characters/brooks.jpg (current art has a background). Same character, higher quality.
- **Scene / character:** Captain Helen Brooks (existing character, id brooks)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/brooks.jpg (identity, keep it)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Captain Helen Brooks, police chief, ex-navy, strict but fair, 55, short grey-streaked dark hair, navy uniform jacket with captain stripes, stern calm face. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Changing the identity, age or outfit colours
- Background or ground shadow
- Text

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-09 - Captain Helen Brooks, proud expression

- **File:** `prototype/assets/characters/brooks_proud.png`
- **Purpose:** Second expression used on mood: 'alt' lines (replaces the current proud jpg).
- **Scene / character:** Captain Helen Brooks (id brooks)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B1-08 approved neutral portrait

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: a restrained proud smile, chin slightly up. Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Captain Helen Brooks, police chief, ex-navy, strict but fair, 55, short grey-streaked dark hair, navy uniform jacket with captain stripes, stern calm face. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Any change other than expression
- Background

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-10 - Det. Marco Reyes, neutral cutout

- **File:** `prototype/assets/characters/reyes_neutral.png`
- **Purpose:** Improved transparent bust to replace prototype/assets/characters/reyes.jpg (current art has a background). Same character, higher quality.
- **Scene / character:** Det. Marco Reyes (existing character, id reyes)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/reyes.jpg (identity, keep it)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Det. Marco Reyes, veteran detective, early fifties, weathered friendly face, stubble, loosened tie, rumpled sports jacket, a warm wry look. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Changing the identity, age or outfit colours
- Background or ground shadow
- Text

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-11 - Det. Marco Reyes, alert expression

- **File:** `prototype/assets/characters/reyes_alert.png`
- **Purpose:** Second expression used on mood: 'alt' lines (replaces the current alert jpg).
- **Scene / character:** Det. Marco Reyes (id reyes)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B1-10 approved neutral portrait

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: eyes wide, brow furrowed, alert, mouth slightly open as if noticing a clue. Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Det. Marco Reyes, veteran detective, early fifties, weathered friendly face, stubble, loosened tie, rumpled sports jacket, a warm wry look. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Any change other than expression
- Background

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-12 - Dr. Oskar Lind, neutral cutout

- **File:** `prototype/assets/characters/lind_neutral.png`
- **Purpose:** Improved transparent bust to replace prototype/assets/characters/lind.jpg (current art has a background). Same character, higher quality.
- **Scene / character:** Dr. Oskar Lind (existing character, id lind)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/lind.jpg (identity, keep it)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Dr. Oskar Lind, coroner, calm and gloomy, late fifties, thin silver hair, wire spectacles, dark cardigan under a lab coat. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Changing the identity, age or outfit colours
- Background or ground shadow
- Text

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-13 - Dr. Oskar Lind, explain expression

- **File:** `prototype/assets/characters/lind_explain.png`
- **Purpose:** Second expression used on mood: 'alt' lines (replaces the current explain jpg).
- **Scene / character:** Dr. Oskar Lind (id lind)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B1-12 approved neutral portrait

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: one finger raised, patient explaining expression. Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Dr. Oskar Lind, coroner, calm and gloomy, late fifties, thin silver hair, wire spectacles, dark cardigan under a lab coat. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Any change other than expression
- Background

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-14 - Dr. Priya Anand, neutral cutout

- **File:** `prototype/assets/characters/anand_neutral.png`
- **Purpose:** Improved transparent bust to replace prototype/assets/characters/anand.jpg (current art has a background). Same character, higher quality.
- **Scene / character:** Dr. Priya Anand (existing character, id anand)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/anand.jpg (identity, keep it)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Dr. Priya Anand, lab expert, brilliant and sarcastic, mid-thirties, black hair in a high bun, white lab coat, a knowing half-smirk. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Changing the identity, age or outfit colours
- Background or ground shadow
- Text

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-15 - Dr. Priya Anand, alert expression

- **File:** `prototype/assets/characters/anand_alert.png`
- **Purpose:** Second expression used on mood: 'alt' lines (replaces the current alert jpg).
- **Scene / character:** Dr. Priya Anand (id anand)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B1-14 approved neutral portrait

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: eyes sharp, lips parted, startled by a lab result. Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Dr. Priya Anand, lab expert, brilliant and sarcastic, mid-thirties, black hair in a high bun, white lab coat, a knowing half-smirk. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Any change other than expression
- Background

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-16 - "Byte" Tanaka, neutral cutout

- **File:** `prototype/assets/characters/byte_neutral.png`
- **Purpose:** Improved transparent bust to replace prototype/assets/characters/byte.jpg (current art has a background). Same character, higher quality.
- **Scene / character:** "Byte" Tanaka (existing character, id byte)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/byte.jpg (identity, keep it)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: "Byte" Tanaka, tech expert, mid-twenties, messy dark hair, headphones around the neck, teal hoodie, an energy-drink can in one hand, eager grin. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Changing the identity, age or outfit colours
- Background or ground shadow
- Text

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-17 - "Byte" Tanaka, excited expression

- **File:** `prototype/assets/characters/byte_excited.png`
- **Purpose:** Second expression used on mood: 'alt' lines (replaces the current excited jpg).
- **Scene / character:** "Byte" Tanaka (id byte)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B1-16 approved neutral portrait

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: wide-eyed excited grin, other hand raised in a fist. Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: "Byte" Tanaka, tech expert, mid-twenties, messy dark hair, headphones around the neck, teal hoodie, an energy-drink can in one hand, eager grin. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Any change other than expression
- Background

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-18 - Nora Vance, neutral cutout

- **File:** `prototype/assets/characters/nora_neutral.png`
- **Purpose:** Improved transparent bust to replace prototype/assets/characters/nora.jpg (current art has a background). Same character, higher quality.
- **Scene / character:** Nora Vance (existing character, id nora)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/nora.jpg (identity, keep it)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Nora Vance, harbour workshop owner, 54, sharp-tongued, weathered, grey-blonde hair under a headscarf, oil-stained apron, holding a mug. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Changing the identity, age or outfit colours
- Background or ground shadow
- Text

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-19 - Nora Vance, annoyed expression

- **File:** `prototype/assets/characters/nora_annoyed.png`
- **Purpose:** Second expression used on mood: 'alt' lines (replaces the current annoyed jpg).
- **Scene / character:** Nora Vance (id nora)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B1-18 approved neutral portrait

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: narrowed eyes, scowl, jaw set. Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Nora Vance, harbour workshop owner, 54, sharp-tongued, weathered, grey-blonde hair under a headscarf, oil-stained apron, holding a mug. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Any change other than expression
- Background

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-20 - Eli Brandt, neutral cutout

- **File:** `prototype/assets/characters/eli_neutral.png`
- **Purpose:** Improved transparent bust to replace prototype/assets/characters/eli.jpg (current art has a background). Same character, higher quality.
- **Scene / character:** Eli Brandt (existing character, id eli)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/eli.jpg (identity, keep it)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Eli Brandt, dockworker, 38, ex-navy crane operator, broad, short dark hair, brown work jacket, an anchor tattoo visible on the forearm. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Changing the identity, age or outfit colours
- Background or ground shadow
- Text

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-21 - Eli Brandt, guilty expression

- **File:** `prototype/assets/characters/eli_guilty.png`
- **Purpose:** Second expression used on mood: 'alt' lines (replaces the current guilty jpg).
- **Scene / character:** Eli Brandt (id eli)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B1-20 approved neutral portrait

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: eyes cast down, tense jaw, a guilty uneasy look. Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Eli Brandt, dockworker, 38, ex-navy crane operator, broad, short dark hair, brown work jacket, an anchor tattoo visible on the forearm. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Any change other than expression
- Background

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-22 - Sally Quinn, neutral cutout

- **File:** `prototype/assets/characters/sally_neutral.png`
- **Purpose:** Improved transparent bust to replace prototype/assets/characters/sally.jpg (current art has a background). Same character, higher quality.
- **Scene / character:** Sally Quinn (existing character, id sally)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/sally.jpg (identity, keep it)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Sally Quinn, sailing instructor, 31, sun-tanned, hair in a loose ponytail, navy sailing jacket, a small compass tattoo on the wrist. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Changing the identity, age or outfit colours
- Background or ground shadow
- Text

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-23 - Sally Quinn, worried expression

- **File:** `prototype/assets/characters/sally_worried.png`
- **Purpose:** Second expression used on mood: 'alt' lines (replaces the current worried jpg).
- **Scene / character:** Sally Quinn (id sally)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B1-22 approved neutral portrait

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: brows drawn together, worried, biting the lip. Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Sally Quinn, sailing instructor, 31, sun-tanned, hair in a loose ponytail, navy sailing jacket, a small compass tattoo on the wrist. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Any change other than expression
- Background

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-24 - Tom Harlow, neutral cutout

- **File:** `prototype/assets/characters/tom_neutral.png`
- **Purpose:** Improved transparent bust to replace prototype/assets/characters/tom.jpg (current art has a background). Same character, higher quality.
- **Scene / character:** Tom Harlow (existing character, id tom)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/tom.jpg (identity, keep it)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Tom Harlow, fishmonger, victim; shown alive for the case board, 50s, ruddy cheerful face, rubber apron, a flat cap. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Changing the identity, age or outfit colours
- Background or ground shadow
- Text

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-25 - Tom Harlow, smiling expression

- **File:** `prototype/assets/characters/tom_smiling.png`
- **Purpose:** Second expression used on mood: 'alt' lines (replaces the current smiling jpg).
- **Scene / character:** Tom Harlow (id tom)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B1-24 approved neutral portrait

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: a broad friendly smile. Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Tom Harlow, fishmonger, victim; shown alive for the case board, 50s, ruddy cheerful face, rubber apron, a flat cap. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Any change other than expression
- Background

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-26 - Judge Okafor, neutral cutout

- **File:** `prototype/assets/characters/judge_neutral.png`
- **Purpose:** Improved transparent bust to replace prototype/assets/characters/judge.jpg (current art has a background). Same character, higher quality.
- **Scene / character:** Judge Okafor (existing character, id judge)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/judge.jpg (identity, keep it)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Judge Okafor, judge, 60s, grave, grey short hair, black robe with a white collar, reading glasses on a chain. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Changing the identity, age or outfit colours
- Background or ground shadow
- Text

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B1-27 - Judge Okafor, grave expression

- **File:** `prototype/assets/characters/judge_grave.png`
- **Purpose:** Second expression used on mood: 'alt' lines (replaces the current grave jpg).
- **Scene / character:** Judge Okafor (id judge)
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B1-26 approved neutral portrait

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: grave downward gaze, lips pressed. Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Judge Okafor, judge, 60s, grave, grey short hair, black robe with a white collar, reading glasses on a chain. Keep the identity (face shape, hair, age, clothing, colours) of the attached current portrait; this is a higher-quality transparent redraw, not a redesign. Neutral, natural expression.
```

**Avoid:**

- Any change other than expression
- Background

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

---

## B2 - Level 2: The Last Crossing (ferry dispatch office, Beginner to Intermediate)

Story: the Kestrel ferry's last sailing; the office clock runs ten minutes fast; the ledger disappears from the glass-fronted cabinet after the real departure.

#### B2-01 - Level 2 ferry dispatch office master

- **File:** `prototype/assets/scenes/l02_ferry_office.webp`
- **Purpose:** Scene ferry_office for Level 2 "The Last Crossing". Replaces assets/scenes/ferry_office_standin.svg (hotspots in case02.js are re-measured after delivery).
- **Scene / character:** Scene ferry_office, North Quay Ferry Dispatch Office, Pier 4
- **Resolution / aspect:** 3840x2160 (export 1280x720 copy for the app) / 16:9
- **Background:** opaque
- **Reference image(s) to attach:** prototype/assets/scenes/boatshed_scene.jpg (lighting and materials), prototype/assets/scenes/ferry_office_standin.svg (layout only)

**Prompt (copy-paste):**

```text
Painterly cinematic realism for an original coastal-noir detective game set in a working fishing town. Moody coastal atmosphere, deep navy and teal shadows with readable detail, warm practical lighting (brass lamps, tungsten bulbs, lantern glow), weathered wood, salt-stained metal, wet reflective surfaces, soft rain or sea mist where it fits. Believable scale, crisp focus from foreground to background, no blur, no film grain overlay. Original design only: no existing film, TV, game or book imagery, no brands, no logos. Absolutely no text, lettering, numbers, signs with readable words, watermarks, UI, frames, borders, ribbons, arrows or circles drawn over the picture. Scene rules: 16:9 landscape full-bleed, straight-on slightly elevated eye level, native 3840x2160. No people, no figures, no reflections of people. Every named object must be recognisable at a glance, fully visible exactly once, clearly separated from its neighbours, inside the middle 90% of the frame and at least 6% of frame width where plausible; do not repeat a named object in a reflection, a poster or a painting. Extra clutter must have clearly different silhouettes from the named objects. Leave a readable visual path across the scene. Inside a timber ferry dispatch office on the end of a pier, late at night in steady drizzle, the room empty after the last sailing. A tall window on the left looks onto an empty wet pier with a faint harbour light and rain streaks. A long wooden counter runs across the centre, with a lower foreground edge; shelving on the right wall; a locked glass-fronted wooden cabinet with empty shelves behind the glass stands right of centre. Warm brass desk lamp and a pendant lamp, teal rain light through the window. Include exactly one of each of these target objects: a round analog wall clock in the upper left of the centre wall with a plain pale dial with NO numerals, NO hands and NO tick marks (hands and numerals are overlaid in-app); a coral-coloured paper ferry ticket on the left part of the counter with no readable printing; an empty green leather ledger sleeve lying open flat in the centre foreground of the counter (the sleeve is clearly empty, no ledger inside); a brass ticket punch on the counter centre right; a navy peaked ferry-crew cap on a hook on the far left wall; a coil of cream rope on the floor at lower right; an orange vacuum thermos on the right shelf; a small silver handbell on the windowsill beside the window. Other clutter, each clearly different in silhouette: a tide calendar, a timetable board (no readable text), an oil lantern, a board of key hooks, a wall telephone, a lifebelt, a marine radio set, a first-aid box, a desk lamp, an enamel cup, a stack of blank papers, an umbrella stand, a pair of rain boots. There is no ledger book visible anywhere and no person.
```

**Required object positions** (normalised from the stand-in layout; final hotspots will be re-measured from the actual image, so small drift is fine, missing/duplicated targets are not. Distractors may differ in the final art; targets must each appear exactly once, be recognisable, fully visible, inside the middle 90% of the frame and never in a reflection. Where a stand-in rect sits within 5% of the frame edge, the final art should move that target inward to satisfy the 90% rule; the hotspot is then re-measured):

| id | Name | Role | Centre x, y (0-1) | Size (w x h of frame) | Stand-in rect px (1280x720) |
|---|---|---|---|---|---|
| `analog_clock` | Analog clock | TARGET | 0.380, 0.194 | 8.8% x 15.6% | [430, 84, 112, 112] |
| `ferry_ticket` | Ferry ticket | TARGET | 0.138, 0.701 | 5.6% x 6.4% | [140, 482, 72, 46] |
| `ledger_sleeve` | Green ledger sleeve | TARGET | 0.480, 0.842 | 18.0% x 16.1% | [500, 548, 230, 116] |
| `brass_ticket_punch` | Brass ticket punch | TARGET | 0.653, 0.747 | 7.2% x 10.6% | [790, 500, 92, 76] |
| `navy_cap` | Navy cap | TARGET | 0.041, 0.247 | 5.9% x 7.8% | [14, 150, 76, 56] |
| `coiled_rope` | Coiled rope | TARGET | 0.938, 0.856 | 9.4% x 16.7% | [1140, 556, 120, 120] |
| `orange_thermos` | Orange thermos | TARGET | 0.796, 0.401 | 4.5% x 15.8% | [990, 232, 58, 114] |
| `silver_handbell` | Silver handbell | TARGET | 0.219, 0.553 | 4.7% x 10.0% | [250, 362, 60, 72] |
| `wall_calendar` | Tide calendar | distractor | 0.479, 0.208 | 6.7% x 16.7% | [570, 90, 86, 120] |
| `timetable_board` | Timetable board | distractor | 0.605, 0.196 | 13.3% x 15.3% | [690, 86, 170, 110] |
| `oil_lantern` | Oil lantern | distractor | 0.773, 0.197 | 4.7% x 12.8% | [960, 96, 60, 92] |
| `key_hooks` | Key hooks | distractor | 0.387, 0.403 | 10.2% x 11.1% | [430, 250, 130, 80] |
| `wall_phone` | Wall telephone | distractor | 0.487, 0.400 | 5.2% x 14.4% | [590, 236, 66, 104] |
| `lifebelt` | Lifebelt | distractor | 0.586, 0.403 | 9.4% x 16.7% | [690, 230, 120, 120] |
| `glass_cabinet` | Glass-fronted cabinet | distractor | 0.688, 0.410 | 7.8% x 26.4% | [830, 200, 100, 190] |
| `radio_set` | Marine radio | distractor | 0.887, 0.422 | 8.6% x 11.7% | [1080, 262, 110, 84] |
| `first_aid_box` | First-aid box | distractor | 0.959, 0.253 | 5.0% x 8.9% | [1196, 150, 64, 64] |
| `desk_lamp` | Desk lamp | distractor | 0.301, 0.686 | 5.5% x 13.9% | [350, 444, 70, 100] |
| `enamel_cup` | Enamel cup | distractor | 0.223, 0.714 | 4.1% x 7.8% | [260, 486, 52, 56] |
| `paper_stack` | Paper stack | distractor | 0.373, 0.692 | 5.9% x 7.8% | [440, 470, 76, 56] |
| `umbrella_stand` | Umbrella stand | distractor | 0.727, 0.781 | 4.7% x 25.0% | [900, 472, 60, 180] |
| `rain_boots` | Rain boots | distractor | 0.820, 0.806 | 7.8% x 16.7% | [1000, 520, 100, 120] |

Rough zones: window x 0.08-0.31, y 0.15-0.58; counter y 0.65-1.0; shelving x 0.73-0.99, y 0.13-0.65. The clock and the ticket must stay uncluttered because they are inspected separately in a puzzle. The clock dial must be plain.

**Avoid:**

- Numerals, hands or markings on the clock dial
- Any visible ledger book, any person, any readable text
- Duplicate clocks, tickets, caps or sleeves anywhere (including pictures or reflections)
- Dust or damage hinting at a break-in (the cabinet is intact and closed)

**Acceptance criteria:**

- All TARGET objects present exactly once, recognisable at phone size (downscale to 1280x720 and check), fully visible, not overlapped by other objects, not in reflections.
- Each target sits within roughly 4% of frame width of its requested position (tolerance: a hotspot can still be re-measured from the real image).
- No readable text, lettering, numbers, logos or watermarks anywhere; no people.
- Distractor objects are clearly different silhouettes and colours from the targets.
- Lighting reads as moody coastal night or dusk with warm practical lamps; important objects are not lost in shadow.
- Delivered at 3840x2160 (or the highest native size available), opaque, with the original source file kept.
- Clock dial is plain and pale (hands/numerals added later); sleeve visibly empty; cabinet glass closed and intact.

#### B2-02 - Mira, neutral

- **File:** `prototype/assets/characters/l02_mira_neutral.png`
- **Purpose:** Suspect bust for Level 2 (replaces mira_standin.svg). Used in dialogue, lineup and interrogation.
- **Scene / character:** Mira, suspect, Level 2
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/reyes.jpg (rendering style), B1-05 rival_neutral.png (palette consistency)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Mira, 39, ferry dispatcher, black braid over one shoulder, storm-blue uniform jacket with a cream collar, attentive composed expression, a small brass key on a ring clipped to the belt.
```

**Avoid:**

- Making any of the three suspects look more guilty than the others (Dev must not look shifty in the neutral portrait)
- Text, name tags with legible letters

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B2-02b - Mira, concerned

- **File:** `prototype/assets/characters/l02_mira_concerned.png`
- **Purpose:** Second expression for mood: alt lines and interrogation.
- **Scene / character:** Mira, suspect, Level 2
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B2-02 approved neutral portrait

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: a thoughtful concerned look, brow slightly knit. Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Mira, 39, ferry dispatcher, black braid over one shoulder, storm-blue uniform jacket with a cream collar, attentive composed expression, a small brass key on a ring clipped to the belt.
```

**Avoid:**

- Any change other than expression

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B2-03 - Dev, neutral

- **File:** `prototype/assets/characters/l02_dev_neutral.png`
- **Purpose:** Suspect bust for Level 2 (replaces dev_standin.svg). Used in dialogue, lineup and interrogation.
- **Scene / character:** Dev, suspect, Level 2
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/reyes.jpg (rendering style), B1-05 rival_neutral.png (palette consistency)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Dev, 32, harbour porter, close dark curls, faded ochre work jacket with rolled sleeves, tired and friendly expression, a hint of stubble.
```

**Avoid:**

- Making any of the three suspects look more guilty than the others (Dev must not look shifty in the neutral portrait)
- Text, name tags with legible letters

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B2-03b - Dev, uneasy

- **File:** `prototype/assets/characters/l02_dev_uneasy.png`
- **Purpose:** Second expression for mood: alt lines and interrogation.
- **Scene / character:** Dev, suspect, Level 2
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B2-03 approved neutral portrait

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: a tight smile and eyes that glance briefly to the side, mild unease (not obviously guilty). Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Dev, 32, harbour porter, close dark curls, faded ochre work jacket with rolled sleeves, tired and friendly expression, a hint of stubble.
```

**Avoid:**

- Any change other than expression

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B2-04 - June, neutral

- **File:** `prototype/assets/characters/l02_june_neutral.png`
- **Purpose:** Suspect bust for Level 2 (replaces june_standin.svg). Used in dialogue, lineup and interrogation.
- **Scene / character:** June, suspect, Level 2
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/reyes.jpg (rendering style), B1-05 rival_neutral.png (palette consistency)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: June, 57, ticket clerk, silver bob haircut, pine-green cardigan over a white blouse, round glasses, precise and slightly stern expression.
```

**Avoid:**

- Making any of the three suspects look more guilty than the others (Dev must not look shifty in the neutral portrait)
- Text, name tags with legible letters

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B2-04b - June, concerned

- **File:** `prototype/assets/characters/l02_june_concerned.png`
- **Purpose:** Second expression for mood: alt lines and interrogation.
- **Scene / character:** June, suspect, Level 2
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B2-04 approved neutral portrait

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: a thoughtful concerned look, lips pursed, eyes slightly narrowed. Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: June, 57, ticket clerk, silver bob haircut, pine-green cardigan over a white blouse, round glasses, precise and slightly stern expression.
```

**Avoid:**

- Any change other than expression

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B2-05 - Ledger still in its sleeve on the dispatch desk

- **File:** `prototype/assets/evidence/l02_desk.webp`
- **Purpose:** Narrative insert showing the ledger present before the theft.
- **Scene / character:** Level 2 evidence still
- **Resolution / aspect:** 1800x1200 / 3:2
- **Background:** opaque
- **Reference image(s) to attach:** B2-01 approved office master

**Prompt (copy-paste):**

```text
Painterly cinematic realism for an original coastal-noir detective game set in a working fishing town. Moody coastal atmosphere, deep navy and teal shadows with readable detail, warm practical lighting (brass lamps, tungsten bulbs, lantern glow), weathered wood, salt-stained metal, wet reflective surfaces, soft rain or sea mist where it fits. Believable scale, crisp focus from foreground to background, no blur, no film grain overlay. Original design only: no existing film, TV, game or book imagery, no brands, no logos. Absolutely no text, lettering, numbers, signs with readable words, watermarks, UI, frames, borders, ribbons, arrows or circles drawn over the picture. Create a single 3:2 documentary-style still from the attached fictional ferry office and approved character references. Preserve faces, wardrobe, room geometry and object placement. No UI, no timestamps, no printed text, screens blank. An open bound ledger lying inside its green leather sleeve on the dispatch desk of the same office, lamp-lit, no one present, rain on the window.
```

**Avoid:**

- People
- Readable ledger text (leave pages as blurred ruled paper)

**Acceptance criteria:**

- Delivered 3:2 at 1800x1200 or larger, opaque, painterly style matching the approved scene and portraits.
- Faces, wardrobe and room geometry match the approved references; the key observation is unmistakable at phone size.
- No printed timestamps, numbers, letters or UI in the picture (all written data is rendered in-app as HTML/SVG).
- No gore, no weapon, nothing that conflicts with the case facts listed in the request.

#### B2-06 - Dev lifting the ledger out of the sleeve

- **File:** `prototype/assets/evidence/l02_removal.webp`
- **Purpose:** Insert for the confession and epilogue only (never shown before the player solves the case).
- **Scene / character:** Level 2 evidence still
- **Resolution / aspect:** 1800x1200 / 3:2
- **Background:** opaque
- **Reference image(s) to attach:** B2-01 approved office master, B2-03 approved Dev neutral

**Prompt (copy-paste):**

```text
Painterly cinematic realism for an original coastal-noir detective game set in a working fishing town. Moody coastal atmosphere, deep navy and teal shadows with readable detail, warm practical lighting (brass lamps, tungsten bulbs, lantern glow), weathered wood, salt-stained metal, wet reflective surfaces, soft rain or sea mist where it fits. Believable scale, crisp focus from foreground to background, no blur, no film grain overlay. Original design only: no existing film, TV, game or book imagery, no brands, no logos. Absolutely no text, lettering, numbers, signs with readable words, watermarks, UI, frames, borders, ribbons, arrows or circles drawn over the picture. Create a single 3:2 documentary-style still from the attached fictional ferry office and approved character references. Preserve faces, wardrobe, room geometry and object placement. No UI, no timestamps, no printed text, screens blank. Dev alone in the office, shown from the side, lifting the bound ledger out of the green sleeve; the glass-fronted cabinet door stands open beside him; dim lamp light; the window shows an empty pier and the rear lights of a ferry far out on the water.
```

**Avoid:**

- Other people
- Gore
- Readable text

**Acceptance criteria:**

- Delivered 3:2 at 1800x1200 or larger, opaque, painterly style matching the approved scene and portraits.
- Faces, wardrobe and room geometry match the approved references; the key observation is unmistakable at phone size.
- No printed timestamps, numbers, letters or UI in the picture (all written data is rendered in-app as HTML/SVG).
- No gore, no weapon, nothing that conflicts with the case facts listed in the request.

#### B2-07 - Timeline evidence: pier camera, ferry still alongside

- **File:** `prototype/assets/evidence/l02_pier_cam.webp`
- **Purpose:** Backs the timeline puzzle: the Kestrel ferry alongside the pier at night with the gangway being raised, before it leaves.
- **Scene / character:** Level 2 evidence still
- **Resolution / aspect:** 1800x1200 / 3:2
- **Background:** opaque
- **Reference image(s) to attach:** B2-01 approved office master (window view)

**Prompt (copy-paste):**

```text
Painterly cinematic realism for an original coastal-noir detective game set in a working fishing town. Moody coastal atmosphere, deep navy and teal shadows with readable detail, warm practical lighting (brass lamps, tungsten bulbs, lantern glow), weathered wood, salt-stained metal, wet reflective surfaces, soft rain or sea mist where it fits. Believable scale, crisp focus from foreground to background, no blur, no film grain overlay. Original design only: no existing film, TV, game or book imagery, no brands, no logos. Absolutely no text, lettering, numbers, signs with readable words, watermarks, UI, frames, borders, ribbons, arrows or circles drawn over the picture. Create a single 3:2 documentary-style still from the attached fictional ferry office and approved character references. Preserve faces, wardrobe, room geometry and object placement. No UI, no timestamps, no printed text, screens blank. A fixed high-angle security-camera view of the end of the pier at night in drizzle: a small white-and-navy passenger ferry (the Kestrel; the bow name is an unreadable painted stroke, no letters) alongside with its gangway being raised, wet planks, a lamp post, no passengers.
```

**Avoid:**

- Timestamp overlays or any text
- People close enough to identify

**Acceptance criteria:**

- Delivered 3:2 at 1800x1200 or larger, opaque, painterly style matching the approved scene and portraits.
- Faces, wardrobe and room geometry match the approved references; the key observation is unmistakable at phone size.
- No printed timestamps, numbers, letters or UI in the picture (all written data is rendered in-app as HTML/SVG).
- No gore, no weapon, nothing that conflicts with the case facts listed in the request.

#### B2-08 - Timeline evidence: office desk camera, cabinet and ledger sleeve

- **File:** `prototype/assets/evidence/l02_cabinet_cam.webp`
- **Purpose:** The "timestamped photograph" insert: the closed glass-fronted cabinet with a bound ledger in a green sleeve visible on its middle shelf. The stamp is rendered in-app.
- **Scene / character:** Level 2 evidence still
- **Resolution / aspect:** 1800x1200 / 3:2
- **Background:** opaque
- **Reference image(s) to attach:** B2-01 approved office master

**Prompt (copy-paste):**

```text
Painterly cinematic realism for an original coastal-noir detective game set in a working fishing town. Moody coastal atmosphere, deep navy and teal shadows with readable detail, warm practical lighting (brass lamps, tungsten bulbs, lantern glow), weathered wood, salt-stained metal, wet reflective surfaces, soft rain or sea mist where it fits. Believable scale, crisp focus from foreground to background, no blur, no film grain overlay. Original design only: no existing film, TV, game or book imagery, no brands, no logos. Absolutely no text, lettering, numbers, signs with readable words, watermarks, UI, frames, borders, ribbons, arrows or circles drawn over the picture. Create a single 3:2 documentary-style still from the attached fictional ferry office and approved character references. Preserve faces, wardrobe, room geometry and object placement. No UI, no timestamps, no printed text, screens blank. A fixed wide-angle office camera view across the dispatch counter to the glass-fronted wooden cabinet: through the glass a bound ledger inside a green leather sleeve is clearly visible on the middle shelf; the cabinet door is closed and locked; the room is dim with one warm lamp; no one visible.
```

**Avoid:**

- Timestamp overlays or any text
- People
- An empty shelf (the ledger must be present in this still)

**Acceptance criteria:**

- Delivered 3:2 at 1800x1200 or larger, opaque, painterly style matching the approved scene and portraits.
- Faces, wardrobe and room geometry match the approved references; the key observation is unmistakable at phone size.
- No printed timestamps, numbers, letters or UI in the picture (all written data is rendered in-app as HTML/SVG).
- No gore, no weapon, nothing that conflicts with the case facts listed in the request.

---

## B3 - Level 3: The Silent Broadcast (coastal radio station, Intermediate to Advanced)

Story: a live charity appeal recording is secretly replaced at the console. The console display in the scene is blank; the waveform is drawn in-app.

#### B3-01 - Level 3 coastal radio studio master

- **File:** `prototype/assets/scenes/l03_radio_booth.webp`
- **Purpose:** Scene radio_studio for Level 3 "The Silent Broadcast". The console display is deliberately blank for a waveform overlay.
- **Scene / character:** Scene radio_studio, Coast Radio studio and control booth
- **Resolution / aspect:** 3840x2160 (export 1280x720 copy for the app) / 16:9
- **Background:** opaque
- **Reference image(s) to attach:** prototype/assets/scenes/workshop_scene.jpg (warm lamp light on teal), prototype/assets/scenes/radio_studio_standin.svg (layout only)

**Prompt (copy-paste):**

```text
Painterly cinematic realism for an original coastal-noir detective game set in a working fishing town. Moody coastal atmosphere, deep navy and teal shadows with readable detail, warm practical lighting (brass lamps, tungsten bulbs, lantern glow), weathered wood, salt-stained metal, wet reflective surfaces, soft rain or sea mist where it fits. Believable scale, crisp focus from foreground to background, no blur, no film grain overlay. Original design only: no existing film, TV, game or book imagery, no brands, no logos. Absolutely no text, lettering, numbers, signs with readable words, watermarks, UI, frames, borders, ribbons, arrows or circles drawn over the picture. Scene rules: 16:9 landscape full-bleed, straight-on slightly elevated eye level, native 3840x2160. No people, no figures, no reflections of people. Every named object must be recognisable at a glance, fully visible exactly once, clearly separated from its neighbours, inside the middle 90% of the frame and at least 6% of frame width where plausible; do not repeat a named object in a reflection, a poster or a painting. Extra clutter must have clearly different silhouettes from the named objects. Leave a readable visual path across the scene. A small local coastal radio station control room at dusk, empty. Acoustic cork on the rear wall and warm pinned notices, a large glass window in the centre top looking into an empty performance room with a lit stand microphone far inside and teal dusk light beyond, a control console angled across the lower third with faders and a dark rectangular display that is completely blank (no waveform, no text). Include exactly one of each target object: a loose silver recording reel on a small table at left; a cream cue card with only blank ruled lines on the console centre; mustard-yellow over-ear headphones hanging on a hook at right; a red broadcast microphone on a boom stand at upper left; a small brass bell on the windowsill of the glass window; a cobalt-blue ceramic mug at lower right; a violet audio cassette lying beside the mixing desk at right of centre; a coil of white cable on a wooden stool at lower left. Other clutter with clearly different silhouettes: an on-air light (no readable text), a cork board with blank pinned notices, a rack of tape boxes, a desk lamp, a monitor speaker, mixing faders, a clipboard with a blank running order, a pop filter, a spiral notebook, a stopwatch, a potted fern, a coffee flask. Do NOT duplicate the loose reel anywhere on equipment. No people.
```

**Required object positions** (normalised from the stand-in layout; final hotspots will be re-measured from the actual image, so small drift is fine, missing/duplicated targets are not. Distractors may differ in the final art; targets must each appear exactly once, be recognisable, fully visible, inside the middle 90% of the frame and never in a reflection. Where a stand-in rect sits within 5% of the frame edge, the final art should move that target inward to satisfy the 90% rule; the hotspot is then re-measured):

| id | Name | Role | Centre x, y (0-1) | Size (w x h of frame) | Stand-in rect px (1280x720) |
|---|---|---|---|---|---|
| `recording_reel` | Recording reel | TARGET | 0.090, 0.535 | 8.6% x 15.3% | [60, 330, 110, 110] |
| `cue_card` | Cue card | TARGET | 0.484, 0.653 | 9.4% x 11.1% | [560, 430, 120, 80] |
| `headphones` | Headphones | TARGET | 0.895, 0.313 | 8.6% x 20.8% | [1090, 150, 110, 150] |
| `microphone` | Broadcast microphone | TARGET | 0.121, 0.238 | 7.0% x 20.8% | [110, 96, 90, 150] |
| `brass_bell` | Brass bell | TARGET | 0.523, 0.475 | 4.5% x 8.3% | [640, 312, 58, 60] |
| `blue_mug` | Blue mug | TARGET | 0.855, 0.833 | 5.5% x 11.1% | [1060, 560, 70, 80] |
| `violet_cassette` | Violet cassette | TARGET | 0.676, 0.678 | 7.0% x 8.3% | [820, 458, 90, 60] |
| `white_cable` | White cable | TARGET | 0.168, 0.826 | 10.2% x 15.3% | [150, 540, 130, 110] |
| `on_air_sign` | On-air sign | distractor | 0.457, 0.133 | 13.3% x 7.2% | [500, 70, 170, 52] |
| `pinned_notice` | Pinned notice | distractor | 0.754, 0.210 | 7.0% x 15.3% | [920, 96, 90, 110] |
| `tape_rack` | Tape rack | distractor | 0.230, 0.236 | 10.2% x 16.7% | [230, 110, 130, 120] |
| `desk_lamp` | Desk lamp | distractor | 0.281, 0.653 | 4.7% x 13.9% | [330, 420, 60, 100] |
| `monitor_speaker` | Monitor speaker | distractor | 0.961, 0.542 | 6.3% x 16.7% | [1190, 330, 80, 120] |
| `mixing_faders` | Mixing faders | distractor | 0.430, 0.826 | 23.4% x 15.3% | [400, 540, 300, 110] |
| `running_order` | Running-order clipboard | distractor | 0.594, 0.667 | 6.3% x 13.9% | [720, 430, 80, 100] |
| `pop_filter` | Pop filter | distractor | 0.194, 0.514 | 4.4% x 13.9% | [220, 320, 56, 100] |
| `spiral_notebook` | Spiral notebook | distractor | 0.742, 0.799 | 7.8% x 9.7% | [900, 540, 100, 70] |
| `stopwatch` | Stopwatch | distractor | 0.588, 0.822 | 5.0% x 8.9% | [720, 560, 64, 64] |
| `potted_fern` | Potted fern | distractor | 0.043, 0.764 | 7.0% x 25.0% | [10, 460, 90, 180] |
| `coffee_flask` | Coffee flask | distractor | 0.813, 0.528 | 4.7% x 13.9% | [1010, 330, 60, 100] |

Rough zones: performance-room window x 0.31-0.69, y 0.14-0.50; console y 0.62-1.0. The brass bell sits low in the window frame. The violet cassette must be clearly separate from the mixing desk edge. The distinct stand microphone seen inside the performance room is background only; the target microphone is the red boom-stand microphone at upper left.

**Avoid:**

- Any waveform, numbers or text on the display (blank only)
- A second reel, bell, cassette or red microphone in the foreground
- Readable lettering on the on-air sign or notices
- People, reflections of people

**Acceptance criteria:**

- All TARGET objects present exactly once, recognisable at phone size (downscale to 1280x720 and check), fully visible, not overlapped by other objects, not in reflections.
- Each target sits within roughly 4% of frame width of its requested position (tolerance: a hotspot can still be re-measured from the real image).
- No readable text, lettering, numbers, logos or watermarks anywhere; no people.
- Distractor objects are clearly different silhouettes and colours from the targets.
- Lighting reads as moody coastal night or dusk with warm practical lamps; important objects are not lost in shadow.
- Delivered at 3840x2160 (or the highest native size available), opaque, with the original source file kept.
- Console display is a plain dark rectangle suitable for overlay.

#### B3-02 - Inez, neutral

- **File:** `prototype/assets/characters/l03_inez_neutral.png`
- **Purpose:** Suspect bust for Level 3 (replaces inez_standin.svg). Used in dialogue, lineup and interrogation.
- **Scene / character:** Inez, suspect, Level 3
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/reyes.jpg (rendering style), B1-05 rival_neutral.png (palette consistency)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Inez, 36, radio host, sculpted dark waves, plum blazer over a cream top, expressive animated face, an open friendly look.
```

**Avoid:**

- Making Bea look more guilty than Inez or Arun
- Text, name tags with legible letters

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B3-02b - Inez, concerned

- **File:** `prototype/assets/characters/l03_inez_concerned.png`
- **Purpose:** Second expression for mood: alt lines and interrogation.
- **Scene / character:** Inez, suspect, Level 3
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B3-02 approved neutral portrait

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: a worried, slightly hurt look, eyes wide, brows raised. Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Inez, 36, radio host, sculpted dark waves, plum blazer over a cream top, expressive animated face, an open friendly look.
```

**Avoid:**

- Any change other than expression

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B3-03 - Arun, neutral

- **File:** `prototype/assets/characters/l03_arun_neutral.png`
- **Purpose:** Suspect bust for Level 3 (replaces arun_standin.svg). Used in dialogue, lineup and interrogation.
- **Scene / character:** Arun, suspect, Level 3
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/reyes.jpg (rendering style), B1-05 rival_neutral.png (palette consistency)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Arun, 48, sound engineer, salt-and-pepper beard, indigo overshirt, a pen behind one ear, thoughtful steady expression.
```

**Avoid:**

- Making Bea look more guilty than Inez or Arun
- Text, name tags with legible letters

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B3-03b - Arun, uneasy

- **File:** `prototype/assets/characters/l03_arun_uneasy.png`
- **Purpose:** Second expression for mood: alt lines and interrogation.
- **Scene / character:** Arun, suspect, Level 3
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B3-03 approved neutral portrait

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: brow tight, a defensive half-frown, shoulders slightly raised. Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Arun, 48, sound engineer, salt-and-pepper beard, indigo overshirt, a pen behind one ear, thoughtful steady expression.
```

**Avoid:**

- Any change other than expression

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B3-04 - Bea, neutral

- **File:** `prototype/assets/characters/l03_bea_neutral.png`
- **Purpose:** Suspect bust for Level 3 (replaces bea_standin.svg). Used in dialogue, lineup and interrogation.
- **Scene / character:** Bea, suspect, Level 3
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/reyes.jpg (rendering style), B1-05 rival_neutral.png (palette consistency)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Bea, 41, radio producer, cropped auburn hair, moss-green jacket, composed polished expression, a lanyard with a blank badge.
```

**Avoid:**

- Making Bea look more guilty than Inez or Arun
- Text, name tags with legible letters

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B3-04b - Bea, concerned

- **File:** `prototype/assets/characters/l03_bea_concerned.png`
- **Purpose:** Second expression for mood: alt lines and interrogation.
- **Scene / character:** Bea, suspect, Level 3
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B3-04 approved neutral portrait

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: a composed but strained look, small tight smile, eyes a little guarded. Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Bea, 41, radio producer, cropped auburn hair, moss-green jacket, composed polished expression, a lanyard with a blank badge.
```

**Avoid:**

- Any change other than expression

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B3-05 - Bea at the console with Inez and Arun visible on stage

- **File:** `prototype/assets/evidence/l03_console.webp`
- **Purpose:** The staged "studio photograph" insert: Bea alone at the console while the other two suspects are visibly in the performance room at the same moment. Core proof for the case; shown only after the studio photograph is unlocked.
- **Scene / character:** Level 3 evidence still
- **Resolution / aspect:** 1800x1200 / 3:2
- **Background:** opaque
- **Reference image(s) to attach:** B3-01 master, B3-02/03/04 approved portraits

**Prompt (copy-paste):**

```text
Painterly cinematic realism for an original coastal-noir detective game set in a working fishing town. Moody coastal atmosphere, deep navy and teal shadows with readable detail, warm practical lighting (brass lamps, tungsten bulbs, lantern glow), weathered wood, salt-stained metal, wet reflective surfaces, soft rain or sea mist where it fits. Believable scale, crisp focus from foreground to background, no blur, no film grain overlay. Original design only: no existing film, TV, game or book imagery, no brands, no logos. Absolutely no text, lettering, numbers, signs with readable words, watermarks, UI, frames, borders, ribbons, arrows or circles drawn over the picture. Create a single 3:2 documentary-style still from the attached fictional studio and approved character references. Preserve faces, wardrobe, room geometry and object placement. No UI, no timestamps, no printed text, screens blank. Over-the-shoulder view from behind Bea (recognisable by her auburn crop and moss-green jacket) seated at the control console, one hand selecting a file on a blank dark screen; through the large studio window in front of her, Inez at the microphone mid-broadcast (plum blazer) and Arun beside her adjusting her headphone cable (indigo overshirt) are both clearly visible and recognisable, lamp-lit.
```

**Avoid:**

- Anyone else in shot
- Readable screen content
- A staged villain-reveal look (keep it casual and documentary)

**Acceptance criteria:**

- Delivered 3:2 at 1800x1200 or larger, opaque, painterly style matching the approved scene and portraits.
- Faces, wardrobe and room geometry match the approved references; the key observation is unmistakable at phone size.
- No printed timestamps, numbers, letters or UI in the picture (all written data is rendered in-app as HTML/SVG).
- No gore, no weapon, nothing that conflicts with the case facts listed in the request.

#### B3-06 - Studio camera wide view (card background)

- **File:** `prototype/assets/evidence/l03_studio_wide.webp`
- **Purpose:** Wider studio-camera still for the evidence card and as a fallback; the exact stamp is drawn in-app.
- **Scene / character:** Level 3 evidence still
- **Resolution / aspect:** 1800x1200 / 3:2
- **Background:** opaque
- **Reference image(s) to attach:** B3-01 master

**Prompt (copy-paste):**

```text
Painterly cinematic realism for an original coastal-noir detective game set in a working fishing town. Moody coastal atmosphere, deep navy and teal shadows with readable detail, warm practical lighting (brass lamps, tungsten bulbs, lantern glow), weathered wood, salt-stained metal, wet reflective surfaces, soft rain or sea mist where it fits. Believable scale, crisp focus from foreground to background, no blur, no film grain overlay. Original design only: no existing film, TV, game or book imagery, no brands, no logos. Absolutely no text, lettering, numbers, signs with readable words, watermarks, UI, frames, borders, ribbons, arrows or circles drawn over the picture. Create a single 3:2 documentary-style still from the attached fictional studio and approved character references. Preserve faces, wardrobe, room geometry and object placement. No UI, no timestamps, no printed text, screens blank. A wide fixed studio-camera view from the rear corner of the control room toward the glass window: two small figures in the performance room beyond the glass, a seated figure at the console in the foreground seen from behind, warm lamp light, blank display.
```

**Avoid:**

- Timestamp overlay or text
- Wardrobe colours that disagree with the approved portraits

**Acceptance criteria:**

- Delivered 3:2 at 1800x1200 or larger, opaque, painterly style matching the approved scene and portraits.
- Faces, wardrobe and room geometry match the approved references; the key observation is unmistakable at phone size.
- No printed timestamps, numbers, letters or UI in the picture (all written data is rendered in-app as HTML/SVG).
- No gore, no weapon, nothing that conflicts with the case facts listed in the request.

---

## B4 - Level 4: The Glasshouse Alibi (conservatory + packing room, Advanced)

Story: the authentic orchid (one violet petal) is substituted by an all-white lookalike before judging. The plinth orchid in the master scene is the all-white substitute. Two scenes, one case.

#### B4-01 - Level 4 conservatory master

- **File:** `prototype/assets/scenes/l04_conservatory.webp`
- **Purpose:** Scene conservatory for Level 4 "The Glasshouse Alibi" (first of two scenes).
- **Scene / character:** Scene conservatory, Harbour Glasshouse exhibition hall before opening
- **Resolution / aspect:** 3840x2160 (export 1280x720 copy for the app) / 16:9
- **Background:** opaque
- **Reference image(s) to attach:** prototype/assets/scenes/boatshed_scene.jpg (rain light and teal), prototype/assets/scenes/conservatory_standin.svg (layout only)

**Prompt (copy-paste):**

```text
Painterly cinematic realism for an original coastal-noir detective game set in a working fishing town. Moody coastal atmosphere, deep navy and teal shadows with readable detail, warm practical lighting (brass lamps, tungsten bulbs, lantern glow), weathered wood, salt-stained metal, wet reflective surfaces, soft rain or sea mist where it fits. Believable scale, crisp focus from foreground to background, no blur, no film grain overlay. Original design only: no existing film, TV, game or book imagery, no brands, no logos. Absolutely no text, lettering, numbers, signs with readable words, watermarks, UI, frames, borders, ribbons, arrows or circles drawn over the picture. Scene rules: 16:9 landscape full-bleed, straight-on slightly elevated eye level, native 3840x2160. No people, no figures, no reflections of people. Every named object must be recognisable at a glance, fully visible exactly once, clearly separated from its neighbours, inside the middle 90% of the frame and at least 6% of frame width where plausible; do not repeat a named object in a reflection, a poster or a painting. Extra clutter must have clearly different silhouettes from the named objects. Leave a readable visual path across the scene. A glass exhibition house (Victorian-style conservatory with dark iron ribs and crisp glass panels with rain beads) before opening, soft grey garden beyond, one lit central plinth under a warm spotlight. On the plinth, in a clear glass display case, stands a single all-white orchid with NO violet on any petal in a distinctive pot (this is the substitute orchid; it must be pure white). Include exactly one of each target object: the white orchid in its case at centre; a brass inspection loupe on a small left table; a jade-green watering can at lower right; a red wax seal in a small cream dish in the right midground; a small instant photograph (white border, pale blank image area) lying at lower left. Other plants are ferns and moss only. Other clutter with different silhouettes: a fern pot, a hanging basket, a wall thermometer (no numbers), a mist sprayer, seed trays, a hand trowel, plant labels (blank), a glass bell jar, pruning shears, a mossy log. Keep every glass panel edge sharp; no human reflections; no people.
```

**Required object positions** (normalised from the stand-in layout; final hotspots will be re-measured from the actual image, so small drift is fine, missing/duplicated targets are not. Distractors may differ in the final art; targets must each appear exactly once, be recognisable, fully visible, inside the middle 90% of the frame and never in a reflection. Where a stand-in rect sits within 5% of the frame edge, the final art should move that target inward to satisfy the 90% rule; the hotspot is then re-measured):

| id | Name | Role | Centre x, y (0-1) | Size (w x h of frame) | Stand-in rect px (1280x720) |
|---|---|---|---|---|---|
| `white_orchid` | White orchid | TARGET | 0.500, 0.500 | 10.9% x 30.6% | [570, 250, 140, 220] |
| `inspection_loupe` | Brass inspection loupe | TARGET | 0.145, 0.701 | 7.0% x 9.7% | [140, 470, 90, 70] |
| `jade_watering_can` | Jade watering can | TARGET | 0.824, 0.806 | 11.7% x 16.7% | [980, 520, 150, 120] |
| `red_wax_seal` | Red wax seal | TARGET | 0.730, 0.569 | 5.5% x 8.3% | [900, 380, 70, 60] |
| `instant_photograph` | Instant photograph | TARGET | 0.230, 0.889 | 7.0% x 11.1% | [250, 600, 90, 80] |
| `fern_pot` | Fern pot | distractor | 0.059, 0.507 | 8.6% x 23.6% | [20, 280, 110, 170] |
| `hanging_basket` | Hanging basket | distractor | 0.668, 0.194 | 8.6% x 13.9% | [800, 90, 110, 100] |
| `thermometer` | Wall thermometer | distractor | 0.939, 0.292 | 3.4% x 16.7% | [1180, 150, 44, 120] |
| `mist_sprayer` | Mist sprayer | distractor | 0.289, 0.764 | 3.9% x 13.9% | [345, 500, 50, 100] |
| `seed_trays` | Seed trays | distractor | 0.383, 0.896 | 14.1% x 9.7% | [400, 610, 180, 70] |
| `hand_trowel` | Hand trowel | distractor | 0.641, 0.819 | 7.8% x 8.3% | [770, 560, 100, 60] |
| `plant_labels` | Plant labels | distractor | 0.853, 0.618 | 5.0% x 12.5% | [1060, 400, 64, 90] |
| `glass_bell_jar` | Glass bell jar | distractor | 0.242, 0.444 | 7.8% x 19.4% | [260, 250, 100, 140] |
| `pruning_shears` | Pruning shears | distractor | 0.387, 0.743 | 7.0% x 9.7% | [450, 500, 90, 70] |
| `moss_log` | Mossy log | distractor | 0.625, 0.674 | 9.4% x 12.5% | [740, 440, 120, 90] |

The orchid case is centre (x 0.44-0.55). The instant photograph must show a pale blank image area (the real photograph is rendered in-app).

**Avoid:**

- Any violet petal on the plinth orchid
- Orchids elsewhere in the picture
- People or reflections of people
- Readable labels or numbers

**Acceptance criteria:**

- All TARGET objects present exactly once, recognisable at phone size (downscale to 1280x720 and check), fully visible, not overlapped by other objects, not in reflections.
- Each target sits within roughly 4% of frame width of its requested position (tolerance: a hotspot can still be re-measured from the real image).
- No readable text, lettering, numbers, logos or watermarks anywhere; no people.
- Distractor objects are clearly different silhouettes and colours from the targets.
- Lighting reads as moody coastal night or dusk with warm practical lamps; important objects are not lost in shadow.
- Delivered at 3840x2160 (or the highest native size available), opaque, with the original source file kept.
- The plinth orchid is unmistakably all white and is the only orchid.

#### B4-02 - Level 4 packing room master

- **File:** `prototype/assets/scenes/l04_packing_room.webp`
- **Purpose:** Scene packing_room for Level 4 (second scene, next to the conservatory).
- **Scene / character:** Scene packing_room, conservatory packing room
- **Resolution / aspect:** 3840x2160 (export 1280x720 copy for the app) / 16:9
- **Background:** opaque
- **Reference image(s) to attach:** B4-01 approved conservatory master (same rain and iron window design), prototype/assets/scenes/packing_room_standin.svg (layout only)

**Prompt (copy-paste):**

```text
Painterly cinematic realism for an original coastal-noir detective game set in a working fishing town. Moody coastal atmosphere, deep navy and teal shadows with readable detail, warm practical lighting (brass lamps, tungsten bulbs, lantern glow), weathered wood, salt-stained metal, wet reflective surfaces, soft rain or sea mist where it fits. Believable scale, crisp focus from foreground to background, no blur, no film grain overlay. Original design only: no existing film, TV, game or book imagery, no brands, no logos. Absolutely no text, lettering, numbers, signs with readable words, watermarks, UI, frames, borders, ribbons, arrows or circles drawn over the picture. Scene rules: 16:9 landscape full-bleed, straight-on slightly elevated eye level, native 3840x2160. No people, no figures, no reflections of people. Every named object must be recognisable at a glance, fully visible exactly once, clearly separated from its neighbours, inside the middle 90% of the frame and at least 6% of frame width where plausible; do not repeat a named object in a reflection, a poster or a painting. Extra clutter must have clearly different silhouettes from the named objects. Leave a readable visual path across the scene. The conservatory packing room next door, same rain and dark-iron window design, early morning grey light plus one warm lamp. A pine workbench, wooden storage cubbies, an unmarked transport box. Include exactly one of each target object: a turquoise cast-iron seal press on the left-centre of the bench; a cream handover book lying open at the centre of the bench, pages blank ruled lines (no readable text); an orange fabric strap hanging from a hook on the right wall; a blue delivery envelope at lower right on a crate; a single white cotton glove resting on a low stool at left. Other clutter with different silhouettes: an unmarked transport box, a tape roll, a bubble-wrap roll, a kraft paper roll, a ball of string, a label gun, a platform scale, a wall clock (no numerals), storage cubbies, a straw basket. Avoid any other book, glove or envelope and any orchid. No people.
```

**Required object positions** (normalised from the stand-in layout; final hotspots will be re-measured from the actual image, so small drift is fine, missing/duplicated targets are not. Distractors may differ in the final art; targets must each appear exactly once, be recognisable, fully visible, inside the middle 90% of the frame and never in a reflection. Where a stand-in rect sits within 5% of the frame edge, the final art should move that target inward to satisfy the 90% rule; the hotspot is then re-measured):

| id | Name | Role | Centre x, y (0-1) | Size (w x h of frame) | Stand-in rect px (1280x720) |
|---|---|---|---|---|---|
| `turquoise_seal_press` | Turquoise seal press | TARGET | 0.234, 0.660 | 7.8% x 15.3% | [250, 420, 100, 110] |
| `handover_book` | Handover book | TARGET | 0.492, 0.667 | 15.6% x 16.7% | [530, 420, 200, 120] |
| `orange_fabric_strap` | Orange fabric strap | TARGET | 0.910, 0.306 | 5.5% x 27.8% | [1130, 120, 70, 200] |
| `blue_delivery_envelope` | Blue delivery envelope | TARGET | 0.836, 0.840 | 10.9% x 12.5% | [1000, 560, 140, 90] |
| `white_cotton_glove` | White cotton glove | TARGET | 0.113, 0.757 | 7.0% x 12.5% | [100, 500, 90, 90] |
| `transport_box` | Unmarked transport box | distractor | 0.688, 0.514 | 15.6% x 25.0% | [780, 280, 200, 180] |
| `tape_roll` | Tape roll | distractor | 0.336, 0.458 | 4.7% x 8.3% | [400, 300, 60, 60] |
| `bubble_wrap` | Bubble wrap roll | distractor | 0.098, 0.500 | 10.2% x 16.7% | [60, 300, 130, 120] |
| `kraft_paper_roll` | Kraft paper roll | distractor | 0.852, 0.604 | 7.8% x 20.8% | [1040, 360, 100, 150] |
| `string_ball` | Ball of string | distractor | 0.355, 0.826 | 5.5% x 9.7% | [420, 560, 70, 70] |
| `label_gun` | Label gun | distractor | 0.496, 0.847 | 7.0% x 8.3% | [590, 580, 90, 60] |
| `platform_scale` | Platform scale | distractor | 0.652, 0.847 | 11.7% x 13.9% | [760, 560, 150, 100] |
| `wall_clock` | Wall clock | distractor | 0.477, 0.194 | 7.8% x 13.9% | [560, 90, 100, 100] |
| `storage_cubbies` | Storage cubbies | distractor | 0.258, 0.243 | 20.3% x 23.6% | [200, 90, 260, 170] |
| `straw_basket` | Straw basket | distractor | 0.254, 0.882 | 8.6% x 12.5% | [270, 590, 110, 90] |

**Avoid:**

- A second book, glove or envelope
- Orchids or violet flowers
- Readable text, numerals on the clock
- People

**Acceptance criteria:**

- All TARGET objects present exactly once, recognisable at phone size (downscale to 1280x720 and check), fully visible, not overlapped by other objects, not in reflections.
- Each target sits within roughly 4% of frame width of its requested position (tolerance: a hotspot can still be re-measured from the real image).
- No readable text, lettering, numbers, logos or watermarks anywhere; no people.
- Distractor objects are clearly different silhouettes and colours from the targets.
- Lighting reads as moody coastal night or dusk with warm practical lamps; important objects are not lost in shadow.
- Delivered at 3840x2160 (or the highest native size available), opaque, with the original source file kept.
- The handover book is open and flat so its pages can be overlaid in-app.

#### B4-03 - Ada, neutral

- **File:** `prototype/assets/characters/l04_ada_neutral.png`
- **Purpose:** Suspect bust for Level 4 (replaces ada_standin.svg). Used in dialogue, lineup and interrogation.
- **Scene / character:** Ada, suspect, Level 4
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/reyes.jpg (rendering style), B1-05 rival_neutral.png (palette consistency)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Ada, 52, botanist, tied grey curls, olive linen apron over a cream shirt, patient kind expression, soil faintly on the fingers.
```

**Avoid:**

- Making Leon visually suspicious relative to Ada and Tess
- Text, name tags with legible letters

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B4-03b - Ada, concerned

- **File:** `prototype/assets/characters/l04_ada_concerned.png`
- **Purpose:** Second expression for mood: alt lines and interrogation.
- **Scene / character:** Ada, suspect, Level 4
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B4-03 approved neutral portrait

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: a puzzled concerned look, brow knit, lips slightly parted. Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Ada, 52, botanist, tied grey curls, olive linen apron over a cream shirt, patient kind expression, soil faintly on the fingers.
```

**Avoid:**

- Any change other than expression

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B4-04 - Leon, neutral

- **File:** `prototype/assets/characters/l04_leon_neutral.png`
- **Purpose:** Suspect bust for Level 4 (replaces leon_standin.svg). Used in dialogue, lineup and interrogation.
- **Scene / character:** Leon, suspect, Level 4
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/reyes.jpg (rendering style), B1-05 rival_neutral.png (palette consistency)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Leon, 46, conservatory curator, side-parted brown hair, rust-coloured waistcoat over a white shirt with a loosened bow tie, meticulous composed expression.
```

**Avoid:**

- Making Leon visually suspicious relative to Ada and Tess
- Text, name tags with legible letters

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B4-04b - Leon, uneasy

- **File:** `prototype/assets/characters/l04_leon_uneasy.png`
- **Purpose:** Second expression for mood: alt lines and interrogation.
- **Scene / character:** Leon, suspect, Level 4
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B4-04 approved neutral portrait

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: a controlled polite smile that does not reach the eyes, shoulders stiff (not obviously guilty). Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Leon, 46, conservatory curator, side-parted brown hair, rust-coloured waistcoat over a white shirt with a loosened bow tie, meticulous composed expression.
```

**Avoid:**

- Any change other than expression

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B4-05 - Tess, neutral

- **File:** `prototype/assets/characters/l04_tess_neutral.png`
- **Purpose:** Suspect bust for Level 4 (replaces tess_standin.svg). Used in dialogue, lineup and interrogation.
- **Scene / character:** Tess, suspect, Level 4
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** prototype/assets/characters/reyes.jpg (rendering style), B1-05 rival_neutral.png (palette consistency)

**Prompt (copy-paste):**

```text
Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Tess, 29, courier, dark blunt fringe, bright yellow rain shell jacket with the hood down, alert quick-eyed expression.
```

**Avoid:**

- Making Leon visually suspicious relative to Ada and Tess
- Text, name tags with legible letters

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B4-05b - Tess, concerned

- **File:** `prototype/assets/characters/l04_tess_concerned.png`
- **Purpose:** Second expression for mood: alt lines and interrogation.
- **Scene / character:** Tess, suspect, Level 4
- **Resolution / aspect:** 1600x2000 / 4:5
- **Background:** transparent (alpha)
- **Reference image(s) to attach:** B4-05 approved neutral portrait

**Prompt (copy-paste):**

```text
Use the attached approved neutral portrait exactly as the identity: same face, age, hair, clothing, head scale, posture, canvas, lighting and transparency. Change ONLY the facial expression and a small hand or shoulder gesture to match: a defensive worried look, brows high, chin tucked. Create one original fictional adult character for a coastal detective game. Transparent background, vertical 4:5 canvas, 1600x2000 pixels. Semi-realistic painted waist-up cutout, relaxed three-quarter angle facing slightly toward the middle of a dialogue stage. Warm key light from upper left, soft teal rim light from behind right, clear eyes, believable skin and cloth, both shoulders intact, a little empty air above the hair, clean alpha edges around hair and glasses. No frame, no text, no scenery, no vignette, no cast or external shadow, no celebrity resemblance, no other person in the picture. The character: Tess, 29, courier, dark blunt fringe, bright yellow rain shell jacket with the hood down, alert quick-eyed expression.
```

**Avoid:**

- Any change other than expression

**Acceptance criteria:**

- Transparent PNG 1600x2000 (4:5); clean alpha around hair and glasses (test on a dark navy and a light background).
- Both shoulders intact, head not clipped, small margin above the hair; waist-up framing.
- Identity and clothing exactly as described; no text, props with writing, or second person.
- Does not make the culprit visually obvious: the expression and styling must be as neutral or as ambiguous as the other suspects.
- Reads clearly when shown at about 240x300 px in the dialogue stage.

#### B4-06 - Intake photograph: the authentic orchid

- **File:** `prototype/assets/evidence/l04_intake.webp`
- **Purpose:** The intake photograph evidence: the genuine orchid with exactly one violet petal, intact red wax seal on the case, and the undamaged distinctive pot. Reused at small size in the custody puzzle.
- **Scene / character:** Level 4 evidence still
- **Resolution / aspect:** 1800x1200 / 3:2
- **Background:** opaque
- **Reference image(s) to attach:** B4-02 packing room master

**Prompt (copy-paste):**

```text
Painterly cinematic realism for an original coastal-noir detective game set in a working fishing town. Moody coastal atmosphere, deep navy and teal shadows with readable detail, warm practical lighting (brass lamps, tungsten bulbs, lantern glow), weathered wood, salt-stained metal, wet reflective surfaces, soft rain or sea mist where it fits. Believable scale, crisp focus from foreground to background, no blur, no film grain overlay. Original design only: no existing film, TV, game or book imagery, no brands, no logos. Absolutely no text, lettering, numbers, signs with readable words, watermarks, UI, frames, borders, ribbons, arrows or circles drawn over the picture. Create a single 3:2 documentary-style still from the attached fictional locations and approved character references. Preserve faces, wardrobe, room geometry and object placement. No UI, no timestamps, no printed text, screens blank. A white orchid with exactly ONE distinctly violet petal, in a distinctive hand-glazed pot with a blue band and no chips, inside an open travel case lined with straw on the packing-room bench; the case lid beside it carries an intact red wax seal; soft grey window light; no people.
```

**Avoid:**

- More than one violet petal
- Text, labels
- A damaged or generic pot

**Acceptance criteria:**

- Delivered 3:2 at 1800x1200 or larger, opaque, painterly style matching the approved scene and portraits.
- Faces, wardrobe and room geometry match the approved references; the key observation is unmistakable at phone size.
- No printed timestamps, numbers, letters or UI in the picture (all written data is rendered in-app as HTML/SVG).
- No gore, no weapon, nothing that conflicts with the case facts listed in the request.

#### B4-07 - Inspection photograph: all-white lookalike with Leon in the glass

- **File:** `prototype/assets/evidence/l04_inspection.webp`
- **Purpose:** The instant photograph evidence: an all-white orchid in the identical pot on the display plinth, with Leon visible in the reflection of the side glass of the display case. The reflection must be readable at inspection zoom.
- **Scene / character:** Level 4 evidence still
- **Resolution / aspect:** 1800x1200 / 3:2
- **Background:** opaque
- **Reference image(s) to attach:** B4-01 conservatory master, B4-04 Leon portrait, B4-06 intake still (pot identical)

**Prompt (copy-paste):**

```text
Painterly cinematic realism for an original coastal-noir detective game set in a working fishing town. Moody coastal atmosphere, deep navy and teal shadows with readable detail, warm practical lighting (brass lamps, tungsten bulbs, lantern glow), weathered wood, salt-stained metal, wet reflective surfaces, soft rain or sea mist where it fits. Believable scale, crisp focus from foreground to background, no blur, no film grain overlay. Original design only: no existing film, TV, game or book imagery, no brands, no logos. Absolutely no text, lettering, numbers, signs with readable words, watermarks, UI, frames, borders, ribbons, arrows or circles drawn over the picture. Create a single 3:2 documentary-style still from the attached fictional locations and approved character references. Preserve faces, wardrobe, room geometry and object placement. No UI, no timestamps, no printed text, screens blank. The display plinth in the conservatory: a pure white orchid with no violet petal in the identical hand-glazed pot with a blue band; the display case glass is closed; on the side glass pane there is a clear, sharp reflection of Leon (side-parted brown hair, rust waistcoat) standing a few steps away looking at the case; a turquoise display seal is visible on the case latch.
```

**Avoid:**

- A violet petal anywhere
- Leon directly facing the camera (he is visible only in the reflection)
- Other people
- A blurry reflection

**Acceptance criteria:**

- Delivered 3:2 at 1800x1200 or larger, opaque, painterly style matching the approved scene and portraits.
- Faces, wardrobe and room geometry match the approved references; the key observation is unmistakable at phone size.
- No printed timestamps, numbers, letters or UI in the picture (all written data is rendered in-app as HTML/SVG).
- No gore, no weapon, nothing that conflicts with the case facts listed in the request.
