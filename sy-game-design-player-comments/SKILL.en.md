---
name: sy-game-design-player-comments
description: Use when simulating player-community reactions to a game-design doc, feature change, numeric tweak, or activity plan — forecasts which player groups will push back, what negative topics will surface, and what real comment threads would look like. Triggers include "模拟玩家评论" "预估玩家会怎么骂" "根据文档生成玩家视角评论" "做上线前评论区舆情预演" "从玩家口吻产出负反馈样本". For launched projects, uses WebSearch to ground simulations in real community data. NOT a neutral design review.
allowed-tools: Bash Read Write Edit Glob Grep WebSearch WebFetch AskUserQuestion
---

# Player Sentiment Simulation Skill

Treat the input design document / feature description / numerical tweak as "an update players are about to perceive", and simulate real community comment reactions.

**The goal is not a neutral review, but to find:**
- Which changes are most likely to trigger negative emotions
- Which player segments are most sensitive
- Simulate discussions using real comment-section tone (with platform feel, with project-specific expressions)

**Core capability difference**: Launched projects can use WebSearch to capture real comment anchors; unlaunched projects make inferences based on the player-segments pack.

---

## Workflow Overview

```
Input document + pack + project status
  ↓
Step 1 · Pack loading + project_status decision (launched / pre_launch)
  ↓
Step 2 · Four startup decisions (intensity / output mode / focus topics / search depth)
  ↓
Step 3 · Launched: WebSearch to capture real comment anchors
         Unlaunched: read pack portraits to make inferences
  ↓
Step 4 · Match player segments and topics (based on pack sensitivity matrix)
  ↓
Step 5 · Generate comment threads per comment-generation-rules.md
  ↓
Step 6 · Output per output_mode and response_format (including search provenance)
```

---

## Step 1 · Pack Loading + Project Status

### 1.1 Pack Loading

This skill **strongly depends on player-segments pack**.

Pack loading priority:
1. `pack_path` parameter → read `{pack}/player-segments.md` and `{pack}/tone.md`
2. Single-file parameter → read specified file
3. No pack → ask

When no pack:

```
question: "Player sentiment simulation needs player-segments pack to define player portraits. Where is your pack?"
header: "Pack Path"
options:
  - label: "I have a pack, tell me the path"
  - label: "First generate a blank pack template for me to fill in"
    description: "Copy `_shared-examples/blank-pack/player-segments.md` for you to modify."
  - label: "Skip this skill"
    description: "Do not do player sentiment simulation for this plan this time."
multiSelect: false
```

**Do not execute simulation before providing path or template is completed**. Player portraits cannot be assumed from thin air.

### 1.2 Project Status Decision (must ask)

**This is a key decision that determines whether to use WebSearch**:

```
question: "Is the project for this simulation already launched or not yet launched?"
header: "Project Status"
options:
  - label: "Launched (has real community, can search) (Recommended)"
    description: "I'll use WebSearch to capture real comment anchors, then simulate reactions to this design change based on portraits."
  - label: "Not launched / early internal plan"
    description: "No real community data, entirely inferred based on pack portraits and emotion patterns."
  - label: "Launched but want pure inference (no search)"
    description: "Skip WebSearch, do in pre_launch mode."
multiSelect: false
```

If first option is chosen, must ask for project name:

```
question: "What is the official project name? I'll use it as the keyword for search queries."
(free text input)
```

---

## Step 2 · Three Startup Decisions (Intensity / Output / Focus)

### 2.1 Negativity Intensity Decision (must ask)

```
question: "How sharp do you want the player sentiment in this simulation to be?"
header: "Negativity Intensity"
options:
  - label: "Level 3 — Real community mix (Recommended)"
    description: "Positive, neutral, and complaints mixed, matching real community tone."
  - label: "Level 1-2 — Restrained, suggestion-leaning"
    description: "Mildly remind of potential risks, suitable for early-stage plans, avoid damaging morale."
  - label: "Level 4 — Obviously annoyed, fragmented venting"
    description: "Simulate clearly dissatisfied player segments, with emotions."
  - label: "Level 5 — Cold / desperate / quitting"
    description: "Sharpest version. For stress-testing design boundaries; sufficient psychological preparation needed."
multiSelect: false
```

**Do not default to level 3 and start running**. Negativity intensity determines output temperament; the user must explicitly choose.

### 2.2 Output Mode Decision (ask when user semantics are ambiguous)

Default `both`. Ask when ambiguous:

```
question: "What should this output?"
header: "Output Mode"
options:
  - label: "Comments + risk assessment (Recommended)"
    description: "First output comment threads, then risk assessment and player segmentation."
  - label: "Comments only"
    description: "Directly output topic-grouped comment threads, no analysis."
  - label: "Risk assessment only"
    description: "Risk judgment + negative topics + player segmentation, no comment body."
multiSelect: false
```

### 2.3 focus_topics Decision (optional, use if user provided)

If the user did not limit topics in the input, auto-infer 2-3 most likely triggering topics from the pack section 2 sensitivity matrix (document changes × highly sensitive segments). Display inference results to the user; use if confirmed, or let user specify manually.

### 2.4 Search Depth Decision (only when project_status=launched)

```
question: "How many real comments to capture?"
header: "Search Depth"
options:
  - label: "2-3 per topic (Recommended)"
    description: "Sufficient as style anchors, won't excessively consume tokens."
  - label: "5-6 per topic"
    description: "Richer style samples, suitable when there are many topics or emotions are complex."
  - label: "Only run 1 round, just enough"
    description: "1 per topic, only for verifying language feel, not massive searching."
multiSelect: false
```

---

## Step 3 · Evidence Gathering

### 3.1 Launched project → WebSearch for anchors

For each focus_topic confirmed in Step 2.3, construct search queries:

```
{project_name} {topic keyword} {negative emotion word}
```

**Negative emotion words** can rotate (Chinese): 抱怨 / 吐槽 / 差评 / 不满 / 失望 / 骂 / 弃坑。
English: complaint / rant / disappointed / refund / quit。

**Search strategy**:
1. First do a general search (no platform limit)
2. Append platform-specific terms per platform preferences defined in pack section 3 (e.g., `bilibili.com`, `taptap.com`, `reddit.com`)
3. Target count determined by Step 2.4

**For each search result**:
- Record source URL
- Extract original text summary (1-2 sentences)
- Determine which player segment from pack section 1 this belongs to
- Store as `evidence_anchor`

**Key discipline**:
- **Do not copy** original text as simulated comments — that's someone else's feedback, not this round's
- **Only borrow** the sentence patterns, tone, and emotion patterns of the original
- All real comment sources must appear in the final output's `search_meta.evidence_urls`

### 3.2 Unlaunched project → Pure pack inference

Skip search. Read `{pack}/player-segments.md` full text:
- Section 1 — Player portraits
- Section 2 — Sensitivity matrix
- Section 3 — Platform tone
- Section 4 — Project-specific emotion patterns

Sentence patterns and tone for all simulated comments are borrowed from pack section 4 language material.
In the `assumptions` field, mark "No real data, inferred based on pack portraits".

### 3.3 Search empty result fallback

If Step 3.1 actually searches and returns 0 relevant results:
- Record in `search_meta.empty_searches`
- Auto-degrade to 3.2 flow
- `assumptions` marked: "Launched but no comments found for this topic, inferred based on portraits"

---

## Step 4 · Match Player Segments and Topics

Read `{pack}/player-segments.md`, complete two tasks:

1. **Match topic buckets**: Map player-perceptible changes in document_text to topic buckets defined in pack section 2
2. **Identify sensitive segments**: Compare with section 2 sensitivity matrix, find segments with **high** sensitivity
   - These segments must appear in `player_segments` output
   - These segments' representative voices must appear in comment threads

---

## Step 5 · Generate Comment Threads

Read `references/comment-generation-rules.md`, strictly follow its rules:

- **Topic thread structure**: 4-7 items per topic (2-3 long + 2-3 medium + 2-4 short)
- **Negativity level**: Per user choice in Step 2.1
- **Platform tone**: Each comment carries one platform feel defined in pack section 3
- **Light interaction**: echoing / adding a knife / me-too / emotion escalation / gentle resonance
- **Project-specific emotion patterns**: Prioritize borrowing sentence patterns from pack section 4 language material

### For launched projects:

- Each comment can be associated with one `evidence_anchor` (original summary + URL)
- Mark `voice_source: "real_anchor"` | `"pack_pattern"` | `"inferred"`
- Real anchors are not mandatory, but better to have than not

### For unlaunched projects:

- All comments `voice_source: "pack_pattern"` or `"inferred"`
- Expressions with high similarity are marked in `assumptions` as "borrowing XX project pattern"

---

## Step 6 · Output

### JSON Mode (`response_format=json`)

```json
{
  "overall_risk": { "level": "low|medium|high", "reason": "..." },
  "likely_reactions": [ { "topic": "...", "summary": "...", "risk_level": "..." } ],
  "top_negative_topics": [ { "topic": "...", "why_triggered": "...", "evidence": [...] } ],
  "player_segments": [ { "segment": "...", "sensitivity": "...", "likely_focus": [...] } ],
  "simulated_comments": [
    {
      "topic": "...",
      "negativity_level": 1-5,
      "tone": "...",
      "platform": "...",
      "segment": "...",
      "comment": "...",
      "voice_source": "real_anchor | pack_pattern | inferred",
      "evidence_anchor": {
        "excerpt": "(if voice_source=real_anchor)",
        "url": "..."
      }
    }
  ],
  "search_meta": {
    "project_status": "launched | pre_launch",
    "searches_ran": [ { "query": "...", "result_count": 3 } ],
    "empty_searches": [ { "query": "..." } ],
    "evidence_urls": ["url1", "url2", "..."]
  },
  "assumptions": ["..."]
}
```

### Text Mode `both`

**Strictly follow this order**:

1. Simulated comments (grouped by topic, 4-7 items per group)
2. Risk assessment (1-2 paragraphs)
3. Main negative topics (bullet list)
4. Player segments (table or bullet)
5. Search provenance (if launched): which queries were searched, list of evidence URLs obtained

**Comment block must be at the very front**, do not write analysis framework first.

### Text Mode `comments` / `assessment`

Same as above but only output corresponding paragraphs.

---

## Self-Check List

Verify before output:

- [ ] Step 1.1 pack loading clear
- [ ] Step 1.2 project_status user selected
- [ ] Step 2.1 user selected negativity intensity, not default 3
- [ ] Comment tone sounds like real person speech, not an analyst
- [ ] No "players might / probably / roughly" style observer sentence patterns
- [ ] No English words / abbreviations / Chinese-English mixing (unless pack allows)
- [ ] 4-7 items per topic, with long, medium, and short
- [ ] Interactions between topics exist
- [ ] At least 2-3 player segments represented (per pack section 1)
- [ ] Each comment shows platform feel (per pack section 3)
- [ ] Level 5 comments are "more hurtful" not "louder"
- [ ] If launched: WebSearch actually ran, evidence_urls listed
- [ ] If pre_launch: assumptions clearly marked "inferred based on portraits"
- [ ] Did not copy original text as simulated comments, only borrowed sentence patterns

---

## Compliance of Search Output

When quoting real player comments:

- **Quoted original summary ≤ 40 characters**, do not copy full text
- Must mark URL or platform
- Do not expose user ID or personal information
- Only used for "learning style", not for dissemination

---

## What Not To Do

- **Do not**: Neutral design review (this skill only cares about negative emotions)
- **Do not**: Positive sentiment prediction (this skill only cares about negative)
- **Do not**: Generate real player IDs (unless user explicitly wants)
- **Do not**: Fabricate search results in pre_launch mode
- **Do not**: Skip search and directly invent in launched mode (unless Step 1.2 chose "do not search")
