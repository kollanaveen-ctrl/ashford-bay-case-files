# 04 — AI Systems

There are two kinds of AI here:
- **A. AI inside the game** (players see it): classic game AI + a large language model (Claude).
- **B. AI tools that help us make the game** (art, voices, writing).

---

## A1. Classic game AI (no internet needed)
| System | What it does | How |
|---|---|---|
| **Hint system** | Points at an unfound item after idle time | Pick the item with the lowest "found rate" near the player's camera view; show a sparkle |
| **Adaptive difficulty** | Keeps scenes fun | Track the player's average find time. Fast players get more items, smaller objects and Time Rush; slow players get bigger highlights and more hint charges |
| **Object placement** | Re-shuffles items on replays | Each object has 2–4 allowed positions in the scene data. Pick random positions without overlap |
| **Anti-spam** | Stops random tapping | 4 wrong taps within 2 seconds → a short tap lock |
| **Scripted fallback dialogue** | Interrogation still works offline | A pre-written dialogue tree per suspect (the Quick Questions buttons) |

---

## A2. Claude-powered AI (our main feature)

### Which model
Use **Claude Opus 5.5** (`claude-opus-5-5`) as the default. It's Anthropic's current main model
(prices as of late 2026: $4 per million input tokens, $20 per million output tokens, cached input $0.20 per million).
If interrogation chat gets too expensive at scale, test **Claude Haiku 5.5** (`claude-haiku-5-5`, $0.10 / $0.50 per million)
for suspect chat only. That's your choice to make after comparing quality on real conversations.

### The golden rule: **the game decides the truth, the AI only acts**
The AI never decides who the killer is, which clues exist, or whether you win.
All facts live in the **case file (JSON)**. The AI receives that file and plays the character.
This keeps cases solvable, fair and the same for every player.

### Feature 1: Living suspects (interrogation)
**Flow:**
1. The player asks a question (typed, or a Quick Question button), and may present an evidence card.
2. The game sends to **our server**: the suspect's character sheet, their secrets, what the player has already discovered, the chat so far, and the new question.
3. Our server calls Claude and asks for a **structured JSON reply** (structured outputs: `output_config.format` with a JSON schema).
4. The game checks the JSON, shows the reply with the right expression, and updates the game state.

**Suspect character sheet (part of the case file):**
```json
{
  "id": "suspect_nora_vance",
  "name": "Nora Vance",
  "job": "Fish market owner",
  "personality": "proud, sharp-tongued, protective of her son",
  "voice_style": "short sentences, sea slang, calls everyone 'sailor'",
  "is_killer": false,
  "alibi": "Says she was counting stock until 11pm",
  "secrets": [
    { "id": "s1", "fact": "She argued with the victim about unpaid debt",
      "reveal_when": "player_has_evidence:debt_ledger" },
    { "id": "s2", "fact": "Her son borrowed her van that night",
      "reveal_when": "pressure>=60 OR player_has_evidence:van_keys" }
  ],
  "lies": [
    { "id": "l1", "claim": "I never met the victim this week",
      "broken_by": "cctv_photo_market" }
  ],
  "forbidden": ["never reveal the killer's identity", "never invent new clues"]
}
```

**Reply schema the AI must follow:**
```json
{
  "reply": "string (max 60 words, in character)",
  "emotion": "neutral | angry | sad | scared | smug | surprised",
  "revealed_secret_ids": ["s1"],
  "lie_broken_ids": ["l1"],
  "pressure_change": -10,
  "ends_conversation": false
}
```
**The game double-checks the AI:** a secret only counts as revealed if its `reveal_when` rule is really true in the game state.
If the AI claims to reveal something it shouldn't, the game ignores that ID. This stops the AI from breaking the case.

**System prompt template (short version):**
> You are an actor playing {name}, a suspect in a murder case in the fictional city of Ashford Bay.
> Stay in character. Use only the facts in the case file. Never invent new evidence, names or places.
> Reveal a secret only when its reveal rule is met by the game state you're given. You may lie only with the lies listed.
> The tone is a family-friendly mystery (teen rating): no graphic gore. Keep replies under 60 words.
> If the player goes off-topic, steer back to the case in character.

### Feature 2: Partner hints (Det. Marco Reyes)
- When the player is stuck (no progress for about 3 minutes, or they press "Ask Marco"), send the current clues, the traits found and the open tasks.
- Claude answers as Marco with **one nudge, not the answer** (e.g. "That ledger had wet ink… who around here handles fish all day?").
- 3 hint levels: gentle → clearer → direct. The direct level is pre-written, so it costs nothing.

### Feature 3: Case generator (a developer tool, not live in the game)
- A tool **for us** to draft new cases fast. We feed in: district, location list, number of suspects, killer motive type.
- Claude outputs a full **case file JSON** draft: victim, suspects, traits, clue chain, secrets, lies and chapter outline.
- **A program checks that the case is solvable:** only the killer matches all 5 traits, every trait is reachable from a clue, and there are no dead ends.
- **A human writer always edits** before a case ships. AI drafts; people approve.

### Feature 4 (later): Daily "Cold Case" puzzles
Small generated mini-cases (1 scene, 3 suspects) checked by the same solvability program, for endless replay.

### Cost and speed tips
- **Prompt caching:** put the long, unchanging part first (rules plus the full case file) and mark it cacheable. Each new question then costs very little. Never put timestamps or random IDs in that cached part, or the cache breaks.
- **Effort:** set `output_config.effort` to `low` for chat lines (fast, cheap) and `high` for the case generator.
- **Rough cost per interrogation turn on Opus 5.5:** about $0.005 with caching. A full case with ~40 AI turns is about $0.20 per player. Haiku 5.5 would be far cheaper. Measure on real play before deciding.
- **Rate limits:** cap AI questions per suspect (e.g. 15), then the suspect says "I've said all I'm going to say."
- **Streaming:** stream the reply so text appears word by word, like a typewriter.

### Safety and reliability checklist
- The **API key lives only on our server**, never inside the game app. Use environment variables or a secret manager.
- Filter player input (length limit ~200 chars, block abuse) before sending it to the AI.
- Handle the case where the model declines (`stop_reason: "refusal"`) or the network fails: fall back to the scripted dialogue tree, so the game never gets stuck.
- Validate every JSON reply against the schema. If it's invalid, retry once, then use the scripted line.
- Log conversations (without personal data) to spot bad replies and improve the prompts.
- Show a small "AI-generated dialogue" note in settings/credits.

### Server shape (simple)
```
Game client ──HTTPS──> Our API server (Node.js or Python)
                          ├─ POST /interrogate   (suspect chat)
                          ├─ POST /hint          (partner nudge)
                          └─ uses the official Anthropic SDK (@anthropic-ai/sdk or anthropic)
                                 → Claude API
```
For local development, sign in with `ant auth login`, or set `ANTHROPIC_API_KEY` as an environment variable.

---

## B. AI tools to help *make* the game
| Need | Approach |
|---|---|
| Concept art and scene drafts | Image-generation tools for **drafts and mood boards**. Then an artist repaints or cleans them up so hidden objects are crisp and separable |
| Hidden-object sprites | Generate single objects on a plain background, then remove the background. Keep a consistent lighting angle |
| Character expressions | Draw one base character, then use image-editing AI for variants. An artist fixes consistency |
| Suspect voices | AI text-to-speech with designed (not cloned) voices, only for short barks or optional voiced lines |
| Music and SFX | Licensed libraries first; AI music tools only if their license allows commercial game use |
| Writing | Claude for brainstorming case ideas, dialogue drafts and item lists; a human edits everything |
| Testing | Claude to read case JSON files and flag plot holes; the solvability program for hard checks |

**Never** ask any AI tool to copy the reference game's characters, logo, art or case names.
