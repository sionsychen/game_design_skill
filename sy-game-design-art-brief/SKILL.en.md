---
name: sy-game-design-art-brief
description: Use when producing a structured art requirement list (美术需求单) from a system-spec (+ optional ui-spec). Triggers include "出美术需求单" "列美术资源" "排美术工作量" "做美术任务清单" "给美术组发需求". Produces a per-asset table with ID / name / type / spec / purpose / reference / count / priority / estimated hours / deadline. Reads system-spec + ui-spec + exec-env pack.
---

# Game Art Requirements Skill

Based on art asset requirements identified in system-spec (+ ui-spec), produce a **structured, schedulable art requirements document**.
The art lead can read it and directly assign tasks, estimate hours, and manage outsourcing.

---

## Workflow Overview

```
Upstream system-spec + ui-spec (optional) + exec-env
  ↓
Step 1 · Load pack + read upstream specs
  ↓
Step 2 · Summarize resource requirements by category (character/scene/UI/effects/animation/audio)
  ↓
Step 3 · Fill in forms for each item (ID / spec / purpose / reference / priority / hours / deadline)
  ↓
Step 4 · Spec requirements + naming conventions + delivery process
  ↓
Step 5 · Save to disk + downstream hints
```

---

## Step 1 · Load + Read Upstream

### Must Read

- Upstream `*_SystemSpec_v*.md` (main input)
- Upstream `*_UISpec_v*.md` (if any) — identify UI icons / illustrations
- `{pack}/exec-env.md` — naming conventions / performance constraints / repo location
- `{pack}/visual-vocabulary.md` (if any) — reference styles

---

## Step 2 · Summarize by Category

Extract from system-spec section 8 "Clues for art-brief" and ui-spec component list, divided into 8 categories:

1. **Character / Creature** — character portraits, NPCs, enemies
2. **Scene / Environment** — backgrounds, sub-scenes, elements
3. **UI Icons** — button icons, function icons
4. **UI Illustrations** — backgrounds, decorative images, placeholder images
5. **Effects / Particles** — feedback, environment, combat
6. **Animation** — frame animation, skeletal animation, UI motion
7. **Audio** — SFX, BGM, ambient sound
8. **Fonts** — special fonts (if needed)

Preview for user:

```markdown
## Resource Requirement Summary (Initial Estimate)

| Category | Count |
|----------|-------|
| Character | 3 |
| Scene | 2 |
| UI Icons | 15 |
| ... | |
```

AskUserQuestion:

```
question: "Initial resource estimate as above. Start filling detailed forms, or adjust first?"
header: "How to Proceed"
options:
  - label: "Start filling forms (Recommended)"
  - label: "Estimate is off, I'll adjust"
  - label: "MVP only"
multiSelect: false
```

---

## Step 3 · Fill Forms for Each Item

Follow `references/template.md` section 2, one table per category. Key fields:

| Field | Description |
|-------|-------------|
| ID | `ART-{category}-{number}`, from exec-env.md naming convention |
| Name | Short Chinese name |
| Type | 2D / 3D / particles / frame sequence, etc. |
| Spec | Dimensions / polygon count / duration / format |
| Purpose | Which F-XXX / UI-XXX it serves |
| Reference Image | Path or description (can reference visual pack keywords) |
| Count | How many copies needed |
| Priority | P0 / P1 / P2 |
| Estimated Hours | **AI gives rough estimate only**, final confirmation by art lead |
| Deadline | Based on MVP/Alpha/Beta milestones in exec-env.md |

### Disclaimer for Hour Estimates

AI is not good at estimating hours. The estimate must include this disclaimer:
- Based on "general experience" (e.g., one UI icon = 0.5 day, one 3D character = 3-5 days)
- Does not account for project-specific pipeline complexity
- Final judgment subject to art lead or TA confirmation

---

## Step 4 · Specs / Naming / Delivery

Read from exec-env.md:
- Naming conventions (character prefix, scene prefix, icon prefix)
- Asset repo location
- Communication tools
- Target platform (determines resolution baseline)

Fill into `references/template.md` sections 3-5:
- Naming conventions
- Spec requirements summary (resolution / format / performance constraints)
- Delivery process (review milestones / access conventions / communication channels)

---

## Step 5 · Save to Disk

### Filename

`{system_name}_ArtBrief_v{version}.md`

### Path

```
question: "Where should the art requirements document be saved?"
header: "Output Path"
options:
  - label: "{Project Workspace}/art-brief/ (Recommended)"
  - label: "Same directory as system-spec"
  - label: "Manually specify current workspace"
multiSelect: false
```

### Return

- Absolute path
- Total resource count + breakdown by category
- Total estimated hours (with disclaimer)
- Critical-path resources (P0 + earliest deadline)
- Next-step suggestions:
  - "Want to generate reference images for some requirements?" → `sy-game-design-img-prompts` + `sy-game-design-prompts-to-img`
  - "dev-plan can summarize art workload" → `sy-game-design-dev-plan`

---

## Self-Check List

- [ ] Upstream system-spec + ui-spec (if any) have been read
- [ ] All 8 categories checked (explicitly write "none" for categories without assets)
- [ ] Each item has ID / spec / purpose / priority
- [ ] Naming conforms to exec-env.md conventions
- [ ] Specs based on target platform
- [ ] Hour estimates carry disclaimer
- [ ] Unresolved items explicitly listed
- [ ] Downstream suggestions provided (especially whether reference images are needed)

---

## What Not To Do

- **Do not**: Produce actual art assets (only produce requirements document)
- **Do not**: Replace art lead's hour judgment (only give rough estimate + disclaimer)
- **Do not**: Handle outsourcing management details (contracts / payments / QA, out of scope)
- **Do not**: Invent UI asset lists without ui-spec (write less for that part and annotate)
