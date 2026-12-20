# Architecture: Sherlock Holmes

How one AI interaction flows through the system, and where the code lives. Based on the code on branch
`feat/sherlock-holmes-ai`, 14 Dec 2026. Blue = deterministic code, orange dashed = model-generated, green = human,
grey = stored state. **The model generates words only; the engine decides truth.**

## 1. Flow: Trigger, Input, Context, Processing, AI, Output

```mermaid
flowchart LR
  subgraph S1["1 TRIGGER"]
    T1["Player opens Rowan's challenge,<br/>asks a suspect, or shows evidence"]
  end
  subgraph S2["2 INPUT"]
    I1["Frontend: slim progress ids,<br/>play stats, question max 160 chars"]
    I2["Backend: body cap 4 KB, rate limit,<br/>every id checked against own case data"]
  end
  subgraph S3["3 CONTEXT"]
    C1["Adaptive profile:<br/>tier + weak skills"]
    C2["Challenge shortlist: top 3"]
    C3["RAG: unlocked, speaker-allowed,<br/>non-spoiler facts, lexical top 5"]
  end
  subgraph S4["4 PROCESSING"]
    R1["Build prompt: facts + shortlist +<br/>quoted player text + JSON schema"]
  end
  subgraph S5["5 AI"]
    A1["claude-haiku-5.5 via Vercel AI Gateway:<br/>picks a challenge id, writes the line"]
  end
  subgraph S6["6 OUTPUT"]
    O1{"Validate: ids, length, markup,<br/>spoilers, guilt claims"}
    O2["Live AI result"]
    O3["Authored Offline result<br/>+ fallbackReason"]
    O4["Frontend: authored options<br/>+ Live AI / Offline badge"]
    O5["Game engine: right or wrong,<br/>lives, score, unlocks"]
  end
  H1(["Human review before release:<br/>author writes facts, options, answers,<br/>banned terms; dev checks ?ai-debug"])
  H2(["Human confirmation:<br/>player taps Lock in"])
  ST[("Saved state<br/>browser localStorage")]

  T1 --> I1 --> I2
  I2 --> C1 --> C2 --> C3 --> R1 --> A1 --> O1
  O1 -->|pass| O2 --> O4
  O1 -->|fail, timeout, error, no key| O3 --> O4
  O4 --> H2 --> O5 --> ST
  ST -.->|stats feed the next profile| C1
  H1 -.-> C3
  H1 -.-> O1

  classDef det fill:#dbeafe,stroke:#1d4ed8,color:#0f172a;
  classDef ai fill:#ffedd5,stroke:#c2410c,stroke-dasharray:5 3,color:#0f172a;
  classDef human fill:#dcfce7,stroke:#15803d,color:#0f172a;
  classDef store fill:#f3f4f6,stroke:#4b5563,color:#0f172a;
  class T1,I1,I2,C1,C2,C3,R1,O1,O3,O4,O5 det;
  class A1,O2 ai;
  class H1,H2 human;
  class ST store;
```

**Database (21 Dec):** after step 6 every answer is counted in Upstash Redis (live or Offline, latency, tokens,
fallback reason), and step 2's rate limit is shared there; see `AI_LOGIC.md` section 9.

If the browser cannot reach `/api` at all (local `npm start`, no network, 8 s client timeout), the frontend runs the
same pure pipeline locally and shows the authored result marked **Offline**.

## 2. Swimlanes: who does what

```mermaid
sequenceDiagram
  autonumber
  participant P as Player
  participant F as Frontend
  participant G as Game engine
  participant K as Knowledge base
  participant B as Backend api
  participant M as AI model
  participant H as Human review
  participant S as Saved state

  H->>K: Before release: author writes facts, options, answers, spoiler terms
  P->>F: TRIGGER: opens Rowan's deduction challenge
  F->>G: read progress and play stats (ids and counters only)
  F->>K: local shortlist + retrieval (same pure code, kept for fallback)
  F->>B: INPUT: POST api/rival with progress ids, stats, question
  B->>B: size cap, rate limit 20 per minute, id checks
  B->>K: CONTEXT: adaptive profile, shortlist of 3, facts top 5
  B->>B: PROCESSING: build prompt and JSON schema (deterministic)
  rect rgb(255, 237, 213)
    B->>M: AI: prompt with facts, shortlist, quoted player text
    M-->>B: JSON with challengeId, rivalLine, question, sourceIds
  end
  B->>B: validate output, else authored Offline result
  B-->>F: OUTPUT: source, model, latency, retrieved ids, validation, fallbackReason
  F->>F: accept only a challenge id from the local shortlist
  F->>P: Rowan's line, authored options, Live AI or Offline badge
  P->>F: picks an answer and taps Lock in (human confirmation)
  F->>G: ANSWER_DEDUCTION with correct taken from authored data
  G->>S: lives, mistakes, deductions, stats saved
  S-->>G: next call's adaptive profile reads these stats
  F->>B: explain request, Rowan reacts (model words, engine verdict)
  H->>F: Developer opens ?ai-debug to inspect facts, scores, validation
```

## 3. Deterministic or model-generated?

| Step | Lane | Type |
|---|---|---|
| Trigger, input collection, id checks, rate limit | Player, Frontend, Backend | Deterministic |
| Adaptive profile, shortlist, retrieval and scoring | Game engine, Knowledge base | Deterministic |
| Prompt assembly, JSON schema | Backend | Deterministic |
| Choosing a challenge id, Rowan's line, suspect reply, Rowan's reaction | AI model | **Model-generated** |
| Validation and fallback choice | Backend | Deterministic |
| Answer options, correct answer, lives, score, unlocks, saves | Game engine, Saved state | Deterministic |
| Facts, options, banned terms, "Lock in" | Human review | Human |

## 4. Module map

```
api/                              Vercel serverless functions (server only; holds the secrets)
  rival.js                        POST /api/rival: challenge choice and Rowan's reaction
  interrogate.js                  POST /api/interrogate: suspect replies
  _lib/handler.js                 shared flow: method, rate limit, parse, prepare, cache, model, validate, respond
  _lib/model.js                   fetch to AI Gateway (or Anthropic), timeout 7 s, JSON extraction
  _lib/input.js                   strict request validation, text cleaning
  _lib/limits.js, http.js         in-memory rate limiter and LRU cache, body reader, JSON responses

prototype/src/ai/                 pure, no DOM: imported by BOTH browser and api/
  kb.js                           fact visibility (unlock, spoiler, speaker), helpers
  retrieval.js                    lexical ranking (the R in RAG)
  adaptive.js                     skillProfile: tier + weak skills from play history
  challenges.js                   eligible challenges and shortlist
  prompts.js                      system prompts, message builders, JSON schemas
  validate.js                     checks on every model output
  offline.js                      authored fallback answers
  pipeline.js                     prepare -> (model) -> finalize, response envelope
  client.js                       browser calls to /api, 8 s timeout, de-duplication, offline fallback

prototype/src/data/               case01-04.js (story, kb, challenges, interrogation), cases.js, scenes.js, team.js
prototype/src/logic/              pure engine: state, reducer, taskActions (lives, deductions, arrest), campaign, migrate
prototype/src/screens/            rival.js, interrogate.js, aiDebug.js, case screens, scenes, puzzles, arrest, verdict
prototype/src/ui/                 dialogue, camera, icons, sound, modals
prototype/src/store.js, main.js   state store with validated saves, routing between screens
prototype/tests/                  node:test suites (engine, AI, API)
```

## 5. Data and security notes

- Browser stores progress in `localStorage` (save key `ashford-bay-proto-v1`, kept so old saves still load). AI answers and
  suspect transcripts are not saved.
- Only ids and counters of player progress, plus the typed question, are sent to the server. API keys exist only in
  server environment variables.
- The page has a strict Content Security Policy (`connect-src 'self'`), and all text is rendered with `textContent`, so model
  text cannot inject markup.
- Known limit: the server trusts the client's progress ids (see AI_LOGIC.md, section 8).
