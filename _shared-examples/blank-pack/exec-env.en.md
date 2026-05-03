# Engineering Environment · {Project Name}

> **Filling Guide**: This file defines your project's **engineering environment**.
> Executable design-related skills
> (system-spec / numbers / ui-spec / art-brief / qa-cases / data-points / dev-plan)
> will adjust output granularity according to the fields here.
>
> Example: If there is no data analyst, the numbers skill downgrades to a "field list";
> if there is no QA, qa-cases outputs a simplified version.
>
> If the project does not yet do executable design, you can skip this file (it will not be read during proposal-only work).

---

## 1. Tech Stack

### Engine / Runtime

- **Engine**: `{Unity / Unreal / Godot / Custom / H5 / Other}`
- **Version**: `{engine version number}`
- **Target Platform**: `{iOS / Android / PC / PS5 / Switch / H5 / Multi-platform}`

### Language / Framework

- **Primary Logic Language**: `{C# / C++ / Lua / TypeScript / Other}`
- **Scripting Language** (if any): `{Lua / Python}`
- **UI Framework**: `{UGUI / NGUI / UMG / Godot Control / React / Other}`

### Data / Backend

- **Local Save Format**: `{format}`
- **Server**: `{online? / protocol / framework}`
- **Database**: `{MySQL / Redis / MongoDB / Other / N/A}`
- **Config Table Format**: `{Excel / CSV / JSON / Proto / Other}`

### Key Middleware

- `{Middleware 1, e.g., hot-update framework, animation system, VFX system}`
- `{Middleware 2}`
- `{Middleware 3}`

---

## 2. Team Roles

**Check the roles that actually exist** on the project team. Skills will adjust output accordingly:

- [ ] Lead Designer (system owner)
- [ ] Systems Designer (numbers owner) — If absent, numbers skill downgrades to field list without formulas/curves
- [ ] Level Designer
- [ ] UI / UX Designer — If absent, ui-spec skill output goes to lead designer
- [ ] Art Lead / TA
- [ ] Engineering Lead / TL
- [ ] QA — If absent, qa-cases skill output becomes a "developer self-test checklist"
- [ ] Data Analyst — If absent, data-points skill downgrades to "suggested analytics events" list
- [ ] PM / Project Manager — If absent, dev-plan skill provides team collaboration advice

**Team Size**: `{core team headcount}` people

---

## 3. Development Rhythm

### Iteration Model

- `{Agile Scrum / Kanban / Waterfall / Rolling Iteration / Other}`

### Iteration Cycle

- **Sprint Length** (if Agile): `{1 week / 2 weeks / 3 weeks / 4 weeks}`
- **Version Rhythm**: `{Milestone every N weeks / Irregular}`

### Key Milestones

- **MVP Target Date**: `{YYYY-MM-DD or "TBD"}`
- **Alpha Target Date**: `{YYYY-MM-DD or "TBD"}`
- **Beta Target Date**: `{YYYY-MM-DD or "TBD"}`
- **Official Release Target Date**: `{YYYY-MM-DD or "TBD"}`

### MVP / Alpha / Beta Scope Definition

- **MVP**: `{one sentence describing the minimum experience MVP must have}`
- **Alpha**: `{what content is added relative to MVP}`
- **Beta**: `{what content is added relative to Alpha}`

---

## 4. Engineering Standards

### Naming Conventions

- **Feature Module Naming**: `{e.g., PascalCase / snake_case / project-specific convention}`
- **Asset File Naming**: `{e.g., T_xxx for textures / SM_xxx for models / project-specific convention}`
- **Config Field Naming**: `{e.g., camelCase / snake_case}`

### Repository / Build

- **Code Repository**: `{GitHub / GitLab / Perforce / SVN}`
- **Asset Repository**: `{same as above / separate Perforce / separate OSS}`
- **Build System**: `{Jenkins / GitHub Actions / Other}`
- **Hot Update Method** (if any): `{asset hot-update / code hot-update / both / not supported}`

### Documentation / Collaboration

- **Design Doc Location**: `{Confluence / Notion / Feishu / Git Repo / Other}`
- **Task Tracking**: `{Jira / ZenTao / TAPD / Linear / Other}`
- **Communication**: `{Slack / WeCom / Feishu / Discord}`

---

## 5. Existing Rule Base / Infrastructure (Optional)

Underlying constraints already established by the project. Executable design skills will perform feasibility checks against these constraints:

- `{Rule 1, e.g., "All network requests must go through Gateway A"}`
- `{Rule 2, e.g., "All config tables must be imported via Tool B"}`
- `{Rule 3, e.g., "UI must use MVVM framework, no direct GameObject manipulation"}`
- `{Rule 4}`

These complement the underlying system risk rule base in the `rules/` subdirectory — the former are **confirmed hard constraints**, the latter are **risk rules to check during analysis**.

---

## 6. Downgrade Strategy (Important)

When fields in this file are incomplete or a role is missing, the skill's downgrade conventions:

| Missing | Downgrade Behavior |
|---------|-------------------|
| Tech stack not filled | Output excludes technical recommendations / technical dependencies marked "needs completion" |
| No data analyst role | numbers skill outputs field list, no formulas/curves |
| No UI designer | ui-spec output merged into system-spec corresponding module |
| No QA | qa-cases rewritten as "developer self-test checklist" |
| No data analyst | data-points only gives "suggested analytics events" list, no field types |
| No PM | dev-plan attaches "team collaboration advice" section |
| MVP/Alpha/Beta milestones not filled | dev-plan only does "scope partitioning", no dates |

This file can be supplemented later. Skills will re-read it on next invocation.

---

## 7. Prototype Engine Declaration (Optional, only for sy-game-design-3js-mvp)

If the project will run a white-box MVP prototype, fill in this section. The prototype skill uses it to determine whether to add a "prototype ≠ target engine" disclaimer to the output. If not running a prototype, delete this section.

```yaml
target_engine: "{UE5 / Unity / Godot / Web (Three.js) / Custom / Other}"
prototype_engine: "{Same as above — if target is not Web/Godot but you want quick validation, you can choose Web or Godot}"
prototype_purpose: "{verify_mechanics | verify_art | verify_numbers}"
```

Field meanings:

- **target_engine**: The engine the project will ultimately release on
- **prototype_engine**: The engine the prototype actually uses (can differ from target — prototype is fast, target is slow)
- **prototype_purpose**: What the prototype mainly verifies — **verify_mechanics** (core loop) / **verify_art** (art style) / **verify_numbers** (numerical balance)

**Important Rule**:
If `prototype_engine` ≠ `target_engine`, the first paragraph of the prototype skill's README must state:
> "This prototype uses {prototype_engine} to verify {prototype_purpose}, and does not represent the final performance of {target_engine}."

This prevents downstream teams from using the prototype as a "art / performance / visual" reference standard.
