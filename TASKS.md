# TASKS — Sherlock Holmes hackathon upgrade

Branch `feat/sherlock-holmes-ai`. Contracts: `docs/CONTRACTS.md`. Status: [ ] pending · [~] in progress · [x] done+verified · [!] blocked

## P0
- [x] ENGINE: case registry, state v3 + legacy save migration, lives/fail/checkpoint/restart, accusation w/ evidence, case select/failed/complete screens
- [x] AI (verified LIVE on the preview 2026-12-14 via OpenRouter free models: 8/8 live, 1.4-3.8 s; validator blocked a premature guilt claim): /api/rival + /api/interrogate (Vercel AI Gateway, claude-haiku-5.5), RAG kb/retrieval, validation, offline fallback, rival screen, interrogation, AI debug panel, Rowan Vale in case 1
- [x] MOBILE UI: camera (pinch/pan/zoom, single transform), landscape side panel, portrait title outside image, dialogue/safe-area fixes, partner redesign, rebrand (title/meta/manifest/icon), hearts in topbar
- [x] Rebrand sweep: no "Ashford Bay" in player-facing text (save keys keep the old name on purpose so saves survive)
## P1
- [x] CONTENT: Levels 2–4 (data, stand-in scenes, puzzles clock/waveform/custody, KB + challenges), ASSET_REQUESTS.md
- [x] Adaptive difficulty wired into challenge choice + partner hint levels (beginner: +1 unscored spare hint)
- [x] Reward tools: Timeline (case 2) and Compare (case 3) in the Evidence tab
## P2 / delivery
- [~] Playwright QA: smoke-tested 390x844 + 844x390 (home -> scene, adaptive hints, reward tools; no console errors). Full 11-viewport sweep not re-run. AI adversarial tests are in the unit suite.
- [x] Docs: README, AI_LOGIC, ARCHITECTURE, REFLECTION_TEMPLATE, LOOM_WALKTHROUGH, VIVA_PREPARATION, USER_TESTING_LOG
- [x] Commit, push branch, Vercel preview with OPENROUTER_API_KEY (Preview only; add it to Production before merging to main)
- [ ] Full 11-viewport sweep; production promote (merge to main) only with approval
