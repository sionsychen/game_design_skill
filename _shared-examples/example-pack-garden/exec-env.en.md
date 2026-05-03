# Engineering Environment · Tiny Greenhouse

---

## 1. Tech Stack

### Engine / Runtime

- **Engine**: Unity 2022.3 LTS
- **Version**: 2022.3.30f1
- **Target Platform**: PC (Steam) + iOS + Android (landscape 16:9 primary, portrait 9:16 fallback)

### Language / Framework

- **Primary Logic Language**: C# (.NET Standard 2.1)
- **Scripting Language**: Lua (story dialogue + holiday event hot-update)
- **UI Framework**: UGUI (primary) + UI Toolkit (management backend)

### Data / Backend

- **Local Save**: JSON + encryption (prevent tampering)
- **Server**: Lightweight REST (only for cloud saves + holiday event config delivery, no real-time multiplayer)
- **Database**: Cloud Postgres + local SQLite
- **Config Table Format**: Excel → CSV (designers modify Excel, tools auto-export)

### Key Middleware

- DOTween (animation tweening)
- Cinemachine (greenhouse camera switching)
- Newtonsoft.Json (save serialization)
- Lua + xLua (hot-update)

---

## 2. Team Roles (Indie Small Studio, 5 People)

- [x] **Lead Designer** (system owner) — 1 person (also handles numbers)
- [x] **Systems Designer** — 0 (lead designer also handles) → numbers skill output will lean toward "field list + formula skeleton", no complete curves
- [ ] Level Designer — 0
- [x] **UI / UX Designer** — 1 person (also handles art)
- [x] **Art Lead / TA** — Same 1 person as above
- [x] **Engineering Lead / TL** — 1 person
- [x] **Engineer** — 1 person (junior, follows TL)
- [ ] **QA** — 0 → qa-cases skill rewritten as "developer self-test checklist"
- [ ] **Data Analyst** — 0 → data-points skill downgrades to "suggested analytics events" list
- [x] **PM / Project Manager** — 1 person (founder also handles)

**Team Size**: 5 people

---

## 3. Development Rhythm

### Iteration Model

- Rolling iterations + biweekly retrospectives (indie studio, not strictly Scrum)

### Iteration Cycle

- **Sprint Length**: 2 weeks
- **Version Rhythm**: 1 Milestone per month, vertical slice at quarter end

### Key Milestones

- **MVP Target Date**: 2026-09-30 (planting + watering + 1 plant full life cycle)
- **Alpha Target Date**: 2026-12-31 (5 plant species + simple greenhouse layout + screenshot)
- **Beta Target Date**: 2027-04-30 (greenhouse layout + seasonal system + 1 holiday event)
- **Official Release Target Date**: 2027-09-30 (Steam EA)

### MVP / Alpha / Beta Scope Definition

- **MVP**: Player goes from 0 to planting 1 tomato, complete experience of "sow → water → wait → bloom → fruit", playable in 30 minutes
- **Alpha**: 5 plant species + simple greenhouse layout + screenshot export + 1 NPC visit story
- **Beta**: Full seasonal cycle (3 representative plants each for spring/summer/autumn/winter) + holiday event framework + cloud saves

---

## 4. Engineering Standards

### Naming Conventions

- **C# Classes**: PascalCase, component suffix `Controller` / `View` / `Model`
- **Lua Scripts**: snake_case, filename `event_<id>_<name>.lua`
- **Asset Files**: `T_xxx` (texture) / `M_xxx` (material) / `SM_xxx` (model) / `Prefab_xxx`
- **Config Fields**: camelCase

### Repository / Build

- **Code Repository**: GitHub (private)
- **Asset Repository**: Git LFS (small team, sufficient)
- **Build System**: GitHub Actions
- **Hot Update Method**: Lua scripts + config table CDN delivery, code not hot-updated

### Documentation / Collaboration

- **Design Doc Location**: Notion (fully public, wiki-style)
- **Task Tracking**: Linear
- **Communication**: Discord (team private server)

---

## 5. Existing Rule Base / Infrastructure

- All cloud requests go through `api.tinygreenhouse.local` gateway (currently a Cloudflare Worker)
- Config tables must pass `tools/config_validator.py` validation before allowing commit
- UI must use `MVVMKit` data binding, no direct GameObject manipulation
- All player-facing copy passes `tone.md` blocklist lint (manual review during development, add CI for official version)
- No SDK integrations (no WeChat mini-game / no TapTap SDK, Steam uses Steamworks only)

---

## 6. Downgrade Strategy

According to this team's actual role situation:

| Missing | Downgrade Behavior |
|---------|-------------------|
| Systems Designer | numbers output field list + formula skeleton, curves left for lead designer to fill in manually |
| Level Designer | Level design merged into system-spec main flow description |
| QA | qa-cases rewritten as "developer self-test checklist" (for 2 programmers + 1 designer) |
| Data Analyst | data-points only gives suggested analytics events list + recommended third-party tools (GameAnalytics) |

---

## 7. Prototype Engine Declaration

```yaml
target_engine: "Unity"
prototype_engine: "Web (Three.js)"   # Use sy-game-design-3js-mvp for prototype
prototype_purpose: "verify_mechanics"
```

`prototype_engine` ≠ `target_engine` —— The first paragraph of the prototype README must include:
> "This prototype uses Web (Three.js) to verify mechanics, and does not represent the final performance of Unity."

Preventing downstream teams from using the prototype as a "art / performance / visual" reference standard.
