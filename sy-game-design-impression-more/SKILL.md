---
name: sy-game-design-impression-more
description: Use when the user wants to expand a rough impression design doc into multiple comparable direction packages with explicit trade-offs. Triggers include "细化这个文档" "把这个印象案展开成几个方向" "先出 3-4 个细化策划案" "先做方案不急着出原型" "先把方向文档写出来我再选". Produces overview + direction-a/b/c(/d) files, each scored against pack-defined dimensions with a differentiation guarantee. Requires a framework pack for evaluation. Skeleton-preview gate before expansion prevents wasted full writes.
---

# 游戏策划印象案细化 Skill

把一份印象预案展开成 **多个可比较、可落盘、可选型** 的方向策划包。
风格锚点完全来自 framework pack(不内置任何评分维度或系统类型池)。

---

## 工作流概览

```
印象预案 / 用户描述
  ↓
Step 1 · Pack 加载决策 + 输入读取 + 路径决策
  ↓
Step 2 · Phase 1 印象案拆解 + 需求补全(展示,不落盘)
  ↓
Step 3 · 方向数量 + 子目录决策
  ↓
Step 4 · 先出方向名 + 一句话定位(方向预览,确认再展开)
  ↓
Step 5 · Phase 2 展开全部方向,逐个生成单文件
  ↓
Step 6 · Phase 2.1 评分汇总 + 推荐
  ↓
Step 7 · 落盘 + 路径回报
```

**关键设计**:Step 4 在展开之前让用户预览方向骨架,避免展开后才发现方向偏了,
浪费 4 份文档。

---

## Step 1 · Pack 加载 + 输入 + 路径

### 1.1 Pack 加载

本 skill **强依赖 framework pack**(方向分型离不开评分维度和系统类型池)。

Pack 加载优先级:
1. `pack_path` 参数 → 读 `{pack}/framework.md` 和 `{pack}/tone.md`
2. 单文件参数 `framework_path` → 只读指定文件
3. 无 pack → 询问

无 pack 时 AskUserQuestion:

```
question: "方向细化需要 framework pack 定义评分维度和系统类型。你的 pack 在哪?"
header: "风格 pack"
options:
  - label: "我有 pack,告诉我路径"
    description: "我按你的 pack 做评估。"
  - label: "先不绑 pack,用通用 MDA 维度做评估"
    description: "降级模式:评分用 mechanics/dynamics/aesthetics 通用框架。"
  - label: "先生成空白 pack 模板我填完再来"
    description: "复制 `_shared-examples/blank-pack/` 供你修改。"
multiSelect: false
```

### 1.2 输入读取

- **PDF**:优先抽正文语义
- **DOCX**:保留标题层级、模块结构、表格
- **Markdown**:标题树即结构骨架
- **纯文本/聊天输入**:主动归类碎片,标注"推断"部分
- **图片/截图**:作为结构/风格参考,不假装拿到不可见细节
- **多文件混合**:区分主输入与补充输入,冲突时优先用户最新说明

### 1.3 路径决策

```
question: "这次方向细化要落盘到哪里?"
header: "输出路径"
options:
  - label: "{项目工作区}/impression-more/ (推荐)"
    description: "按项目工作区规范,便于后续 skill 引用。"
  - label: "与 pack 同级 impression-more/ 子目录"
    description: "pack 旁边建目录,方便单项目聚合。"
  - label: "当前工作区手动指定"
    description: "你给绝对路径。"
multiSelect: false
```

---

## Step 2 · Phase 1 · 印象案拆解 + 需求补全

**不落盘**,先在对话里展示:

- 核心幻想
- 主循环
- 情绪价值
- 玩家为什么会喜欢
- 可模块化部分
- 与主游戏关系
- **当前最明显的信息缺口**(这一项影响 Phase 2 能不能继续)
- 需求补全:玩家重复进入理由 / 体验是短时满足还是长线沉浸 / 核心奖励形式 /
  内容如何持续生长 / 记忆点 / 最缺的 3-5 个需求定义

完成后 AskUserQuestion:

```
question: "拆解结果你觉得对不对?继续展开方向,还是先补充信息?"
header: "推进方式"
options:
  - label: "拆解对,继续展开方向 (推荐)"
    description: "基于当前拆解进入 Phase 2。"
  - label: "我补充一点信息再展开"
    description: "我来补充核心幻想 / 玩家动作 / 情绪峰值,你再继续。"
  - label: "拆解不对,回到印象预案重新聊"
    description: "跳出本 skill,回到 sy-game-design-impression。"
multiSelect: false
```

---

## Step 3 · 方向数量 + 子目录命名

### 3.1 方向数量

```
question: "这次生成几个方向?"
header: "方向数量"
options:
  - label: "3 个 (推荐)"
    description: "对比充分,不会看花眼。"
  - label: "4 个"
    description: "覆盖更广,适合方向不确定的早期。"
  - label: "2 个强对照"
    description: "极化对比,适合已有直觉但拿不定主意。"
multiSelect: false
```

### 3.2 子目录命名

从印象案文件名或核心主题自动提取一个简短中文 `{topic}`,在回复中展示并问:

```
question: "子文件夹我建议命名为「{topic}」,可以吗?"
header: "子目录名"
options:
  - label: "可以,就用「{topic}」 (推荐)"
    description: "在 {根目录}/{topic}/ 下建一批方向文档。"
  - label: "换一个名字"
    description: "你告诉我想用什么名字。"
multiSelect: false
```

---

## Step 4 · 方向预览(关键决策节点)

**不要立即展开 4 份文档**。先在对话里输出每个方向的骨架:

```markdown
### 方向 A:{方向名}
- 系统类型(从 pack 第五节):
- 一句话定位:
- 主导维度(从 pack 第二节):
- 最打动人的点:
- 最大风险:

### 方向 B:...
### 方向 C:...
```

然后 AskUserQuestion:

```
question: "方向骨架如上。展开成完整文档,还是先调整?"
header: "展开方式"
options:
  - label: "骨架对,全部展开 (推荐)"
    description: "每个方向展开一份完整文档,预计 {N} 份 markdown。"
  - label: "先只展开方向 A"
    description: "单方向深挖,其他方向之后再说。"
  - label: "方向要调整"
    description: "告诉我哪个方向要换,我重新出骨架。"
multiSelect: false
```

### 方向差异化硬约束

展开前自检:对照 pack 系统类型池,**方向间核心循环必须本质不同**。
若发现两个方向可以"合并为一句话描述",合并重做,不要展开。

---

## Step 5 · Phase 2 · 逐方向展开

### 5.1 读模板

Read `references/template-direction.md`,严格套其章节结构。
pack 占位符(如维度名、系统类型)从 framework.md 动态替换。

### 5.2 每个方向一份独立 md

文件名:`{topic}-direction-{a/b/c/d}.md`

每份文档的"七、风格评分"按 pack 定义的维度打分。

### 5.3 写作口吻

遵守 tone pack(若加载)。未加载 tone pack 时按通用中性原则。

---

## Step 6 · Phase 2.1 · 评分与推荐

### 6.1 生成 overview

Read `references/template-overview.md`,写入:

- Phase 1 拆解结果
- Phase 1.1 需求补全
- 方向一览表(每方向风格总分)
- 评分汇总表(Lens 思路 6 维度 + 风格总分)
- 推荐(最稳妥 / 最有潜力 / 最有辨识度 / 最符合项目风格 / 最需谨慎)

### 6.2 文件列表

```
{根目录}/{topic}/
├── {topic}-overview.md         必出
├── {topic}-direction-a.md      必出
├── {topic}-direction-b.md      必出
├── {topic}-direction-c.md      必出
├── {topic}-direction-d.md      (若方向数 = 4)
└── imgs/                       (可选,若后续要插图再建)
```

---

## Step 7 · 路径回报

回复结尾**必须**独立列出所有文件路径:

```
## 本轮文档路径
- 根目录:{绝对路径}/
- 案子文件夹:{topic}/
- 总览:{绝对路径}/{topic}/{topic}-overview.md
- 方向 A:{绝对路径}/{topic}/{topic}-direction-a.md
- 方向 B:...
- 方向 C:...
- 方向 D:(若有)
```

规则:
- 给文件名级别,不是只给目录
- 未生成的项目明确说明
- 若本回合未写文件,写"本轮尚未生成文件"

---

## 交付总结

- 哪几个方向最值得继续推进
- 哪个方向最适合先做原型
- 哪个方向最符合项目风格
- 哪个方向虽好看但当前风险最大
- 用户下一步建议动作:
  - "选一个方向进入出图" → `sy-game-design-img-prompts`
  - "想再迭代印象案" → `sy-game-design-impression`

---

## 不做什么

- **不做**:生图 prompt 和批量出图(让 `sy-game-design-img-prompts` + `sy-game-design-prompts-to-img` 做)
- **不做**:在没 pack 的情况下硬编造评分维度(可降级到通用 MDA)

---

## 自检清单

落盘前对一遍:

- [ ] Step 1 pack 加载状态明确
- [ ] 路径由用户 Step 1.3 确认过
- [ ] Phase 1 拆解对话里展示过,用户点过头
- [ ] 方向骨架 Step 4 展示过,用户批准展开
- [ ] 方向间核心循环本质不同
- [ ] 每个方向文档的风格评分都按 pack 维度填了
- [ ] 每个方向的风险降权信号自检都完成(按 pack 信号)
- [ ] 每个方向有"核心机制钩子"说明(若 pack 定义了)
- [ ] overview 的推荐结论明确,不是"都可以"
- [ ] 路径回报给到文件级
