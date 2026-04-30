---
name: sy-game-design-3js-mvp
description: Use when turning an executable design package (sy-game-design-system-spec + optional numbers + optional ui-spec) into a runnable Three.js + HTML/CSS overlay white-box MVP prototype. Triggers include "用 three.js 做 mvp" "出 web 原型" "浏览器跑机制" "system-spec 做 three.js 原型" "做 three.js 白盒 mvp" "用 three.js 验养成 / 抽卡 / 装扮". Produces a complete browser project with feature-tree → ESM module mapping, state machines that emit verifiable console.log protocols, CSV → DataLoader, pack-driven outfit/skin hook system, graceful-failure enforcement, visual pack 驱动的 placeholder palette + 调 pack.image-gen 配置的生图 skill(默认 nano-banana-pro,实际由 `pack.image-gen.primary.skill_name` 控制路由,可换 gpt-image-2 或自有 skill,fallback 几何). Four modes LEVEL / UI / FIXED_CAM / HYBRID(3D 核心对象 + 2D HUD 图标密集承载,适合单主角聚焦玩法). Self-test via Puppeteer + console capture.
allowed-tools: Bash(node *) Bash(npm *) Bash(npx *) Bash(netstat *) Bash(findstr *) Bash(taskkill *) Bash(mkdir *) Bash(ls *) Bash(cp *) Bash(uv run *) Bash(python *) Read Write Edit Glob Grep Agent AskUserQuestion Skill(nano-banana-pro) Skill(gpt-image-2)
---

# Three.js MVP Prototype Skill(通用版)

把一份可执行策划包(`sy-game-design-system-spec` + `sy-game-design-numbers` + `sy-game-design-ui-spec`)
直接转成**可运行的浏览器 Three.js + HTML/CSS overlay 白盒 MVP**,验机制 / 数值循环 / 状态机 /
UI 流转 / 换装(或装扮、皮肤)钩子 / 柔和失败(graceful failure)。**不**做最终美术、不做多端、不验任何目标引擎的自研管线。

独立的 Web 白盒原型 skill。适合 UI 主导玩法 / 单主角聚焦玩法(装扮 / 抽卡 / 图鉴 / 商店 / 拍照)—— 浏览器秒开、HTML/CSS 视觉上限高、debug 友好。

主索引在本文件,详细规则在 `references/`,可复制启动文件在 `templates/`。

---

## 1. Iron Rule:Build → Test → See → Fix → Deliver

每轮改动**必须**走完这个循环才能交付:

1. **Read 上游**(必读 `*_SystemSpec*.md`,推荐 `*_Numbers*.md` + `*_UISpec*.md`)+ Read 本 skill 的 references/ + pack
2. **Build**:`node build.js` 零错误(esbuild bundle 出 `bundle.js`)
3. **Run**:`node server.js`(端口 8877)+ Puppeteer headed `localhost:8877?mode=ui&autorun=1`
4. **Capture**:`page.on('console')` 收 print + 截图 + `page.on('pageerror')` 验 0 错
5. **Verify**:对照 §6 自检清单,任一项不过 → 修 → 回 (2)
6. **Deliver**:全清单通过 → 关 server + browser → 写 `<output>/SELF_TEST_REPORT.md`

**用户不替你 debug。你交付的是经过 self-test 验证的项目,不是"应该能跑的代码"。**

---

## 2. 环境检查 + 优雅降级

启动时验:

| 检查 | 处理 |
|------|------|
| `node --version` ≥ 18 | 全功能模式 |
| `npm --version` 存在 | OK |
| 8877 / 8878 端口空闲 | OK,否则提示 `netstat -ano \| findstr :8877` + `taskkill /PID xxx /F` |
| `npm install` 成功 | OK,否则提示重试或检查代理 |

**任一不过**,AskUserQuestion:

```
question: "Node / npm 环境不全,继续?"
options:
  - label: "我装好后再来 (推荐)"
  - label: "降级:只生成文件不实跑(产物头部加 ⚠️ 标未通过 self-test)"
  - label: "中止"
```

降级模式跑 §3-§5 的 Step 1-Step 5,**跳过 Step 6**(Iron Rule 第 3-4 步),输出 README 头部加警告。

---

## 3. 工作流(7 步)

### Step 1 · Read 上游 + Pack

必读:

- 上游 `*_SystemSpec*.md`(主输入,从 [sy-game-design-system-spec](../sy-game-design-system-spec/SKILL.md) 产生)
- `references/spec-to-3js-mapping.md`(F-XXX → ESM 模块 + DOM 映射)
- `references/3js-self-test-harness.md`(Puppeteer + console.log 协议解析)
- `references/threejs-pitfalls.md`(已知坑,合并了 esbuild / Puppeteer / Three.js 多个子域)
- `references/palette-from-visual-pack.md`(如何读 visual pack 派生 Three.js 材质 + CSS 变量)
- `references/icon-prompt-guide.md`(如何读 visual pack 派生 prompt 并调 pack.image-gen 配置的生图 skill)

按需:

- `*_Numbers*.md` + 对应 CSV(若有)— CSV 加载映射
- `*_UISpec*.md`(若有)— HTML 节点 + page 切换映射
- pack 的 `exec-env.md` — 读 `target_engine` / `prototype_engine` / `prototype_purpose`,若 target ≠ Web 则产物头部加免责:「本原型用于验证机制,不代表最终引擎表现」
- pack 的 `visual-vocabulary.md` — 读 `icon_style_keywords` + `material_palette`
- pack 的 `framework.md` — 读 `ux_verb_list`(可选),用于 spec→scene 映射的分区优先级
- `pack.image-gen.md`(生图配置:primary skill / fallback / 缓存目录 / 预算,详见 `_shared-examples/blank-pack/image-gen.md`;若项目不做生图可缺)
- `references/camera-controls.md`(LEVEL 模式才读)
- `references/level-design-principles.md`(LEVEL/FIXED_CAM 模式)
- `references/hybrid-mode-design.md`(HYBRID 模式)
- `references/game-design-principles.md`(任意模式)

### Step 2 · 环境检查 + 输出路径决策 + ★ MVP 模式决策

按 §2 处理环境状态。然后:

```
question: "Three.js MVP 项目落到哪里?"
header: "输出路径"
options:
  - label: "{workspace}/{系统名}/3js_MVP/ (推荐)"
    description: "和已有可执行策划包同根目录,便于交付。"
  - label: "与 system-spec 同目录"
    description: "策划包 + 原型一处管理。"
  - label: "当前工作区手动指定"
    description: "你给绝对路径。"
multiSelect: false
```

落盘前 Glob 验路径不冲突。**已存在**:

```
question: "目标路径已有项目。怎么办?"
options:
  - label: "另起新版 (推荐):路径加 _v2 / _v3"
  - label: "覆盖旧项目"
  - label: "中止"
multiSelect: false
```

#### Step 2.5 · ★ MVP 模式决策(必问,影响后续 templates 选择)

读 system-spec 第一节若有 `MVP_mode` 字段则直接用。
若 spec 未标,让用户选:

```
question: "本系统的 MVP 原型是哪种模式?"
header: "MVP 模式"
options:
  - label: "🅤 UI 系统向(纯 DOM)"
    description: "抽卡 / 图鉴 / 商店 / 装扮台。canvas 隐藏,整 viewport 是 DOM。"
  - label: "🅗 HYBRID 2D+3D 混合(推荐单主角聚焦玩法)"
    description: "核心对象以 3D 单体呈现 + 周边信息以 2D 图标 HUD 密集承载。适合角色扮演 / 装扮换装 / 收集陈列 / 拟真模拟。左 3D 右 HUD(宽屏)或 上 3D 下 HUD(移动)。详见 references/hybrid-mode-design.md。"
  - label: "🅛 LEVEL 关卡向(3D 大世界 + 角色控制)"
    description: "适合探索 / 新移动能力 / 大世界互动。第三人称 camera + WASD/jump + HTML HUD。"
  - label: "🅒 FIXED_CAM 固定摄像机"
    description: "剧情对话 / 拍照 / 其他只需一个摄像机角度的 3D 玩法。"
multiSelect: false
```

**任何模式都强制做真 UI**(玩家反馈通道 = graceful failure 的载体)。模式选定影响后续 Step 3 用哪套 templates。

### Step 3 · 项目骨架(按 MVP 模式选 templates)

- `mkdir -p <output>` 创建项目目录
- 复制 `templates/package.json` `build.js` `server.js` `run.bat` `run.sh` `index.html` `styles.css` `test_screenshot.js` `README.md` → `<output>/`
- 改 package.json 的 `name` 字段为 `{系统名}-3js-mvp`(短横命名)
- 复制整个 `templates/src/` → `<output>/src/`(core + modes 都带上,运行时只 import 用到的)
- 复制 `templates/res/` 空目录骨架 → `<output>/res/`
- `cd <output> && npm install`(three / GSAP / esbuild / puppeteer)
- 验:`npm install` 退出码 0,`node_modules/three` 存在

### Step 4 · F-XXX 业务模块 + 状态机

按 [spec-to-3js-mapping.md](references/spec-to-3js-mapping.md) 把 system-spec 的功能树
转成 ESM 模块:

- 每个 F-XXX → `src/features/F00X_<EnglishName>.mjs`(导出 class 或 函数 + 单例)
- 状态机(若有)→ extends `StateMachineBase` from `core/state-machine.mjs`
- 换装/皮肤钩子 → 在 main.mjs 或 ui-init/level-init 的 `outfitHooks` / `outfitMultipliers` 参数里配置(字段名沿用 outfit 是历史约定,实际挂任何 cosmetic 加成系统均可),传给 outfitSystem.configure
- 信号 → `bus.dispatchEvent(new CustomEvent("on_xxx", { detail }))` + `bus.addEventListener("on_xxx", fn)`

每写完一个模块:`node build.js` 验 esbuild 0 error,有 import 错会立即报。

### Step 5 · 数据接入 + UI 占位 + 3D 占位

- numbers 的 CSV(若有)→ 复制到 `<output>/res/data/`
- main.mjs 里 `expectedCsvs: ["res/data/Foods.csv", ...]` 传给 init
- ui-spec 的页面(若有)→ 在 `index.html` 里写 `<section data-page="..." data-feature="UI-XXX">` 占位 + class active 切换
- 主页 → 子页 → 弹窗,按 ASCII 线框翻译为 DOM
- **调色板 / 材质**:按 `references/palette-from-visual-pack.md`,从 `pack.visual-vocabulary.md#material_palette` 派生 CSS 变量 + Three.js MeshStandardMaterial 颜色。若 pack 未提供,用灰阶 + 一个品牌色(Step 2 让用户给)占位。
- **图标**:按 `references/icon-prompt-guide.md`,运行时检查 `<output>/assets/icons/`(目录由 `pack.image-gen.runtime_icons.cache_dir` 控制,默认 `assets/icons`)是否已有对应图标,没有则调 `@skill://${pack.image-gen.primary.skill_name}` 现场生成(失败走 fallback skill,详见 icon-prompt-guide.md)+ `scripts/rembg_batch.py` 抠图(若 `runtime_icons.rembg_strip: true`),落盘缓存。Fallback 是 Unicode + 几何形状。
- LEVEL/FIXED_CAM 模式额外:
  - **LEVEL**:`level-init.mjs` 默认有地面 + Player 占位,项目层补充锚点 / 障碍 / 收集物(BoxGeometry / SphereGeometry / CylinderGeometry,用 pack 派生调色板)
  - **FIXED_CAM**:`fixed-init.mjs` 默认空场景,项目层加场景物件,用 `fixed-controller.mjs` 的 raycaster pick

### Step 6 · 信号连接 + AutoDriver 序列

- 按 system-spec 接口/事件,`bus.addEventListener` 串信号
- 按 system-spec 状态机章节,每个 F-XXX 状态机的子类实现 `onEnter_<state>` / `onExit_<state>`(必须 print 关键 log,继承的 changeState 自动 print [STATE:])
- AutoDriver 序列在 main.mjs 里填,根据 system-spec 的关键路径覆盖每个状态 + 换装钩子双路径 + graceful failure

### Step 7 · 跑 + 自检循环(Iron Rule 核心)

按 [3js-self-test-harness.md](references/3js-self-test-harness.md):

1. `cd <output>`
2. `node build.js`(零 error)
3. `MODE=ui AUTORUN=1 node test_screenshot.js`(MODE 按 Step 2.5 选)
4. 等 puppeteer 跑完,看 `screenshots/summary.json`
5. 解析 summary,对照 §6 自检清单
6. 任一项失败 → 修 src/ → 回 (2)
7. 全过 → 写 `<output>/SELF_TEST_REPORT.md`(格式见 self-test-harness.md)

---

## 4. 何时读哪份 reference

不要一次性把所有 reference 读完。按需读:

| 当下要做什么 | 读 |
|------|------|
| 写 F-XXX → ESM 模块 / DOM 映射 | `spec-to-3js-mapping.md` |
| 从 visual pack 派生调色板 / 材质 | `palette-from-visual-pack.md` |
| 图标生图(pack 路由)+ 抠图 | `icon-prompt-guide.md` + `scripts/rembg_batch.py` |
| 写 console 协议 / 跑 self-test | `3js-self-test-harness.md` |
| **★ HYBRID 模式(3D 核心对象 + 2D HUD)设计** | `hybrid-mode-design.md`(单主角聚焦玩法首选) |
| LEVEL 模式的相机数学 | `camera-controls.md` |
| Three.js / esbuild / Puppeteer 已知坑 | `threejs-pitfalls.md` |
| 设计 LEVEL/FIXED_CAM 玩家体验 | `level-design-principles.md` |
| 任何模式的 game design 通用原则 | `game-design-principles.md` |

---

## 5. Boundaries — 不做什么

- ❌ **生产级 Web 游戏**:无 PWA / 无 service worker / 无服务端 API
- ❌ **真实美术资源**:全用几何 + ColorRect/Label 等价的 div + GSAP 占位;HYBRID 模式可调 pack.image-gen 配置的 skill 生图,但不等于成品美术
- ❌ **多端验证**:浏览器只 PC,iOS/Android/PS5/主机 要到目标引擎去
- ❌ **真服务端**:用 localStorage 模拟,有 metadata 标"应服务端"
- ❌ **真联网**:本地 server 不算
- ❌ **目标引擎专属管线**(Nanite / Lumen / Unity SRP / 其他):UE5/Unity/自研引擎专属
- ❌ **强制集成 [sy-game-design-workflow](../sy-game-design-workflow/SKILL.md)**:不挂进 Phase E3 之后,作为 🅑 路径完成后的"下一步建议"提及

---

## 6. Delivery Checklist(交付前必过)

落盘 + 回报前默默对一遍:

- [ ] `node build.js` 退出码 0
- [ ] `node test_screenshot.js` 跑完,`screenshots/summary.json` `errors.length === 0`
- [ ] `summary.states.length` ≥ system-spec 里所有 stateDiagram-v2 转换数
- [ ] 至少 1 条 `[OUTFIT:check:F-XXX:passed]` + 1 条 `:blocked` 或 `:multiplier:`(换装钩子双路径,若 spec 有此机制)
- [ ] 至少 1 条 `[GRACEFUL:F-XXX:reason]`(graceful failure)
- [ ] CSV 加载:`summary.data` 中每条 N > 0(若有 numbers 上游)
- [ ] UI 流转:`summary.ui.length` ≥ 2(若有 ui-spec 上游)
- [ ] 调色板:`summary.palette.length` ≥ 3(从 visual pack 派生,至少主色 + 辅色 + 点缀)
- [ ] 截图无白屏:Read 每张 png 验 RGBA 不全 (255,255,255)
- [ ] **pack 驱动的禁词巡查**:若 `pack.framework.md` 或 `pack.tone.md` 定义了反 DNA 词,grep 0 命中
- [ ] **无纯白 / 纯黑 surface**:grep `#FFFFFF|0xFFFFFF|Color.WHITE|#000000|0x000000` 仅在"反例"注释段命中
- [ ] `<output>/SELF_TEST_REPORT.md` 已生成
- [ ] `run.bat` / `run.sh` 在没 puppeteer 时也能直接启动 server + 打开浏览器
- [ ] 若 `pack.exec-env.md#target_engine` ≠ Web,README 头部有"本原型用于验证机制,不代表最终引擎表现"免责

任一项失败,回 §1 Iron Rule 第 5 步——修后从 Step 3 重跑。**不允许**带未通过项交付。

---

## 7. 与其他 game-design skill 的关系

### 上游(必读 / 推荐读)

- 必备:[sy-game-design-system-spec](../sy-game-design-system-spec/SKILL.md)(F-XXX 树 / 状态机 / 换装钩子)
- 强推:[sy-game-design-numbers](../sy-game-design-numbers/SKILL.md)(CSV → DataLoader,机制能调参)
- 推荐:[sy-game-design-ui-spec](../sy-game-design-ui-spec/SKILL.md)(HTML 节点 + page 切换有依据)

### 下游(原型跑通后)

原型不是终点,是验证。跑通后:

- 验证通过的方案 → 交回 [sy-game-design-dev-plan](../sy-game-design-dev-plan/SKILL.md) 调整 MVP / Alpha / Beta 范围
- 真生产实现 → 美术组 + 目标引擎工程组按 [sy-game-design-art-brief](../sy-game-design-art-brief/SKILL.md) 出 vertical slice

### 不强制 workflow 集成

不挂进 [sy-game-design-workflow](../sy-game-design-workflow/SKILL.md) 的 Phase E3 之后 — 不是每个项目都要做 Three.js MVP(美术 polish 阶段可直接进目标引擎)。仅作为"🅑 路径完成后的可选下一步"提及。

---

## 8. 写作 / 口吻

- 对用户:按 pack 的 `tone.md`(若加载)或通用中性柔和口吻(`建议` / `可以` / `要不要` 替代 `必须` / `立即`)
- 对脚本注释:中性专业,不卖萌
- 对 console 行:统一前缀(`[STATE:` / `[OUTFIT:` / `[GRACEFUL:` / `[DATA:` / `[UI:` / `[PALETTE:`),便于 self-test 解析
- 若 `pack.framework.md` 或 `pack.tone.md` 定义了黑名单词,生成代码里禁止出现

---

## 9. 已知坑(实施时注意)

详见 [threejs-pitfalls.md](references/threejs-pitfalls.md),关键摘要:

1. **端口 8877 / 8878 冲突**:`netstat -ano | findstr :8877` + `taskkill /PID xxx /F`
2. **ESM `import` 必须含 `.mjs` 后缀**:esbuild 不报但运行时 404
3. **Three.js 过曝**:默认 `LinearToneMapping` + 弱光;若 pack 视觉风格偏暗才考虑 `ACESFilmic`
4. **WASD 用 `e.code === "KeyW"`** 而非 `e.key === "w"`(大小写敏感坑)
5. **HUD `pointer-events: none`** 装饰 div,确保 LEVEL 模式 canvas 收到 click
6. **Puppeteer headed 必带** `--use-gl=angle --enable-webgl`,headless 看不见 WebGL
7. **`page.on('console')` 必须在 `page.goto` 之前 attach**,否则首批漏
8. **localStorage 串数据**:test_screenshot.js 启动前 `localStorage.clear()`
9. **`outputColorSpace` 默认 LinearSRGB**:Three.js r150+ 默认改了,显式设 `THREE.SRGBColorSpace`
10. **MaterialIcon / 大量贴图启动慢且风格不统一**:MVP 默认不用图标,Unicode + 几何 + pack 驱动生图
11. **GSAP `import gsap from "gsap"`**:走 npm,不走 CDN,build error 重 `npm install`
12. **MVP 起手位置原则**:LEVEL 模式玩家初始位置应能 30 秒内触达核心机制,不要 (0,0,0)
13. **输入监听单一权威**:同一按键集中在 ui-base.mjs 处理,feature 模块用事件总线订阅
14. **skill 自包含**:本 skill 完全 self-contained,不引用项目外具体路径

---

## 10. 自检清单(本 skill 文档自身)

每次改本 skill 时对一遍:

- [ ] SKILL.md 描述以 `Use when...` 开头
- [ ] 四模式选择 Step 2.5 必问,UI 模式默认推荐(用户拍板)
- [ ] Print 协议字面量(`[STATE:` `[OUTFIT:` `[GRACEFUL:` `[DATA:` `[UI:` `[PALETTE:` `[ICON:`)未被改动
- [ ] 换装钩子双路径 + graceful failure 在 references / templates 都有具体实现
- [ ] templates/src/core/* 自包含(GameState/DataLoader/OutfitSystem/UIBase/StateMachineBase/AutoDriver)
- [ ] references 列表完整(9 个),无项目专有名词残留
- [ ] 全文无项目专有名词残留(若 fork 自具体项目,自填禁词列表 grep 验证)
- [ ] pack slot 引用清晰(`pack.visual-vocabulary.md`、`pack.exec-env.md`、`pack.framework.md`、`pack.tone.md`)
- [ ] 不依赖外部路径(自包含)
