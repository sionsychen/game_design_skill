---
name: sy-game-design-impression-more
description: Use when the user wants to expand a rough impression design doc into multiple comparable direction packages with explicit trade-offs. Triggers include "细化这个文档" "把这个印象案展开成几个方向" "先出 3-4 个细化策划案" "先做方案不急着出原型" "先把方向文档写出来我再选". Produces overview + direction-a/b/c(/d) files, each scored against pack-defined dimensions with a differentiation guarantee. Requires a framework pack for evaluation. Skeleton-review gate before expansion prevents wasted full writes.
---

# Game Design Impression Expansion Skill

Expand an impression document into **multiple comparable, saveable, alternative** direction design packages.
Style anchors come entirely from the framework pack (no built-in scoring dimensions or system type pool).

---

## Workflow Overview

```
Impression document / user description
  ↓
Step 1 · Pack loading decision + input reading + path decision
  ↓
Step 2 · Phase 1 impression deconstruction + requirement completion (display, do not save to disk)
  ↓
Step 3 · Direction count + subdirectory decision
  ↓
Step 4 · First output direction names + one-sentence positioning (preview directions, confirm before expanding)
  ↓
Step 5 · Phase 2 expand all directions, generate individual files one by one
  ↓
Step 6 · Phase 2.1 score summary + recommendation
  ↓
Step 7 · Save to disk + path report
```

**Key design**: Step 4 lets the user preview direction skeletons before expansion, avoiding wasted full documents written in the wrong direction.

---

## Step 1 · Pack Loading + Input + Path

### 1.1 Pack Loading

This skill **strongly depends on framework pack** (direction branching cannot be done without evaluation dimensions and system type pool).

Pack loading priority:
1. `pack_path` parameter → read `{pack}/framework.md` and `{pack}/tone.md`
2. Single-file parameter `framework_path` → read only the specified file
3. No pack → ask

When no pack, AskUserQuestion:

```
question: "Direction expansion needs framework pack to define evaluation dimensions and system types. Where is your pack?"
header: "Style Pack"
options:
  - label: "I have a pack, tell me the path"
    description: "I'll evaluate according to your pack."
  - label: "Skip pack binding, use generic MDA dimensions for evaluation"
    description: "Degraded mode: use mechanics/dynamics/aesthetics generic framework for scoring."
  - label: "Generate a blank pack template for me to fill in first"
    description: "Copy `_shared-examples/blank-pack/` for you to modify."
multiSelect: false
```

### 1.2 Input Reading

- **PDF**: prioritize extracting body semantics
- **DOCX**: preserve heading levels, module structure, tables
- **Markdown**: heading tree is the structure skeleton
- **Plain text/chat input**: actively categorize fragments, mark "inferred" sections
- **Images/screenshots**: as structure/style reference, do not pretend to see invisible details
- **Mixed multi-file**: distinguish main input from supplementary inputs; on conflict, prioritize the user's latest instructions

### 1.3 Path Decision

```
question: "Where should the direction expansion be saved?"
header: "Output Path"
options:
  - label: "{Project Workspace}/impression-more/ (Recommended)"
    description: "Follow project workspace conventions, convenient for subsequent skill references."
  - label: "impression-more/ subdirectory at the same level as pack"
    description: "Create directory next to pack, convenient for single-project aggregation."
  - label: "Manually specify current workspace"
    description: "You provide the absolute path."
multiSelect: false
```

---

## Step 2 · Phase 1 · Impression Deconstruction + Requirement Completion

**Do not save to disk**, first display in conversation:

- Core fantasy
- Main loop
- Emotional value
- Why players will like it
- Modularizable parts
- Relationship with main game
- **Current most obvious information gaps** (this item affects whether Phase 2 can continue)
- Requirement completion: player repeat-visit reason / experience is short-term satisfaction or long-term immersion / core reward form /
  how content continues to grow / memorable moments / 3-5 most lacking requirement definitions

After completion, AskUserQuestion:

```
question: "Are the deconstruction results correct? Continue expanding directions, or supplement information first?"
header: "How to Proceed"
options:
  - label: "Deconstruction is correct, continue expanding directions (Recommended)"
    description: "Enter Phase 2 based on current deconstruction."
  - label: "I'll supplement some information before expanding"
    description: "I'll supplement core fantasy / player actions / emotional peaks, then you continue."
  - label: "Deconstruction is wrong, go back to impression document to chat again"
    description: "Jump out of this skill, go back to sy-game-design-impression."
multiSelect: false
```

---

## Step 3 · Direction Count + Subdirectory Naming

### 3.1 Direction Count

```
question: "Generate how many directions this time?"
header: "Direction Count"
options:
  - label: "3 (Recommended)"
    description: "Sufficient comparison without being overwhelming."
  - label: "4"
    description: "Broader coverage, suitable for early stages where direction is uncertain."
  - label: "2 strong contrasts"
    description: "Polarized comparison, suitable when you have an intuition but can't decide."
multiSelect: false
```

### 3.2 Subdirectory Naming

Automatically extract a short Chinese `{topic}` from the impression filename or core theme, display in reply and ask:

```
question: "I suggest naming the subfolder `{topic}`, is that OK?"
header: "Subdirectory Name"
options:
  - label: "OK, use `{topic}` (Recommended)"
    description: "Create a batch of direction documents under {root directory}/{topic}/."
  - label: "Change the name"
    description: "Tell me what name you want to use."
multiSelect: false
```

---

## Step 4 · Direction Preview (Key Decision Node)

**Do not immediately expand 3-4 full documents**. First output each direction's skeleton in the conversation:

```markdown
### Direction A: {Direction Name}
- System type (from pack section 5):
- One-sentence positioning:
- Dominant dimension (from pack section 2):
- Most compelling point:
- Biggest risk:

### Direction B: ...
### Direction C: ...
```

Then AskUserQuestion:

```
question: "Direction skeletons as above. Expand into full documents, or adjust first?"
header: "Expansion Method"
options:
  - label: "Skeletons correct, expand all (Recommended)"
    description: "Expand each direction into a full document, estimated {N} markdown files."
  - label: "First only expand Direction A"
    description: "Deep dive into single direction, talk about other directions later."
  - label: "Directions need adjustment"
    description: "Tell me which direction to change, I'll re-output the skeleton."
multiSelect: false
```

### Direction Differentiation Hard Constraint

Before expansion, self-check: compare pack system type pool, **core loops between directions must be essentially different**.
If two directions can be "merged into one sentence description", merge and redo, do not expand.

---

## Step 5 · Phase 2 · Expand Each Direction

### 5.1 Read Template

Read `references/template-direction.md`, strictly follow its section structure.
Pack placeholders (e.g., dimension names, system types) are dynamically replaced from framework.md.

### 5.2 Each Direction = One Independent md

Filename: `{topic}-direction-{a/b/c/d}.md`

Fill in the "VII. Style Score" section of each document according to the dimensions defined by the pack.

### 5.3 Writing Tone

Follow tone pack (if loaded). When tone pack is not loaded, follow general neutral principles.

---

## Step 6 · Phase 2.1 · Scoring and Recommendation

### 6.1 Generate Overview

Read `references/template-overview.md`, write:

- Phase 1 deconstruction results
- Phase 1.1 requirement completion
- Direction overview table (each direction's total style score)
- Score summary table (Lens thinking 6 dimensions + total style score)
- Recommendation (most stable / most potential / most recognizable / most aligned with project style / most cautious)

### 6.2 File List

```
{root directory}/{topic}/
├── {topic}-overview.md         Must output
├── {topic}-direction-a.md      Must output
├── {topic}-direction-b.md      Must output
├── {topic}-direction-c.md      Must output
├── {topic}-direction-d.md      (if direction count = 4)
└── imgs/                        (optional, create later if illustrations needed)
```

---

## Step 7 · Path Report

Reply ending **must** independently list all file paths:

```
## Document Paths This Round
- Root directory: {absolute path}/
- Case folder: {topic}/
- Overview: {absolute path}/{topic}/{topic}-overview.md
- Direction A: {absolute path}/{topic}/{topic}-direction-a.md
- Direction B: ...
- Direction C: ...
- Direction D: (if any)
```

Rules:
- Give to file name level, not just directory
- Explicitly explain ungenerated items
- If no file was written this round, write "No files generated this round"

---

## Delivery Summary

- Which directions are most worth continuing to push forward
- Which direction is most suitable for prototyping first
- Which direction most matches project style
- Which direction looks good but has the highest current risk
- User next-step suggested actions:
  - "Pick a direction and proceed to image generation" → `sy-game-design-img-prompts`
  - "Want to iterate the impression document again" → `sy-game-design-impression`

---

## What Not To Do

- **Do not**: Generate image prompts and batch image generation (let `sy-game-design-img-prompts` + `sy-game-design-prompts-to-img` do that)
- **Do not**: Invent scoring dimensions without a pack (can degrade to generic MDA)

---

## Self-Check List

Check before saving to disk:

- [ ] Step 1 pack loading status clear
- [ ] Path confirmed by user in Step 1.3
- [ ] Phase 1 deconstruction displayed in conversation, user nodded
- [ ] Direction skeleton Step 4 displayed, user approved expansion
- [ ] Core loops between directions are essentially different
- [ ] Each direction document's style score filled according to pack dimensions
- [ ] Each direction's risk de-weighting signal self-check completed (per pack signals)
- [ ] Each direction has "core mechanism hook" explanation (if pack defines)
- [ ] Overview recommendation conclusion clear, not "all OK"
- [ ] Path report given to file level
