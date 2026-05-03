---
name: sy-game-design-data-points
description: Use when producing a telemetry / analytics specification for a game system. Triggers include "设计埋点" "出埋点案" "定义数据指标" "做数据监控" "AB 测试埋点". Produces per-event specs (trigger / fields / purpose / alert threshold), conversion funnels, retention metrics, and numeric health indicators. Reads system-spec + framework (for experience goals) + optional numbers + qa-cases + exec-env.
---

# Game Telemetry / Data Points Skill

Based on system-spec and framework (experience goals), produce a **structured telemetry specification**:
Each data point includes event name, trigger timing, fields, monitoring thresholds, and corresponding experience goals.

---

## Workflow Overview

```
Upstream system-spec + framework + numbers (optional) + qa-cases (optional) + exec-env
  ↓
Step 1 · Load pack + upstream specs + role downgrade
  ↓
Step 2 · Experience goals → funnel definition + user confirmation
  ↓
Step 3 · Expand each event (fields, thresholds, compliance)
  ↓
Step 4 · Group by phase (MVP / Alpha / Beta)
  ↓
Step 5 · Aggregate metrics + QA alignment
  ↓
Step 6 · Save to disk + downstream hints
```

---

## Step 1 · Load + Role Downgrade

### 1.1 Must Read

- Upstream `*_SystemSpec_v*.md` (main input, find features needing telemetry)
- `{pack}/framework.md` (experience goals, for defining verification hypotheses)
- `{pack}/exec-env.md` (reporting method, privacy compliance)

### 1.2 Read as Needed

- `*_Numbers_v*.md` (if any) — numeric health indicators
- `*_QACases_v*.md` (if any) — infer telemetry from failure scenarios

### 1.3 Role Downgrade

Read exec-env.md section 2:

- **Has data analyst** → full output: fields / thresholds / funnels / report suggestions
- **None** → downgrade to "suggested telemetry checklist": list event names and purposes, do not provide field types or thresholds
  - Document header marked `⚠️ This project has no data analyst role; output is a suggested telemetry checklist`

---

## Step 2 · Funnel Definition

### 2.1 Read Experience Goals from framework.md

framework.md section 1 "Emotional DNA" and section 2 "Evaluation Dimensions" define experience goals.
Transform each goal into "a hypothesis verifiable with data":

| Experience Goal | Data Hypothesis |
|---------|---------|
| Player feels {emotional tone} | Retention / avg daily visits |
| Player demonstrates {dimension 1} | Frequency of that behavior |

### 2.2 Core Conversion Funnel

For this system's main flow, define a funnel and preview for the user:

```
Entrance exposure → Enter → Complete first step → Complete main flow → Successful exit
```

AskUserQuestion:

```
question: "Experience goals and funnel as above. Correct?"
header: "Verify Design"
options:
  - label: "Correct, proceed to expand telemetry (Recommended)"
  - label: "Goals need adjustment"
  - label: "Funnel steps need to add/remove"
multiSelect: false
```

---

## Step 3 · Expand Each Event

Follow `references/template.md` section 2, fill in for each event:

- **Trigger timing**: player behavior description (not code location)
- **Trigger location** (estimated): code-level hint (e.g., `UI-001 onShow callback`)
- **Fields**: type / required / meaning / value constraints
- **Experience goal for verification**: which hypothesis
- **Monitoring anomaly threshold**: volatility / frequency anomaly alert conditions

### 3.1 Field Design Principles

- **user_id**: must be hashed before reporting, do not report plaintext
- **session_id**: for excluding bots / deduplicating multiple triggers
- **timestamp**: millisecond-level, convenient for time-series analysis
- **entry_source**: enum type, limited values
- **Business fields**: streamline as needed, each added field must explain "why needed"

### 3.2 Field Naming

Follow exec-env.md section 4 naming convention (e.g., snake_case).

### 3.3 Privacy Compliance

Follow exec-env.md section 6 (if any) or ask the user:

- Is user ID hashed?
- Are sensitive fields (payment amount / location, etc.) anonymized?
- Does it comply with GDPR / CCPA?

---

## Step 4 · Group by Phase

Define event groups from the MVP/Alpha/Beta scope in exec-env.md:

- **MVP must-track** (5-10): core conversion funnel nodes
- **Alpha expansion**: sub-actions / retries
- **Beta completion**: explicit feedback / share attribution / AB testing

**Priority principle**: MVP telemetry must cover all P0 features, otherwise core experience cannot be verified after launch.

---

## Step 5 · Aggregate Metrics + QA Alignment

### 5.1 Aggregate Metrics

Three categories:
- Funnel metrics (conversion rate)
- Retention metrics (D1 / D7 / avg visit count)
- Numeric health (if numbers exist: level distribution / resource inflation / probability accuracy)

For each metric, provide: definition / expected value / alert threshold.

### 5.2 QA Alignment

If qa-cases exist, infer telemetry from failure scenarios:
- TC-NUM-001 failure → level_distribution deviation telemetry
- TC-UI-001 failure → empty_state display rate telemetry

---

## Step 6 · Save to Disk

### Filename

`{system_name}_DataPoints_v{version}.md`

### Path

```
question: "Where should the telemetry spec be saved?"
header: "Output Path"
options:
  - label: "{Project Workspace}/data-points/ (Recommended)"
  - label: "Same directory as system-spec"
  - label: "Manually specify current workspace"
multiSelect: false
```

### Return

- Absolute path
- Total event count + MVP/Alpha/Beta distribution
- Core funnel step count
- Key alert metrics
- Next-step suggestions:
  - "dev-plan needs to evaluate telemetry integration cost" → `sy-game-design-dev-plan`
  - "Suggested data report list" → for data analysis team

---

## Self-Check List

- [ ] Step 1 pack loading + role downgrade clear
- [ ] Step 2 funnel confirmed by user
- [ ] Each event field includes user_id / session_id / timestamp
- [ ] user_id hashed reporting explained
- [ ] Each event linked to an experience goal
- [ ] Each event has a monitoring threshold
- [ ] MVP must-track covers all P0 features
- [ ] Field naming conforms to exec-env conventions
- [ ] Privacy compliance explained
- [ ] QA failure scenarios aligned with telemetry
- [ ] All three aggregate metric categories present

---

## What Not To Do

- **Do not**: Build a data backend (only provide specs; implementation is development work)
- **Do not**: Detailed AB test plan design (only annotate opportunities)
- **Do not**: Invent experience goals without framework.md
- **Do not**: Design fields beyond privacy compliance scope
