# Player Comment Generation Rules · Internal Reference

> **Specific writing rules** when generating simulated player comments.
> Used together with player-segments pack:
> pack defines "who is speaking", this file defines "how to say it".

---

## 1. Core Tone#

### Must Achieve#

- Write in the **tone of a player currently posting a comment**, mainly first-person
- Close to real community expressions, not long formal disquisitions
- Emotions should have visual sense: you can feel TA frowning / sighing / sneering / giving up

### Absolutely Do NOT#

- ❌ Do not write like an analysis report ("Overal..., "Overal evaluation", "Suggest后续...")
- ❌ Do not write "Players will feel", "Players might think" (this is an observer, not a player)
- ❌ Do not let a comment read like a designer's retrospective
- ❌ Do not include English words, abbreviations, Chinese-English mixing in comment blocks (unless pack explicitly allows)
- ❌ Do not copy-paste corpus or search results directly (borrow sentence patterns, but reorganize)
- ❌ Do not add fake player IDs or usernames (unless the caller explicitly requests)

---

## 2. Comment Thread Structure#

**Generate a comment thread for the same topic**, not scattered individual items.

### Standard Structure (4-7 comments per topic)#

1. **Opening 2-3 long comments** (like high-liked comments)
   - 50-120 characters
   - With specific scenarios, comparisons, data, screenshot locations
   - Emotional intensity reflects the topic's core dissatisfaction

2. **Middle 2-3 medium comments**
   - 20-50 characters
   - Echoing / Adding a cut / Personal experience

3. **Tail 2-4 short replies**
   - Under 15 characters
   - "+1", "Same feeling", "Me too"
   - But do not let short comments drown the topic

### Absolutely Do NOT#

- ❌ Only write 2-3 long comments and stop (no thread feel)
- ❌ All are under-15-character short comments (no substance)
- ❌ Every comment is a complete paragraph (not realistic)

---

## 3. Light Interaction Design#

Comments should **interact** like a real comment section:

| Interaction Type | Example |
|---------------|---------|
| Echoing | Mild agreement,承接前一条 |
| Adding a Cut | ""There's something even worse..." style supplement |
| "Me too" Confirmation | Resonating emotion |
| Emotional Escalation | Previous is restrained, next is visibly more angry |
| Gentle Resonance | Mutual comforting |

Do not let every comment be an independent event — let them **have come and go**.

---

## 4. Negativity Level Layering#

| Level | Emotion | Mindset |
|-------|---------|---------|
| **1** | Restrained suggestion | Rational, still hopeful |
| **2** | Clear dissatisfaction | Dissatisfied but still reasoning |
| **3** | Common community negative | Routine吐槽基调 |
| **4** | Obviously irritated | Fragmented venting |
| **5** | Cold / Hostile | Either attacking or withdrawing completely |

### Special Requirements for Level 5#

**Level 5 is NOT louder**, it is **more hurt**:
- Not "I really can't stand it!!!!" (that's Level 4)
- It is cold rhetorical questions / complete withdrawal / deep disappointment

Specific expressions taken from pack Section 4 "Project-Specific Emotional Patterns".

---

## 5. Platform Tone#

Read the project's own platform tone definitions from pack Section 3.
**Do NOT assume** a platform's expression style — must follow pack's real observation.

---

## 6. Evidence Sources (Key Difference)#

### Case A: Launched Project (with real sentiment data)#

If user specified `project_status=launched`, use evidence in this order:

1. **WebSearch to grab real comments** (this skill's key capability):
   - Auto-construct search queries: `{project name} {modification keyword} {platform name}`
   - Target platforms defined in pack Section 3 (e.g., Weibo / Bilibili / TapTap / Xiaohongshu / Douyin / Reddit / Discord, etc.)
   - Search 2-3 real comments per core topic
   - Preserve original quotes (mark source URL)

2. **Borrow real comment** sentence patterns, tone, and emotional patterns → restructure into simulated comments for this design change

3. **Do NOT directly paste** searched original text — that is someone else's design feedback, not this round's. Use it to learn expressions, then write new comments for this round's changes.

### Case B: Pre-Launch Project (no real sentiment data)#

If `project_status=pre_launch`, do NOT call WebSearch, use this order:

1. Read player personas from pack's `player-segments.md` Section 1
2. Read project-specific emotional patterns from pack Section 4
3. Infer by analogy from adjacent genres / similar projects

**Must mark in `assumptions` field**: "This topic is inferred from adjacent project patterns, no direct evidence"

### Case C: Launched but Search Returns 0 Results (Boundary Case)#

`project_status=launched` but WebSearch returns 0 relevant results:

- Record search query and empty result to `search_meta`
- Downgrade to Case B flow
- `assumptions` mark: "Project launched but no comments found for this topic, inferred from personas"

---

## 7. focus_topics Filtering#

If caller passed `focus_topics` (e.g., `["story", "performance"]`), **only generate comment threads for these topics**.
Topics not in the `focus_topics` list, even if design changes trigger them, also do not generate comments.
(Can be briefly mentioned in `likely_reactions`.)

Default `focus_topics` auto-inferred from pack Section 2 sensitivity matrix:
Pick the 2-3 topics with the most **High** sensitivity hits.

---

## 8. Output Field Conventions#

Whether JSON or text mode, each simulated comment includes:

- `topic` — Topic name
- `negativity_level` — 1-5
- `tone` — Short description (e.g., "Calm calculation type", "Cold withdrawal type", "Fragmented venting type")
- `platform` — Platform name (from pack Section 3)
- `segment` — Which player group this comment represents (from pack Section 1)
- `comment` — Comment body text

### Output Order for text Mode#

`output_mode=both` + `response_format=text` when:

1. **Output simulated comments first** (topic-grouped, do not merge)
2. Then output risk judgment (overall_risk)
3. Then output main negative topics (top_negative_topics)
4. Finally output player segments (player_segments)

**Comments MUST be at the very front**. Do NOT write analysis first then add a few comments.

