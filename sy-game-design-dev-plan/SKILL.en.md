---
name: sy-game-design-dev-plan
description: Use when producing a dependency graph + scope partition (MVP/Alpha/Beta) for an executable game-design package. Triggers include "出开发计划" "做依赖图" "划分 MVP 范围" "列关键路径" "排期骨架". Produces task decomposition, Mermaid dependency graph, critical path, phase scoping, resource allocation, and risk list. **Does NOT estimate hours** — AI is unreliable at that; hours left blank for TL/PM to fill. Reads all upstream execution skills' output.
---

# Game Development Plan Skill

Based on all upstream executable design artifacts (system-spec / numbers / ui-spec / art-brief / qa-cases / data-points),
produce a **dependency graph + scope partition + risk list**.

**This skill does not estimate hours**. AI hour estimates are unreliable and can mislead the team. The hours section is left blank for the TL / PM to fill in.

---

## Workflow Overview

```
All upstream execution artifacts
  ↓
Step 1 · Load pack + collect all upstream documents
  ↓
Step 2 · Task decomposition + difficulty grading
  ↓
Step 3 · Dependency graph + critical path identification
  ↓
Step 4 · Phase scope partition (MVP/Alpha/Beta)
  ↓
Step 5 · Resource allocation suggestion + risk list
  ↓
Step 6 · Milestone skeleton + collaboration suggestions
  ↓
Step 7 · Save to disk + cross-acceptance matrix
```

---

## Step 1 · Load + Collect Upstream

### Must Read (read whatever exists)

- `*_SystemSpec_v*.md` (required)
- `*_Numbers_v*.md` (if any)
- `*_UISpec_v*.md` (if any)
- `*_ArtBrief_v*.md` (if any)
- `*_QACases_v*.md` (if any)
- `*_DataPoints_v*.md` (if any)
- `{pack}/exec-env.md` (required, determines phase partition and team roles)

### If Key Upstream is Missing

If only system-spec exists without others:

```
question: "Only system-spec detected. dev-plan recommends at least having qa-cases to accurately partition MVP. What to do?"
header: "How to Proceed"
options:
  - label: "Run qa-cases first, then come back (Recommended)"
    description: "Go call sy-game-design-qa-cases, then run this skill."
  - label: "Create simplified dev-plan based on system-spec only"
    description: "Only output task decomposition + phase scope + dependency graph, omit QA / telemetry integration tasks."
  - label: "Abort"
multiSelect: false
```

---

## Step 2 · Task Decomposition

### 2.1 Granularity Principle

Each F-XXX (from system-spec) is decomposed into several **tasks**. Task granularity:

- **1 task ≤ 1 week to complete**
- Overly large F-XXX split into multiple tasks
- Features spanning roles (programmer + artist + QA) must be split into separate tasks

### 2.2 Task Types

Extract from upstream documents:

- **Programmer (system logic)**: from system-spec
- **Programmer (config/tools)**: from numbers CSV integration
- **UI Frontend**: from each UI-XXX in ui-spec
- **Art**: from each ART-X-XXX in art-brief
- **Sound**: from sound category in art-brief
- **QA**: from test case collection in qa-cases
- **Data/Telemetry**: from telemetry integration in data-points

### 2.3 Difficulty Grading

Grade each task as **Easy / Medium / Hard / Unknown**:

- **Easy**: standard process, mature solution, low risk
- **Medium**: some design work required, but scope is clear
- **Hard**: involves new tech, cross-system, or obvious risk points
- **Unknown**: requires technical investigation to judge

"Unknown" grade tasks must list investigation suggestions in the risk list.

---

## Step 3 · Dependency Graph + Critical Path

### 3.1 Dependency Extraction

Extract dependencies from upstream documents:

- **system-spec dependencies**: section 8 "Clues for dev-plan" + inter-feature dependencies
- **numbers dependencies**: which fields numeric formulas depend on
- **ui-spec dependencies**: UI depends on system main flow being set up first
- **art-brief dependencies**: portraits → UI; UI can use placeholders before art is ready
- **qa-cases dependencies**: all QA test cases depend on corresponding features being completed
- **data-points dependencies**: telemetry depends on features being completed

### 3.2 Mermaid Dependency Graph

```mermaid
flowchart TD
  T002 --> T001
  T005 --> T001
  T001 --> T003
  ...
```

### 3.3 Critical Path Identification

**Critical path** = the longest dependency chain (blocks the entire flow).

Explicitly mark:
- Any task on this path being delayed = entire system launch delayed
- Recommend assigning high-skill personnel as priority
- "Skip-level" parallel execution not allowed

### 3.4 Parallelizable Branches

Branches independent of the critical path can be assigned to lower-priority personnel.

---

## Step 4 · Phase Scope Partition

### 4.1 Read exec-env.md Section 3

Project-defined MVP / Alpha / Beta scope.

### 4.2 Assign Tasks to Phases

Mark each task's phase affiliation. **Priority**:

- All tasks under F-XXX marked MVP → MVP
- Rest assigned by feature importance and dependency relationships

### 4.3 Preview to User

```markdown
## Phase Scope Preview

MVP ({M} tasks): T-001, T-002, ...
Alpha ({A} tasks): T-050, T-051, ...
Beta ({B} tasks): T-080, T-081, ...
```

AskUserQuestion:

```
question: "Phase partition as above. Correct?"
header: "Scope Confirmation"
options:
  - label: "Correct, continue generating full plan (Recommended)"
  - label: "A task should move to another phase"
  - label: "MVP too large/small, repartition"
multiSelect: false
```

---

## Step 5 · Resources + Risks

### 5.1 Resource Allocation

- Workload ratio by task type
- Personnel suggestions for critical path
- Outsourcable items (if exec-env allows)

### 5.2 Risk List

- **Technical risks**: from system-spec section 7
- **Dependency risks**: external systems, third-party SDKs, art assets
- **Unknown risks**: tasks graded "Unknown" → investigation suggestions

---

## Step 6 · Milestone + Collaboration

### 6.1 Milestone Skeleton

**Note**: Dates filled by PM / TL; this skill only provides structure:

- M0 Technical Investigation
- M1 MVP Internal Test
- M2 MVP Launch
- M3 Alpha
- M4 Beta
- M5 Official Launch

### 6.2 Collaboration Suggestions

Based on exec-env.md sections 2 and 4:
- Daily sync frequency
- Cross-role communication channels
- Collaboration arrangements when no PM exists

---

## Step 7 · Save to Disk

### Filename

`{system_name}_DevPlan_v{version}.md`

### Path

```
question: "Where should the development plan be saved?"
header: "Output Path"
options:
  - label: "{Project Workspace}/dev-plan/ (Recommended)"
  - label: "Same directory as system-spec"
  - label: "Manually specify current workspace"
multiSelect: false
```

### Cross-Acceptance Matrix

The document must end with "X. Cross-Acceptance Matrix" listing pre-delivery checklist.

### Return

- Absolute path
- Total task count + phase distribution
- Critical path length
- Hard / Unknown task count
- High-risk item count
- **Explicit reminder**: Hours section left blank, requires TL / PM to fill
- Next-step suggestions:
  - "After filling hours, can create detailed Gantt chart (Excel / Notion / Jira template)"
  - "Suggest syncing this dev-plan to `{exec-env task tracking tool}`"

---

## Self-Check List

- [ ] All upstream documents read (or explicitly marked as missing)
- [ ] Each F-XXX decomposed into at least 1-3 tasks
- [ ] Each task has a difficulty grade
- [ ] Mermaid dependency graph syntax correct (renderable)
- [ ] Critical path explicitly marked
- [ ] All tasks assigned to MVP/Alpha/Beta
- [ ] Step 4 phase partition confirmed by user
- [ ] Risk list includes investigation suggestions for "Unknown" tasks
- [ ] Milestone skeleton provided (dates left blank)
- [ ] Collaboration suggestions based on exec-env
- [ ] Cross-acceptance matrix complete
- [ ] Explicit reminder that hours need TL/PM to fill

---

## What Not To Do

- **Do not**: Estimate hours (AI cannot do this accurately, leave blank)
- **Do not**: Set specific dates (let PM fill them)
- **Do not**: Assign specific people (only give role suggestions, do not assign to named individuals)
- **Do not**: Import tasks in Jira / Linear format (only output markdown structure; import is left to tools)
- **Do not**: Replace TL / PM judgment (this skill only provides a skeleton; decision-making power stays with humans)
