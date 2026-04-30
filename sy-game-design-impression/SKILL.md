---
name: sy-game-design-impression
description: Use when the user wants to turn a rough gameplay idea into a project-flavored game-design impression document (印象预案). Triggers include "写个印象案" "做个印象预案" "基于某个系统做印象案" "先出游戏方向" "给我一份印象预案". Produces a single Markdown design doc. Evaluation dimensions, emotional tone, and writing style are all driven by a user-supplied `pack_path` (no built-in style bias). Scores the plan against pack-defined dimensions before writing to disk.
---

# 游戏策划印象预案 Skill

把用户口头的玩法想法整理成一份**可推进、可评估**的印象案。

**核心理念**:本 skill 只管"流程骨架",所有风格相关内容(评分维度、情绪基调、
写作口吻、系统类型池)由用户的 **pack** 提供。没 pack 也能跑,但评估环节会降级。

---

## 工作流概览

```
用户想法
  ↓
Step 1 · Pack 加载决策
  ↓
Step 2 · 信息确认(AskUserQuestion 补齐关键缺口)
  ↓
Step 3 · 路径决策(AskUserQuestion 选输出目录)
  ↓
Step 4 · 读 pack + 生成印象案
  ↓
Step 5 · 风格评估(按 pack 定义的维度)
  ↓
Step 6 · 写入文件 + 明示路径
  ↓
Step 7 · 可选 · 方向分型(仅在用户追加要求时)
```

---

## Step 1 · Pack 加载

本 skill 可通过以下任一方式加载 pack(优先级从高到低):

1. **显式 pack_path 参数**:用户给出目录路径 → 读 `{pack}/framework.md` 和 `{pack}/tone.md`
2. **单文件覆盖**:用户给出 `framework_path` 或 `tone_path` 单文件路径 → 只读那个文件
3. **内联 dimensions**:用户直接给 `evaluation_dimensions` 数组 → 最高优先级,跳过 pack 读取
4. **无 pack**:用户什么都没提 → 降级执行

### 无 pack 的降级策略

若**完全没 pack**,询问一次:

```
question: "这次印象案要用哪个项目风格?我没看到 pack。"
header: "风格 pack"
options:
  - label: "告诉我 pack 目录路径"
    description: "我按你的项目 pack 做评估和润色。"
  - label: "先不绑定 pack,用中性骨架出一版"
    description: "评估章节会留空,你之后自己补。"
  - label: "给我生成一份空白 pack 模板"
    description: "我复制 `_shared-examples/blank-pack/` 给你,你填完后再来。"
multiSelect: false
```

选"中性骨架"时,文档头部要明确标注 `⚠️ 本文档未绑定 pack,风格评估章节留空`。

---

## Step 2 · 信息确认

在生成之前,若以下任一信息缺失或模糊,**合并成一次提问**(不要连问):

- 系统名称 — 纯文本追问(自由命名不适合选项)
- 主要评分维度的倾向 — 若未明确,展示 pack 里的维度列表让用户选(多选)
- 期望情绪峰值 — 若用户没提,可以先按 pack 的默认情绪基调生成初稿,生成后再问

**不补齐系统名称就开始写,属于违规**。

---

## Step 3 · 路径决策

```
question: "这一版印象预案要落盘到哪里?"
header: "输出路径"
options:
  - label: "{项目工作区}/impression/ (推荐)"
    description: "按项目工作区规范落盘,便于后续 skill 引用。"
  - label: "与 pack 同目录的 impression/ 子目录"
    description: "pack 旁边建 impression/,方便单项目聚合。"
  - label: "当前工作区手动指定"
    description: "你给绝对路径。"
multiSelect: false
```

首次创建目录时不需要再问,直接创建。

---

## Step 4 · 读取并生成

### 4.1 Read 两份参考

- `{pack}/framework.md`(若加载了 pack)— 情绪基调 / 评分维度 / 风险信号 / 系统类型池
- `{pack}/tone.md`(若加载了 pack)— 黑白名单词
- `references/template.md` — 文档章节结构

### 4.2 生成原则

- **体验优先** — 先回答:玩家为什么愿意进入?情绪峰值是什么?什么画面/动作/反馈让人记住?
- **核心乐趣优先级** — 方案必须能对应到 pack 定义的多个评分维度,主导维度明确
- **核心机制钩子** — 若 pack 第三节定义了钩子,本系统必须说明联动方式或明确"不涉及"
- **情绪曲线** — 写玩家在系统内 3-5 个情绪节点

### 4.3 写作口吻

若加载了 tone pack,**严格**按 pack 第二节(黑名单)和第三节(白名单)。

若无 tone pack,采用通用中性原则:
- 避免业务黑话(赋能、抓手、闭环、LTV)
- 避免强命令式("必须"、"立即"、"马上")
- 优先软表达("建议"、"可以"、"适合")

---

## Step 5 · 风格评估

生成草稿后,**在同一份文档的"二、风格评估"章节**按 pack 定义的维度逐项打分。

### 有 pack 时

- 从 `framework.md` 第二节读评分维度和阈值
- 每维度 0-2 打分
- 按 pack 定义的阈值判定(不同项目阈值可以不同)
- **总分不达标** → 对话里告诉用户:"这个方向离 {项目} 风格有距离(评分 {X}/{Y}),建议先聊聊要不要换方向"
- **总分中间段** → 标红薄弱维度,AskUserQuestion:

```
question: "风格评分 {X}/{Y},{维度} 比较弱。你想怎么办?"
header: "推进方式"
options:
  - "先补一版再落盘"
  - "先这样落盘,下一轮再补 (推荐)"
  - "方向可能不对,回到需求层聊"
multiSelect: false
```

### 无 pack 时

- 评估章节留空
- 文档头部添加 `⚠️ 未绑定 pack,风格评估略过`
- 直接进 Step 6

---

## Step 6 · 写入文件

### 6.1 路径

`{用户 Step 3 选的根目录}/【v{版本号}】{项目前缀}_{系统名称}_印象预案.md`

- 首次 `v0.1`,同主题迭代 `v0.2`、`v0.3`...
- 若 pack 里没定义项目前缀,默认用系统名称
- 系统名若含文件系统非法字符,先替换为下划线

### 6.2 覆盖确认

若同版本号文件已存在,AskUserQuestion:

```
question: "目标文件已经存在:{路径}。怎么处理?"
header: "覆盖方式"
options:
  - label: "追加新版本,保留旧的 (推荐)"
    description: "生成 v{N+1},旧文件不动,便于对比。"
  - label: "直接覆盖旧文件"
    description: "旧内容无法恢复。"
  - label: "先展示旧文件摘要我看看"
    description: "先展示旧文件的一句话概述,再由你决定。"
multiSelect: false
```

### 6.3 回报格式

写入成功后,回复必须包含:

- 完整绝对路径
- 本次风格评估得分(若有 pack)
- 1-2 句话的"这一版的核心"
- 下一步可选动作:"继续调整 / 方向分型 / 进入 sy-game-design-impression-more / 停"

---

## Step 7 · 方向分型(可选)

**触发关键词**:"给几个方向"、"做方向对比"、"给我多个方案比较"、
"至少 3 个方向"、"附推荐方向"。

### 7.1 方向数量决策

```
question: "这次生成几个方向方案?"
header: "方向数量"
options:
  - label: "3 个 (推荐)"
    description: "对比充分,不会看花眼。"
  - label: "4 个"
    description: "覆盖更广,适合方向不确定的早期阶段。"
  - label: "2 个强对照"
    description: "极化对比,适合已有直觉但拿不定主意。"
multiSelect: false
```

### 7.2 输出结构

在印象案末尾追加:

```markdown
## 五、方向分型与推荐

### 方向 A:{名称}
- **系统类型**(若 pack 定义了类型池,从中选):
- 核心体验:
- 主循环:
- 最打动人的点:
- 最大风险:
- MVP 建议:
- 风格评分(若 pack 定义了维度):

### 方向 B / C:(按需)

### 综合推荐
- 推荐主方向:
- 推荐理由:
- 不推荐优先做的方向:
- 下一步建议:
```

### 7.3 差异性硬约束

**方向之间必须核心循环不同**,不能只是换皮。
若发现两个方向实际是同一玩法不同表述,合并重做。

复杂方向分型建议直接用 `sy-game-design-impression-more`。

---

## 写作规则

1. 口吻专业、可推进,不写空泛赞美;按 tone pack 校准
2. 不是纯世界观描述 —— 必须写玩家动作、反馈与循环
3. 不是纯功能列表 —— 必须写体验目标与情绪曲线
4. 默认输出中文 Markdown
5. 信息不足时先给可落地初稿,但显式标出"假设"
6. 若 pack 提供评估维度,评估是硬性环节

---

## 自检清单

落盘前对一遍:

- [ ] Step 1 pack 加载状态明确(加载 / 降级 / 内联)
- [ ] `references/template.md` 所有章节都填了
- [ ] 若有 pack:评估章节所有维度都有评分和说明
- [ ] 若无 pack:文档头部标注"未绑定 pack"
- [ ] 玩家动作/反馈/情绪曲线明确,不是只写系统设定
- [ ] 风险降权信号自检都打了勾(若 pack 定义了信号)
- [ ] 路径由用户 Step 3 确认过,不是 AI 擅自决定
- [ ] 文件名符合 `【vX.X】{前缀}_{系统名}_印象预案.md` 规范
- [ ] 回报里包含了绝对路径、评分、下一步选项

---

## 不做什么

- **不做**:深度方向对比(让 `sy-game-design-impression-more` 做)
- **不做**:生图 prompt 生成(让 `sy-game-design-img-prompts` 做)
- **不做**:玩家评论模拟(让 `sy-game-design-player-comments` 做)
- **不做**:在没 pack 的情况下硬编造评分标准(降级留空即可)

本 skill 只做一件事:把想法整理成一份合格的印象预案,按项目 pack 做风格评估。
