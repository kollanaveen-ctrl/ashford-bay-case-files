# Viva cheat sheet (glance at this, do not read it out)

**One line:** The game decides the truth; the AI only acts.

**Timing (6 min):** 1:00 game + AI characters (slides 1-3) · 2:30 live demo (slide 9 button) · 1:10 architecture + models · 0:30 database (slide 6) · 0:40 limits + next

**Tabs:** 1 slides (9 slides, last one opens the game; slide 8 = the 13-item game checklist) · 2 `/?demo` (Case 1 at Rowan's challenge) · 3 `/?ai-debug` · 4 backup screenshots

## Flow (point at Slide 4)
Player action → **server checks** (4 KB, 20 req/min, ids) → **adaptive profile** (rules) → **shortlist of 3** →
**RAG** (unlocked + speaker-allowed + non-spoiler, top 5) → **prompt + JSON schema** → **model** →
**validator** → live answer **or** authored **Offline** → **engine** decides right/wrong, lives, score

## 3 AI calls
1. Rowan picks a challenge (from 3 ids, never sees options)
2. Rowan reacts (verdict already decided)
3. Suspect answers a typed question (preset questions = no model)

## Numbers
| | |
|---|---|
| Tests | **319 pass** (31 database, 19 push) |
| Facts (RAG) | **85** over 4 cases; top 5 sent |
| Retrieval score | 3 × tag + 1 × keyword (+1.5 evidence in focus, +0.5 task) |
| Live latency (20 Dec) | **8-12 s** (free models) |
| Tokens per call | ~370 in, ~690 out (reasoning) |
| Timeouts | server 13 s (OpenRouter) / 7 s (Haiku), browser 15 s |
| Limits | 160-char question, 4 KB body, 20 req/min/IP |

## Models
- **Live:** OpenRouter free: muse-ember → backups nemotron, GLM. Why: free + JSON schema + automatic backups.
- **Alternative in code:** Claude Haiku 5.5 via Vercel AI Gateway (faster, paid). One env var switches.
- **Retrieval:** keywords, not embeddings (85 facts: free, explainable).

## Database (slide 6, The case archive)
Upstash Redis on Vercel, REST over plain fetch, 1.5 s timeout.
- **Cloud saves:** anonymous 12-char code (~59 bits), 90 days, Settings → Cloud save
- **AI track record:** every answer counted (live/offline, speed, tokens, fallback reason) → `?ai-debug`
- **Rowan's taunts (push):** daily 6 pm IST, AI-written + validated, authored fallback (AI wrote ~1 in 3); Web Push, VAPID, no library
- **Shared rate limit:** 20/min per player across all servers, IP stored only as a hash
- **Stored:** detective name + progress under the code, push address · **Never:** emails, accounts, typed questions, IPs · **Down?** saves on device, AI still answers

## Guardrails
engine owns truth · shortlist only · `<untrusted_player_text>` · strict JSON · validator (ids, length, links,
guilt words, spoilers, unmet suspects) · Offline fallback with reason · never costs a life

## Agentic?
Game = constrained pipeline on purpose (fairness). Build = agentic (Claude Code: plan, tests first, review; image AI for art).
I decided the design and the guardrails, and checked everything.

## Limits (say them before they ask)
slow free models · server trusts client progress · AI record counts answers but doesn't grade them · keywords miss synonyms

## Tester fix
Typed question text was invisible (white on cream) → fixed, commit **8987e73**

## If stuck
"I chose X over Y because…" · "The trade-off is…" · "I tested that by…" · "I haven't measured that yet."
