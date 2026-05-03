---
name: sy-game-design-qa-cases
description: Use when producing QA test cases for a system spec. Triggers include "出测试用例" "写 QA case" "做测试清单" "自测清单" "边界测试". Produces structured test cases per functional spec with priority, preconditions, steps, expected results, and regression hints. Reads system-spec (+ optional numbers + ui-spec). Degrades to "developer self-test checklist" if no QA role exists.
---

# Game QA Test Cases Skill

Based on system-spec (+ numbers + ui-spec), produce **structured, executabel test cases**.
QA can directly run regression based on this; developers can directly do self-testing based on this.

---

## Workflow Overview

```
Upstream spec + numbers + ui-spec + exec-env
  ↓
Step 1 · Read pack + upstream specs + QA role downgrade judgment
  ↓
Step 2 · Test coverage preview
  ↓
Step 3 · Expand by type (positive/exception/boundary/numeric/UI/multi-platform/performance/regression)
  ↓
Step 4 · Automation suggestions + unresolved items
  ↓
Step 5 · Save to disk + downstream hints
```

---

## Step 1 · Load + Role Downgrade

### 1.1 Must Read

- Upstream `*_SystemSpec_v*.md` (main input)
- `*_Numbers_v*.md` (if any) — numeric boundaries / probability
- `*_UISpec_v*.md` (if any) — UI boundaries
- `{pack}/exec-env.md` — QA role, target platforms, performance metrics

### 1.2 QA Role Downgrade

Read exec-env.md section 2:

- **Has QA** → full output, oriented toward QA
- **No QA** → switch to "developer self-test checklist":
  - Document header marked `⚠️ This project has no QA; this list is for developer self-testing`
  - Simplify "regression cases" (dependency relationships known to developer)
  - Simplify "automation suggestions" (developer directly decides what to run)

If exec-env.md not filled in, ask:

```
question: "Does this project have a dedicated QA?"
header: "QA Role"
options:
  - label: "Yes, full QA test cases (Recommended)"
  - label: "No, switch to developer self-test checklist"
multiSelect: false
```

---

## Step 2 · Coverage Preview

Extract from upstream spec, output coverage list:

```markdown
## Test Coverage (Draft)

| Feature ID | Feature Name | Positive | Exception | Boundary | Numeric | UI |
|------------|--------------|----------|-----------|----------|---------|-----|
| F-001      |              | 2        | 3         | 2        | 1       | 2    |
| F-002      |              | 1        | 2         | 1        | 0       | 1    |
| ...        |              |          |           |          |         |      |

Estimated total cases: {N}
P0 cases: {M} (blocking-level, must pass)
```

AskUserQuestion:

```
question: "Test coverage as above. Expand all, or do P0 first?"
header: "Expand Scope"
options:
  - label: "Expand all (Recommended)"
  - label: "Only do P0 cases, leave others as skeletons"
  - label: "Coverage is incorrect, I'll adjust"
multiSelect: false
```

---

## Step 3 · Expand by Type

Per `references/template.md` sections 2-9, expand 8 types of test cases:

### 3.1 Positive Flow (P)

At least 1 P0 positive case for each F-XXX.

### 3.2 Exception Branches (E)

Exception paths for each F-XXX:
- Insufficient resources / cap full / cooldown active
- Network exception / save conflict / version mismatch
- Insufficient permissions / conditions not met

### 3.3 Boundary Values (B)

For each input field, check:
- Minimum / maximum / 0 / 1 / -1
- Floating-point precision / integer overflow
- Empty / single element / full elements
- Over-length strings

### 3.4 Numeric Boundaries (NUM)

If numbers spec loaded:
- Growth curve accuracy (formula calculation vs actual value)
- Probability pity achievement
- Simulation distribution check (p50 / p90)

### 3.5 UI Boundaries (UI)

If ui-spec loaded:
- Empty state
- Over-length text (truncation/wrap)
- Over-many data (scroll/pagination)
- Extremely fast clicking (anti-reentry)

### 3.6 Multi-Platform Consistency (MULTI)

If exec-env target platforms > 1:
- Each P0 positive case × each platform

### 3.7 Performance (PERF)

Based on exec-env performance metrics (if defined):
- Entry framerate
- Peak memory
- Load time

### 3.8 Regression (REG)

From system-spec section 1 "depended on by other systems", identify:
- This system changes → affected external features → recommended regression cases

---

## Step 4 · Automation Suggestions + Unresolved Items

### 4.1 Automation Suggestions

Classify:
- **Suitable for automation**: pure logic (numeric calculation, simulation, multi-platform baseline)
- **Not suitable for automation**: visual / experience feel (requires human)

### 4.2 Unresolved Items

Explicitly mark items "for which no complete test case was given this round; needs follow-up":
- Certain numeric expected values not yet determined (waiting for numbers designer)
- Certain exception scenarios need to see development implementation
- Certain performance metrics need real device testing

---

## Step 5 · Save to Disk

### Filename

`{system_name}_QACases_v{version}.md`

### Path

```
question: "Where should the QA test cases be saved?"
header: "Output Path"
options:
  - label: "{Project Workspace}/qa-cases/ (Recommended)"
  - label: "Same directory as system-spec"
  - label: "Manually specify current workspace"
multiSelect: false
```

### Return

- Absolute path
- Total case count + breakdown by type + P0 count
- Unresolved item list
- Next-step suggestions:
  - "data-points can design telemetry based on these cases' failure scenarios" → `sy-game-design-data-points`
  - "dev-plan's critical path must guarantee P0 cases pass" → `sy-game-design-dev-plan`

---

## Self-Check List

Verify before saving:

- [ ] Step 1 QA role downgrade judgment clear
- [ ] Step 2 coverage confirmed by user
- [ ] At least 1 P0 positive case for each F-XXX
- [ ] At least 1-2 exception cases for each F-XXX
- [ ] Numeric cases (if numbers exists) based on formulas
- [ ] UI cases (if ui-spec exists) cover 4 boundary types
- [ ] Multi-platform cases expanded per exec-env target platforms
- [ ] Performance cases based on exec-env metrics
- [ ] Regression cases derived from system-spec dependency graph
- [ ] Automation suggestions classification clear
- [ ] Unresolved items listed

---

## What Not To Do

- **Do not**: Actually run tests (this skill only writes cases)
- **Do not**: Performance analysis / optimization suggestions (beyond QA scope)
- **Do not**: Code-level bug localization (after QA finds bugs, it's development's job)
- **Do not**: Invent numeric/UI cases without numbers/ui-spec (omit that type if not available)
