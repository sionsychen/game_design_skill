---
name: sy-game-design-system-spec
description: Use when converting an approved game-design direction into a mid-grained executable system specification (系统规格案). Triggers include "把方向变成可执行策划" "出系统规格" "拆功能清单" "列模块接口" "把印象案变成开发能接的文档" "详细拆解系统". Produces a spec with feature tree (F-XXX), flow diagrams, state machines, data entities, interfaces/events, and downstream hooks for numbers/ui-spec/art-brief/qa-cases/data-points/dev-plan. Reads framework + exec-env pack files.
---

# Game System Specification Skill#

Decompose an **approved direction** into a **mid-granularity executabel system specification**.
After programmers read it, they can start scheduling; after artists/numbers designers/QA read it, they know what to do.

**This is the entry skill for the executabel design path**. Subsequent numbers / ui-spec / art-brief /
qa-cases / data-points / dev-plan all expand based on this spec.

---

## Workflow Overview

```
Upstream input (direction finalized / impression plan final version)
  ↓
Step 1 · Pack loading + input reading
  ↓
Step 2 · Phase assignment + feature list preview
  ↓
Step 3 · After user confirms feature skeleton, expand mid-granularity details
  ↓
Step 4 · Supplement flowcharts / state machines / data structures / interfaces
  ↓
Step 5 · Feasibility / engineering constraints check
  ↓
Step 6 · Write downstream skill hints + save to disk
```

---

## Step 1 · Pack Loading + Input Reading#

### 1.1 Pack Loading (Recommended Required)#

Pack loading priority: `pack_path` → single file → no pack downgrade

**Key files**:
- `{pack}/exec-env.md` — tech stack / team roles / development pace / engineering rules
- `{pack}/framework.md` — scoring dimensions (for memorizing upstream experience goals)

When no exec-env.md:
```
question: "system-spec needs exec-env.md to provide engineering constraint-related suggestions. Want to supplement first?"
header: "exec-env"
options:
  - label: "Tell me exec-env.md path (Recommended)"
    description: "I'll do feasibility checks per the engineering environment."
  - label: "First don't supplement, I only want feature list and interfaces"
    description: "Output skips technical dependency / engineering rules check sections."
  - label: "Generate a blank-pack template for me to fill in, then come back"
    description: "Copy exec-env.md blank template."
multiSelect: false
```

### 1.2 Input Reading#

Input types (by priority):
1. Direction finalization document (output from sy-game-design-impression-more Phase 7)
2. Impression plan final version (output from sy-game-design-impression multi-round iteration)
3. User oral description or pasted plan summary

**If input is not "a single selected direction"**, prompt user: system-spec is not suitable for processing multiple directions simultaneously; suggest finalizing the direction in `sy-game-design-impression-more` first.

---

## Step 2 · Phase Assignment + Feature List Preview (**Key Decision Node**)

### 2.1 Phase Assignment#

Based on the pack's MVP/Alpha/Beta scope definition, which phase does this system belong to?

```
question: "Which phase does this system belong to?"
header: "Phase"
options:
  - label: "MVP"
    description: "Core experience must-have, do first."
  - label: "Alpha"
    description: "Expanded content, do after MVP verification."
  - label: "Beta"
    description: "Polish/incremental content, do last."
  - label: "Spans multiple phases"
    description: "The system itself is MVP-required, but F-XXX within it are distributed across different phases."
multiSelect: false
```

### 2.2 Feature List Preview#

**Do not directly expand all feature details**. First output a level-1 feature list for the user to review:

```markdown
## Feature List (Draft)

| Feature ID | Feature Name | One-Sentence Description | Priority | MVP? |
|------------|--------------|--------------------------|----------|-------|
| F-001      | {Feature Name} |                          | P0       | Yes   |
| F-002      | ...          |                          | P1       | No    |
| ...        |              |                          |          |       |
```

Then AskUserQuestion:

```
question: "Feature list as above. Expand into full spec, or adjust first?"
header: "Expand Method"
options:
  - label: "List is correct, expand all (Recommended)"
    description: "Expand each feature into mid-granularity details, estimated {N} feature points."
  - label: "The list is missing something / has redundancies"
    description: "Tell me what to add/remove/modify."
  - label: "List granularity is too fine or too coarse"
    description: "Adjust granularity together (e.g., merge adjacent features, or split compound features)."
multiSelect: false
```

**Never** write the full spec without this confirmation.

---

## Step 3 · Expand Mid-Granularity Details#

For each confirmed F-XXX, expand per section 2.2 of `references/template.md`:

- One-sentence description
- Player perspective trigger
- Input / output / core rules / boundary exceptions
- Dependencies (upstream features / numbers / UI / art)
- Priority reason

### Granularity Principle#

Mid-granularity = after programmers read it, they know "what things to do" but "specific algorithms/implementation details" need separate design:

- ✅ "After attack hits, calculate damage per formula, specific formula see numbers"
- ❌ "Damage = (ATK - DEF) × (1 + CritRate × CritDmg) × RandomFloat(0.9, 1.1)" (too detailed)
- ❌ "Build a combat system" (too coarse)

---

## Step 4 · Flowcharts / State Machines / Data Structures / Interfaces#

### 4.1 Main Flowchart (Mermaid)#

Use Mermaid `flowchart TD` to draw the main flow. For complex features, draw sub-flows separately.

### 4.2 State Machine (if applicable)#

If the system contains finite states (combat, fishing, building, etc.), draw Mermaid `stateDiagram-v2`.
For each state, list: entry conditions / exit conditions / allowed actions / perceptible feedback.

### 4.3 Data Structures#

- **Core entities**: table listing (field / purpose / lifecycle)
- **Config tables**: table listing (field / who fills / update frequency)
- **Runtime state**: table listing (existence timing / description)

### 4.4 Interfaces / Events#

- **External events sent**: trigger timing / data carried / subscribers
- **External events listened to**: source system / response action
- **Query interfaces**: input / output / caller

---

## Step 5 · Feasibility / Engineering Constraints#

After reading from the pack's exec-env.md, check:

### 5.1 Technical Dependencies#

- Engine capability requirements
- Data layer requirements
- Online / offline requirements
- Platform-specific features

### 5.2 Alignment with Existing Engineering Rules#

exec-env.md section 5 lists hard constraints; this system must explain how to align:

- Rule 1 → alignment method
- Rule 2 → alignment method
- ...

### 5.3 Potential Risks#

- Performance risks
- Save compatibility
- Multi-end consistency
- Rollback plan

---

## Step 6 · Downstream Hints + Save to Disk#

### 6.1 Hints for Downstream Skills#

In section 8 of the document, fill in the hints needed by downstream skills per the template. These hints let subsequent skills avoid re-reading the full text:

- For numbers: fields to numerize / growth/drop-rate-related mechanisms / economy flow
- For ui-spec: pages needed / navigation relationships / key components
- For art-brief: resources needed / quantity level estimation
- For qa-cases: boundary conditions / known crash-prone scenarios
- For data-points: telemetry purposes / key funnels
- For dev-plan: internal dependency graph / feature difficulty grading

### 6.2 Path Decision#

```
question: "Where should the system spec be saved?"
header: "Output Path"
options:
  - label: "{Project Workspace}/system-spec/ (Recommended)"
    description: "Per executabel design workspace conventions."
  - label: "Same directory as upstream impression document"
    description: "Impression + spec together, convenient for paired management."
  - label: "Manually specify current workspace"
    description: "You provide the absolute path."
multiSelect: false
```

### 6.3 Filename#

`{system_name}_SystemSpec_v{version}.md`

Replace Windows invalid characters with underscores.

### 6.4 Overwrite Confirmation#

When a same-version file already exists, ask whether to append version or overwrite.

### 6.5 Return#

Reply must include:
- Absolute path
- Feature list summary (table)
- Phase assignment
- Next-step suggestions:
  - "Want to start doing numbers?" → `sy-game-design-numbers`
  - "Want to do UI specifications?" → `sy-game-design-ui-spec`
  - "Want to produce art requirement list?" → `sy-game-design-art-brief`
  - (Can be done in parallel)

---

## Self-Check List#

Verify before saving:

- [ ] Step 1 pack loading status clear
- [ ] Upstream input is a single direction (not multi-direction mixed)
- [ ] Step 2 feature list confirmed by user
- [ ] Each F-XXX expanded at mid-granularity (not too detailed, not too coarse)
- [ ] Mermaid flowchart / state machine syntax correct (renderable)
- [ ] All 3 layers of data structures filled in (entities / config / runtime)
- [ ] Interfaces/events listed (send externally / listen / query)
- [ ] Engineering constraints aligned with exec-env.md rules
- [ ] Hints written for all 6 downstream skills
- [ ] Path chosen by user in Step 6.2
- [ ] Return includes next-step suggestions

---

## What Not To Do#

- **Do not**: Write specific numeric formulas (leave to `sy-game-design-numbers`)
- **Do not**: UI wireframes (leave to `sy-game-design-ui-spec`)
- **Do not**: Art requirement list (leave to `sy-game-design-art-brief`)
- **Do not**: Test cases (leave to `sy-game-design-qa-cases`)
- **Do not**: Telemetry field definitions (leave to `sy-game-design-data-points`)
- **Do not**: Hour estimates / scheduling (leave to `sy-game-design-dev-plan`)
- **Do not**: Multi-direction comparison (leave to `sy-game-design-impression-more`)

The output of this skill is a "**mid-granularity system design that programmers can pick up**"; downstream skills are its extensions.
