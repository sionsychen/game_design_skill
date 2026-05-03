# General Game Design Principles · Internal Reference for game-design Skill#

> **Sources**: Schell《The Art of Game Design》+ Rogers《Level Up!》+ Salen/Zimmerman《Rules of Play》
> + LeBlanc《MDA / 8 Kinds of Fun》+ ikamei/GameMechanic Chinese Knowledge Graph
> + 《游戏设计的 100 个原理》(Chinese translation) + Adams/Dormans《Game Mechanics》
>
> This file does **NOT** duplicate [level-design-principles.md](level-design-principles.md) (that one is specifically for LEVEL/FIXED_CAM modes).
> This file covers **general game design principles**, applicable to all MVP design modes.

---

## 1. Core Loop Hard Constraints#

> Schell + ikamei: Games consist of a series of **verbs**. The core loop must be easy to understand, easy to operate, fun, with direct feedback, composable, and expandable.
> **Core loop flawed → almost impossible to fix with other elements.**

### UX verb list ↔ Core loop correspondence#

**UX verb list defined by pack** (see `pack/framework.md#ux_verb_list`). Different genres have different verb lists. Example template (follow pack as authority):

| Verb Category Dominant | Player Verb Sequence | Feedback Layer | Loop Duration |
|----------------------|-------------------|---------------|---------------|
| UI category (select/display) | Select → Confirm → Feedback → Collect | UI highlight + Animation + SFX + Numerical | 1-3 min |
| Collection/Gacha category | View art → Missing which → Pull/Obtain → Vault | Performance + Card float-up + Art reveal + Numerical | 30s-2 min |
| Exploration category (LEVEL mode) | Walk → Spot → Move → Collect → Unlock | Camera + Ambient sound + Landmark + UI numerical | 1-3 min |
| Growth/Long-term category | Check progress → Choose investment → Advance → Unlock | Numerical scroll + Unlock toast + New feature visible | Across multiple sessions |

**Self-check** (after SKILL.md §6 Step 7): With eyes closed, write 5 core verbs of this system's players — able to write = core loop clear; unable = design not yet finalized.

---

## 2. Flow + Dynamic Difficulty Adjustment#

> Csikszentmihalyi's *Flow*: Three phases: Entry → Practice → Flow.
> Challenge too high → Frustration; too low → Boredom.

**Pack can declare the gameplay is NOT "challenge-driven"** (determined by pack/framework.md's `challenge_vs_aesthetic` field). If pack is "Aesthetic/Exploration/Collection-driven":

- Do NOT do implicit dynamic difficulty (secretly adjusting enemy HP)
- Modify to "dynamic":
  - Rare collectible appearance probability auto-tunes based on player's recent discovery rate (player lucky → probability drops; player stuck for long → probability rises)
  - Unlock difficulty slides based on days participated
  - Scoring threshold set low initially, let player taste success first.

---

## 3. Min/Max vs. Player Freedom#

> Principle #4: Players will "min-max" any quantifiable system.

**Response options** (by pack intensity, low to high):

1. **Preset value scheme**: Stage abilities fixed, no stat allocation space (recommended for MVP)
2. **Attribute interlock scheme**: Equipment A biases verb-X + Equipment B biases verb-Y → player must switch contexts (recommended for Alpha)
3. **Thematic emphasis**: Equipment stats do NOT affect clearing, only affect "Aesthetics/Style scoring" (Beta)

MVP stage uses #1 (Simple) + Graceful Failure (no punishment) to prevent min-max players from over-anxiety.

---

## 4. Puzzle Structure (Puzzles + Boxes + Locks)#

> ikamei: Universal framework for puzzles is Puzzles (problem) + Boxes (solvable space) + Locks (key-lock mechanism).

**Outfit hook gameplay P-B-L mapping** (if pack enables outfit hooks):

- **Puzzles**: Player at target point → "How to trigger a certain mechanic?"
- **Boxes**: N independent solution points
- **Locks**: Some solution points require Equipment/Item A, some require B → Equipment is the key.

**MVP simplification**: All solution points use the same key, consistency is good; add branches in Alpha.

---

## 5. Mechanical Foreshadowing#

> ikamei: Use foreshadowing in earlier scenes to hint at future mechanics — player "sees but cannot yet use", gives pleasure when activated.

**Application example**:

- Player **sees** a high landmark (distant view) at opening, but cannot reach it
- After completing a prerequisite task, **can unlock** key ability → first arrival → first experience
- This "see → unlock → experience" arc = Mechanical Foreshadowing.

**Implementation**: Step 5 placeholder scene **place at least 1 high landmark in the distance** (MVP uses 6m landmark), player cannot reach when first seen → ability unlock enables reaching.

---

## 6. Fitts's Law (UI Operation)#

> Movement time ∝ Distance; inversely ∝ Target size. **High-frequency operation elements should be large and near.**

### MVP HUD Application#

- Main action button in TopBar (high frequency), font size 18pt, clickable area ≥ 44×44
- CenterHint centered (natural player focus), no need to click
- ControlsLabel at bottom (auxiliary reference, allow smaller)

**Anti-example**: Placing high-frequency button at bottom-right corner 20×20px → player cannot find it + hard to hit.

---

## 7. Hick's Law (Decision Optimization)#

> More options, longer decision time logarithmically. **Optimal: 3-6 options.**

### MVP UI Application#

- Perspective presets **3** options (top-down / eye-level / close-up) ✅
- Direction finalization: **3** directions (A/B/C) ✅
- Anti-example: Throwing 20 items at player to choose at once — change to category tabs (≤6 items per page)

### MVP HUD Check#: Player's visible clickable UI in any one screen ≤ 6.

---

## 8. Doubling/Halving Balance Method#

> Principle: Multiply core variable ×2 or ×0.5, quickly expose balance issues.

### MVP Parameter Tuning Process# (Example: some duration parameter)

1. Start: `max_seconds = 30`
2. Double: Try 60s — player thinks "Too long, boring"?
3. Halve: Try 15s — player thinks "Didn't get to enjoy it and it's over"?
4. Lock middle value: 30s is close to OK, fine-tune ±5s.

**Iron Rule** (Schell · Rule of the Loop): Every time you change one parameter, run self-test once, record data, iterate repeatedly.

---

## 9. 3-Pillar Principle#

> Principle: Any project defines 3 core pillars, merges them into 1 sentence.

### MVP 3-Pillar Template# (filled by pack + direction finalization)

1. **Core hook** (main mechanic = player ability linkage)
2. **Graceful feedback style** (no punishment + ambient sound + soft visuals)
3. **Exploration / Expression dimension** (verticality + sightline / expression + sharing)

Example of merged one-sentence: **"Put on something, then go see a new place."** / **"Pick a combination, capture the look you want to show others."**

Every implementation decision ask: "Which of the 3 pillars does this change affect? If none, it's probably noise, delete it."

---

## 10. Fast / Cheap / High-Quality Triangle#

> Cannot have all three sides of the triangle.

### MVP Chooses "Fast + Cheap"# (quality compromised, so it's a "white box"):

- Fast: Iron Rule each loop < 30 min
- Cheap: Placeholder geometry / CSS, no real art
- Quality sacrifice: Do NOT do final visuals, do NOT do multi-platform, do NOT do production-grade performance.

**Promise**: Do NOT use MVP to verify visuals or multi-platform consistency — only verify **mechanic playability**.

---

## 11. 80/20 Rule#

> Players spend 80% of time using 20% of features.

### Application Example#

- 80% time: Core action loop
- 20% time: Viewing album / switching equipment / tuning parameters.

### MVP Priority P0# = Core loop; **P1** = Secondary loop; **P2** = Album / Data dashboard.

**Anti-example**: Spending 50% man-hours on post-processing filters (20% players use) → misplaced investment.

---

## 12. Environmental Storytelling (Superior to Cutscenes)#

> ikamei: Use environmental elements to convey narrative, avoid cutscene interruptions.

### Application Example#

- Place an "abandoned old prop" at the scene top → no dialog needed, player naturally curious
- Scatter relevant small objects around key points → hinting "something once happened here"
- HUD ControlsLabel at bottom → player always knows controls, no need to stop and ask.

**Implementation**: Step 5 placeholder scene leaves at least 1 **story prop**, Alpha adds full prop.

---

## 13. Attention Management (7-10 Minutes)#

> Principle: Human attention limit 7-10 minutes.

### Pacing Application#

- Every 7-10 minutes, player should see **1 new thing** (new landmark / new prop preview / new story prop)
- MVP unlock rhythm: 1 each at 0/3/6/10/15 minutes
- HUD show_hint frequency ≤ 1 per minute (avoid fatigue)

**Social-oriented / Gacha-oriented core loop**: Compress to 1-2 minutes.

---

## 14. Testing Methods Quick Reference#

> ikamei + 100 Principles: Different testing methods address different problems.

| Method | MVP Applicable |
|------|-----------------|
| Paper prototype | Impression stage (Phase 1) use |
| **White-box testing** | **This skill's self-test protocol** (`[STATE:` `[OUTFIT:` etc. print lines to verify) |
| Kleenex testing (each person uses once) | Alpha stage invite new players for blind first experience |
| Black-box testing | Beta stage public testing |
| Load testing | Pre-launch server stress test |

### Fundamental Attribution Error# (100 Principles #80+): When test fails, first assume **design** problem, not user problem. MVP run stuck → first look at spec → node structure → script logic, **do NOT first blame player for not knowing how to play**.

---

## 15. MVP Starting Position · 30 Seconds to Core Mechanic#

> Schell's Lens of Curiosity + Rogers's Onboarding Pacing:
> Player entering MVP should **directly touch the core mechanic within 30 seconds**, otherwise the core mechanic equals "does not exist."

**Anti-example**:
- Player starts on ground (0, 1, 0), core mechanic = long-press Space to use ability
- Player walks 30 seconds to discover: jump height 1.3m canNOT reach 6m high point → "mechanic broken"
- Actual mechanic is fine, just wrong starting position. **Wrong starting position = mechanic equals does not exist.**

**Positive example**:
- Player starts directly at high point (10, 7.5, 0)
- Player enters game, sees self at high place → tries pressing Space → long-press → "Reaction is here!"
- Core mechanic reached within **5 seconds**.

### Implementation Checklist# (LEVEL/FIXED_CAM mode):
1. List this system's core mechanic
2. Ask: How many seconds from player's starting position to first reaching the mechanic?
3. > 30 seconds → change starting position / add teleport / add guide NPC to directly deliver
4. **Do NOT** use "clever onboarding guide" to replace "close starting position" — guide still needs time.

### Special Exemption#:
- Gacha / Shop and other pure UI systems: Core mechanic is the first screen button, usually 0 seconds to reach, not applicable
- Story/narrative systems: Opening cutscene = part of onboarding, 30-second rule replaced by "within 30 seconds after cutscene"

### Coordination with [level-design-principles.md](level-design-principles.md) Sightlines#:
- Starting position should not only be near core mechanic, but also **have sight of** core mechanic's target (high landmark / interactable object / first key item)
- "Within sight" + "Within reach" = player will actively try — this is affordance complete closed loop.

---

## 16. Iteration · Rule of the Loop (Critical)#

> Schell: Iterating N times is 100× more important than "perfect design" in one shot.

**This skill's Iron Rule = Specific execution of Rule of the Loop**. MVP stage:

1. Run → See → Fix → Run Round 1 (< 30 min)
2. Round 2: Player (yourself) tries playing 60 seconds, note 3 unpleasant points
3. Round 3: Fix for those 3 points, run again
4. At least 3 rounds before delivery. **"Write once and never run" is NOT allowed.**

---

## References#

- Jesse Schell, *The Art of Game Design: A Book of Lenses* — [Game Studies Wiki](https://game-studies.fandom.com/wiki/The_Art_of_Game_Design:_A_Book_of_Lenses)
- Scott Rogers, *Level Up! The Guide to Great Video Game Design* — [Wiley](https://www.wiley.com/en-us/Level+Up!+The+Guide+to+Great+Video+Game+Design,+3rd+Edition-p-9781394298761)
- Adams & Dormans, *Game Mechanics: Advanced Game Design* (economy systems / positive-negative feedback)
- Salen & Zimmerman, *Rules of Play*
- *100 Principles of Game Design* Chinese translation — [OrangeViolin Gist excerpts](https://gist.github.com/OrangeViolin/53ad898cdbc8734d8bb5c6a6ddf5cec4)
- ikamei/GameMechanic Chinese Knowledge Graph — [GitHub](https://github.com/ikamei/GameMechanic)
- Mihaly Csikszentmihalyi, *Flow: The Psychology of Optimal Experience*
- Mark LeBlanc, *MDA Framework / 8 Kinds of Fun*
