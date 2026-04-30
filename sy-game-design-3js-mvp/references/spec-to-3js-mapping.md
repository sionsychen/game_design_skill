# Spec → Three.js MVP 映射规则

把 sy-game-design-system-spec / sy-game-design-numbers / sy-game-design-ui-spec 的文档产物映射到 Three.js + DOM 实现。

---

## 一、F-XXX → ESM 模块

| 策划案产物 | Three.js 实现 | 文件位置 |
|----------|--------------|---------|
| 一级功能 F-XXX | `src/features/F00X_<EnglishName>.mjs` 单文件 | 例:`F001_CoreMechanic.mjs` / `F002_SupportMechanic.mjs` |
| 状态机(stateDiagram-v2)| extends `StateMachineBase` from `core/state-machine.mjs` | 同上文件 |
| 数据实体(server-persist)| `core/game-state.mjs` 的 `setValue/getValue` + localStorage | 仅 metadata,MVP 不联网 |
| 配置表 CSV(numbers 产出)| `core/data-loader.mjs` `load_csv()` → 对象数组 | 加进 `EXPECTED_CSVS` |
| 对外发出事件 | `EventTarget` + `dispatchEvent(new CustomEvent(...))` | 模块级或 game-state 总线 |
| 监听外部事件 | `bus.addEventListener("on_xxx", fn)` | 同上 |
| 查询接口 | 模块导出函数 / 对象方法 | 标准 ESM |
| **换装钩子(pack 若启用)** | `core/outfit-system.mjs` `checkOutfitUnlock(fId)` + `getMultiplier(fId)` | 同 Godot 版 |
| **柔和失败契约** | `StateMachineBase.gracefulReturn(reason)` | 强制方法 |
| UI 页面流(ui-spec)| `core/ui-base.mjs` `transitionTo(pageId)` + DOM `class="active"` 切换 | 不用浏览器 history |
| 评分 / 结果面板 | 计算 → console.log + GSAP 浮起 | 不画 S/A/B/C 图,文字即可 |
| 抽卡 / 随机(若 pack 有)| Button + `Math.random()` + 结果 panel(柔和文案)| 同 Godot 版,无 RNG 黑魔法 |

**F-XXX 命名约定**:F-001 是本系统**核心机制**,F-002 是**辅助机制**,F-003+ 按 system-spec 依次编号。具体名字由 system-spec 填充。

---

## 二、Print 协议(完全沿用 Godot 版)

每个模块用统一前缀 `console.log(...)`,Puppeteer `page.on('console')` 解析。**这些前缀是跨引擎协议标记,字面量不得改**。

| 前缀 | 含义 | 触发位置 |
|------|------|---------|
| `[STATE:F-XXX:OLD->NEW]` | 状态机切换 | StateMachineBase.changeState |
| `[OUTFIT:check:F-XXX:passed/blocked/skipped_no_outfit]` | 换装钩子检查 | OutfitSystem.checkOutfitUnlock |
| `[OUTFIT:multiplier:F-XXX:outfit_id:×N.NN]` | 加成型钩子 | OutfitSystem.getMultiplier |
| `[OUTFIT:equipped/unequipped:outfit_id]` | 玩家装变更 | OutfitSystem.equip/unequip |
| `[GRACEFUL:F-XXX:reason]` | 柔和失败返回 | StateMachineBase.gracefulReturn |
| `[DATA:loaded TABLE_NAME=N]` | CSV 加载 | DataLoader._ready |
| `[UI:transition_to:PageId]` | UI 流转 | UIBase.transitionTo |
| `[UI:hint:text]` | 柔和 hint toast | UIBase.showHint |
| `[PALETTE:label\|key=value]` | 调色板使用 | 任意页面 print |
| `[GAMESTATE:set:key=value]` | 数据写入 | GameState.setValue |
| `[GAMESTATE:init/loaded:keys=N]` | 启动 / 加载存档 | GameState init |
| `[ASSET:applied:Node:icon]` | 资源加载 | 三模式 |
| `[SELFTEST:start/step=X/done]` | AutoDriver | AutoDriver._run |
| `[F-XXX:event=ready/...]` | F-XXX 自身事件 | feature 模块 |
| `[MAIN:init]` `[MODE:level/ui/fixed/hybrid]` | 入口启动 | main.mjs |

---

## 三、状态机基类对应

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

Three.js(以 F-001 核心机制为例,具体状态由 system-spec 决定):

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

`StateMachineBase` 自动:
- 切换时 `console.log("[STATE:F-XXX:OLD->NEW]")`
- 非法转换时 `console.warn("[STATE:F-XXX:invalid:...]")`
- `gracefulReturn(reason)` 时 `console.log("[GRACEFUL:F-XXX:reason]")` 并强制切回 idle

---

## 四、UI 页面流转对应

Godot:

```gdscript
# main.tscn 里 HomePage / PanelA / PanelB / AlbumPage 都是 Control 节点
# 切换:
func _on_action_pressed():
    var page = find_child("PanelA")
    page.visible = true
    self.visible = false
    print("[UI:transition_to:PanelA]")
```

Three.js:

```html
<!-- index.html 主体 -->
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

UI 模式下,`document.querySelectorAll('[data-feature]')` 数量 = system-spec 里 UI-XXX 数量,可直接对照验证。

---

## 五、数据 CSV 对应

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

CSV 文件路径在 Three.js 里是 `res/data/*.csv`(没有 `res://` 前缀,相对于 server.js 根目录的 fetch 路径)。

---

## 六、换装钩子对应(pack 若启用)

```js
// core/outfit-system.mjs
const REQUIRED_OUTFITS = {
  "F-001": [],
  "F-002": [],   // 加成型,空数组 = 不阻挡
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

## 七、入口 + 模式切换

`index.html` 加载 `bundle.js` → `main.mjs` 根据 query string `?mode=level/ui/fixed/hybrid` 启动对应模式。默认 `ui`。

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

## 八、不做映射的(Boundary)

下列契约项属于 pack.exec-env.md 声明的"仅文档体现、不原型验证"部分:

| 策划契约 | 在 Three.js 里**不**做 |
|---------|---------------------|
| 多端一致性 | 浏览器只 PC,不验 iOS/Android/主机端 |
| 服务端存档权威 | 用 localStorage 模拟,有 metadata 标"应服务端" |
| 联网验证 | 本地 server 不算联网验证,只验断网降级文案 |
| 目标引擎自研管线(珠宝/布料/UV/GI/高密度光照 等) | 归属目标引擎,Three.js 原型不验 |
| 反作弊 / 风控 | 跟原型无关 |
