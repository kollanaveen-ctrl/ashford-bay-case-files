# 05 — Roadmap: What To Do, In Order

## Phase 0: Decide (1 week)
- [ ] Final game name, engine (Unity / Godot / Phaser web) and target platform (mobile, PC, web)
- [ ] Art style test: 1 scene + 1 character drawn in our style
- [ ] Write the "story bible": city, main cast, the District 1 villain arc

## Phase 1: Playable prototype (3–4 weeks)
- [ ] 1 hidden-object scene: tap to find, item list bar, score, combo, wrong-tap penalty, stars
- [ ] Hint button (classic AI)
- [ ] Case board with chapter progress and the Weapon/Killer slots
- [ ] 1 examine mini-game (Piece Together)
- [ ] Scripted interrogation dialogue (no AI yet)
- [ ] Arrest screen
- **Goal:** one tiny case (2 scenes, 3 suspects) playable start to finish

## Phase 2: AI interrogation (2–3 weeks)
- [ ] Small backend server holding the API key
- [ ] `/interrogate` endpoint with the structured JSON reply
- [ ] Game-side validation of revealed secrets and broken lies
- [ ] Present-evidence mechanic and pressure meter
- [ ] Fallback to scripted dialogue on any error
- [ ] Playtest with 5 friends; read the logs and fix the prompts

## Phase 3: Content for District 1 (6–10 weeks)
- [ ] 5 cases, 15 scenes (+ night/change variants)
- [ ] ~20 suspects, all main-cast expressions
- [ ] All 6 mini-games, the lab system, trait icons
- [ ] Music and SFX
- [ ] Case-generator dev tool + solvability checker

## Phase 4: Game systems (3–4 weeks)
- [ ] Energy, coins, stars, XP/levels, ranks
- [ ] Avatar editor + first cosmetic skins (magnifier, outfits, case board themes)
- [ ] Save system, settings, accessibility options
- [ ] Shop (cosmetics and time-savers only)

## Phase 5: Polish and launch
- [ ] Tutorial (partner-guided first case)
- [ ] Analytics: where players get stuck, AI cost per player
- [ ] Bug fixing, performance on low-end phones
- [ ] Store pages, trailer, screenshots
- [ ] Soft launch → District 2

## Team roles (even if one person does several)
Game designer · Programmer (client) · Programmer (server + AI) · 2D scene artist · Character artist · Writer · Sound/music · QA tester
