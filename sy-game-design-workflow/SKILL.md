---
name: sy-game-design-workflow
description: Use when the user wants to run a full game-design pipeline end-to-end. Triggers include "走完整流程出策划案" "从头到尾做一个游戏设计方案" "完整策划工作流" "一键出全套策划案" "从想法到 Word 提案" "从想法到可执行策划包". After Phase 7 (direction locked), the user picks a terminus: (A) Proposal Word for pitch/review, (B) Executable design pack for development, or (C) Both. Optional Phase (tagging) skipped by default.
---

# 游戏策划完整工作流 Skill

从"一个游戏设计想法"到"可交付产物"的全链路编排。本 skill 不做具体执行,
每个 Phase 调用对应子 skill。

**工作流有两个终点**(用户 Phase 7 后选):
- 🅐 **提案路径**:Word 提案稿(用于评审 / pitch)
- 🅑 **可执行路径**:可执行策划包(system-spec + numbers + ui-spec + art-brief + qa-cases + data-points + dev-plan)
- 🅒 **两者并行**:先出提案评审,通过后出可执行包

---

## 边界声明

> ⚠️ **本工作流不包含 HTML 交互原型环节。**
> 🅐 终点为 Word 提案文档。
> 🅑 终点为可执行策划包(markdown + CSV + Mermaid 图)。

---

## 总体原则

- **AI 是编排器**,每个 Phase 的执行交给对应子 skill
- **关键节点暂停**:标有 🛑 的步骤必须等用户明确反馈才继续
- **可选阶段**:`sy-game-design-impression-tagging` 是**默认跳过**的
  - 用户明确说"做关系图谱"才启用
- **迭代优先**:Phase 1/3/5 可多轮调用,每次新版本号
- **中间产物落盘**:每个 Phase 的产出都告知路径
- **柔和口吻**:按 pack 的 tone.md(若加载)或通用中性原则

---

## Phase 0 · 工作流启动配置

**先一次性问清楚全流程配置**。

### 0.1 Pack 路径决策

```
question: "整个工作流使用哪个 pack?"
header: "Pack"
options:
  - label: "告诉我 pack 目录路径"
  - label: "跳过 pack,用中性骨架"
  - label: "先生成空白 pack 模板"
multiSelect: false
```

### 0.2 统一根目录决策

```
question: "整个工作流的产出放哪里?"
header: "根目录"
options:
  - label: "{某项目工作区}/{系统名} (推荐)"
  - label: "pack 同级目录下 {系统名}/"
  - label: "手动指定根目录"
multiSelect: false
```

子目录规范:

```
{root}/
├── impression/              Phase 1/3/5 印象预案所有版本
├── impression-more/         Phase 7 方向细化
├── player-comments/         Phase 4 玩家评论(若落盘)
# 以下按 Phase 7 分叉决定是否创建
├── img-prompts/             🅐 Phase 8 生图 prompts
├── generated-imgs/          🅐 Phase 9 原型图
├── word-delivery/           🅐 Phase 10 最终 Word
├── system-spec/             🅑 Phase E1 系统规格
├── numbers/                 🅑 Phase E2 数值规格
├── ui-spec/                 🅑 Phase E2 UI 规格
├── art-brief/               🅑 Phase E2 美术需求单
├── qa-cases/                🅑 Phase E2 QA 用例
├── data-points/             🅑 Phase E2 埋点规格
└── dev-plan/                🅑 Phase E3 开发计划
```

### 0.3 项目状态决策(用于 Phase 4)

```
question: "这个项目是已上线还是未上线?(影响 Phase 4 的玩家评论模拟)"
header: "项目状态"
options:
  - label: "已上线(Phase 4 用 WebSearch 抓真实评论)(推荐)"
  - label: "未上线 / 早期方案"
multiSelect: false
```

### 0.4 开场告知

告诉用户整个流程结构 + 提及 Phase 7 之后要选终点。

---

## Phase 1 · 初版印象案

**调用**:`sy-game-design-impression`

1. 告知:"进入 Phase 1,出第一版印象案草稿。"
2. 产物:`{root}/impression/【v0.1】{前缀}_{系统名}_印象预案.md`

### 🛑 Phase 1 确认节点

- 继续调整 v0.1 / 进入 Phase 3 深化 / 直接进 Phase 4 玩家评论

---

## Phase 2 · 关系图谱(可选,默认跳过)

**调用**:`sy-game-design-impression-tagging`

仅当用户主动要求时进入。

---

## Phase 3 · 多轮深化

**调用**:`sy-game-design-impression`

多轮迭代,递增版本号,直到用户说"可以了"。

---

## Phase 4 · 玩家吐槽预演

**调用**:`sy-game-design-player-comments`

已上线 → WebSearch 抓真实评论作锚点。
未上线 → 基于 pack 画像纯推断。

### 🛑 Phase 4 确认节点

- 回 Phase 3 调整 / 进入 Phase 5 迭代 / 跳过进 Phase 7

---

## Phase 5 · 再次迭代

**调用**:`sy-game-design-impression`

基于 Phase 4 暴露的风险点迭代,同 Phase 3。

---

## Phase 7 · 方向细化

**调用**:`sy-game-design-impression-more`

执行多方向展开,让它跑完自己的完整流程(含两阶段预览)。

### 🛑 Phase 7 定稿节点 + **终点选择**

方向定稿后,**必问**:

```
question: "方向已定稿。接下来怎么推进?"
header: "工作流终点"
options:
  - label: "🅐 出提案 Word(用于评审 / pitch)(推荐)"
    description: "走 Phase 8-10:出图 + 打包 Word 提案稿。适合需要向管理层或投资方展示。"
  - label: "🅑 出可执行策划包(用于开发)"
    description: "走 Phase E1-E3:system-spec + numbers + ui-spec + art-brief + qa-cases + data-points + dev-plan。适合方向已确定要进入开发。"
  - label: "🅒 两个都出(先提案再可执行)"
    description: "先跑 Phase 8-10 出提案。评审通过后再跑 Phase E1-E3 出可执行包。两次产物都有。"
  - label: "先停,我再想想"
    description: "方向文档保留,你决定后再来。"
multiSelect: false
```

**根据选择进入不同的后续 Phase**:
- 🅐 → 下文的"提案路径"
- 🅑 → 下文的"可执行路径"
- 🅒 → 先跑"提案路径",完成后 🛑 确认进入"可执行路径"

---

## 提案路径(🅐)

### Phase 8 · 生成原型图 Prompt

**调用**:`sy-game-design-img-prompts`

输入:Phase 7 定稿方向 + visual pack
产物:`{root}/img-prompts/{玩法名}_生图Prompts.md`

### 🛑 Phase 8 确认节点

进入 Phase 9 / 调整 prompts

### Phase 9 · 批量出图

**调用**:`sy-game-design-prompts-to-img`

自带首张预览决策。
产物:`{root}/generated-imgs/{日期}/`

### 🛑 Phase 9 确认节点

进 Phase 10 / 升 2K/4K / 补跑失败的

### Phase 10 · 整合 Word

**调用**:`sy-game-design-md-to-word`

输入:Phase 7 定稿 + Phase 9 图片 + tone pack
产物:`{root}/word-delivery/{玩法名}.docx`

### 🛑 Phase 10 终点

提案路径完成。**必问**:

```
question: "🅐 提案路径完成,Word 已生成。接下来?"
header: "继续推进"
options:
  - label: "完成工作流,出最终交付清单 (推荐若只要 Word)"
    description: "结束,列出所有产出路径。"
  - label: "继续走 🅑 可执行路径"
    description: "基于同一 Phase 7 定稿方向,做 system-spec + numbers + ui-spec + art-brief + qa-cases + data-points + dev-plan。"
multiSelect: false
```

若选"完成",输出🅐 终点总结并结束。
若选"继续",进入 Phase E1(进入🅒 模式)。

---

## 可执行路径(🅑)

### Phase E1 · 系统规格

**调用**:`sy-game-design-system-spec`

输入:Phase 7 定稿方向
产物:`{root}/system-spec/{系统名}_SystemSpec_v0.1.md`

### 🛑 Phase E1 确认节点

```
question: "系统规格案完成。下一步怎么走?"
header: "推进方式"
options:
  - label: "展开并行的 E2 系列 (推荐)"
    description: "同时启动 numbers / ui-spec / art-brief / qa-cases / data-points。"
  - label: "先只做关键的 E2 几个"
    description: "告诉我先做哪几个(如 'numbers + ui-spec')。"
  - label: "system-spec 要调整"
multiSelect: false
```

### Phase E2 · 并行展开(系列)

以下 5 个 skill **可并行**(无相互依赖):

#### E2.1 · 数值规格

**调用**:`sy-game-design-numbers`(若 exec-env 第二节有数策角色)

产物:`{root}/numbers/{系统名}_Numbers_v0.1.md` + CSV

#### E2.2 · UI 规格

**调用**:`sy-game-design-ui-spec`

产物:`{root}/ui-spec/{系统名}_UISpec_v0.1.md`

#### E2.3 · 美术需求单

**调用**:`sy-game-design-art-brief`

产物:`{root}/art-brief/{系统名}_ArtBrief_v0.1.md`

#### E2.4 · QA 用例

**调用**:`sy-game-design-qa-cases`

产物:`{root}/qa-cases/{系统名}_QACases_v0.1.md`

#### E2.5 · 埋点规格

**调用**:`sy-game-design-data-points`

产物:`{root}/data-points/{系统名}_DataPoints_v0.1.md`

### 🛑 Phase E2 综合确认节点

5 个 skill 都跑完后:

```
question: "E2 系列 5 个 skill 都跑完了。进入 dev-plan 汇总吗?"
header: "推进方式"
options:
  - label: "进入 Phase E3 dev-plan (推荐)"
    description: "基于所有 E2 产物出依赖图 + 范围划分。"
  - label: "某个 E2 要调整"
    description: "告诉我哪个,我重跑。"
  - label: "先到这,dev-plan 暂时不做"
    description: "E2 产物保留。TL 可以基于它自己排期。"
multiSelect: false
```

### Phase E3 · 开发计划

**调用**:`sy-game-design-dev-plan`

输入:所有 E1-E2 产物
产物:`{root}/dev-plan/{系统名}_DevPlan_v0.1.md`

### 🛑 Phase E3 终点

可执行路径完成。回报完整产物清单:

```markdown
## 可执行策划包交付清单

核心规格:
- 系统规格:{路径}
- 数值规格:{路径}(若有)
- UI 规格:{路径}(若有)
- 美术需求单:{路径}(若有)
- QA 用例:{路径}(若有)
- 埋点规格:{路径}(若有)

汇总:
- 开发计划:{路径}

下一步建议:
- TL / PM 在 dev-plan 中填工时 → 生成甘特图
- 同步到 {exec-env 任务追踪工具}
- 召开 kickoff 会议,按 dev-plan 分配任务
```

---

## 工作流完成总结

所有 Phase 完成后,根据用户选的终点给交付清单。

### 若 🅐 提案路径

```markdown
## 本次工作流产出:提案路径

### 核心文档
- 印象预案终版:{路径}
- 细化方向总览:{路径}
- 选定方向策划稿:{路径}

### 原型图资源
- 生图 Prompts:{路径}
- 原型图:{路径}(共 N 张)

### 最终交付物
- **Word 提案**:{路径}  ★

### 下一步
- 分发 Word 做评审
- 评审通过后可切换到可执行路径出开发文档
```

### 若 🅑 可执行路径

```markdown
## 本次工作流产出:可执行路径

### 印象阶段
- 印象预案终版:{路径}
- 定稿方向:{路径}
- 玩家舆情报告:{路径}(若 Phase 4 落盘)

### 可执行策划包
- 系统规格:{路径}
- 数值规格:{路径}(若有)
- UI 规格:{路径}(若有)
- 美术需求单:{路径}(若有)
- QA 用例:{路径}(若有)
- 埋点规格:{路径}(若有)
- 开发计划:{路径}  ★

### 下一步
- TL / PM 填工时 → 甘特图
- 同步到任务追踪工具
- kickoff 会议
```

### 若 🅒 两者都做

先列 🅐 提案路径的完整交付清单(同上),再列 🅑 可执行路径的完整交付清单(同上),最后加一段:

```markdown
## 🅒 双终点说明

两条路径基于同一个 Phase 7 定稿方向,Word 提案和可执行策划包的内容一致、交叉引用无冲突。
评审团队看 Word,开发团队用策划包,美术/QA 参考策划包里的对应子项。
```

---

## 异常处理约定

| 情况 | 处理方式 |
|------|---------|
| 用户想提前结束 | 立即停止,告知当前所有文件路径,不强推后续 |
| 某子 skill 执行失败 | 明确报失败原因,告知用户可跳过该 Phase 继续 |
| 用户想回到上一 Phase | 允许随时回退 |
| 用户中途改系统名 / 方向 | 后续文件名和路径跟随最新名称更新 |
| Phase 7 用户无法选出单一方向 | 允许合并多个方向或拆成两条并行路线 |
| Phase E2 某 skill 因角色缺失降级 | 告知用户降级内容,继续推进 |
| Phase E3 上游文档不全 | 让用户决定是否基于 system-spec 做简化版 |

---

## 自检清单

整个工作流跑完后对一遍:

- [ ] Phase 0 启动配置(pack / 根目录 / 项目状态)被用户确认
- [ ] Phase 7 终点由用户明确选过
- [ ] 每个 🛑 节点都等过用户反馈
- [ ] 可选 Phase(2)默认跳过,除非用户主动启用
- [ ] 产物都落到 Phase 0.2 选定的根目录下
- [ ] 每个产物的绝对路径都告知过用户
- [ ] 若走 🅐:Phase 10 Word 可打开、图片数非 0
- [ ] 若走 🅑:Phase E3 dev-plan 含完整依赖图 + 范围划分
- [ ] 若走 🅒:两条路径的产物都列在交付清单里
- [ ] 总结清单列全所有产出路径

---

## 不做什么

- **不做**:HTML 交互原型
- **不做**:直接调图像生成 API(让 Phase 9 的子 skill 做)
- **不做**:擅自跳过 🛑 确认节点
- **不做**:主动推荐可选 Phase(默认跳过,用户说才做)
- **不做**:Phase 7 之后擅自选终点(必问)
- **不做**:在 🅑 路径里估工时(dev-plan 不估)
