# Ashford Bay: Case Files

**A hidden-object detective game set on a foggy harbour.** A fishmonger lies dead on the docks. Search painted crime
scenes for clues, send evidence to the lab, question three suspects, and arrest the one person every clue points to.

### ▶ Play it: **https://ashford-bay-case-files.vercel.app**

Works in any modern browser on phone, tablet or desktop. No install, no sign-up; progress saves on your device.

![Crime scene on desktop](docs/screenshots/desktop-crime-scene.jpg)

| Briefing | Interrogation | Suspects | Scene cleared | Verdict |
|---|---|---|---|---|
| ![Briefing](docs/screenshots/desktop-briefing.jpg) | ![Dialogue on mobile](docs/screenshots/mobile-dialogue.png) | ![Suspect cards](docs/screenshots/mobile-suspects.png) | ![Scene cleared](docs/screenshots/mobile-scene-cleared.png) | ![Verdict](docs/screenshots/mobile-verdict.png) |

## Highlights

- **Two hand-mapped crime scenes** (Harbour Workshop, Boat Shed 7) with 56 findable objects, a combo meter, hints from
  your partner, zoom and pan, and a pause menu that freezes the clock.
- **A fair, solvable mystery.** Every clue is found in play. Two suspects each match one trait; only the killer
  matches both. The autopsy, the lab, the interrogations and the confession all tell one consistent story.
- **Eleven original characters** with painted portraits and a second expression each (alert, proud, annoyed, guilty,
  worried), shown as large busts in visual-novel dialogue.
- **Atmosphere made in code:** an ambient harbour soundtrack and sound effects generated live with the Web Audio API,
  an original line-icon set, and self-hosted fonts. No audio files, no icon fonts, no frameworks.
- **Built for phones first:** tested from a 320 px phone up to a 1920 px desktop, upright and sideways. Big tap
  targets, safe overlapping tap areas, and progress saved automatically on the device.
- **Story beats:** briefing, two chapters with rewards, a puzzle to restore a torn note, two lab analyses, three
  interrogations, a lineup with a double-check, the verdict, and an epilogue that teases the next case.

## How to play

1. Start a case and create your detective (name, look, badge colour).
2. **Search a crime scene:** tap the objects listed at the bottom. Quick finds in a row build a combo. Stuck? Tap your
   partner for a hint.
3. **Follow the next step** in your Case File: examine clues, send evidence to the lab, question suspects. Stars from
   crime scenes pay for these steps.
4. **Arrest the killer:** when you know the weapon and both traits, pick the one suspect who matches everything.

## Run it locally

Needs [Node.js](https://nodejs.org) 22 or newer. There are no dependencies to install.

```bash
cd prototype
npm start        # then open http://127.0.0.1:5173
npm test         # 86 unit tests: scoring, story logic, saves, settings, scene data
```

On Windows you can also double-click `prototype/start-game.bat`.

## Tech

- Plain HTML, CSS and JavaScript modules: no build step and no runtime dependencies.
- Pure, immutable game logic (`prototype/src/logic/`) covered by `node:test` unit tests.
- Strict Content Security Policy; all text goes through `textContent` (no `innerHTML`), so game data cannot inject markup.
- Deployed as a static site on Vercel (`vercel.json`).

## Project structure

```
prototype/              the game (this folder is what gets deployed)
  index.html, styles.css, css/   page and styles (css/polish.css = the art-direction layer)
  src/main.js           start-up, screen switching, saving, loading screen, music
  src/data/             the case story (case01.js), characters (team.js), crime scenes + hotspots (scenes.js)
  src/logic/            pure game rules: scoring, case progress, puzzle, settings
  src/screens/          title, profile, case file, crime scene, puzzle, lab, talks, arrest, verdict
  src/ui/               dialogue, icons, music, sound effects, cards, modals
  assets/               scenes, character portraits, evidence pictures, fonts
  tests/                unit tests
images/PROMPTS.md       the prompts used to create the crime-scene art
0*_*.md                 design documents (genre analysis, game design, assets, AI systems, roadmap)
```

## Credits

Ashford Bay: Case Files is an original game; all characters, places and stories are fictional. It is inspired by the
hidden-object detective genre but copies no other game's characters, story, names or art.

- Crime scenes and character portraits: created for this game with AI image generation (ElevenLabs), from our own
  art direction (see `images/PROMPTS.md`).
- Fonts: Oswald, Barlow and Special Elite, under the SIL Open Font License.
- Icons, music and sound effects: made in code for this game.
