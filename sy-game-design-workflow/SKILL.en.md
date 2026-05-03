---
name: sy-game-design-workflow
description: Use when the user wants to run a full game-design pipeline end-to-end. Triggers include "走完整流程出策划案" "从头到尾做一个游戏设计方案" "完整策划工作流" "一键出全套策划案" "从想法到 Word 提案" "从想法到可执行策划包". After Phase 7 (direction locked), the user picks a terminus: (A) Proposal Word for pitch/review, (B) Executable design pack for development, or (C) Both. Optional Phase (tagging) skipped by default.
---

# Game Design Full Workflow Skill#

Orchestrate the full pipeline from "one game design idea" to "deliverable artifacts". This skill does NOT execute specifically — each Phase calls the corresponding sub-skill.

**This workflow has two terminus options** (user chooses after Phase 7):
- 🅐 **Proposal path**: Word proposal doc (for review / pitch)
- 🅑 **Executable path**: Executable design pack (system-spec + numbers + ui-spec + art-brief + qa-cases + data-points + dev-plan)
- 🅒 **Both in sequence**: First proposal for review, then executable pack after approval

---

## Boundary Declaration#

> ⚠️ **This workflow does NOT include an HTML interactive prototype phase.**
> 🅐 Terminus is Word proposal document.
> 🅑 Terminus is executable design pack (markdown + CSV + Mermaid diagrams).

---

## General Principles#

- **AI is an orchestrator**; each Phase's execution is handed to the corresponding sub-skill
- **Pause at 🛑 nodes**: Steps marked with 🛑 must wait for explicit user feedback before continuing
- **Optional phase**: `sy-game-design-impression-tagging` is **skipped by default**
  - Only enabled when user explicitly says "do relation graph tagging"
- **Iteration priority**: Phases 1/3/5 can be called multiple times; each time with a new version number
- **Intermediate artifact persistence**: Path to each Phase's output is communicated to the user
- **Gentle tone**: Per pack's tone.md (if loaded) or general neutral principles#

---

## Phase 0 · Workflow Startup Configuration#

**Ask all workflow configuration at once (don't ask one by one).**

### 0.1 Pack Path Decision#

```
question: "Which pack should the entire workflow use?"
header: "Pack"
options:
  - label: "Tell me the pack directory path"
  - label: "Skip pack, use neutral skeleton"
  - label: "First generate blank pack templates for me to fill in"
multiSelect: false
```

### 0.2 Unified Root Directory Decision#

```
question: "Where should all workflow outputs be saved?"
header: "Root Directory"
options:
  - label: "{Project Workspace}/{system_name}/ (Recommended)"
  - label: "Same level as pack in {system_name}/"
  - label: "Manually specify root directory"
multiSelect: false
```

Sub-directory conventions:
```
{root}/
├── impression/              Phase 1/3/5 all impression plan versions
├── impression-more/          Phase 7 direction expansion
├── player-comments/         Phase 4 player comments (if saved to disk)
# The following are created depending on Phase 7 branch#
├── img-prompts/             🅐 Phase 8 image generation prompts
├── generated-imgs/          🅐 Phase 9 prototype images
├── word-delivery/           🅐 Phase 10 final Word
├── system-spec/             🅑 Phase E1 system spec
├── numbers/                 🅑 Phase E2 numeric specs
├── ui-spec/                 🅑 Phase E2 UI specs
├── art-brief/               🅑 Phase E2 art brief
├── qa-cases/                🅑 Phase E2 QA cases
├── data-points/             🅑 Phase E2 data points
└── dev-plan/                🅑 Phase E3 dev plan
```

### 0.3 Project Status Decision (for Phase 4)#

```
question: "Is the project for this workflow already launched or not yet launched?"  header: "Project Status"
options:
  - label: "Launched (can search for real comments) (Recommended)"
  - label: "Not launched / early internal plan"
multiSelect: false
```

If first option is chosen, additionally ask for the project name (used as search keyword).

### 0.4 Opening Notice#

Tell the user the overall workflow structure + mention that after Phase 7 they'll need to choose a terminus.

---

## Phase 1 · Initial Impression Plan#

**Call**: `sy-game-design-impression`

1. Tell user: "Entering Phase 1, producing the first impression plan draft."
2. Artifact: `{root}/impression/【v0.1】{prefix}_{system_name}_Impression.md`

### 🛑 Phase 1 Confirmation Node#

- Continue adjusting v0.1 / enter Phase 3 to deepen / directly enter Phase 4 player comments#

---

## Phase 2 · Relation Graph (Optional, skipped by default)#

**Call**: `sy-game-design-impression-tagging`

Only enters when user explicitly requests it.

---

## Phase 3 · Multi-Round Deepening#

**Call**: `sy-game-design-impression`

Multi-round iteration, incrementing version numbers until user says "OK, that's good."

---

## Phase 4 · Player Sentiment Simulation#

**Call**: `sy-game-design-player-comments`

Launched → WebSearch to capture real comment anchors.
Not launched → pure inference based on pack portraits.

### 🛑 Phase 4 Confirmation Node#

- Go back to Phase 3 to adjust / enter Phase 5 to iterate / skip to Phase 7#

---

## Phase 5 · Further Iteration#

**Call**: `sy-game-design-impression`

Iterate based on risks exposed in Phase 4, same as Phase 3.

---

## Phase 7 · Direction Expansion#

**Call**: `sy-game-design-impression-more`

Execute multi-direction expansion, running its own complete internal flow (including two-stage preview).

### 🛑 Phase 7 Finalization Node + **Terminus Choice**#

After direction is finalized, **MUST ask**:

```
question: "Direction has been finalized. How to proceed next?"
header: "Workflow Terminus"
options:
  - label: "🅐 Generate proposal Word (for review / pitch) (Recommended)"
    description: "Run Phase 8-10: generate image prompts + batch images + package Word proposal. Suitable for presenting to management or investors."
  - label: "🅑 Generate executable design pack (for development)"
    description: "Run Phase E1-E3: system-spec + numbers + ui-spec + art-brief + qa-cases + data-points + dev-plan. Suitable when direction is confirmed and ready for development."
  - label: "🅒 Do both (proposal first, then executable)"
    description: "First run Phase 8-10 to generate proposal. After review approval, then run Phase E1-E3 to generate executable pack. Both artifacts produced."
  - label: "🛑 Stop first, I want to think more"
    description: "Keep direction document; come back when you decide."
multiSelect: false
```

**Depending on choice, enter different subsequent Phases**:
- 🅐 → "Proposal Path" below
- 🅑 → "Executable Path" below
- 🅒 → first run "Proposal Path", then after completion 🛑 confirm entering "Executable Path"

---

## Proposal Path (🅐)#

### Phase 8 · Generate Image Prompts#

**Call**: `sy-game-design-img-prompts`

Input: Phase 7 finalized direction + visual pack
Artifact: `{root}/img-prompts/{gameplay_name}_ImagePrompts.md`

### 🛑 Phase 8 Confirmation Node#

- Enter Phase 9 / adjust prompts#

### Phase 9 · Batch Generate Images#

**Call**: `sy-game-design-prompts-to-img`

Has first-image preview decision built in.
Artifact: `{root}/generated-imgs/{date}/`

### 🛑 Phase 9 Confirmation Node#

- Enter Phase 10 / upgrade to 2K/4K / re-run failed images#

### Phase 10 · Consolidate Word#

**Call**: `sy-game-design-md-to-word`

Input: Phase 7 finalized document + Phase 9 images + tone pack
Artifact: `{root}/word-delivery/{gameplay_name}.docx`

### 🛑 Phase 10 Terminus#

Proposal path completed. **Must ask**:

```
question: "🅐 Proposal path completed. Word has been generated. Next steps?"
header: "Continue to Push Forward"
options:
  - label: "Complete workflow, output final delivery checklist (Recommended if only Word needed)"
    description: "End; list all output paths."
  - label: "Continue to 🅑 executable path"
    description: "Based on the same Phase 7 finalized direction, do system-spec + numbers + ui-spec + art-brief + qa-cases + data-points + dev-plan."
multiSelect: false
```

If "Complete" is chosen, output 🅐 terminus summary and end.
If "Continue" is chosen, enter Phase E1 (enter 🅒 mode).

---

## Executable Path (🅑)#

### Phase E1 · System Specification#

**Call**: `sy-game-design-system-spec`

Input: Phase 7 finalized direction
Artifact: `{root}/system-spec/{system_name}_SystemSpec_v0.1.md`

### 🛑 Phase E1 Confirmation Node#

```
question: "System spec completed. How to proceed?"
header: "How to Proceed"
options:
  - label: "Expand E2 series (Recommended)"
    description: "Simultaneously launch numbers / ui-spec / art-brief / qa-cases / data-points."
  - label: "Only do a few key E2 ones"
    description: "Tell me which ones (e.g., 'only numbers + ui-spec')."
  - label: "System spec needs adjustment"
multiSelect: false
```

### Phase E2 · Parallel Expansion (Series)#

These 5 skills **can be run in parallel** (no inter-dependencies):

#### E2.1 · Numeric Specs#

**Call**: `sy-game-design-numbers` (if exec-env has numbers designer role)
Artifact: `{root}/numbers/{system_name}_Numbers_v0.1.md` + CSV

#### E2.2 · UI Specs#

**Call**: `sy-game-design-ui-spec`
Artifact: `{root}/ui-spec/{system_name}_UISpec_v0.1.md`

#### E2.3 · Art Brief#

**Call**: `sy-game-design-art-brief`
Artifact: `{root}/art-brief/{system_name}_ArtBrief_v0.1.md`

#### E2.4 · QA Cases#

**Call**: `sy-game-design-qa-cases`
Artifact: `{root}/qa-cases/{system_name}_QACases_v0.1.md`

#### E2.5 · Data Points#

**Call**: `sy-game-design-data-points`
Artifact: `{root}/data-points/{system_name}_DataPoints_v0.1.md`

### 🛑 Phase E2 Comprehensive Confirmation Node#

After all 5 skills have finished running:

```
question: "E2 series 5 skills have all finished running. Enter dev-plan to consolidate?"
header: "How to Proceed"
options:
  - label: "Enter Phase E3 dev-plan (Recommended)"
    description: "Based on all E1-E2 artifacts to generate dependency graph + scope partition."
  - label: "A certain E2 item needs adjustment"
    description: "Tell me which one, I'll re-run it."
  - label: "Stop at this point, dev-plan temporarily not done"
    description: "E2 artifacts preserved. TL can do scheduling themselves based on this."
multiSelect: false
```

### Phase E3 · Development Plan#

**Call**: `sy-game-design-dev-plan`

Input: All E1-E2 artifacts
Artifact: `{root}/dev-plan/{system_name}_DevPlan_v0.1.md`

### 🛑 Phase E3 Terminus#

Executable path completed. Return complete artifact checklist:

```markdown
## Executable Design Pack Delivery Checklist#

### Impression Stage#
- Impression plan final version: {path}
- Finalized direction: {path}
- Player sentiment report: {path} (if Phase 4 saved to disk)

### Executable Design Pack#
- System spec: {path}
- Numeric specs: {path} (if any)
- UI specs: {path} (if any)
- Art brief: {path} (if any)
- QA cases: {path} (if any)
- Data points: {path} (if any)
- Development plan: {path}  ★

### Next Steps#
- TL / PM fills in hours in dev-plan → Gantt chart
- Sync to {exec-env task tracking tool}
- Kickoff meeting, assign tasks per dev-plan
```

---

## Workflow Completion Summary#

After all Phases are completed, provide delivery checklist per user's chosen terminus.

### If 🅐 Proposal Path#

```markdown
## This Workflow Output: Proposal Path#

### Core Documents#
- Impression plan final version: {path}
- Direction expansion overview: {path}
- Selected direction plan: {path}

### Prototype Image Resources#
- Image generation Prompts: {path}
- Prototype images: {path} (total N images)

### Final Deliverable#
- **Word Proposal**: {path}  ★

### Next Steps#
- Distribute Word for review
- After review approval, can switch to executable path to generate development documents
```

### If 🅑 Executable Path#

```markdown
## This Workflow Output: Executable Path#

### Impression Stage#
- Impression plan final version: {path}
- Finalized direction: {path}
- Player sentiment report: {path} (if Phase 4 saved to disk)

### Executable Design Pack#
- System spec: {path}
- Numeric specs: {path} (if any)
- UI specs: {path} (if any)
- Art brief: {path} (if any)
- QA cases: {path} (if any)
- Data points: {path} (if any)
- Development plan: {path}  ★

### Next Steps#
- TL / PM fills in hours → Gantt chart
- Sync to task tracking tool
- Kickoff meeting#
```

### If 🅒 Both Done#

First list 🅐 proposal path complete delivery checklist (same as above), then list 🅑 executable path complete delivery checklist (same as above), finally add:

```markdown
## 🅒 Dual Terminus Explanation#

Both paths are based on the same Phase 7 finalized direction. Word proposal and executable design pack have consistent content without conflicting cross-references.
Review team sees Word; development team uses the design pack, art/QA references corresponding sub-items in the pack.
```

---

## Exception Handling Conventions#

| Situation | Handling Method |
|-----------|----------------|
| User wants to end early | Immediately stop, inform of all file paths currently available; do NOT force pushing subsequent |
| A sub-skill execution fails | Clearly report failure reason; inform user can skip this Phase and continue |
| User wants to go back to previous Phase | Allow retreat at any time |
| User mid-way changes system name / direction | Subsequent file names and paths follow the newest name for updates |
| Phase 7 user cannot select single direction | Allow merging multiple directions or splitting into two parallel routes |
| Phase E2 a skill downgraded due to role missing | Inform user of downgrade content; continue pushing |
| Phase E3 upstream documents incomplete | Let user decide whether to do simplified version based on system-spec |
---

## Self-Check List#

Verify after entire workflow is run:

- [ ] Phase 0 startup configuration (pack / root directory / project status) confirmed by user
- [ ] Phase 7 terminus explicitly chosen by user
- [ ] Each 🛑 node waited for user feedback
- [ ] Optional Phase (2) skipped by default, unless user explicitly enabled
- [ ] All artifacts saved under Phase 0.2 chosen root directory
- [ ] Absolute paths for each artifact communicated to user
- [ ] If 🅐 chosen: Phase 10 Word can be opened, image count non-zero
- [ ] If 🅑 chosen: Phase E3 dev-plan contains complete dependency graph + scope partition
- [ ] If 🅒 chosen: Both path artifacts listed in delivery checklist
- [ ] Summary checklist lists all output paths

---

## What Not To Do#

- **Do not**: Include HTML interactive prototype (not part of this workflow)
- **Do not**: Directly call image generation API (let Phase 9's sub-skill handle it)
- **Do not**: Skip 🛑 confirmation nodes
- **Do not**: Proactively recommend optional Phase (skipped by default, only done when user says)
- **Do not**: After Phase 7, unilaterally choose terminus (MUST ask)
- **Do not**: Estimate work hours within 🅑 path (dev-plan does NOT estimate hours)
