---
name: sy-game-design-system-spec
description: Use when converting an approved game-design direction into a mid-grained executable system specification (系统规格案). Triggers include "把方向变成可执行策划" "出系统规格" "拆功能清单" "列模块接口" "把印象案变成开发能接的文档" "详细拆解系统". Produces a spec with feature tree (F-XXX), flow diagrams, state machines, data entities, interfaces/events, and downstream hooks for numbers/ui-spec/art-brief/qa-cases/data-points/dev-plan. Reads framework + exec-env pack files.
---

# 游戏系统规格 Skill

把一个**已定稿的方向**拆解为**中等粒度的可执行系统规格**。程序读完能开始排期,
美术/数策/QA 读完能知道要做什么。

**这是可执行策划路径的入口 skill**。后续 numbers / ui-spec / art-brief /
qa-cases / data-points / dev-plan 都基于这份 spec 展开。

---

## 工作流概览

```
上游输入(方向定稿 / 印象案终版)
  ↓
Step 1 · Pack 加载 + 输入读取
  ↓
Step 2 · 阶段归属 + 功能清单预览
  ↓
Step 3 · 用户确认功能骨架后,展开中等粒度详情
  ↓
Step 4 · 补流程图 / 状态机 / 数据结构 / 接口
  ↓
Step 5 · 可行性 / 工程约束检查
  ↓
Step 6 · 写下游 skill 线索 + 落盘
```

---

## Step 1 · Pack 加载 + 输入读取

### 1.1 Pack 加载(建议必备)

Pack 加载优先级:`pack_path` → 单文件 → 无 pack 降级

**关键文件**:
- `{pack}/exec-env.md` — 技术栈 / 团队角色 / 开发节奏 / 工程规范
- `{pack}/framework.md` — 评分维度(用于记忆前置体验目标)

无 exec-env.md 时:

```
question: "system-spec 需要 exec-env.md 才能给出工程约束相关建议。要不要先补?"
header: "exec-env"
options:
  - label: "告诉我 exec-env.md 路径 (推荐)"
    description: "我按工程环境做可行性检查。"
  - label: "先不补,我只要功能清单和接口"
    description: "输出跳过技术依赖 / 工程规则检查段落。"
  - label: "基于 blank-pack 模板给我生成一份骨架,我填完再来"
    description: "复制 exec-env.md 空模板。"
multiSelect: false
```

### 1.2 输入读取

输入类型(按优先级):
1. 方向定稿文档(来自 sy-game-design-impression-more Phase 7 产出)
2. 印象案最终版(来自 sy-game-design-impression 多轮迭代后的产物)
3. 用户口述或贴的方案摘要

**如果输入不是"已选定的单一方向",提示用户**:system-spec 不适合多方向同时处理,
建议先在 `sy-game-design-impression-more` 选定方向。

---

## Step 2 · 阶段归属 + 功能清单预览(**关键决策节点**)

### 2.1 阶段归属

根据 pack 的 MVP/Alpha/Beta 范围定义,本系统归属哪个阶段?

```
question: "这个系统归到哪个阶段?"
header: "阶段"
options:
  - label: "MVP"
    description: "核心体验必须有,先做。"
  - label: "Alpha"
    description: "扩展内容,MVP 验证后做。"
  - label: "Beta"
    description: "打磨/增值内容,最后做。"
  - label: "跨多个阶段"
    description: "系统本身 MVP 必须,但里面的 F-XXX 分布在不同阶段。"
multiSelect: false
```

### 2.2 功能清单预览

**不要直接展开所有功能详情**。先输出一级功能清单给用户看:

```markdown
## 功能清单(草案)

| 功能 ID | 功能名 | 一句话描述 | 优先级 | MVP? |
|---------|-------|-----------|-------|------|
| F-001 | {功能名} | | P0 | 是 |
| F-002 | ... | | P1 | 否 |
| ... | | | | |
```

然后 AskUserQuestion:

```
question: "功能清单如上。展开成完整规格,还是先调整?"
header: "展开方式"
options:
  - label: "清单对,全部展开 (推荐)"
    description: "每个功能展开中等粒度详情,预计 {N} 个功能点。"
  - label: "清单缺了东西 / 有多余"
    description: "告诉我要加/删哪些,我重新出清单。"
  - label: "清单粒度太细或太粗"
    description: "一起调整粒度(比如合并相邻功能、或拆分复合功能)。"
multiSelect: false
```

**Never** 不经此确认就写完整 spec。

---

## Step 3 · 展开中等粒度详情

对确认后的每个 F-XXX,按 `references/template.md` 第二节 2.2 展开:

- 一句话描述
- 玩家视角触发
- 输入 / 输出 / 核心规则 / 边界异常
- 依赖(上游功能 / 数值 / UI / 美术)
- 优先级理由

### 粒度原则

中等粒度 = 程序读完知道"要做哪些事"但"具体算法/实现细节"需要另外设计:

- ✅ "攻击命中后按公式计算伤害,具体公式见 numbers"
- ❌ "Damage = (ATK - DEF) × (1 + CritRate × CritDmg) × RandomFloat(0.9, 1.1)"(太细)
- ❌ "做一个战斗系统"(太粗)

---

## Step 4 · 流程图 / 状态机 / 数据结构 / 接口

### 4.1 主流程图(Mermaid)

用 Mermaid `flowchart TD` 画主流程。复杂功能另画子流程。

### 4.2 状态机(若适用)

若系统包含有限状态(战斗、钓鱼、建造等),画 Mermaid `stateDiagram-v2`。
每个状态列:进入条件 / 退出条件 / 允许操作 / 可感知反馈。

### 4.3 数据结构

- **核心实体**:表格列出(字段 / 用途 / 生命周期)
- **配置表**:表格列出(字段 / 谁填 / 更新频率)
- **运行时状态**:表格列出(存在时机 / 说明)

### 4.4 接口 / 事件

- **对外发出事件**:触发时机 / 携带数据 / 订阅方
- **监听外部事件**:来源系统 / 响应动作
- **查询接口**:输入 / 输出 / 调用方

---

## Step 5 · 可行性 / 工程约束

从 pack 的 exec-env.md 读取后,检查:

### 5.1 技术依赖

- 引擎能力需求
- 数据层需求
- 联网 / 离线需求
- 平台特性

### 5.2 对齐已有工程规则

exec-env.md 第五节列出的硬约束,本系统要说明如何对齐:

- 规则 1 → 对齐方式
- 规则 2 → 对齐方式
- ...

### 5.3 潜在风险

- 性能风险
- 存档兼容
- 多端一致
- 回滚方案

---

## Step 6 · 下游线索 + 落盘

### 6.1 给下游 skill 的线索

在文档第八节按模板填写下游 skill 需要的线索。这些线索让后续 skill 不用重新读全文:

- 给 numbers:要数值化的字段 / 成长掉率相关机制 / 经济流向
- 给 ui-spec:需要的页面 / 跳转关系 / 关键组件
- 给 art-brief:需要的资源 / 数量级估算
- 给 qa-cases:边界条件 / 已知易崩场景
- 给 data-points:埋点目的 / 关键漏斗
- 给 dev-plan:内部依赖图 / 功能困难分级

### 6.2 路径决策

```
question: "系统规格案落盘到哪里?"
header: "输出路径"
options:
  - label: "{项目工作区}/system-spec/ (推荐)"
    description: "按可执行策划工作区规范。"
  - label: "与上游印象案同目录"
    description: "印象 + spec 放一起,便于成对管理。"
  - label: "当前工作区手动指定"
    description: "你给绝对路径。"
multiSelect: false
```

### 6.3 文件名

`{系统名}_SystemSpec_v{版本}.md`

Windows 非法字符替换为下划线。

### 6.4 覆盖确认

同版本文件存在时,询问追加版本还是覆盖。

### 6.5 回报

回复中必须包含:
- 绝对路径
- 功能清单摘要(表格)
- 阶段归属
- 下一步建议:
  - "要不要开始做数值" → `sy-game-design-numbers`
  - "要不要做 UI 规范" → `sy-game-design-ui-spec`
  - "要不要出美术需求单" → `sy-game-design-art-brief`
  - (并行可做)

---

## 自检清单

- [ ] Step 1 pack 加载状态明确
- [ ] 上游输入是单一方向(非多方向混合)
- [ ] Step 2 功能清单用户确认过
- [ ] 每个 F-XXX 按中等粒度展开(不过细也不过粗)
- [ ] Mermaid 流程图 / 状态机语法正确(可渲染)
- [ ] 数据结构三层都填了(实体 / 配置 / 运行时)
- [ ] 接口事件列出(对外发 / 监听 / 查询)
- [ ] 工程约束对齐 exec-env.md 规则
- [ ] 给下游 6 个 skill 都写了线索
- [ ] 路径用户选过
- [ ] 回报含下一步建议

---

## 不做什么

- **不做**:具体数值公式(交给 `sy-game-design-numbers`)
- **不做**:UI 线框图(交给 `sy-game-design-ui-spec`)
- **不做**:美术需求清单(交给 `sy-game-design-art-brief`)
- **不做**:测试用例(交给 `sy-game-design-qa-cases`)
- **不做**:埋点字段定义(交给 `sy-game-design-data-points`)
- **不做**:工时估算 / 排期(交给 `sy-game-design-dev-plan`)
- **不做**:多方向对比(交给 `sy-game-design-impression-more`)

本 skill 的产出是"**程序能接的中等粒度系统设计**",下游是它的扩展。
