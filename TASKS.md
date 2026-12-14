# TASKS — Sherlock Holmes hackathon upgrade

Branch `feat/sherlock-holmes-ai`. Contracts: `docs/CONTRACTS.md`. Status: [ ] pending · [~] in progress · [x] done+verified · [!] blocked

## P0
- [~] ENGINE: case registry, state v3 + legacy save migration, lives/fail/checkpoint/restart, accusation w/ evidence, case select/failed/complete screens
- [~] AI: /api/rival + /api/interrogate (Vercel AI Gateway, claude-haiku-5.5), RAG kb/retrieval, validation, offline fallback, rival screen, interrogation, AI debug panel, Rowan Vale in case 1
- [~] MOBILE UI: camera (pinch/pan/zoom, single transform), landscape side panel, portrait title outside image, dialogue/safe-area fixes, partner redesign, rebrand (title/meta/manifest/icon), hearts in topbar
- [ ] Rebrand sweep: no "Ashford Bay" in player-facing text
## P1
- [~] CONTENT: Levels 2–4 (data, stand-in scenes, puzzles clock/waveform/custody, KB + challenges), ASSET_REQUESTS.md
- [ ] Adaptive difficulty wired into challenge choice + partner hint levels
## P2 / delivery
- [ ] Playwright QA across viewports, AI adversarial tests
- [ ] Docs: README, AI_LOGIC, ARCHITECTURE, REFLECTION_TEMPLATE, LOOM_WALKTHROUGH, VIVA_PREPARATION, USER_TESTING_LOG
- [ ] Commit, push branch, Vercel preview, verify live AI; production promote only with approval
