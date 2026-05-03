---
name: sy-game-design-ui-spec
description: Use when producing UI specification (wireframes / page flow / component specs / interaction states) from a system-spec. Triggers include "出 UI 规范" "画线框图" "做页面流程" "UI 交互细则" "出 UI 规格书". Produces wireframes (ASCII), page flow diagrams, component specs, state lists, and interaction flows. Reads system-spec + visual-vocabulary (optional) + exec-env pack. Degrades output to "merge-into-system-spec" if no UI designer role.
---

# Game UI Specification Skill

Based on UI-related clues in system-spec, produce a **UI specification deliverable for frontend/art**.
ASCII wireframes + page flow + component specs + interaction states + feedback animation constraints.

---

## Workflow Overview

```
Upstream system-spec + visual pack (optional) + exec-env
  ↓
Step 1 · Read pack + upstream spec + role downgrade judgment
  ↓
Step 2 · Extract page list + page flow diagram
  ↓
Step 3 · After user confirms page list, expand page by page
  ↓
Step 4 · Component specs (cross-page reusable)
  ↓
Step 5 · Modals / multi-platform / accessibility constraints
  ↓
Step 6 · Save to disk + downstream hints
```

---

## Step 1 · Load + Role Downgrade

### 1.1 Must Read

- Upstream `*_SystemSpec_v*.md` (main input)
- `{pack}/exec-env.md` — mainly check target platforms, team roles
- `{pack}/visual-vocabulary.md` (if any) — UI component visual specs

### 1.2 Role Downgrade

Read exec-env.md section 2:

- **Has UI interaction designer** → full output (this document mode)
- **None** → downgrade, two options, ask user:

```
question: "This project has no UI interaction designer. What to do about UI specs?"
header: "UI Downgrade"
options:
  - label: "Output merged into system-spec corresponding module (Recommended)"
    description: "Directly add UI descriptions under each F-XXX; do not produce independent ui-spec document."
  - label: "Still output independent ui-spec, but simplified version"
    description: "Omit multi-platform, accessibility, complex animation constraints; only give wireframes + component list."
  - label: "Skip UI specs"
    description: "Do not do this stage for now."
multiSelect: false
```

---

## Step 2 · Page List Preview (Decision Node)

Extract from system-spec section 8 "Clues for ui-spec":
- Pages to create
- Navigation between pages
- Key components

Display to user:

```markdown
## Page List (Draft)

| Page ID | Page Name | Type | MVP? | Corresponding Feature |
|---------|------------|------|-------|----------------------|
| UI-001  | Home       | Home | Yes   | F-001              |
| UI-002  | Select    | Function | Yes   | F-002              |
| UI-003  | Settlement | Modal | Yes   | F-003              |
| UI-004  | Settings  | Function | No    | F-004              |
```

Then AskUserQuestion:

```
question: "Page list as above. Expand to full spec, or adjust first?"
header: "Expand Method"
options:
  - label: "List is correct, expand all (Recommended)"
  - label: "Only expand MVP pages"
  - label: "List needs to add/remove"
multiSelect: false
```

---

## Step 3 · Expand Page by Page

Per `references/template.md` section 2, fill in for each UI-XXX:

- Basic info (type / entry-exit / priority / phase)
- ASCII wireframe layout
- Component list table
- State table (loading / normal / empty / error)
- Interaction flow (Mermaid)
- Feedback / animation constraints
- Copy list

### ASCII Wireframe Constraints

- Width not exceeding 80 characters
- Use `┌─┐└─┘├┤` to draw borders
- Buttons marked with `[text]`
- Areas described with comments
- Keep readable, do not pursue visual precision

---

## Step 4 · Component Specifications#

Components reusable across pages are centrally defined in section "III. Component Specifications":

- Primary action button
- Secondary button
- Icon button
- Input field
- Card
- List item
- Tag
- Progress bar
- Modal container

For each component: purpose / visual constraints (reference visual pack) / copy constraints / states / animation.

---

## Step 5 · Modals / Multi-Platform / Accessibility#

### 5.1 Modal Specifications#

- Confirmation modal
- Toast notification
- Loading / error page

### 5.2 Multi-Platform Responsive#

Expand per target platforms in exec-env.md.

### 5.3 Accessibility#

- Minimum font size
- Minimum touch target size
- Contrast ratio
- Color-blind friendly

Simplified version can omit 5.2 and 5.3, only keeping 5.1.

---

## Step 6 · Save to Disk#

### Filename#

`{system_name}_UISpec_v{version}.md`

### Path#

```
question: "Where should the UI spec be saved?"
header: "Output Path"
options:
  - label: "{Project Workspace}/ui-spec/ (Recommended)"
  - label: "Same directory as system-spec"
  - label: "Manually specify current workspace"
multiSelect: false
```

### Return#

- Absolute path
- Page count + MVP/Alpha/Beta distribution
- Component spec count
- Next-step suggestions:
  - "art-brief can list art resources based on these pages" → `sy-game-design-art-brief`
  - "qa-cases can write tests based on these interactions" → `sy-game-design-qa-cases`

---

## Self-Check List#

Verify before saving:

- [ ] Upstream system-spec read
- [ ] UI downgrade judgment clear
- [ ] Step 2 page list user-confirmed
- [ ] Each page has wireframe + component list + state table + interaction flow
- [ ] Mermaid flow diagram syntax correct
- [ ] Component specs reusable across pages (not dublicately described)
- [ ] Multi-platform constraints based on exec-env.md target platforms
- [ ] Copy list clearly distinguishes "default" and "to be filled"
- [ ] Downstream art-brief / qa-cases / dev-plan hints complete

---

## What Not To Do#

- **Do not**: High-fidelity visual mockups (that's UI art's job)
- **Do not**: Concrete art assets (leave to `sy-game-design-art-brief`)
- **Do not**: Specific animation curve parameters (only constrain "press feedback 100ms", do not give ease curves)
- **Do not**: Code implementation (do not write React / Unity UGUI specific code)
