# Spec → Three.js MVP Mapping Rules

Maps the output of sy-game-design-system-spec / sy-game-design-numbers / sy-game-design-ui-spec onto a Three.js + DOM implementation.

---

## 1. F-XXX → ESM Modules

| Design doc output | Three.js implementation | File location |
|-------------------|------------------------|---------------|
| Top-level feature F-XXX | `src/features/F00X_<EnglishName>.mjs` single file | e.g. `F001_CoreMechanic.mjs` / `F002_SupportMechanic.mjs` |
| State machine (stateDiagram-v2) | extends `StateMachineBase` from `core/state-machine.mjs` | same file |
| Data entity (server-persist) | `core/game-state.mjs` `setValue/getValue` + localStorage | metadata only — no networking in MVP |
| Config CSV (numbers output) | `core/data-loader.mjs` `load_csv()` → array of objects | add to `EXPECTED_CSVS` |
| Outgoing events | `EventTarget` + `dispatchEvent(new CustomEvent(...))` | module-level or game-state bus |
| Listening to external events | `bus.addEventListener("on_xxx", fn)` | same as above |
| Query interface | exported functions / object methods | standard ESM |
| **Outfit hook (if pack enables it)** | `core/outfit-system.mjs` `checkOutfitUnlock(fId)` + `getMultiplier(fId)` | same as Godot edition |
| **Graceful-failure contract** | `StateMachineBase.gracefulReturn(reason)` | mandatory method |
| UI page flow (ui-spec) | `core/ui-base.mjs` `transitionTo(pageId)` + DOM `class="active"` toggle | no browser history API |
| Score / result panel | compute → console.log + GSAP float-up | no S/A/B/C diagram — plain text is fine |
| Gacha / random (if pack includes it) | Button + `Math.random()` + result panel (soft copy) | same as Godot edition, no RNG black magic |

**F-XXX naming convention**: F-001 is the **core mechanic** of this system, F-002 is the **support mechanic**, F-003+ follow system-spec numbering. Concrete names are filled in by system-spec.

---

## 2. Print Protocol (identical to the Godot edition)

Each module uses the unified prefix `console.log(...)`, parsed by Puppeteer `page.on('console')`. **These prefixes are cross-engine protocol markers — their literal strings must not be changed.**

| Prefix | Meaning | Trigger location |
|--------|---------|-----------------|
| `[STATE:F-XXX:OLD->NEW]` | State machine transition | StateMachineBase.changeState |
| `[OUTFIT:check:F-XXX:passed/blocked/skipped_no_outfit]` | Outfit hook check | OutfitSystem.checkOutfitUnlock |
| `[OUTFIT:multiplier:F-XXX:outfit_id:×N.NN]` | Multiplier-type hook | OutfitSystem.getMultiplier |
| `[OUTFIT:equipped/unequipped:outfit_id]` | Player outfit change | OutfitSystem.equip/unequip |
| `[GRACEFUL:F-XXX:reason]` | Graceful-failure return | StateMachineBase.gracefulReturn |
| `[DATA:loaded TABLE_NAME=N]` | CSV loaded | DataLoader._ready |
| `[UI:transition_to:PageId]` | UI page transition | UIBase.transitionTo |
| `[UI:hint:text]` | Soft-hint toast | UIBase.showHint |
| `[PALETTE:label\|key=value]` | Palette in use | any page print |
| `[GAMESTATE:set:key=value]` | Data write | GameState.setValue |
| `[GAMESTATE:init/loaded:keys=N]` | Boot / load save | GameState init |
| `[ASSET:applied:Node:icon]` | Asset loaded | three modes |
| `[SELFTEST:start/step=X/done]` | AutoDriver | AutoDriver._run |
| `[F-XXX:event=ready/...]` | F-XXX own event | feature module |
| `[MAIN:init]` `[MODE:level/ui/fixed/hybrid]` | Entry boot | main.mjs |

---

## 3. State Machine Base Class Mapping

Godot:

```gdscript
extends "res://scripts/StateMachineBase.gd"
enum State { IDLE, ACTIVE, ... }
func _ready():
    f_id = "F-XXX"
    state_names = {State.IDLE: "IDLE", ...}
    transitions = {State.IDLE: [State.ACTIVE], ...}
    initial_state = State.IDLE
    super._ready()
func _idle_state_value() -> int:
    return State.IDLE
```

Three.js (using F-001 core mechanic as example; concrete states are decided by system-spec):

```js
import { StateMachineBase } from "../core/state-machine.mjs";

export class F001_CoreStateMachine extends StateMachineBase {
  static STATE = { IDLE: 0, STARTING: 1, ACTIVE: 2, ENDING: 3, CLOSED: 4 };

  constructor() {
    super({
      fId: "F-001",
      stateNames: { 0: "IDLE", 1: "STARTING", 2: "ACTIVE", 3: "ENDING", 4: "CLOSED" },
      transitions: {
        0: [1],          // IDLE -> STARTING
        1: [2, 0],       // STARTING -> ACTIVE / IDLE
        2: [3, 4],       // ACTIVE -> ENDING / CLOSED
        3: [0],          // ENDING -> IDLE
        4: [0],          // CLOSED -> IDLE
      },
      initialState: 0,
      idleStateValue: 0,
    });
  }

  onEnterActive() { /* hook */ }
}
```

`StateMachineBase` automatically:
- Logs `console.log("[STATE:F-XXX:OLD->NEW]")` on every transition
- Logs `console.warn("[STATE:F-XXX:invalid:...]")` on invalid transitions
- Logs `console.log("[GRACEFUL:F-XXX:reason]")` on `gracefulReturn(reason)` and forces the state back to idle

---

## 4. UI Page Flow Mapping

Godot:

```gdscript
# HomePage / PanelA / PanelB / AlbumPage are Control nodes in main.tscn
# Switching:
func _on_action_pressed():
    var page = find_child("PanelA")
    page.visible = true
    self.visible = false
    print("[UI:transition_to:PanelA]")
```

Three.js:

```html
<!-- index.html body -->
<main id="app">
  <section class="page active" data-page="HomePage" data-feature="UI-001">...</section>
  <section class="page" data-page="PanelA" data-feature="UI-002">...</section>
  <section class="page" data-page="PanelB" data-feature="UI-003">...</section>
</main>
```

```css
.page { display: none; }
.page.active { display: block; }
```

```js
// core/ui-base.mjs
export function transitionTo(pageId) {
  document.querySelectorAll(".page").forEach(el => el.classList.remove("active"));
  const target = document.querySelector(`[data-page="${pageId}"]`);
  if (target) {
    target.classList.add("active");
    console.log(`[UI:transition_to:${pageId}]`);
  }
}
```

In UI mode, `document.querySelectorAll('[data-feature]').length` equals the number of UI-XXX entries in system-spec — a direct cross-verification.

---

## 5. Data CSV Mapping

Godot:

```gdscript
# DataLoader.gd
const EXPECTED_CSVS = ["res://data/ItemsA.csv", ...]
# load_csv(path) → Array[Dictionary]
DataLoader.get_row("ItemsA", "id", "example_id")
```

Three.js:

```js
// core/data-loader.mjs
export class DataLoader {
  constructor() { this.tables = {}; }

  async loadAll(paths) {
    for (const p of paths) {
      const name = p.split("/").pop().replace(".csv", "");
      const rows = await this.loadCsv(p);
      this.tables[name] = rows;
      console.log(`[DATA:loaded ${name}=${rows.length}]`);
    }
  }

  async loadCsv(path) {
    const txt = await (await fetch(path)).text();
    const lines = txt.trim().split(/\r?\n/);
    const header = lines[0].split(",");
    return lines.slice(1).map(line => {
      const cells = line.split(",");
      const obj = {};
      header.forEach((h, i) => obj[h] = cells[i]);
      return obj;
    });
  }

  getRow(table, key, value) {
    return (this.tables[table] || []).find(r => r[key] === String(value)) || {};
  }

  getTable(table) { return this.tables[table] || []; }
}

export const dataLoader = new DataLoader();
```

CSV file paths in Three.js are `res/data/*.csv` (no `res://` prefix — relative to the server.js root as a fetch path).

---

## 6. Outfit Hook Mapping (if pack enables it)

```js
// core/outfit-system.mjs
const REQUIRED_OUTFITS = {
  "F-001": [],
  "F-002": [],   // multiplier-type; empty array = never blocking
  // ...
};

const OUTFIT_MULTIPLIERS = {
  "F-002": { example_equip_a: 1.2 },
  "F-005": { example_equip_a: 1.2 },
};

export const outfitSystem = {
  equipped: "",

  equip(id) {
    this.equipped = id;
    console.log(`[OUTFIT:equipped:${id}]`);
    bus.dispatchEvent(new CustomEvent("on_outfit_equipped", { detail: { id }}));
  },

  unequip() {
    console.log(`[OUTFIT:unequipped:${this.equipped}]`);
    this.equipped = "";
  },

  checkOutfitUnlock(fId) {
    const required = REQUIRED_OUTFITS[fId] || [];
    const passed = required.length === 0 || required.includes(this.equipped);
    console.log(`[OUTFIT:check:${fId}:${passed ? "passed" : "blocked"}]`);
    return passed;
  },

  getMultiplier(fId) {
    const m = (OUTFIT_MULTIPLIERS[fId] || {})[this.equipped] || 1.0;
    if (m !== 1.0) console.log(`[OUTFIT:multiplier:${fId}:${this.equipped}:×${m.toFixed(2)}]`);
    return m;
  },
};
```

---

## 7. Entry + Mode Switching

`index.html` loads `bundle.js` → `main.mjs` boots the corresponding mode based on the query string `?mode=level/ui/fixed/hybrid`. Default is `ui`.

```js
// main.mjs
const mode = new URLSearchParams(location.search).get("mode") || "ui";
console.log(`[MAIN:init]`);
console.log(`[MODE:${mode}]`);

switch (mode) {
  case "level":  import("./modes/level_mode/level-init.mjs").then(m => m.start()); break;
  case "fixed":  import("./modes/fixed_cam_mode/fixed-init.mjs").then(m => m.start()); break;
  case "hybrid": import("./modes/hybrid_mode/hybrid-init.mjs").then(m => m.start()); break;
  default:       import("./modes/ui_mode/ui-init.mjs").then(m => m.start());
}
```

---

## 8. What Is Not Mapped (Boundaries)

The following contracts belong to the "document-only, not prototype-verified" section declared in `pack.exec-env.md`:

| Design contract | What Three.js does **not** verify |
|----------------|----------------------------------|
| Multi-platform parity | Browser only on PC; iOS / Android / console not tested |
| Server-authoritative saves | Simulated with localStorage; metadata labelled "should be server-side" |
| Online verification | Local server is not online verification; only offline degradation copy is tested |
| Target-engine proprietary pipeline (jewel / cloth / UV / GI / high-density lighting, etc.) | Belongs to the target engine; Three.js prototype does not verify |
| Anti-cheat / risk control | Unrelated to the prototype |
