# 02 — Game Design: "Ashford Bay: Case Files"

*(A working title. Change it freely.)*

## 1. Concept
You're **Detective Rookie [player name]**, just transferred to the **Ashford Bay Police Department**.
Ashford Bay is a foggy harbor city with old lighthouses, fish markets, neon jazz clubs and a crooked
city council. Every case is a murder you solve by **finding clues → analyzing → questioning → arresting**.

**What makes ours different:**
1. **AI suspects you can actually question.** You type or pick questions, and suspects answer in character. They can lie, and you catch lies with evidence.
2. **A partner AI** gives hints that fit what you've found so far, not canned lines.
3. **Fair timers:** lab waits are short (1–5 minutes), and you can fill them with side activities.
4. **Districts with a season story:** each district is a set of 6–10 cases with one hidden villain arc.

## 2. Platforms and tech (suggested)
- **Engine:** Unity (C#) or Godot (GDScript/C#) for mobile + PC. For a web first version, Phaser 3 (JavaScript/TypeScript).
- **Resolution:** design at 1920×1080 (16:9). Scenes are 2D layered images.
- **Backend (later):** a small server for saves, leaderboards, and **all AI calls**. The API key must never live in the game client.

## 3. Core loop
```
Case Intro → Crime Scene (find items) → Evidence Bag → Examine Mini-game → Lab Analysis
     ↑                                                                    ↓
   Next Case ← Verdict ← Arrest ← Chapter 3 ← Chapter 2 ← Interrogate suspects / new scenes
```

### 3.1 Case structure
- **3 chapters per case**, plus an **"Aftermath"** epilogue chapter.
- Each chapter: 2–3 scenes, 3–5 clues, 2–4 suspects.
- **Case board** (our version of the case panel): victim photo, **Weapon ?**, **Killer ?**, and a task list.
- **Killer profile:** 5 traits discovered over the case (e.g. *wears glasses, drinks espresso, left-handed, blood type O+, has a tattoo*).
  Each suspect card shows icons for the traits they match. Only the killer matches all 5.

### 3.2 Crime scene (hidden-object) modes
| Mode | Rule | Unlocked |
|---|---|---|
| **Classic** | Find 8–12 listed items | 1st visit |
| **Silhouette** | The list shows shapes, not names | 2nd visit |
| **Night / Flashlight** | Dark scene; you search with a torch circle | 3rd visit |
| **Time Rush** | Score drops fast; combos matter | Later visits |
| **Spot the Change** | Find what moved since the last visit | Bonus |

**Scoring:** base points per item + a **combo multiplier** (fast finds in a row) − a penalty for wrong taps. A 4-tap spam guard blocks random tapping.
**Stars:** each scene has a 5-step score bar. Stars are spent on story actions (interrogate, analyze, arrest).

### 3.3 Examine mini-games (our set)
1. **Piece Together:** drag torn pieces into place (letters, photos, tickets).
2. **Dust & Reveal:** rub a surface to reveal a fingerprint, blood or writing.
3. **Code Cracker:** decode a locked phone, safe or diary.
4. **Match Sample:** pick the matching fingerprint/DNA/fiber from 4 options.
5. **Wipe & Restore:** clean a muddy or burnt object.
6. **Map Trace (ours):** link CCTV stills on a city map to rebuild someone's route.

### 3.4 Lab
- Evidence goes to the **Lab Specialist**, **Medical Examiner** or **Tech Expert**.
- Timer: 1–5 min (short). While you wait you can replay scenes or do side tasks.
- A result gives a **trait**, a **new suspect**, or a **new scene**.

### 3.5 Interrogation (AI-powered, see `04_AI_SYSTEMS.md`)
- Two input modes: **Quick questions** (3–4 buttons, works offline) and **Free questioning** (type your own question).
- **Present evidence:** drag an evidence card onto the suspect. If it contradicts their story, they **break** and admit a new fact.
- **Pressure meter:** too aggressive and the suspect "lawyers up" (ends the talk). Too soft and they hold back.

### 3.6 Arrest and verdict
- You need all 5 traits plus the weapon, or the arrest is blocked.
- Pick the killer from the lineup. A wrong arrest gives a story penalty and costs stars, but you can retry.
- **Courtroom scene:** the judge reads the sentence, and the killer gives a confession monologue.

## 4. Characters (all original)
| Role | Name | Personality |
|---|---|---|
| Player | (custom avatar) | Rookie, customizable |
| Senior partner | **Det. Marco Reyes** | Wisecracking, loves bad puns and street food |
| Lab specialist | **Dr. Priya Anand** | Brilliant, sarcastic, keeps lab pets (a gecko) |
| Medical examiner | **Dr. Oskar Lind** | Calm, gloomy, plays cello |
| Tech expert | **"Byte" Tanaka** | Hacker, energy drinks, hoodies |
| Police captain | **Captain Helen Brooks** | Strict but fair, ex-navy |
| Recurring villain | **"The Tidecaller"** | Unknown figure behind several cases in the district |

## 5. World: districts (seasons)
1. **Harbor Docks:** fish market, shipyard, lighthouse, smugglers' warehouse.
2. **Old Town:** antique shop, cathedral, cemetery, bakery.
3. **Neon Strip:** jazz club, casino, arcade, rooftop bar.
4. **Uptown:** stock exchange, mansion, art gallery, golf club.
5. **Fogwood Outskirts:** farm, forest cabin, abandoned asylum, train yard.

**Sample cases (District 1):** *Hook, Line and Sinker*, *The Lighthouse Keeper's Last Night*, *Frozen Assets* (fish freezer), *Knot Guilty* (sailing club), *Rust in Peace* (shipyard).

## 6. Economy (fair version)
| Currency | Earned by | Spent on |
|---|---|---|
| **Energy** | Refills 1 per 2 min (max 110), level-ups, daily login | Playing scenes (cost 20) |
| **Stars** | Score thresholds in scenes | Story actions |
| **Coins** | Scene rewards, case completion | Boosters, cosmetics |
| **Badges** (premium) | Small purchase, achievements | Cosmetic skins only |

**Boosters:** *Magnifier* (highlights 1 item), *Stopwatch* (+time / freezes the score drop), *Sharp Eye* (shows the general area of all items), *Partner Hint+*.
**Rule:** nothing that decides the story can be bought. Paid items are time-savers and cosmetics only.

## 7. Progression
- Player XP and level → more energy capacity, new avatar items.
- **Rank titles:** Rookie → Officer → Sergeant → Inspector → Lieutenant → Chief Inspector.
- Medals per case: Bronze/Silver/Gold for collecting all stars.
- **Collection album:** stickers of evidence and characters earned per case.

## 8. Controls and UX
- Tap/click to find. Pinch or scroll to zoom in scenes.
- A wrong tap shows a red X and a small penalty. A correct find shows a sparkle, then the item flies to the list.
- Accessibility: color-blind-safe highlights, text size options, a "no timer" relaxed mode, and full subtitles.
