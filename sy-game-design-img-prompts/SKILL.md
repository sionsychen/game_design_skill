---
name: sy-game-design-img-prompts
description: Use when converting a game-design impression doc or direction plan into a structured image-prompts document for concept / mood / prototype images. Triggers include "基于印象案出图" "根据策划案产出生图 prompts" "把这个印象案转成生图 prompt" "先出原型图 prompts" "整理出图提示词". Produces a Markdown prompts doc. Visual vocabulary (keywords, colors, materials, UI master rules) is fully driven by a user-supplied `visual_pack` (no built-in style bias). If any image needs game UI AND pack enables UI master, emits a UI master block before single-image prompts.
---

# 游戏策划印象案 → 生图 Prompts Skill

把已有的印象案 / 方向文档整理成一份**可直接投喂生图模型**的 prompts Markdown。
所有视觉约束(关键词、配色、材质、UI 母版)来自 **visual pack**。

---

## 工作流概览

```
输入文档 + visual pack
  ↓
Step 1 · Pack 加载 + 读两份 references
  ↓
Step 2 · 路径决策 + 图数量决策 + 风格覆盖决策
  ↓
Step 3 · 抽取体验骨架 + UI 判定
  ↓
Step 4 · 若有 UI 图且 pack 启用了 UI 母版,先写 UI 母版设定块
  ↓
Step 5 · 逐图生成 prompts(套 template.md)
  ↓
Step 6 · 追加统一风格词 + 负面词(从 pack 读)
  ↓
Step 7 · 落盘 + 路径回报
```

---

## Step 1 · Pack 加载 + 读 references

### 1.1 Pack 加载

Pack 加载优先级:
1. `pack_path` 参数 → 读 `{pack}/visual-vocabulary.md`
2. 单文件参数 `visual_pack_path` → 只读该文件
3. 无 pack → 询问

无 pack 时 AskUserQuestion:

```
question: "生图需要 visual pack 定义关键词、配色、材质约束。你的 pack 在哪?"
header: "视觉 pack"
options:
  - label: "我有 pack,告诉我路径"
    description: "我按你的 pack 做 prompt 规则。"
  - label: "先不绑,用最朴素的描述"
    description: "降级模式:prompt 里只写场景和主体,不加任何风格关键词。"
  - label: "先生成空白 pack 模板我填完再来"
    description: "复制 `_shared-examples/blank-pack/visual-vocabulary.md` 供你修改。"
multiSelect: false
```

### 1.2 Read references

- `references/ui-master-pattern.md` — UI 母版规则
- `references/template.md` — 输出文档结构

---

## Step 2 · 三个启动决策

### 2.1 路径决策

```
question: "这次生图 prompts 要落盘到哪里?"
header: "输出路径"
options:
  - label: "{项目工作区}/img-prompts/ (推荐)"
    description: "按项目工作区规范。"
  - label: "与源文档同目录"
    description: "便于成对管理。"
  - label: "当前工作区手动指定"
    description: "你给绝对路径。"
multiSelect: false
```

### 2.2 图数量决策

**先自动判断** N 张(按体验阶段,不是功能数),展示判断理由,然后问:

```
question: "我初步判断需要出 {N} 张图,对应 {锚点简述}。对不对?"
header: "出图数量"
options:
  - label: "对,就 {N} 张 (推荐)"
    description: "按我判断的数量和锚点继续。"
  - label: "我想调整数量"
    description: "告诉我你希望几张,以及哪个锚点要加/删。"
  - label: "先只出 1-2 张最关键的"
    description: "先验证风格,后续再补全。"
multiSelect: false
```

**默认判断规则**:
- 单一核心循环 → 3-4 张
- 明显四段式体验链路 → 4 张
- 用户明确要多方向对比 → 5-8 张
- **不要为"显得完整"机械堆图**

### 2.3 风格覆盖决策(仅当用户提参考图/特殊风格时)

默认使用 visual pack 基线,**不问用户**。只有当用户在 Step 1 已经给了新参考图或说"用别的风格",才问:

```
question: "你提的风格偏离默认 pack 基线,是完全替换还是只覆盖部分?"
header: "风格覆盖"
options:
  - label: "部分覆盖,保留 pack 主基调 (推荐)"
    description: "只改你指定的那项(配色/材质),pack 其他约束保留。"
  - label: "完全替换"
    description: "彻底换成你给的风格,pack 约束全部放弃。"
multiSelect: false
```

若发生覆盖,本轮输出文档里必须补一段"风格覆盖说明":新参考来源 / 改了哪些项 / 哪些 pack 约束保留 / 哪些被替换。

---

## Step 3 · 抽取体验骨架 + UI 判定

### 3.1 从文档里提炼

- 核心体验目标
- 玩家体验链路
- 最值得被画出来的记忆点
- 视觉上最容易区分的 3-6 个阶段/场景
- 哪些阶段依赖游戏界面传达信息
- 哪些阶段适合纯场景/角色/情绪氛围图

### 3.2 UI 判定(每个体验锚点都要做)

| 画面重点 | 判定 |
|---------|------|
| 功能理解、玩法操作、数值/反馈读取、界面流程 | **需要 UI** |
| 氛围、陪伴感、情绪、空间、角色姿态、世界观 | **不需要 UI** |
| 同时承担情绪 + 功能 | **拆成两张**:一张氛围图 + 一张 UI 图(不要混) |

**高概率需要 UI**:菜单/功能页 / 结算 / 评分 / 任务追踪 / 地图 / 活动主界面 / 拍照 / 滤镜 / 家园 / 商店 / 图鉴

**高概率不需要 UI**:世界观概念图、第一眼情绪图、服装材质展示、场景奇观、探索瞬间、剧情演出

---

## Step 4 · UI 母版设定块(条件性前置)

**两个条件同时满足时**,必须先写 UI 母版设定块:
1. 本轮任意一张图需要 UI
2. visual pack 第八节(UI 母版)启用了(非"删除本节"状态)

按 `references/ui-master-pattern.md` 第二、三节,覆盖 8 项必填字段。

**若 pack 未启用 UI 母版**,UI 图仍然存在,但单图 prompts 可以自由组织,不强制前置母版。

**若本轮全是非 UI 图**,文档里保留这段块但标"否,本轮无 UI 图"。

---

## Step 5 · 逐图生成 prompts

Read `references/template.md`,严格套其结构。

### 5.1 每张图必填

- 图标题
- 用途
- UI 判定(是 / 否,判断理由)
- 1-2 组 prompts
- 画面要点

### 5.2 Prompt 硬性规则(所有图通用)

每一组 prompt **必须同时**:

1. 包含 visual pack 第一节定义的所有必填锚点(中文锚点 + 英文锚点 + ≥3 关键词)
2. 至少写出 2-4 个来自 visual pack 的具象要素(配色 / 材质 / 装饰 / 构图特征)
3. 不得漏主体关系、场景状态、情绪基调
4. 避开 visual pack 第七节的跑偏风格

若 pack 未加载,跳过 1-2 条,prompt 只保留场景主体描述(降级)。

### 5.3 UI 图额外硬性规则(仅当 pack 启用 UI 母版)

按 `references/ui-master-pattern.md` 第四、五节:
- **先** UI 母版摘要引用句
- **再** 当前页面差异句
- **再** 其他补充(主体、光影、镜头)
- 显式声明:`shared UI style` / `consistent UI system`
- 画面里任何可读文字必须使用 pack 指定的文字语言

### 5.4 非 UI 图额外规则

- prompt 中**避免**加入强界面元素
- 保持画面聚焦在角色、场景、情绪
- 不引用 UI 母版

---

## Step 6 · 追加统一风格词 + 负面词

从 visual pack 第一节和第七节读取,追加到文档末尾:

- 统一风格补充词(可复用,从 pack 第一节取)
- 负面约束词(从 pack 第七节取)
- 最终建议(优先出图顺序 / 先验证哪几张)

---

## Step 7 · 落盘 + 回报

### 文件名

`{玩法名}_生图Prompts.md`

文件系统非法字符先替换为下划线。

### 覆盖确认

若同名文件已存在:

```
question: "目标文件已经存在:{路径}。怎么处理?"
header: "覆盖方式"
options:
  - label: "追加版本号 _v2,保留旧的 (推荐)"
  - label: "直接覆盖旧文件"
multiSelect: false
```

### 回报格式

完成后回复中简洁列出:

1. 本轮共规划 {N} 张图
2. 其中 UI 图 {M} 张 / 非 UI 图 {N-M} 张
3. 每张图 1 组还是 2 组 prompts
4. 文件绝对路径
5. pack 加载状态(已加载 / 降级 / 部分覆盖)
6. 下一步可选动作:
   - "开始批量生图" → `sy-game-design-prompts-to-img`

---

## 自检清单

落盘前对一遍:

- [ ] Step 1 pack 加载状态明确
- [ ] 是否先判断了出几张图,用户批准过数量
- [ ] 每张图都有明确体验职责
- [ ] 每张图都做了 UI / 非 UI 判定
- [ ] 若 pack 启用 UI 母版且有 UI 图,母版设定块在所有单图 prompts **之前**
- [ ] 所有 UI 图引用同一个 UI 母版(若母版启用)
- [ ] 所有 UI 图 prompt 要求可读文字用 pack 定义的语言
- [ ] 非 UI 图 prompt 没有多余界面元素
- [ ] 每组 prompt 包含 pack 第一节定义的所有必填锚点
- [ ] 避开了 pack 第七节的跑偏风格
- [ ] 路径由用户 Step 2.1 确认过
- [ ] 图数量由用户 Step 2.2 确认过

---

## 不做什么

- **不做**:实际出图(让 `sy-game-design-prompts-to-img` 做)
- **不做**:在没 pack 的情况下硬编造风格关键词(降级即可,不硬编造)
- **不做**:自由组织所有 UI 图(若 pack 启用了 UI 母版,必须按规则前置母版块)
