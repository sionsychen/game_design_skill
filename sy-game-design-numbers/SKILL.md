---
name: sy-game-design-numbers
description: Use when designing numbers (growth curves, economy loops, probability distributions, challenge strength) for a system that already has a spec. Triggers include "设计数值" "出数值案" "做成长曲线" "设计经济闭环" "概率保底机制" "调参点清单". Produces a numbers doc with formulas, parameter tables, Mermaid charts, CSV exports, and simulation-backed probability analysis. Reads system-spec + exec-env + framework pack. Degrades to field-list-only if no number designer role exists.
---

# 游戏数值规格 Skill

基于已有的 system-spec,对涉及数值的部分做**完整的数值设计**:
成长曲线 / 经济闭环 / 概率分布 / 挑战强度 / 调参点 / CSV 配置表。

**本 skill 面向数值策划的交付物**。若项目没有专职数策(exec-env.md 第二节未勾选),
降级为"字段清单"模式。

---

## 工作流概览

```
上游 system-spec + framework + exec-env
  ↓
Step 1 · 读 pack + 读上游 spec + 角色降级判断
  ↓
Step 2 · 从 spec 第八节抽取数值化点 + 用户确认覆盖面
  ↓
Step 3 · 逐项设计(成长 / 经济 / 概率 / 强度)
  ↓
Step 4 · 可视化(Mermaid 曲线、资源流图)
  ↓
Step 5 · CSV 导出 + 调参点清单
  ↓
Step 6 · 落盘 + 回报
```

---

## Step 1 · 加载 + 角色降级判断

### 1.1 必 Read

- 上游 `*_SystemSpec_v*.md`(主输入)
- `{pack}/exec-env.md` — 主要看第二节"团队角色"和第一节"技术栈"
- `{pack}/framework.md` — 了解前置体验目标

### 1.2 角色降级判断

读 exec-env.md 第二节:

- **有数值策划** → 正常输出:公式 / 曲线 / 模拟 / CSV
- **无数值策划** → 降级为"字段清单"模式:
  - 列出系统中**需要数值化的字段**
  - 每字段给"合理区间"建议,但不给具体公式
  - 文档头部标注 `⚠️ 本项目无数策角色,输出为字段清单模式`

若 exec-env.md 不存在或未填第二节,AskUserQuestion:

```
question: "本项目有专职数值策划吗?"
header: "数策"
options:
  - label: "有,完整输出 (推荐)"
    description: "出公式、曲线、模拟、CSV。"
  - label: "没有,降级为字段清单"
    description: "只列出需要数值化的字段 + 合理区间建议。"
multiSelect: false
```

---

## Step 2 · 覆盖面确认

从 system-spec 第八节"给 numbers 的线索"抽取待数值化内容,分类为:

- 成长曲线(等级 / 装备 / 建筑 / 关系度)
- 经济闭环(资源流 / 产消比 / 付费点)
- 概率分布(抽卡 / 掉率 / 暴击 / 随机事件)
- 挑战强度(关卡推荐战力 / 敌人配置 / 输出模型)

展示清单给用户,然后 AskUserQuestion:

```
question: "我识别到以下需要做数值的部分。全部做还是挑一部分?"
header: "覆盖面"
options:
  - label: "全部展开 (推荐)"
    description: "按识别到的清单逐项出完整数值案。"
  - label: "先做核心部分"
    description: "告诉我先做哪几项(如'只做成长曲线和经济')。"
  - label: "清单不对"
    description: "告诉我要加/删/改哪些。"
multiSelect: false
```

---

## Step 3 · 逐项设计

按 `references/template.md` 的第二到五节展开。

### 3.1 成长曲线

对每个成长对象:
- 基础公式(数学表达式,不用代码)
- 参数设定表(至少起点、中期、末期 10+ 典型点)
- 体验时长估算(玩家多久升一级)
- 调参点(前期/中期/后期各自的设计目标)

### 3.2 经济闭环

- 资源类型清单(产出 / 消耗 / 上限)
- Mermaid 资源流向图
- 按玩家分层的产消比(零氪 / 月卡 / 中氪 / 大 R)
- 付费转化点定位

### 3.3 概率分布

对每个随机事件:
- 核心参数表(基础概率 / 保底 / 软保底)
- 仿真伪代码(Python 可读,不要求真实跑)
- 10000 次模拟结果(期望 / p10 / p50 / p90)

### 3.4 挑战强度

- 关卡强度曲线表(推荐 / 过关 / 困难战力)
- 敌人数值表
- 玩家输出模型(公式)

---

## Step 4 · 可视化

### 4.1 Mermaid 曲线图

对关键成长曲线,生成 Mermaid `xychart-beta` 图表(6-8 个数据点足够看清趋势):

```mermaid
xychart-beta
  title "Level XP Progression"
  x-axis "Level" [1, 5, 10, 20, 40, 60, 80, 100]
  y-axis "Total EXP" 0 --> 1000000
  line [100, 2500, 15000, 90000, 400000, 900000, 1500000, 2500000]
```

### 4.2 Mermaid 资源流图

```mermaid
flowchart LR
  A[玩法 A] -->|产出| 资源1
  资源1 -->|消耗| 升级
  升级 -->|提升| 战力
```

---

## Step 5 · CSV + 调参点

### 5.1 CSV 导出

按 exec-env.md 第一节"配置表格式"生成项目约定格式(CSV / JSON / Proto)。
默认给 CSV。

每张表给出:
- 结构定义(column 名 + 类型)
- 至少 5 行示例数据
- 字段说明表

### 5.2 调参点清单

关键字段打包成表,让后续数策 / TL 微调:

| 字段 | 默认值 | 调高影响 | 调低影响 | 建议频率 |
|------|-------|---------|---------|---------|
| | | | | |

### 5.3 未决数值

明确标出"本次没给具体值,需测试/外部数据后定"的字段。

---

## Step 6 · 落盘

### 文件名

`{系统名}_Numbers_v{版本}.md`

若生成了 CSV,同目录下额外输出:

- `{系统名}_Level.csv`
- `{系统名}_Economy.csv`
- ...

### 路径决策

```
question: "数值规格案和 CSV 落盘到哪里?"
header: "输出路径"
options:
  - label: "{项目工作区}/numbers/ (推荐)"
  - label: "与 system-spec 同目录"
  - label: "当前工作区手动指定"
multiSelect: false
```

### 覆盖确认

同名文件存在时,询问追加版本还是覆盖。

### 回报

- 绝对路径(md + 所有 CSV)
- 数值覆盖面摘要
- 关键调参点 3-5 项
- 下一步建议:
  - "qa-cases 需要基于这些数值写边界测试" → `sy-game-design-qa-cases`
  - "data-points 可以基于这些数值设计监控指标" → `sy-game-design-data-points`

---

## 自检清单

- [ ] Step 1 pack 加载 + 数策角色判断明确
- [ ] Step 2 覆盖面用户确认过
- [ ] 每个成长对象至少 10+ 典型点
- [ ] 经济闭环含 Mermaid 流向图
- [ ] 概率分布含仿真伪代码 + 模拟结果
- [ ] 挑战强度表含"推荐/过关/困难"三档
- [ ] Mermaid 图表语法正确(可渲染)
- [ ] CSV 每张表 ≥ 5 行示例数据
- [ ] 调参点清单覆盖关键字段
- [ ] 未决数值项明确标注
- [ ] 下游建议(qa-cases / data-points)已给

---

## 不做什么

- **不做**:system-spec 级别的功能定义(那是上游 skill)
- **不做**:在降级模式下硬编公式(降级就老老实实出字段清单)
- **不做**:真实跑仿真程序(只给伪代码 + 基于理论的统计结果)
- **不做**:UI 设计 / 美术需求(交给对应 skill)
