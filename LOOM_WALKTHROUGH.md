# Loom walkthrough: shot list

Target length about 6.5 minutes (check the brief for any maximum and trim the architecture or testing shots if needed).
Record on a phone-sized browser window for the game shots, and a desktop window for the code and document shots.
Everything you say must be something you have actually seen working on screen in this recording.

## Before you press record

- [ ] Use the live URL https://ashford-bay-case-files.vercel.app/ (it has the Sherlock Holmes build and live AI).
- [ ] Confirm **Live AI** appears at least once. If it does not, record the **Offline** path and say so plainly.
      (14 Dec check: 8 of 8 calls came back Live AI in 1.4 to 3.8 s; free models can be slow or busy, so retry once before
      falling back to the Offline path.)
- [ ] Clear site data so you start fresh; have a second saved checkpoint ready (evidence collected up to Rowan's challenge) to save time.
- [ ] Close notifications. Have `/?ai-debug`, `ARCHITECTURE.md`, `USER_TESTING_LOG.md` and a terminal in `prototype/` ready in tabs.

## Shot list

| Time | Shot | Say (in plain words) | Show |
|---|---|---|---|
| 0:00-0:30 | **Intro** | Name, course, the game: "Sherlock Holmes, a mobile detective game set in North Quay. The AI is the rival and the suspects. The game engine decides the truth; the AI only acts." | Title screen, case select with the 4 cases |
| 0:30-1:30 | **Core gameplay** | "Search the crime scene, collect evidence, restore the note, send items to the lab. I have three lives." | Create detective, find objects, pinch/zoom, restore the note puzzle, hearts in the top bar |
| 1:30-2:30 | **AI opponent (Rowan Vale)** | "Rowan challenges my reasoning, using only evidence I have found. The badge says Live AI or Offline. A wrong deduction costs a life; the correct answer comes from game data, never from the model." | Open the deduction, Inspect evidence drawer, answer wrong (lose a heart, get a different challenge), answer right |
| 2:30-3:15 | **Interrogation** | "Preset questions are authored. My own questions and shown evidence are voiced by the model, limited to facts I unlocked. It never confesses." | Eli or Nora: one preset, one typed question, present evidence, Challenge inconsistency; point at badges |
| 3:15-4:00 | **Evidence retrieval via `?ai-debug`** | "This is the RAG step: unlocked facts only, scored by tags and keywords, top five sent to the model. Spoiler facts stay hidden until solved." | `/?ai-debug`: run Rowan with 'Chapter 1 done' then 'Everything but the arrest'; show retrieved ids and scores; type a prompt injection and show validation and the response |
| 4:00-4:40 | **Adaptive difficulty** | "The profile (tier, weak skills) comes from my accuracy, wrong taps, hints, retries and lives. It picks a shortlist of three; the model chooses one." | Adaptive profile row in `?ai-debug`; replay one wrong answer and show the new challenge targets the weak skill |
| 4:40-5:20 | **Architecture** | "Trigger, input, context, processing, AI, output. Blue is deterministic code, orange is model words." | `ARCHITECTURE.md` diagram and module map |
| 5:20-5:50 | **Testing and improvements** | "261 tests pass, AI code is 97 to 100 percent covered, but model calls are mocked; live testing on the preview gave 8 of 8 live answers and the validator caught one early guilt claim." Then one real tester issue and its fix. | Terminal `npm test` and `npm run coverage`; `USER_TESTING_LOG.md` (only real rows) |
| 5:50-6:30 | **Live demo** | "Here it is on a phone, from the live URL." Show a failure-recovery too (3 lives lost, retry checkpoint). | Phone or mobile emulation on the live URL; airplane mode once to show the Offline label |

## Tips

- Keep the cursor still while talking; zoom the browser to 125% for code shots.
- Do not show API keys, the Vercel environment variable values or personal data. Show variable **names** only.
- If something fails on camera, say what you see, then show the offline fallback. That is part of the design.
