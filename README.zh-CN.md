# sy-game-design-skill · 通用游戏策划技能组

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Skills: 16](https://img.shields.io/badge/Skills-16-green.svg)](#16-个-skill-职责一览)
[![Pack-Driven](https://img.shields.io/badge/Style-pack--driven-orange.svg)](#为什么需要-pack-机制)
[![English](https://img.shields.io/badge/lang-English-blue.svg)](README.md)

一套**风格无关**的游戏策划工作流,从一个想法到**两种交付物**:
- 🅐 **提案 Word**(面向评审 / pitch)
- 🅑 **可执行策划包**(面向开发 / 美术 / QA / 数据)

附带可选的 🅒 白盒原型 skill(浏览器跑通机制循环)。

> English: [README.md](README.md)

---

## 安装

把整个仓库 clone 到 Claude Code 的 skill 目录:

```bash
# 全局 skill(对所有项目生效)
cd ~/.claude/skills
git clone https://github.com/<your-username>/sy-game-design-skill.git
```

或放到当前项目的 `.claude/skills/` 下(只对该项目生效)。

Claude Code 启动时会自动扫描 `~/.claude/skills/sy-game-design-skill/sy-game-design-*/SKILL.md`,16 个 skill 自动注册。

---

## Quick Start(5 分钟从零跑出第一份印象案)

### Step 1 · 复制空白 pack 模板

```bash
cp -r _shared-examples/blank-pack ~/my-first-pack
```

### Step 2 · 填 framework.md(最少必填)

打开 `~/my-first-pack/framework.md`,至少填:
- 第一节情绪 DNA(3-5 个关键词)
- 第二节评分维度(3-6 维)

其他文件可以留空白模板,后面用到再填。

### Step 3 · 在 Claude Code 里调 skill

```
> 用 ~/my-first-pack 做一份"庭院改造"印象案
```

Claude 会自动调 `sy-game-design-impression`,读 pack,产出印象案。

### Step 4 · 想走更多?

- 多方向对比 → `sy-game-design-impression-more`
- 玩家舆情预演 → `sy-game-design-player-comments`
- 全套可执行策划 → `sy-game-design-workflow`(自动编排 Phase 1-7+ 终点选择)
- Three.js 白盒原型 → `sy-game-design-3js-mvp`(需要 Node 18+)

详见各 skill 的 `SKILL.md`。

---

## Skill 全景图

```mermaid
flowchart TD
    A[一个游戏设计想法] --> impression[sy-game-design-impression<br/>1 份印象预案]
    impression --> more[sy-game-design-impression-more<br/>3-4 个方向对比]
    impression -.可选.-> tagging[sy-game-design-impression-tagging<br/>关系图谱]
    more --> comments[sy-game-design-player-comments<br/>玩家舆情预演]
    comments --> Decision{Phase 7<br/>终点选择}

    Decision -->|🅐 提案| imgprompts[sy-game-design-img-prompts<br/>生图 prompts]
    imgprompts --> promptsimg[sy-game-design-prompts-to-img<br/>批量生图]
    promptsimg --> word[sy-game-design-md-to-word<br/>Word 提案稿]

    Decision -->|🅑 可执行| spec[sy-game-design-system-spec<br/>系统规格 · E1 混合器]
    spec --> num[sy-game-design-numbers]
    spec --> ui[sy-game-design-ui-spec]
    spec --> art[sy-game-design-art-brief]
    spec --> qa[sy-game-design-qa-cases]
    spec --> data[sy-game-design-data-points]
    num & ui & art & qa & data --> dev[sy-game-design-dev-plan<br/>开发计划 · E3 汇总]

    spec -.可选原型.-> mvp[sy-game-design-3js-mvp<br/>Three.js 白盒原型]

    workflow[sy-game-design-workflow<br/>编排器] -.编排所有 Phase.-> Decision

    style impression fill:#FFE0E6
    style spec fill:#E0F0FF
    style word fill:#FFF4D9
    style dev fill:#D9F4E0
    style mvp fill:#F0D9FF
```

---

## 16 个 skill 职责一览

### 印象 / 提案阶段(8 个)

| Skill | 职责 | 依赖的 pack | 可选? |
|-------|------|------------|-------|
| `sy-game-design-impression` | 想法 → 1 份印象预案 | framework | 必须 |
| `sy-game-design-impression-more` | 印象案 → 3-4 个方向对比 | framework | 必须 |
| `sy-game-design-impression-tagging` | 批量扫印象案 → 追加关系图谱 | (无) | **可选,默认跳过** |
| `sy-game-design-img-prompts` | 方向 → 生图 prompts | visual | 🅐 路径必须 |
| `sy-game-design-prompts-to-img` | prompts → 批量生图 | image-gen | 🅐 路径必须 |
| `sy-game-design-md-to-word` | md + 图 → Word 提案 | tone(封面偏好) | 🅐 路径必须 |
| `sy-game-design-player-comments` | 方案 → 玩家舆情模拟 | player-segments, tone | 必须(已上线项目用 WebSearch) |
| `sy-game-design-workflow` | 全链路编排(Phase 7 分叉) | 汇总 | 编排器 |

### 可执行策划阶段(7 个)

| Skill | 职责 | 依赖的 pack | 所处 Phase |
|-------|------|------------|-----------|
| `sy-game-design-system-spec` | 方向 → 中等粒度系统规格(功能树、流程图、状态机、接口) | framework + exec-env | 🅑 E1 · 核心混合器 |
| `sy-game-design-numbers` | 数值规格(成长曲线 + 经济闭环 + 概率 + CSV) | exec-env | 🅑 E2 |
| `sy-game-design-ui-spec` | UI 规格(线框图 + 页面流程 + 组件规范) | visual(可选) + exec-env | 🅑 E2 |
| `sy-game-design-art-brief` | 美术需求单(ID / 规格 / 工时 / 截止) | exec-env | 🅑 E2 |
| `sy-game-design-qa-cases` | QA 用例(正向 / 异常 / 边界 / 性能 / 回归) | exec-env | 🅑 E2 |
| `sy-game-design-data-points` | 埋点规格(事件 / 字段 / 漏斗 / 阈值) | framework + exec-env | 🅑 E2 |
| `sy-game-design-dev-plan` | 开发计划(依赖图 + 范围划分 + 风险) | exec-env | 🅑 E3 · 汇总 |

### 白盒原型阶段(1 个,可选)

| Skill | 职责 | 依赖的 pack | 适用场景 |
|-------|------|------------|---------|
| `sy-game-design-3js-mvp` | 可执行策划包 → Three.js + HTML/CSS overlay 浏览器原型,验机制循环 | framework + visual + exec-env + image-gen | 🅑 路径完成后,验机制 / UI 主导玩法 / 单主角聚焦玩法首选 |

原型 skill 提供 4 模式(LEVEL / UI / FIXED_CAM / HYBRID)和 print 协议(`[STATE:` / `[OUTFIT:` / `[GRACEFUL:` / `[DATA:` / `[UI:` / `[PALETTE:` / `[ICON:`),用于在浏览器里验证机制循环。

---

## 依赖

| 范围 | 依赖 | 必选? |
|---|---|---|
| Claude Code | ≥ v1.0(支持 Skill / SKILL.md frontmatter) | ✅ |
| 印象 / 提案 / 可执行策划 skill | 仅 Read / Write / Edit / Glob / Grep / AskUserQuestion | ✅ 内置 |
| `sy-game-design-player-comments` | WebSearch / WebFetch(已上线项目模式) | ✅ Claude Code 内置 |
| `sy-game-design-prompts-to-img` | 至少装一个生图 skill(`nano-banana-pro` / `gpt-image-2` / 自建) | 🅐 路径必选 |
| `sy-game-design-md-to-word` | Python 3 + `python-docx` + `requests` | 🅐 路径必选 |
| `sy-game-design-3js-mvp` | Node 18+ + `npm`,运行时跑 esbuild + Puppeteer | 原型阶段必选 |

生图 skill 不内置在本仓库 —— 你需要单独装(社区有 `nano-banana-pro` / `gpt-image-2` 等 relay skill,也可以自建),配置写在 `pack.image-gen.md`。

---

## 兼容性

| 平台 | 测试状态 |
|---|---|
| Windows 10 / 11 (PowerShell + Git Bash) | ✅ 主开发环境 |
| macOS 14+ | ⚠️ 应该 OK,欢迎反馈 |
| Linux (Ubuntu 22.04) | ⚠️ 应该 OK,欢迎反馈 |

Skill 本体是 Markdown 文档,跨平台无差异。原型 skill `sy-game-design-3js-mvp` 的 templates 同时提供 `run.bat` 和 `run.sh`。

---

## 两种工作流终点

### 🅐 提案路径(Proposal)

```
想法 → 印象 → 玩家评论 → 迭代 → 方向定稿
                                    ↓
                          生图 prompts → 批量出图 → Word 提案
```

**适合场景**:
- 向管理层 / 投资方展示方向
- 早期验证方向是否值得投入
- 评审会议材料

**产物**:一份图文并茂的 Word 提案稿。

### 🅑 可执行路径(Executable)

```
想法 → 印象 → 玩家评论 → 迭代 → 方向定稿
                                    ↓
                    system-spec(核心混合器)
                            │
           ┌────────┬───────┼───────┬────────┬────────┐
           ▼        ▼       ▼       ▼        ▼        ▼
        numbers  ui-spec art-brief qa-cases data-points
           │        │       │       │        │
           └────────┴───────┼───────┴────────┘
                            ▼
                         dev-plan(依赖图 + 范围 + 风险)
```

**适合场景**:
- 方向已定,要进入正式开发
- 需要给团队明确的可接任务
- 需要依赖图和风险识别

**产物**:
- 系统规格(功能清单、流程图、状态机、接口)
- 数值规格(成长曲线、经济、概率,含 CSV 配置表)
- UI 规格(ASCII 线框图、组件规范)
- 美术需求单(结构化资产表)
- QA 用例(正向 / 异常 / 边界 / 数值 / UI / 多端 / 性能 / 回归)
- 埋点规格(事件 / 字段 / 阈值 / 漏斗)
- 开发计划(依赖图 + MVP/Alpha/Beta 范围 + 关键路径 + 风险)

### 🅒 两者并行

先走 🅐 出提案评审,通过后再走 🅑 出可执行包。

---

## Pack 的目录结构约定

用户自己的 pack(见 `_shared-examples/blank-pack/` 空白模板):

```
my-project-pack/
├── README.md                      ← pack 自身说明(可选)
├── framework.md                   ← 设计 DNA + 评分维度 + 风险信号 + 系统类型池
├── visual-vocabulary.md           ← 配色 / 材质 / 关键词 / UI 母版
├── player-segments.md             ← 玩家画像 + 敏感度矩阵 + 平台口吻
├── tone.md                        ← 写作口吻黑白名单
├── exec-env.md                    ← 工程环境(引擎 / 团队 / 节奏 / 规范)
└── image-gen.md                   ← 生图配置(provider / model / api_key_env / fallback) 🆕
```

**pack 里每份文件都是 Markdown**,作为 system prompt 上下文注入。

### 最小可用 pack

- 只做 🅐 提案 → 需要 `framework.md` + `tone.md` + `visual-vocabulary.md` + `player-segments.md`(若出图,加 `image-gen.md`)
- 只做 🅑 可执行 → 需要 `framework.md` + `tone.md` + `exec-env.md`(若跑原型生图标,加 `image-gen.md`)
- 只跑原型 → 至少 `image-gen.md`(若图标走 pack 路由)+ `visual-vocabulary.md`

其他文件按需补。skill 在 pack 缺少对应文件时会降级或提示。

### 生图服务无锁(image-gen.md)

涉及生图的 3 个 skill(`prompts-to-img` / `3js-mvp` / 间接的 `img-prompts`)
都通过 `pack.image-gen.primary.skill_name` 动态路由,**不锁死任何具体生图模型**。

支持的服务取决于你装了哪些生图 skill:
- `nano-banana-pro`(Gemini 3 Pro Image,relay)
- `gpt-image-2`(OpenAI 系,relay)
- 你团队自建的任意 `@skill://my-team-image-gen`

API KEY **不写文件**,通过 `api_key_env` 字段指定环境变量名,运行时由 skill 读环境变量。
支持 `primary + fallback` 单备链,主服务挂掉自动切备选。
详见 `_shared-examples/blank-pack/image-gen.md` 模板。

---

## 调用方式

### Claude Code(对话式)

```
> 用 D:\my-project\style-pack\ 做印象案,系统名"庭院改造"
→ skill 自动 Read pack 里的 framework.md,按其定义评分维度
```

### OpenClaw / API(参数式)

```json
{
  "idea_text": "...",
  "system_name": "庭院改造",
  "pack_path": "/path/to/your/project-pack/"
}
```

---

## 调用时的 pack 解析顺序

1. **用户传入 `pack_path`** → skill 从该路径读 pack 文件
2. **用户传入单个文件路径**(如 `framework_path`)→ skill 用该文件覆盖 pack 默认
3. **用户传入内联字段**(如 `evaluation_dimensions` 数组)→ 最高优先级,覆盖前两项

---

## 角色降级规则(可执行路径)

`exec-env.md` 第二节勾选团队角色。若角色缺失,对应 skill 自动降级:

| 缺失 | 降级行为 |
|------|---------|
| 没填技术栈 | 输出不含技术选型建议 |
| 没有数值策划 | `numbers` 输出字段清单,不出公式/曲线 |
| 没有 UI 策划 | `ui-spec` 输出合并进 system-spec 对应模块 |
| 没有 QA | `qa-cases` 改写为"开发者自测清单" |
| 没有数据分析 | `data-points` 只给"建议埋点"列表 |
| 没有 PM | `dev-plan` 附加"团队协作建议"段落 |
| 没填 MVP/Alpha/Beta 节点 | `dev-plan` 只做"范围划分"不给日期 |

---

## 设计决策(历史参考)

- **骨架化,不是多风格 preset**:所有风格用户自带,避免核心流程因风格不同而分叉。
- **tagging 默认跳过**:用户明确要求才做,不打扰主流程。
- **player-comments 加 WebSearch**:区分已上线/未上线,用真实社区数据做锚点。
- **Phase 7 分叉不是 Phase 10 分叉**:提案路径和可执行路径有相当多共同阶段(Phase 1-7),
  在方向定稿后分叉最合理。
- **dev-plan 不估工时**:AI 估不准,留空让 TL/PM 填。
- **system-spec 是可执行路径的混合器**:其他 5 个并行 skill 都从 spec 的第八节"下游线索"取输入,
  避免重复读全文。

---

## 与其他 skill 组的关系

在你本地的 skill 目录下,可能并存针对具体项目的 skill 组(如专门服务某款游戏的固化版本)。
这些专属版本和 `game-design-skill`(本目录)的关系:

- **专属版本** = 本 skill 组骨架 + 固定 pack,调用时不用每次指定 pack 路径
- **本 skill 组** = 骨架本身,适合 pack 经常变化的项目或跨项目工具使用
