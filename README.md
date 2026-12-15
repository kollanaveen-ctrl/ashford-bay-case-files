# Sherlock Holmes

**A mobile detective game with an AI rival.** In the fictional harbour town of North Quay you search painted crime
scenes, send evidence to the lab, question suspects and prove who did it. An AI rival investigator, Rowan Vale,
tests your reasoning along the way. Wrong deductions cost one of your three lives.

Built for the Mesa School of Business AI Hackathon (theme: "Build a playable game with AI at its core").

- Live URL: https://ashford-bay-case-files.vercel.app/
- Branch: `main` (production; work happens on `feat/sherlock-holmes-ai` and is merged in)
- Status as of 15 Dec 2026: see "Testing" below for the real numbers. Live AI was verified on 14 Dec 2026: first on the Vercel preview (8 of 8 calls answered live, 1.4 to 3.8 s each; the validator blocked one reply that claimed guilt too early and the game used the authored fallback), then in production. Production runs on OpenRouter free models (`OPENROUTER_API_KEY`). The unit tests mock the model.

## Overview

The game decides the truth; the AI only acts. Every clue, every correct answer, every life and every score comes from
authored game data and a plain, tested game engine. The language model does two jobs inside those walls:

1. **Rowan Vale (AI rival)** picks which deduction challenge to put to you, in their own voice, and reacts to your answer.
2. **Suspects** answer your free-typed questions and react to evidence you show them.

Both jobs are grounded by a small retrieval step (RAG) that gives the model only the facts you have already discovered.
If the AI is unavailable, slow, or says something the game does not accept, the game uses authored text and labels it
**Offline**. The game never breaks and never costs you a life because of an AI problem.

## Features

- **Four cases (levels)**, played in order; each unlocks when the previous one is solved:

  | # | Case | Place | Difficulty | Puzzle |
  |---|------|-------|------------|--------|
  | 1 | Hook, Line and Sinker | Harbour Docks | Beginner | Restore a torn note |
  | 2 | The Last Crossing | Pier 4 Ferry Terminal | Intermediate | Set the office clock right |
  | 3 | The Silent Broadcast | Gull Point Radio | Advanced | Rebuild the appeal recording (waveform) |
  | 4 | The Glasshouse Alibi | North Quay Glasshouse | Advanced | Rebuild the chain of custody |

  Case data for all four is in the code and passes the tests. Cases 1 and 2 have painted art (scenes, suspects,
  evidence stills), and so does Rowan Vale; cases 3 and 4 still use **stand-in art** (`*_standin.svg`).
- **AI rival (Rowan Vale):** deduction challenges that train six reasoning skills: observation vs inference, timeline,
  access vs action, correlation, contradiction, chain of evidence. 23 authored challenges across the four cases.
- **Adaptive difficulty:** the game tracks how you play (deduction accuracy, wrong taps, hints, retries, lives left) and
  picks a challenge level and topic to match. A retry after a mistake always gives a different challenge, and a
  struggling player gets a spare partner hint in each crime scene (it never adds to the score).
- **AI interrogation:** quick authored questions, free-typed questions (160 characters), presenting evidence, and
  "Challenge inconsistency" when a suspect's story contradicts the evidence. Questioning is optional and never costs a life.
- **Three lives and checkpoints:** a wrong deduction or a wrong/unsupported arrest costs a life; at zero you can retry
  from the checkpoint (evidence kept) or restart the case.
- **Evidence-backed accusation:** you must pick the right suspect and the supporting evidence.
- **Developer view `?ai-debug`:** shows the retrieved facts and scores, the player profile, the model, latency,
  validation result, fallback reason and raw response. Built for the viva demo.
- **Honest labels:** every AI answer shows **Live AI** or **Offline**.
- Search-and-find crime scenes, partner hints, scoring, stars, coins, XP and ranks, saved on the device.
- Mobile: pinch/pan camera, landscape side panel, Android phones open the search full screen in landscape (iPhone keeps
  portrait with a rotate tip), 44px minimum touch targets checked on 11 viewports.

## Tech stack

- **Frontend:** plain HTML, CSS and JavaScript modules (`prototype/`). No build step, no runtime dependencies.
- **Game engine:** pure, immutable reducers (`prototype/src/logic/`).
- **AI layer:** pure shared modules (`prototype/src/ai/`) imported by both the browser and the server.
- **Backend:** two Vercel Node functions, `api/rival.js` and `api/interrogate.js` (ESM, no SDK, plain `fetch`).
- **Model:** `anthropic/claude-haiku-5.5` through the Vercel AI Gateway (direct Anthropic API is an optional fallback).
- **Hosting:** Vercel (`vercel.json`: static site from `prototype/`, functions from root `api/`).
- **Tests:** Node's built-in test runner (`node:test`).

## Local setup

Needs [Node.js](https://nodejs.org) 22 or newer (tested with v24.19.0). There are no dependencies to install.

```bash
cd prototype
npm start        # open http://127.0.0.1:5173
```

On Windows you can also double-click `prototype/start-game.bat`.

`npm start` serves only the game. Requests to `/api/*` answer 404 on purpose, so the game runs in **Offline** mode
(authored challenges and suspect answers). To try **live AI** locally, run the whole project (static files plus `api/`)
with the Vercel CLI from the repository root and provide a key:

```bash
npm i -g vercel
vercel dev       # needs one of the environment variables below
```

If `vercel dev` does not serve `/api` on your machine, push a branch and use its Vercel preview deployment instead: that
is where live AI was verified.

Open `http://127.0.0.1:5173/?ai-debug` (or Settings, "AI developer view") for the RAG demo screen.

### Environment variables (server only)

Set them in **Vercel, Project, Settings, Environment Variables** (and for local `vercel dev`, in your shell or
`.env.local`, which is git-ignored). Never put a key in the browser code.

| Variable | Purpose |
|----------|---------|
| `AI_GATEWAY_API_KEY` | Vercel AI Gateway key. Checked first. |
| `VERCEL_OIDC_TOKEN` | Alternative to the key; Vercel provides it on deployments and via `vercel env pull`. |
| `ANTHROPIC_API_KEY` | Optional direct Anthropic fallback (`ANTHROPIC_MODEL` overrides its model, default `claude-haiku-5-5`). |
| `AI_MODEL` | Optional. Overrides the Gateway model. Default `anthropic/claude-haiku-5.5`. |
| `OPENROUTER_API_KEY` | Free alternative: an [OpenRouter](https://openrouter.ai/keys) key. Uses free models (`meta/muse-ember-1.1:free`, falling back to other free models). Free models are rate-limited and some providers may log prompts; prompts hold only case facts and the player's typed question. |
| `OPENROUTER_MODEL` | Optional. Overrides the OpenRouter model. |

With none of these set the functions still answer, with the authored **Offline** result (`fallbackReason: no_credentials`).

## Deployment

Pushing the branch creates a Vercel preview deployment. `vercel.json` publishes `prototype/` as the static site, adds
security headers, and Vercel turns the root `api/` folder into serverless functions. Production is only promoted
with the owner's approval.

## Testing

```bash
cd prototype
npm test           # node --test "tests/**/*.test.js"
npm run coverage   # same, with a coverage report for src/**
```

Result on 14 Dec 2026 (Node v24.19.0, commit `6967b2d` plus uncommitted working changes):

- `npm test`: **261 tests, 261 passed, 0 failed** (27 test files, about 8 s, 15 Dec 2026).
- `npm run coverage` (`src/**`): **87.66% lines, 88.30% branches, 88.26% functions** (261 tests, 15 Dec 2026). The AI modules in
  `src/ai/` are at 97 to 100% lines. Files that no test imports (for example the screens `rival.js`, `interrogate.js`, `aiDebug.js`, `scene.js`,
  and `main.js`) do not appear in that report, so the headline number does not cover them.
- Server code `api/**` (measured separately on 14 Dec): 96.67% lines, 78.31% branches.
- All model calls in these tests are **mocked**. The real model was checked by hand: live AI was verified on 14 Dec 2026: first on the Vercel preview (8 of 8 calls answered live, 1.4 to 3.8 s each; the validator blocked one reply that claimed guilt too early and the game used the authored fallback), then in production. Production runs on OpenRouter free models (`OPENROUTER_API_KEY`).

## AI architecture (summary)

```
Player action -> slim progress + question -> /api (re-checks every id against its own case data)
  -> adaptive profile -> shortlist of 3 challenges -> RAG: unlocked, speaker-allowed, non-spoiler facts (top 5)
  -> prompt (facts + shortlist + quoted player text) -> claude-haiku-5.5 (JSON schema output)
  -> validation (ids, length, markup, spoilers, guilt claims) -> Live AI result, or authored Offline result
  -> client shows authored options; the ENGINE decides right/wrong, lives, score, unlocks
```

Details: [AI_LOGIC.md](AI_LOGIC.md) (model, prompts, RAG, controls, tests), [ARCHITECTURE.md](ARCHITECTURE.md)
(diagram and module map), [docs/CONTRACTS.md](docs/CONTRACTS.md) (interfaces between modules).

## Project structure

```
api/                    Vercel functions: rival.js, interrogate.js, _lib/ (handler, model call, input checks, limits)
prototype/              the game (this folder is what gets deployed)
  index.html, styles.css, css/   page and styles
  src/main.js           start-up, routing between screens, saving
  src/ai/               RAG and AI logic: kb, retrieval, adaptive, challenges, prompts, validate, offline, pipeline, client
  src/data/             case01-04.js (story, facts, challenges, interrogation profiles), cases.js, scenes.js, team.js
  src/logic/            pure game rules: state, reducer, lives, scoring, campaign, save migration
  src/screens/          home, case file, scenes, puzzles, rival.js, interrogate.js, aiDebug.js, arrest, verdict
  src/ui/               dialogue, camera, icons, sound, modals
  assets/               scenes, character portraits, evidence pictures, fonts
  tests/                node:test unit and API tests
docs/CONTRACTS.md       shared interface contracts
01_..05_*.md            original design documents (see note below)
AI_LOGIC.md, ARCHITECTURE.md, REFLECTION_TEMPLATE.md, LOOM_WALKTHROUGH.md, VIVA_PREPARATION.md, USER_TESTING_LOG.md
TASKS.md                task tracker
```

Note: `04_AI_SYSTEMS.md` is the original design written before the AI was built. Where it differs from the code
(for example it proposed a larger model and a different reply format), **AI_LOGIC.md describes what was actually built**.

## Credits

Sherlock Holmes is an original game made for a hackathon. The characters, places and stories (North Quay, Rowan Vale,
Det. Marco Reyes, the suspects and so on) are original and fictional. It is inspired by the hidden-object detective genre
but copies no other game's characters, story, names or art.

- Case 1 crime scenes and character portraits: created for this game with AI image generation (ElevenLabs) from our own
  prompts (`images/PROMPTS.md`).
- Cases 2 to 4 scenes, evidence and suspect pictures, and Rowan Vale's portrait: **stand-in drawings** (`*_standin.svg`),
  clearly placeholders, listed in `ASSET_REQUESTS.md`.
- Fonts: Oswald, Barlow and Special Elite, under the SIL Open Font License.
- Icons, music and sound effects: made in code for this game.
- AI model: Anthropic Claude Haiku 5.5 via the Vercel AI Gateway, used at runtime for Rowan and suspect dialogue.
