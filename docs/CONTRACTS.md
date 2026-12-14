# Sherlock Holmes — implementation contracts (shared by all workstreams)

Branch: `feat/sherlock-holmes-ai`. App lives in `prototype/` (plain ES modules, no build, no runtime deps).
Server functions live in root `api/` (Vercel Node functions, ESM via root `package.json` `"type":"module"`).
Rules: immutable state, all text via `textContent` (never innerHTML), files < 400 lines where practical,
`node:test` unit tests in `prototype/tests/`. Keep internal IDs (`case01`, `reyes`, `harbour_workshop`, save key
`ashford-bay-proto-v1`) unchanged so old saves load. Player-facing brand: **Sherlock Holmes**. Fictional town:
**North Quay** (police: **North Quay Harbour Division**). Never write "Ashford Bay" in player-facing text.

## 1. Case registry
`prototype/src/data/cases.js` exports:
```js
export const CASES = { case01, case02, case03, case04 };   // keyed by case.id
export const CASE_ORDER = ['case01','case02','case03','case04'];
export const ALL_SCENES = { ...scenes of every case };     // keyed by scene id
```
Case files: `src/data/case01.js` (existing, exports `CASE_01`), `case02.js` (`CASE_02`), `case03.js`, `case04.js`.
Scenes for new cases are exported from the case file as `export const SCENES_02 = {...}` (same shape as `scenes.js`).

### Case object (existing shape + additions)
```
id, number, title, district, difficulty ('Beginner'|'Intermediate'|'Advanced'), setting, tagline,
culpritLabel ('killer'|'thief'|'culprit'), victim {name, job, image, color}  (victim may be an item for thefts)
killerId, weaponId (= key evidence id), killerTraits [2 trait ids], traits {id:{icon,label}},
chapters [{n,title,image,opening[],ending[]}], characters, suspects, evidence, story {intro[], epilogue[]},
tasks [...], wrongArrestLine, arrestQuestion, confession[],
arrestEvidence: [evidenceIds]   // supporting evidence: accusation needs ≥1 of these selected and nothing else
kb: [Fact], challenges: [Challenge], interrogation: { [suspectId]: SuspectProfile }
reward: { unlock: 'timeline'|'compare'|'achievement', label }
```
Suspect extra fields used by interrogation: `ageRange, occupation, background, personality, relation, motive, alibi,
speech` (speech style notes). SuspectProfile: `{ presets:[{id, q, answer, unlock?:{task|evidence}}],
evidenceReactions:{ [evidenceId]: 'authored reaction line' }, withheld:[factIds revealed only via evidence] }`.

### Task types
`scene | talk | puzzle | lab | arrest` (existing) plus:
- `deduction` — AI rival challenge. Fields: `{ id, chapter, type:'deduction', label, requires:[taskIds], cost:{},
  effects:{...}, journal, required: 1 }`. Its challenges are `case.challenges` with `taskId` = this task id.
  Routed to screen `deduction` (`src/screens/rival.js`, `renderRivalScreen`). The arrest task must require it.
- puzzle tasks may set `puzzle.kind`: `'note'` (default, existing swap puzzle) | `'clock'` | `'waveform'` | `'custody'`.
  `src/screens/puzzle.js` delegates non-note kinds to `src/screens/puzzles/index.js` → `PUZZLES[kind](ctx, route, task)`
  which returns `{node, dispose}` and, on success, dispatches `COMPLETE_TASK` then plays `task.dialogue` and
  calls `ctx.toCase()` (same flow as the note puzzle).

### Fact (RAG knowledge base)
```
{ id:'c1_note_signed_e', caseId:'case01', characterIds:['rival','reyes','eli'] /* who may voice it; 'rival' = Rowan */,
  source:'note_restored' /* evidence id or task id */, observation:'The restored note is signed only with the initial E.',
  tags:['note','initial','handwriting'], unlock:{ task:'c1_puzzle_note' } | { evidence:'id' } | null,
  spoiler:false /* true = never sent to a model before the case is solved */ }
```
### Challenge (rival deductions)
```
{ id:'case01_note_inference', caseId, taskId, skillTag:'observation_vs_inference'|'timeline'|'access_vs_action'|
  'correlation'|'contradiction'|'chain_of_evidence', level:1|2|3,
  prompt:'The letter is signed E. Does that prove who wrote it?',
  options:[{id:'a',text,correct:false,why},{id:'b',text,correct:true,why},{id:'c',...}],
  sourceIds:[factIds], requiresFacts:[factIds], explanation:'...' }
```
Every deduction task needs ≥3 challenges spanning levels 1–3 and ≥2 skill tags so retries get a *different* challenge.
Exactly one option is correct. Option text never names an undiscovered suspect or the culprit as proven.

## 2. State v3 (engine owns; others read)
```
{ version:3, profile, resources:{energy,stars,coins,xp},          // global
  activeCase:'case01',
  progress:{ doneTasks, evidence, traits, suspects, weapon, solved, wrongArrests,
             lives:3, failed:false, deductions:[challengeIds solved], mistakes:[skillTags], startedAt },
  sceneTotals, meta,                                               // ACTIVE case slot (existing fields)
  caseSlots:{ [caseId]: { progress, sceneTotals, meta } },         // parked inactive cases
  records:{ [caseId]: { solved, bestScore, bestTimeMs, firstClearClaimed, plays } },
  stats:{ scenes:[{sceneId, ms, wrongTaps, hints}] (last 10), hintsUsed, wrongTaps,
          deductionsCorrect, deductionsWrong, mistakesBySkill:{tag:n}, retries },
  flags:{ tutorialSeen:false } }
```
`ctx.caseData` is a getter returning `CASES[state.activeCase]`; `ctx.scenes` = `ALL_SCENES`.
Reducer actions (new): `SELECT_CASE {caseId}`, `ANSWER_DEDUCTION {taskId, challengeId, correct, skillTag}` (correct →
records deduction, completes task once `required` reached, +deduction XP/coins once; wrong → −1 life, records
mistake), `LOSE_LIFE {reason}`, `RETRY_CHECKPOINT` (lives→3, failed→false, keeps evidence/tasks),
`RESTART_CASE` (fresh slot, rewards never re-granted), `RECORD_SCENE_STATS {sceneId, ms, wrongTaps, hints}`,
`RECORD_HINT`, `SEE_FLAG {flag}`. `ARREST {suspectId, evidenceIds}`: wrong suspect or unsupported evidence → −1 life.
Lives never drop for taps, hints, zoom, network or AI errors. At 0 lives `progress.failed = true` → `failed` screen.

## 3. Screens / routes (file → export → route name)
- `screens/caseSelect.js` → `renderCaseSelect` → `cases`
- `screens/caseFailed.js` → `renderCaseFailed` → `failed`
- `screens/caseComplete.js` → `renderCaseComplete` → `complete`
- `screens/rival.js` → `renderRivalScreen` → `deduction` (route `{name:'deduction', taskId}`)
- `screens/interrogate.js` → `renderInterrogateScreen` → `interrogate` (route `{name:'interrogate', suspectId}`)
- `screens/aiDebug.js` → `renderAiDebug` → `aidebug` (developer RAG demo; opened with `?ai-debug` or Settings)
- `screens/puzzles/index.js` → `PUZZLES`
Every view: `(ctx, route) => ({ node, dispose? })`. After a dispatch that sets `progress.failed`, call
`ctx.toCase()`: the director routes to `failed`.

## 4. AI module (`prototype/src/ai/`, imported by BOTH browser and `api/`; pure, no DOM)
- `retrieval.js` `retrieveFacts(caseData, progress, {query, speaker, limit=5}) → [{fact, score}]` — only unlocked,
  non-spoiler (unless solved) facts of that case, filtered by `characterIds`, ranked by tag/keyword overlap.
- `adaptive.js` `skillProfile(stats, progress) → {tier:'beginner'|'standard'|'advanced', weakSkills:[...], hintLevel}`
- `challenges.js` `eligibleChallenges(caseData, taskId, progress, profile, {exclude}) → [Challenge]` (best-first;
  excludes solved and just-failed ids, prefers weak skills, level by tier) and `pickFallback(...)`.
- `validate.js` `validateRivalOutput(json, {eligibleIds, retrievedIds})`, `validateSuspectOutput(json, {...})` →
  `{ok, value, errors}` (types, ids ⊂ allowed, length caps, banned spoiler terms).
- `client.js` `askRival(payload)`, `askSuspect(payload)` — POST to `/api/rival`, `/api/interrogate` with 8 s timeout,
  de-duplicates in-flight requests, on any failure returns the deterministic offline result with `source:'offline'`.
Responses always carry `{ source:'live'|'offline', model, latencyMs, retrievedIds, validation:{ok,errors}, fallbackReason }`.
UI must label them **Live AI** vs **Offline challenge**. The model never decides correctness, lives, score or unlocks.

## 5. Topbar
Shows hearts (`progress.lives`) whenever the route belongs to an active case (tablet, scene, puzzle, deduction,
interrogate, talk, lab, arrest). Lives are visually distinct from energy/stars/coins/XP.

## 6. File ownership (parallel workstreams — do not edit files you do not own; ask the lead via your report)
- ENGINE: `src/main.js`, `src/store.js`, `src/logic/*`, `src/data/cases.js`, `screens/home.js`, `tablet.js`,
  `tabs.js`, `arrest.js`, `sceneResult.js`, `caseSelect.js`, `caseFailed.js`, `caseComplete.js`, engine tests.
- AI: root `api/**`, root `package.json`, `src/ai/**`, `src/data/case01.js`, `src/data/team.js`, `screens/rival.js`,
  `screens/interrogate.js`, `screens/aiDebug.js`, AI tests.
- CONTENT: `src/data/case02.js`, `case03.js`, `case04.js`, `screens/puzzles/**`, `assets/scenes/*_standin.svg`,
  `assets/characters/*_standin.svg`, `ASSET_REQUESTS.md`, content tests.
- MOBILE UI: `screens/scene.js`, `partner.js`, `puzzle.js`, `profile.js`, `settings.js`, `story.js`, `cutscene.js`,
  `src/ui/**`, `css/**`, `styles.css`, `index.html`, `manifest.webmanifest`, `assets/icon.svg`, `serve.js`, UI tests.
