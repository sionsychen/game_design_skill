---
name: sy-game-design-numbers
description: Use when designing numbers (growth curves, economy loops, probability distributions, challenge strength) for a system that already has a spec. Triggers include "设计数值" "出数值案" "做成长曲线" "设计经济闭环" "概率保底机制" "调参点清单". Produces a numbers doc with formulas, parameter tables, Mermaid charts, CSV exports, and simulation-backed probability analysis. Reads system-spec + exec-env + framework pack. Degrades to field-list-only if no number designer role exists.
---

# Game Numbers Specification Skill

Based on an existing system-spec, produce a **complete numerical design** for all number-related parts:
Growth curves / economy loops / probability distributions / challenge strength / tuning parameter list / CSV config tables.

**This skill targets deliverables for the numerical designer role**. If the project has no dedicated numbers designer (not checked in exec-env.md section 2), downgrade to "field list" mode.

---

## Workflow Overview

```
Upstream system-spec + framework + exec-env
  ↓
Step 1 · Load pack + read upstream spec + role downgrade judgment
  ↓
Step 2 · Extract numberizable points from spec section 8 + confirm coverage with user
  ↓
Step 3 · Design item by item (growth / economy / probability / strength)
  ↓
Step 4 · Visualization (Mermaid curves, resource flow diagrams)
  ↓
Step 5 · CSV export + tuning parameter list
  ↓
Step 6 · Save to disk + report
```

---

## Step 1 · Load + Role Downgrade Judgment

### 1.1 Must Read

- Upstream `*_SystemSpec_v*.md` (main input)
- `{pack}/exec-env.md` — mainly check section 2 "Team Roles" and section 1 "Tech Stack"
- `{pack}/framework.md` — understand upstream experience goals

### 1.2 Role Downgrade Judgment

Read exec-env.md section 2:

- **Has numerical designer** → normal output: formulas / curves / simulation / CSV
- **No numerical designer** → downgrade to "field list" mode:
  - List **fields needing numerization** in the system
  - Give "reasonable range" suggestions for each field, but do not give specific formulas
  - Document header marked `⚠️ This project has no numbers designer role; output is field-list mode`

If exec-env.md does not exist or section 2 is not filled in, AskUserQuestion:

```
question: "Does this project have a dedicated numerical designer?"
header: "Numbers Role"
options:
  - label: "Yes, full output (Recommended)"
    description: "Produce formulas, curves, simulation, CSV."
  - label: "No, downgrade to field list"
    description: "Only list fields needing numerization + reasonable range suggestions."
multiSelect: false
```

---

## Step 2 · Coverage Confirmation

Extract content to be numerized from system-spec section 8 "Clues for numbers", categorize into:

- Growth curves (level / equipment / building / relationship gauge)
- Economy loop (resource flow / production-consumption ratio / payment points)
- Probability distribution (gacha / drop rate / critical hit / random events)
- Challenge strength (level recommended power / enemy config / output model)

Display the list to the user, then AskUserQuestion:

```
question: "I've identified the following parts needing numerical design. Do all, or select some?"
header: "Coverage"
options:
  - label: "Expand all (Recommended)"
    description: "Complete numerical design for all identified items."
  - label: "First do the core parts"
    description: "Tell me which items to do first (e.g., 'only growth curve and economy')."
  - label: "The list is incorrect"
    description: "Tell me which to add/remove/modify."
multiSelect: false
```

---

## Step 3 · Design Item by Item

Expand per `references/template.md` sections 2-5.

### 3.1 Growth Curve

For each growth object:
- Base formula (mathematical expression, not code)
- Parameter setting table (at least starting, mid-term, and end-game 10+ typical points)
- Playtime estimate (how long for a player to level up once)
- Tuning parameters (design goals for early/mid/late stages)

### 3.2 Economy Loop

- Resource type list (production / consumption / cap)
- Mermaid resource flow diagram
- Production-consumption ratio by player segment (free-to-play / monthly card / mid-spender / whale)
- Payment conversion point positioning

### 3.3 Probability Distribution

For each random event:
- Core parameter table (base probability / pity / soft pity)
- Simulation pseudo-code (Python-readable, not required to actually run)
- 10,000-run simulation results (expectation / p10 / p50 / p90)

### 3.4 Challenge Strength

- Level strength curve table (recommended / clear / hard power)
- Enemy stat table
- Player output model (formula)

---

## Step 4 · Visualization

### 4.1 Mermaid Curve Charts

For key growth curves, generate Mermaid `xychart-beta` charts (6-8 data points sufficient to see trend):

```mermaid
xychart-beta
  title "Level XP Progression"
  x-axis "Level" [1, 5, 10, 20, 40, 60, 80, 100]
  y-axis "Total EXP" 0 --> 1000000
  line [100, 2500, 15000, 90000, 400000, 900000, 1500000, 2500000]
```

### 4.2 Mermaid Resource Flow Diagram

```mermaid
flowchart LR
  A[Gameplay A] -->|Produce| Resource1
  Resource1 -->|Consume| Upgrade
  Upgrade -->|Boost| CombatPower
```

---

## Step 5 · CSV + Tuning Parameters

### 5.1 CSV Export

Generate in the project's agreed format (CSV / JSON / Proto) per exec-env.md section 1 "Config Table Format".
Default to CSV.

For each table, provide:
- Structure definition (column name + type)
- At least 5 rows of sample data
- Field description table

### 5.2 Tuning Parameter List

Package key fields into a table for subsequent numbers designers / TL to fine-tune:

| Field | Default | Effect if Raised | Effect if Lowered | Suggested Frequency |
|-------|--------|-------------------|--------------------|---------------------|
|       |        |                   |                    |                     |

### 5.3 Unresolved Numbers

Explicitly mark fields "for which no specific value is given this round; to be determined after testing/external data".

---

## Step 6 · Save to Disk

### Filename

`{system_name}_Numbers_v{version}.md`

If CSVs are generated, additionally output in the same directory:
- `{system_name}_Level.csv`
- `{system_name}_Economy.csv`
- ...

### Path Decision

```
question: "Where should the numbers spec and CSVs be saved?"
header: "Output Path"
options:
  - label: "{Project Workspace}/numbers/ (Recommended)"
  - label: "Same directory as system-spec"
  - label: "Manually specify current workspace"
multiSelect: false
```

### Overwrite Confirmation

When a same-name file exists, ask whether to append version or overwrite.

### Return

- Absolute paths (md + all CSVs)
- Numerical coverage summary
- 3-5 key tuning parameters
- Next-step suggestions:
  - "qa-cases needs to write boundary tests based on these numbers" → `sy-game-design-qa-cases`
  - "data-points can design monitoring metrics based on these numbers" → `sy-game-design-data-points`

---

## Self-Check List

- [ ] Step 1 pack loading + numbers role judgment clear
- [ ] Step 2 coverage confirmed by user
- [ ] At least 10+ typical points for each growth object
- [ ] Economy loop includes Mermaid flow diagram
- [ ] Probability distribution includes simulation pseudo-code + simulation results
- [ ] Challenge strength table includes "recommended/clear/hard" three tiers
- [ ] Mermaid chart syntax correct (renderable)
- [ ] Each CSV table has ≥5 rows of sample data
- [ ] Tuning parameter list covers key fields
- [ ] Unresolved numerical items explicitly marked
- [ ] Downstream suggestions (qa-cases / data-points) provided

---

## What Not To Do

- **Do not**: System-spec level function definitions (that's the upstream skill's job)
- **Do not**: Invent formulas in downgrade mode (downgrade means honestly outputting a field list)
- **Do not**: Actually run simulation programs (only provide pseudo-code + theoretically based statistical results)
- **Do not**: UI design / art requirements (leave to corresponding skills)
