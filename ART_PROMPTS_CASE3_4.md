# Art prompts for Case 3 and Case 4 (ChatGPT image generation)

Short, paste-ready versions of the B3/B4 entries in ASSET_REQUESTS.md, adapted to ChatGPT:
landscape 3:2 output (cropped to 16:9 in the pipeline), solid backgrounds instead of transparency.

## How to use

1. Start one ChatGPT chat per case so the style stays consistent.
2. In the first message, attach a style reference from this repo:
   - scenes: `prototype/assets/scenes/ferry_office_scene.jpg`
   - portraits: `prototype/assets/characters/mira.jpg`
   Say: "Match the painting style of this image."
3. Generate in this order: scene, then neutral portraits, then expressions (attach the approved neutral portrait), then evidence stills.
4. Save each image with the exact filename listed into `game/images/case3/` or `game/images/case4/`. PNG or JPG are both fine.
5. Check each image before saving: every listed object appears exactly once, no people in scenes, no readable text anywhere.

Scenes are cropped top and bottom to 16:9, so nothing important may sit in the top or bottom 8% of the picture.

**Total: 18 images.** Must-have: the 3 scenes and 6 neutral portraits. Nice-to-have: the 6 expressions and 3 evidence photos. Small object cards (reel, cassette, bell, loupe, seal...) are cropped from the scene art, so they need no separate image.

---

## CASE 3 - The Silent Broadcast

### 3-1 Scene: radio studio -> `c3_scene_radio_studio.png`

```text
Landscape painting, 3:2, for an original coastal-noir detective hidden-object game. Painterly cinematic realism, moody dusk, deep navy and teal shadows, warm tungsten lamp light, crisp focus everywhere, no blur. Straight-on, slightly elevated eye-level view. NO people, no figures, no reflections of people. NO text, letters, numbers, logos or watermarks anywhere.

A small local coastal radio station control room at dusk, empty. Acoustic cork rear wall. A large glass window in the upper middle looks into an empty performance room with a lit stand microphone far inside and teal dusk light beyond. A control console runs across the lower third with faders and a dark display screen that is completely blank.

Include EXACTLY ONE of each of these hidden objects, each clearly visible, separate from its neighbours, not cut off by the edges:
- a loose silver recording reel on a small table, left side, middle height
- a cream cue card with blank ruled lines, lying on the console, centre
- mustard-yellow over-ear headphones hanging on a hook, right side, upper area
- a red broadcast microphone on a boom arm, upper left
- a small brass bell sitting on the sill of the glass window, centre
- a cobalt-blue ceramic mug, lower right
- a violet audio cassette lying on the console right of centre, clearly apart from the desk edge
- a coil of white cable on a wooden stool, lower left

Background clutter with clearly different shapes and colours: an on-air light box (blank, no words), a cork board with blank pinned notes, a rack of tape boxes, a desk lamp, a monitor speaker at the far right, mixing faders, a clipboard with a blank sheet, a round pop filter, a spiral notebook, a stopwatch, a potted fern at the far left, a steel coffee flask.
Do not draw a second reel, bell, cassette, mug or red microphone anywhere. Keep everything important away from the top and bottom edges.
```

### 3-2 Inez, neutral -> `c3_inez.png`

```text
Painted semi-realistic waist-up portrait of an original fictional adult character for a coastal detective game. Vertical 4:5. Solid flat dark teal background, no scenery, no vignette, no frame, no text. Three-quarter angle, facing slightly to the left. Warm key light from upper left, soft teal rim light from behind right. Both shoulders fully visible, some empty space above the hair. No resemblance to any real person.
Inez, 36, radio host. Sculpted dark wavy hair, plum blazer over a cream top, expressive animated face, an open friendly look.
```

### 3-3 Arun, neutral -> `c3_arun.png`

```text
Painted semi-realistic waist-up portrait of an original fictional adult character for a coastal detective game. Vertical 4:5. Solid flat dark teal background, no scenery, no vignette, no frame, no text. Three-quarter angle, facing slightly to the left. Warm key light from upper left, soft teal rim light from behind right. Both shoulders fully visible, some empty space above the hair. No resemblance to any real person.
Arun, 48, sound engineer. Salt-and-pepper beard, indigo overshirt, a pen tucked behind one ear, thoughtful steady expression.
```

### 3-4 Bea, neutral -> `c3_bea.png`

```text
Painted semi-realistic waist-up portrait of an original fictional adult character for a coastal detective game. Vertical 4:5. Solid flat dark teal background, no scenery, no vignette, no frame, no text. Three-quarter angle, facing slightly to the left. Warm key light from upper left, soft teal rim light from behind right. Both shoulders fully visible, some empty space above the hair. No resemblance to any real person.
Bea, 41, radio producer. Cropped auburn hair, moss-green jacket, a lanyard with a blank badge, composed polished expression. She must look as calm and ordinary as the other characters, not suspicious.
```

### Expressions (attach the approved neutral portrait each time)

Start each one with:
`Use the attached portrait as the exact same person: same face, hair, clothes, framing, lighting and dark teal background. Change ONLY the facial expression:`

| File | End the prompt with |
|---|---|
| `c3_inez_concerned.png` | a worried, slightly hurt look, eyes wide, brows raised. |
| `c3_arun_uneasy.png` | brow tight, a defensive half-frown, shoulders slightly raised. |
| `c3_bea_concerned.png` | composed but strained, a small tight smile, eyes a little guarded. Not obviously guilty. |

### 3-5 Evidence: studio photograph -> `c3_studio_photo.png`

Attach the approved scene and all three portraits.

```text
Landscape 3:2 documentary-style still in the same painterly style as the attached studio and characters. NO text, numbers, timestamps or interface anywhere; all screens blank.
An over-the-shoulder view from behind Bea (auburn cropped hair, moss-green jacket) seated at the radio control console, one hand resting on the console beside a blank dark screen. Through the large studio window in front of her, in the lamp-lit performance room: Inez (plum blazer) at the microphone mid-broadcast, Arun (indigo overshirt, salt-and-pepper beard) beside her adjusting a headphone cable, and three or four choir singers behind them. Inez and Arun must be clearly recognisable. Casual and documentary, not dramatic.
```

---

## CASE 4 - The Glasshouse Alibi

### 4-1 Scene: conservatory -> `c4_scene_conservatory.png`

```text
Landscape painting, 3:2, for an original coastal-noir detective hidden-object game. Painterly cinematic realism, moody grey rainy morning, deep navy and teal shadows, warm spotlight, crisp focus everywhere, no blur. Straight-on, slightly elevated eye-level view. NO people, no figures, no reflections of people. NO text, letters, numbers, logos or watermarks anywhere.

A Victorian-style glass exhibition house with dark iron ribs and glass panels beaded with rain, before opening, soft grey garden beyond. In the exact centre, one lit plinth under a warm spotlight holds a clear glass display case containing a single PURE WHITE orchid (no violet or purple on any petal) in a hand-glazed pot with a blue band.

Include EXACTLY ONE of each of these hidden objects, each clearly visible, separate from its neighbours, not cut off by the edges:
- the white orchid in its glass case, centre
- a brass inspection loupe on a small table, left, lower-middle
- a jade-green watering can, lower right
- a broken red wax seal in a small cream dish, right of centre, middle height
- a small instant photograph with a white border and a pale blank picture area, lying on the floor or a low shelf, lower left

Background clutter with clearly different shapes: a fern in a pot at the far left, a hanging basket upper right, a wall thermometer with no numbers at the far right, a mist sprayer bottle, stacked seed trays, a hand trowel, blank plant labels, a glass bell jar left of centre, pruning shears, a mossy log.
The only flowering plant is the white orchid; other plants are ferns and moss. Keep everything important away from the top and bottom edges.
```

### 4-2 Scene: packing room -> `c4_scene_packing_room.png`

Attach the approved conservatory scene so the windows match.

```text
Landscape painting, 3:2, same painterly style and same rainy dark-iron windows as the attached conservatory. Moody grey early-morning light plus one warm lamp, deep navy and teal shadows, crisp focus. Straight-on, slightly elevated eye-level view. NO people, no figures, no reflections of people. NO text, letters, numbers, logos or watermarks anywhere.

The conservatory packing room: a pine workbench across the middle, wooden storage cubbies on the wall upper left, an unmarked wooden transport box right of centre.

Include EXACTLY ONE of each of these hidden objects, each clearly visible, separate from its neighbours, not cut off by the edges:
- a turquoise cast-iron seal press, on the bench, left of centre
- a cream handover book lying open and flat at the centre of the bench, pages with blank ruled lines only
- an orange fabric strap hanging from a hook on the right wall, upper right
- a blue delivery envelope on a crate, lower right
- a single white cotton glove on a low stool, lower left

Background clutter with clearly different shapes: a roll of packing tape, a bubble-wrap roll at the left, a tall kraft paper roll at the right, a ball of string, a label gun, a platform scale, a round wall clock with no numerals at top centre, the storage cubbies, a straw basket.
No other book, glove or envelope. No flowers. Keep everything important away from the top and bottom edges.
```

### 4-3 Ada, neutral -> `c4_ada.png`

```text
Painted semi-realistic waist-up portrait of an original fictional adult character for a coastal detective game. Vertical 4:5. Solid flat dark teal background, no scenery, no vignette, no frame, no text. Three-quarter angle, facing slightly to the left. Warm key light from upper left, soft teal rim light from behind right. Both shoulders fully visible, some empty space above the hair. No resemblance to any real person.
Ada, 52, botanist. Grey curly hair tied back, olive linen apron over a cream shirt, a faint trace of soil on her fingers, patient kind expression.
```

### 4-4 Leon, neutral -> `c4_leon.png`

```text
Painted semi-realistic waist-up portrait of an original fictional adult character for a coastal detective game. Vertical 4:5. Solid flat dark teal background, no scenery, no vignette, no frame, no text. Three-quarter angle, facing slightly to the left. Warm key light from upper left, soft teal rim light from behind right. Both shoulders fully visible, some empty space above the hair. No resemblance to any real person.
Leon, 46, conservatory curator. Side-parted brown hair, rust-coloured waistcoat over a white shirt with a loosened bow tie, a lanyard with a blank badge, meticulous composed expression. He must look as calm and ordinary as the other characters, not suspicious.
```

### 4-5 Tess, neutral -> `c4_tess.png`

```text
Painted semi-realistic waist-up portrait of an original fictional adult character for a coastal detective game. Vertical 4:5. Solid flat dark teal background, no scenery, no vignette, no frame, no text. Three-quarter angle, facing slightly to the left. Warm key light from upper left, soft teal rim light from behind right. Both shoulders fully visible, some empty space above the hair. No resemblance to any real person.
Tess, 29, courier. Dark hair with a blunt fringe, bright yellow rain shell jacket with the hood down, alert quick-eyed expression.
```

### Expressions (attach the approved neutral portrait each time)

Start each one with:
`Use the attached portrait as the exact same person: same face, hair, clothes, framing, lighting and dark teal background. Change ONLY the facial expression:`

| File | End the prompt with |
|---|---|
| `c4_ada_concerned.png` | a puzzled concerned look, brow knit, lips slightly parted. |
| `c4_leon_uneasy.png` | a controlled polite smile that does not reach the eyes, shoulders a little stiff. Not obviously guilty. |
| `c4_tess_concerned.png` | a defensive worried look, brows high, chin tucked. |

### 4-6 Evidence: intake photograph (the real orchid) -> `c4_intake_photo.png`

Attach the approved packing-room scene.

```text
Landscape 3:2 documentary-style still in the same painterly style as the attached packing room. NO text, labels, numbers or timestamps anywhere. No people.
On the pine workbench, an open travel case lined with straw holds a white orchid with EXACTLY ONE distinctly violet petal (all other petals pure white), in a hand-glazed pot with a blue band and no chips. The case lid lies beside it with an intact red wax seal. Soft grey window light. The single violet petal must be obvious at small size.
```

### 4-7 Evidence: instant photograph (the fake, with Leon in the glass) -> `c4_inspection_photo.png`

Attach the approved conservatory scene, the Leon portrait and the intake photograph (so the pot matches).

```text
Landscape 3:2 documentary-style still in the same painterly style as the attached conservatory. NO text, labels, numbers or timestamps anywhere.
Close view of the display plinth: a PURE WHITE orchid with no violet petal, in the identical hand-glazed pot with a blue band, inside the closed glass display case. A small turquoise seal sits on the case latch. On the side glass pane there is a clear, sharp reflection of Leon (side-parted brown hair, rust waistcoat, loosened bow tie, lanyard) standing a few steps away inside the glasshouse, looking at the case. Leon appears ONLY as a reflection, never directly. No other people.
```
