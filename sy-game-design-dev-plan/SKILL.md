---
name: sy-game-design-dev-plan
description: Use when producing a dependency graph + scope partition (MVP/Alpha/Beta) for an executable game-design package. Triggers include "出开发计划" "做依赖图" "划分 MVP 范围" "列关键路径" "排期骨架". Produces task decomposition, Mermaid dependency graph, critical path, phase scoping, resource allocation, and risk list. **Does NOT estimate hours** — AI is unreliable at that; hours left blank for TL/PM to fill. Reads all upstream execution skills' output.
---

# 游戏开发计划 Skill

基于上游所有可执行策划产物(system-spec / numbers / ui-spec / art-brief / qa-cases / data-points),
产出**依赖图 + 范围划分 + 风险清单**。

**本 skill 不估工时**。AI 估工时不准,反而会误导团队。工时部分留空,由 TL / PM 填。

---

## 工作流概览

```
上游所有 exec 产物
  ↓
Step 1 · 读 pack + 收齐所有上游文档
  ↓
Step 2 · 任务分解 + 困难分级
  ↓
Step 3 · 依赖图 + 关键路径识别
  ↓
Step 4 · 阶段范围划分(MVP/Alpha/Beta)
  ↓
Step 5 · 资源分配建议 + 风险清单
  ↓
Step 6 · Milestone 骨架 + 协作建议
  ↓
Step 7 · 落盘 + 交叉验收矩阵
```

---

## Step 1 · 加载 + 收齐上游

### 必 Read(有的都读)

- `*_SystemSpec_v*.md`(必须)
- `*_Numbers_v*.md`(若有)
- `*_UISpec_v*.md`(若有)
- `*_ArtBrief_v*.md`(若有)
- `*_QACases_v*.md`(若有)
- `*_DataPoints_v*.md`(若有)
- `{pack}/exec-env.md`(必须,决定阶段划分和团队角色)

### 若缺少关键上游

若只有 system-spec 没有其他:

```
question: "只检测到 system-spec。dev-plan 建议至少再有 qa-cases 才能准确划分 MVP。怎么办?"
header: "推进方式"
options:
  - label: "先让 qa-cases 跑完再回来 (推荐)"
    description: "去调用 sy-game-design-qa-cases 后再运行本 skill。"
  - label: "就基于 system-spec 做简化版 dev-plan"
    description: "只出任务分解 + 阶段范围 + 依赖图,省略 QA / 埋点接入任务。"
  - label: "中止"
multiSelect: false
```

---

## Step 2 · 任务分解

### 2.1 粒度原则

每个 F-XXX(来自 system-spec)分解为若干**任务**。任务粒度:

- **1 个任务 ≤ 1 周可完成**
- 过大的 F-XXX 拆成多个任务
- 跨角色(程序 + 美术 + QA)的功能要拆成不同任务

### 2.2 任务类型

从上游文档对应抽取:

- **程序(系统逻辑)**:来自 system-spec
- **程序(配置/工具)**:来自 numbers 的 CSV 接入
- **UI 前端**:来自 ui-spec 每个 UI-XXX
- **美术**:来自 art-brief 每个 ART-X-XXX
- **音效**:来自 art-brief 音效类
- **QA**:来自 qa-cases 的测试用例集合
- **数据/埋点**:来自 data-points 的埋点接入

### 2.3 困难分级

对每个任务标 **简单 / 中等 / 困难 / 未知**:

- **简单**:标准流程,有成熟方案,风险低
- **中等**:有一定设计工作,但范围明确
- **困难**:涉及新技术、跨系统、或明显风险点
- **未知**:需要技术预研才能判断

"未知"级任务必须在风险清单里列出预研建议。

---

## Step 3 · 依赖图 + 关键路径

### 3.1 依赖关系提取

从各上游文档提取依赖:

- **system-spec 依赖**:第八节的"给 dev-plan 的线索"+ 功能间依赖
- **numbers 依赖**:数值公式依赖哪些字段
- **ui-spec 依赖**:UI 依赖系统主流程先搭好
- **art-brief 依赖**:立绘 → UI;UI 可不等美术先搭占位
- **qa-cases 依赖**:所有 QA 用例依赖对应功能完成
- **data-points 依赖**:埋点依赖功能完成

### 3.2 Mermaid 依赖图

```mermaid
flowchart TD
  T002 --> T001
  T005 --> T001
  T001 --> T003
  ...
```

### 3.3 关键路径识别

**关键路径** = 依赖链最长的一条(阻塞全流程的)。

明确标出:
- 这条路径上任何任务延期,整个系统上线延期
- 建议优先配置高水平人力
- 不允许"跳级"并行

### 3.4 可并行分支

独立于关键路径的分支,可以给次优先级人力。

---

## Step 4 · 阶段范围划分

### 4.1 读 exec-env.md 第三节

项目已定义的 MVP / Alpha / Beta 范围。

### 4.2 任务分配到阶段

每个任务标阶段归属。**优先级**:
- 标 MVP 的 F-XXX 下所有任务 → MVP
- 其余按功能重要性和依赖关系分配

### 4.3 预览给用户

```markdown
## 阶段范围预览

MVP({M} 任务):T-001, T-002, ...
Alpha({A} 任务):T-050, T-051, ...
Beta({B} 任务):T-080, T-081, ...
```

AskUserQuestion:

```
question: "阶段划分如上。对不对?"
header: "范围确认"
options:
  - label: "对,继续生成完整计划 (推荐)"
  - label: "某任务应该挪到其他阶段"
  - label: "MVP 太大/太小,重新划分"
multiSelect: false
```

---

## Step 5 · 资源 + 风险

### 5.1 资源分配

- 按任务类型的工作量占比
- 关键路径的人力建议
- 可外包项(若 exec-env 允许)

### 5.2 风险清单

- **技术风险**:来自 system-spec 第七节
- **依赖风险**:外部系统、第三方 SDK、美术资源
- **未知风险**:困难分级为"未知"的任务 → 预研建议

---

## Step 6 · Milestone + 协作

### 6.1 Milestone 骨架

**注**:日期由 PM / TL 填,本 skill 只给结构:

- M0 技术预研
- M1 MVP 内测
- M2 MVP 发布
- M3 Alpha
- M4 Beta
- M5 正式发布

### 6.2 协作建议

基于 exec-env.md 第二、四节:
- 日常同步频率
- 跨角色沟通渠道
- 无 PM 时的协作安排

---

## Step 7 · 落盘

### 文件名

`{系统名}_DevPlan_v{版本}.md`

### 路径

```
question: "开发计划案落盘到哪里?"
header: "输出路径"
options:
  - label: "{项目工作区}/dev-plan/ (推荐)"
  - label: "与 system-spec 同目录"
  - label: "当前工作区手动指定"
multiSelect: false
```

### 交叉验收矩阵

文档最后必须有"十、交叉验收矩阵",列出交付前检查清单。

### 回报

- 绝对路径
- 任务总数 + 分阶段分布
- 关键路径长度
- 困难 / 未知任务数
- 高风险数量
- **明确提醒**:工时部分留空,需 TL / PM 填
- 下一步建议:
  - "工时填完后可做详细甘特图(Excel / Notion / Jira 模板)"
  - "建议把这份 dev-plan 同步到 `{exec-env 任务追踪工具}`"

---

## 自检清单

- [ ] 所有上游文档都读过(或明确标注缺失)
- [ ] 每个 F-XXX 至少拆出 1-3 个任务
- [ ] 每个任务有困难分级
- [ ] Mermaid 依赖图语法正确(可渲染)
- [ ] 关键路径明确标出
- [ ] 所有任务分配到 MVP/Alpha/Beta
- [ ] Step 4 阶段划分用户确认过
- [ ] 风险清单含"未知"任务的预研建议
- [ ] Milestone 骨架给了(日期留空)
- [ ] 协作建议基于 exec-env
- [ ] 交叉验收矩阵齐全
- [ ] 明确提醒工时需 TL/PM 填

---

## 不做什么

- **不做**:工时估算(AI 估不准,留空)
- **不做**:具体日期(让 PM 填)
- **不做**:人员分配到名字(只给角色建议,不 assign 具体人)
- **不做**:Jira / Linear 格式的任务导入(只出 markdown 结构,导入交给工具)
- **不做**:替代 TL / PM 的判断(本 skill 只给骨架,决策权留给人)
