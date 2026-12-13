# Ashford Bay: Case Files (playable prototype)

Phase 1 of `../05_ROADMAP.md`: one small case, playable start to finish in the browser.
The crime scenes are **painted pictures made for this game** (moody lighting, clutter, police tape, evidence markers).
The things to find are objects drawn in each picture, made clickable with invisible areas ("hotspots"). See `assets/CREDITS.md`.
Characters are still emoji placeholders.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer. No `npm install` is needed: there are no dependencies.

**Easiest (Windows):** double-click **`start-game.bat`** in this folder. It starts the game and opens your browser.
Keep the black window open while you play; closing it stops the game.

Or from a terminal:

```
cd prototype
npm start
```

Then open **http://127.0.0.1:5173** in your browser. (Opening `index.html` directly from the folder won't work; browsers block modules on `file://` pages.)

## Run the tests

```
npm test          # 48 unit tests: scoring, puzzle, case logic, state, saves, and scene/hotspot data
npm run coverage  # same, with a coverage report
```

## What's in the case: "Hook, Line and Sinker"

| Chapter | Steps |
|---|---|
| 1. Catch of the Day | Search the Harbour Workshop → talk to Nora Vance → piece together the torn note → autopsy (weapon: iron bar + 1st killer trait) |
| 2. Low Tide | Search Boat Shed 7 → question Eli Brandt → analyze the bloody life ring (2nd trait) → ask Sally Quinn about her boat → **arrest** → verdict |

### How the game flows (organised like the genre's classics)

Title screen → **create your detective** (name, look, badge colour) → **Captain's briefing** → **chapter title card** →
the **Case File tablet** (bottom tabs: Case · Scenes · Evidence · Suspects · Team; the *next step* is always at the top) →
**choose a partner** (partners give hints) → **crime scene** → "Scene Cleared!" (score, time bonus, hint bonus, stars, coins, XP) →
partner talks it over → puzzles / lab / interrogations → **chapter complete** card with rewards → **arrest** (Captain double-checks,
"PUT UNDER ARREST!") → **verdict** → **epilogue** teasing the next case.

### Characters (all original)

Det. Marco Reyes (your partner) · Dr. Oskar Lind (coroner) · Dr. Priya Anand (lab) · "Byte" Tanaka (tech) · Captain Helen Brooks (chief) ·
suspects Nora Vance, Eli Brandt, Sally Quinn · Judge Okafor. Partners unlock as you meet them in the story.

### Made for phones

Bottom tab bar and big buttons (44px+), crime-scene **zoom (＋/－) and drag to look around**, **full screen** button,
"turn your phone sideways" tip, bigger tap areas for tiny objects, vibration, and **Add to Home Screen** support (web app manifest).

### Options (⚙️ Settings)

Text speed · auto-advance dialogue · text size · sound effects · volume · vibration · relaxed mode (no wrong-tap penalty) ·
show/hide timer · partner tips on/off (and show them again) · confirm before arresting · reduce motion · edit your detective ·
restart the case · delete all saved data. Settings are saved separately from progress.

## Add a new crime scene

1. Make a cluttered 1280×720 picture in the same style (prompts in `../images/PROMPTS.md`, rules in `assets/CREDITS.md`) and save it in `assets/scenes/`.
2. Add a scene to `src/data/scenes.js` with its `image`, `width`, `height` and an empty `objects` list (plus a `credit` only if someone else made the art).
3. Open the game with **`http://127.0.0.1:5173/?hotspots`**. Every click in a scene then shows its coordinates, and existing clickable areas are outlined.
4. For each object, add `o('id', 'Name shown to player', [x, y, width, height])`. Give one object several rectangles if it appears more than once (e.g. two life rings).
5. Run `npm test`. It checks that every area is inside the picture and that every story clue can be found.

## Code map

```
index.html, styles.css   page + all styling
serve.js                 tiny local web server (npm start)
src/main.js              starts the game, loads/saves progress, switches screens
src/store.js             state store + save-file validation
src/logic/               pure game rules (fully unit-tested, no browser needed)
  scoring.js  targets.js  puzzle.js  caseLogic.js  reducer.js
src/data/                the case story (case01.js) and crime scenes + hotspots (scenes.js)
assets/scenes/           crime-scene pictures (see assets/CREDITS.md)
src/ui/                  DOM helpers, dialogue box, top bar
src/screens/             board, crime scene (+ result), puzzle, talk/lab/verdict, arrest
tests/                   node:test unit tests
```

## Next (Phase 2)

Replace the scripted talks in `src/screens/story.js` with the Claude-powered suspects from `../04_AI_SYSTEMS.md`,
through a small server that keeps the API key off the player's machine.
