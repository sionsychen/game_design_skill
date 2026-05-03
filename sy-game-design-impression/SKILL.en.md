---
name: sy-game-design-impression
description: Use when the user wants to turn a rough gameplay idea into a project-flavored game-design impression document (印象预案). Triggers include "写个印象案" "做个印象预案" "基于某个系统做印象案" "先出游戏方向" "给我一份印象预案". Produces a single Markdown design doc. Evaluation dimensions, emotional tone, and writing style are all driven by a user-supplied `pack_path` (no built-in style bias). Scores the plan against pack-defined dimensions before writing to disk.
---

# Game Design Impression Skill

Transforms a user's rough gameplay idea into an **actionable, evaluable** impression document.

**Core Concept**: This skill only manages the "process skeleton." All style-related content (evaluation dimensions, emotional tone, writing voice, system type pool) is provided by the user's **pack**. The skill can run without a pack, but the evaluation step will be downgraded.

---

## Workflow Overview

```
User idea
  ↓
Step 1 · Pack Loading Decision
  ↓
Step 2 · Information Confirmation (AskUserQuestion to fill key gaps)
  ↓
Step 3 · Path Decision (AskUserQuestion to select output directory)
  ↓
Step 4 · Read pack + generate impression document
  ↓
Step 5 · Style Evaluation (against pack-defined dimensions)
  ↓
Step 6 · Write file + expose path
  ↓
Step 7 · Optional · Direction Variants (only when user explicitly requests)
```

---

## Step 1 · Pack Loading

This skill can load a pack in any of the following ways (priority high to low):

1. **Explicit pack_path parameter**: User provides a directory path → read `{pack}/framework.md` and `{pack}/tone.md`
2. **Single-file override**: User provides `framework_path` or `tone_path` as a single file path → read only that file
3. **Inline dimensions**: User directly provides `evaluation_dimensions` array → highest priority, skip pack reading
4. **No pack**: User provides nothing → degraded execution

### Degraded Strategy (No Pack)

If there is **no pack at all**, ask once:

```
question: "Which project style should this impression use? I don't see a pack."
header: "Style Pack"
options:
  - label: "Tell me the pack directory path"
    description: "I'll evaluate and polish according to your project pack."
  - label: "Skip pack binding, use a neutral skeleton"
    description: "The evaluation section will be left blank; you can fill it in later."
  - label: "Generate a blank pack template for me"
    description: "I'll copy `_shared-examples/blank-pack/` for you to fill in, then come back."
multiSelect: false
```

When "Neutral skeleton" is chosen, the document header must clearly state `⚠️ This document is not bound to a pack; the style evaluation section is left blank`.

---

## Step 2 · Information Confirmation

Before generating, if any of the following information is missing or vague, **combine into a single question** (do not ask separately):

- System name — free-text follow-up (free naming is not suitable for options)
- Preferred evaluation dimensions — if not specified, display the dimension list from the pack for the user to select (multi-select)
- Desired emotional peak — if the user hasn't mentioned it, generate a first draft using the pack's default emotional tone, then ask afterward

**Starting to write without confirming the system name is a violation.**

---

## Step 3 · Path Decision

```
question: "Where should this impression document be saved?"
header: "Output Path"
options:
  - label: "{Project Workspace}/impression/ (Recommended)"
    description: "Save according to project workspace conventions,便于后续 skill 引用。"
  - label: "impression/ subdirectory alongside the pack"
    description: "Create impression/ next to the pack, convenient for single-project aggregation."
  - label: "Manually specify current workspace"
    description: "You provide the absolute path."
multiSelect: false
```

No need to ask again when creating the directory for the first time; create it directly.

---

## Step 4 · Read and Generate

### 4.1 Read Two References

- `{pack}/framework.md` (if pack is loaded) — emotional tone / evaluation dimensions / risk signals / system type pool
- `{pack}/tone.md` (if pack is loaded) — blocklist/allowlist words
- `references/template.md` — document section structure

### 4.2 Generation Principles

- **Experience first** — answer first: why would players want to enter? What is the emotional peak? What image/action/feedback makes it memorable?
- **Core fun priority** — the plan must map to multiple evaluation dimensions defined by the pack, with a clear dominant dimension
- **Core mechanism hook** — if the pack defines "core mechanism hooks" in section 3, this system must explain the interaction or explicitly state "not involved"
- **Emotional curve** — write 3-5 emotional nodes the player experiences within the system

### 4.3 Writing Voice

If a tone pack is loaded, strictly follow section 2 (blocklist) and section 3 (allowlist) of the pack.

If there is no tone pack, use general neutral principles:
- Avoid business jargon (enablement, grasp point, closed loop, LTV)
- Avoid strong imperatives ("must", "immediately", "right now")
- Prefer soft expressions ("suggest", "can", "suitable")

---

## Step 5 · Style Evaluation

After generating the draft, score each dimension defined by the pack in the "II. Style Evaluation" section of the same document.

### With Pack

- Read evaluation dimensions and thresholds from `framework.md` section 2
- Score each dimension 0-2
- Judge according to the pack-defined thresholds (different projects can have different thresholds)
- **Total score below standard** → tell the user in conversation: "This direction is far from the {project} style (score {X}/{Y}). Suggest discussing whether to change direction first."
- **Total score in middle range** → flag weak dimensions in red, AskUserQuestion:

```
question: "Style score {X}/{Y}, {dimension} is relatively weak. What do you want to do?"
header: "How to Proceed"
options:
  - "Supplement a version before saving"
  - "Save as-is for now, supplement in the next round (Recommended)"
  - "Direction may be wrong, go back to requirements layer"
multiSelect: false
```

### Without Pack

- Evaluation section left blank
- Add `⚠️ No pack bound, style evaluation skipped` to document header
- Proceed directly to Step 6

---

## Step 6 · Write File

### 6.1 Path

`{root directory chosen in Step 3}/【v{version}】{project_prefix}_{system_name}_Impression.md`

- First time `v0.1`, iterative versions `v0.2`, `v0.3`...
- If the pack does not define a project prefix, default to system name
- If the system name contains file system invalid characters, replace with underscores first

### 6.2 Overwrite Confirmation

If a same-version file already exists, AskUserQuestion:

```
question: "Target file already exists: {path}. How to handle?"
header: "Overwrite Method"
options:
  - label: "Append new version, keep old (Recommended)"
    description: "Generate v{N+1}, old file untouched, convenient for comparison."
  - label: "Overwrite old file directly"
    description: "Old content cannot be recovered."
  - label: "Show me a summary of the old file first"
    description: "Show a one-sentence summary of the old file, then you decide."
multiSelect: false
```

### 6.3 Return Format

After successful write, the reply must include:

- Full absolute path
- This session's style evaluation score (if pack exists)
- 1-2 sentence "core of this version"
- Next optional actions: "Continue adjusting / Direction variants / Enter sy-game-design-impression-more / Stop"

---

## Step 7 · Direction Variants (Optional)

**Trigger keywords**: "Give me a few directions", "Make direction comparisons", "Give me multiple plans to compare",
"At least 3 directions", "Include recommended direction".

### 7.1 Direction Count Decision

```
question: "How many directional plans should I generate?"
header: "Number of Directions"
options:
  - label: "3 (Recommended)"
    description: "Sufficient comparison without being overwhelming."
  - label: "4"
    description: "Broader coverage, suitable for early stages where direction is uncertain."
  - label: "2 strong contrasts"
    description: "Polarized comparison, suitable when you have an intuition but can't decide."
multiSelect: false
```

### 7.2 Output Structure

Append to the end of the impression document:

```markdown
## V. Direction Variants and Recommendation

### Direction A: {Name}
- **System Type** (if pack defines a type pool, pick from it):
- Core Experience:
- Main Loop:
- Most Compelling Point:
- Biggest Risk:
- MVP Suggestion:
- Style Score (if pack defines dimensions):

### Direction B / C: (as needed)

### Comprehensive Recommendation
- Recommended Main Direction:
- Reasoning:
- Directions Not Recommended for Priority:
- Next Step Suggestion:
```

### 7.3 Difference Hard Constraint

**Core loops must differ between directions**; reskinning is not acceptable.
If two directions are essentially the same gameplay with different wording, merge and redo.

For complex direction variants, it is recommended to use `sy-game-design-impression-more` directly.

---

## Writing Rules

1. Professional, actionable voice; no empty praise; calibrate according to tone pack
2. Not purely worldview description — must write player actions, feedback, and loops
3. Not purely feature list — must write experience goals and emotional curve
4. Default output: Chinese Markdown
5. When information is insufficient, give a actionable first draft first, but explicitly mark "assumption"
6. If pack provides evaluation dimensions, evaluation is a mandatory step

---

## Self-Check List

Check before saving:

- [ ] Step 1 pack loading status clear (loaded / degraded / inline)
- [ ] All sections of `references/template.md` are filled in
- [ ] If pack exists: all dimensions in evaluation section have scores and explanations
- [ ] If no pack: document header marked "No pack bound"
- [ ] Player actions/feedback/emotional curve clear, not just system settings
- [ ] Risk de-weight signal self-check all checked (if pack defines signals)
- [ ] Path confirmed by user in Step 3, not arbitrarily decided by AI
- [ ] Filename conforms to `【vX.X】{prefix}_{system_name}_Impression.md` convention
- [ ] Return includes absolute path, score, and next-step options

---

## What Not To Do

- **Do not**: Deep direction comparison (let `sy-game-design-impression-more` handle it)
- **Do not**: Generate image prompts (let `sy-game-design-img-prompts` handle it)
- **Do not**: Simulate player comments (let `sy-game-design-player-comments` handle it)
- **Do not**: Invent scoring criteria without a pack (degrade and leave blank)

This skill does one thing only: organize an idea into a qualified impression document, with style evaluation according to the project pack.
