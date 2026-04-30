---
name: sy-game-design-data-points
description: Use when producing a telemetry / analytics specification for a game system. Triggers include "设计埋点" "出埋点案" "定义数据指标" "做数据监控" "AB 测试埋点". Produces per-event specs (trigger / fields / purpose / alert threshold), conversion funnels, retention metrics, and numeric health indicators. Reads system-spec + framework (for experience goals) + optional numbers + qa-cases + exec-env.
---

# 游戏埋点规格 Skill

基于 system-spec 和 framework(体验目标)产出**结构化埋点案**:
每个埋点含事件名、触发时机、字段、监控阈值、对应的体验目标。

---

## 工作流概览

```
上游 system-spec + framework + numbers(可选) + qa-cases(可选) + exec-env
  ↓
Step 1 · 读 pack + 上游 spec + 角色降级
  ↓
Step 2 · 体验目标 → 漏斗定义 + 用户确认
  ↓
Step 3 · 逐事件展开(字段、阈值、合规)
  ↓
Step 4 · 按阶段分组(MVP / Alpha / Beta)
  ↓
Step 5 · 聚合指标 + QA 对齐
  ↓
Step 6 · 落盘 + 下游线索
```

---

## Step 1 · 加载 + 角色降级

### 1.1 必 Read

- 上游 `*_SystemSpec_v*.md`(主输入,找需要埋点的功能)
- `{pack}/framework.md`(体验目标,用于定验证假设)
- `{pack}/exec-env.md`(上报方式、隐私合规)

### 1.2 按需 Read

- `*_Numbers_v*.md`(若有)— 数值健康指标
- `*_QACases_v*.md`(若有)— 失败场景反推埋点

### 1.3 角色降级

读 exec-env.md 第二节:

- **有数据分析** → 完整输出:字段 / 阈值 / 漏斗 / 报表建议
- **无** → 降级为"建议埋点清单":列事件名和用途,不给字段类型和阈值
  - 文档头部标注 `⚠️ 本项目无数据分析角色,输出为建议埋点清单`

---

## Step 2 · 漏斗定义

### 2.1 从 framework.md 读体验目标

framework.md 第一节"情绪 DNA"和第二节"评分维度"定义了体验目标。
把每个目标转成"可以用数据验证的假设":

| 体验目标 | 数据假设 |
|---------|---------|
| 玩家觉得 {情绪基调} | 留存 / 日均访问 |
| 玩家体现 {维度 1} | 该行为的发生频率 |

### 2.2 核心转化漏斗

对本系统的主流程,定义漏斗并预览给用户:

```
入口曝光 → 进入 → 完成首步 → 完成主流程 → 成功退出
```

AskUserQuestion:

```
question: "体验目标和漏斗如上。对不对?"
header: "验证设计"
options:
  - label: "对,继续展开埋点 (推荐)"
  - label: "目标要调整"
  - label: "漏斗步骤要加/删"
multiSelect: false
```

---

## Step 3 · 逐事件展开

按 `references/template.md` 第二节,对每个事件填:

- **触发时机**:玩家行为描述(不是代码位置)
- **触发位置**(估计):代码层提示(如 `UI-001 的 onShow 回调`)
- **字段**:类型 / 必填 / 含义 / 取值约束
- **用于验证的体验目标**:哪个假设
- **监控异常阈值**:波动 / 频率异常告警条件

### 3.1 字段设计原则

- **user_id**:必须哈希后上报,不能直接上报明文
- **session_id**:用于排除机器人 / 多次触发去重
- **timestamp**:毫秒级,便于时序分析
- **entry_source**:enum 类型,限定取值
- **业务字段**:按需精简,每加一个字段就要说明"为什么需要"

### 3.2 字段命名

按 exec-env.md 第四节命名约定(如 snake_case)。

### 3.3 隐私合规

按 exec-env.md 第六节(若有)或询问用户:

- 用户 ID 是否哈希?
- 敏感字段(支付金额 / 位置等)是否脱敏?
- 是否符合 GDPR / CCPA?

---

## Step 4 · 按阶段分组

从 exec-env.md 的 MVP/Alpha/Beta 范围定义,把事件分组:

- **MVP 必埋**(5-10 个):核心转化漏斗节点
- **Alpha 扩展**:子操作 / 重试
- **Beta 完善**:显式反馈 / 分享归因 / AB 测试

**优先级原则**:MVP 埋点必须覆盖所有 P0 功能,否则上线后无法验证核心体验。

---

## Step 5 · 聚合指标 + QA 对齐

### 5.1 聚合指标

分三类:
- 漏斗指标(转化率)
- 留存指标(D1 / D7 / 平均访问次数)
- 数值健康(若有 numbers:等级分布 / 资源通胀 / 概率准确性)

每个指标给:定义 / 预期值 / 告警阈值。

### 5.2 QA 对齐

若有 qa-cases,从其失败场景反推埋点:
- TC-NUM-001 失败 → level_distribution 偏离埋点
- TC-UI-001 失败 → empty_state 显示率埋点

---

## Step 6 · 落盘

### 文件名

`{系统名}_DataPoints_v{版本}.md`

### 路径

```
question: "埋点规格落盘到哪里?"
header: "输出路径"
options:
  - label: "{项目工作区}/data-points/ (推荐)"
  - label: "与 system-spec 同目录"
  - label: "当前工作区手动指定"
multiSelect: false
```

### 回报

- 绝对路径
- 事件总数 + MVP/Alpha/Beta 分布
- 核心漏斗步数
- 关键告警指标
- 下一步建议:
  - "dev-plan 需要评估埋点接入成本" → `sy-game-design-dev-plan`
  - "建议建立的数据报表清单" → 给数据分析团队

---

## 自检清单

- [ ] Step 1 pack 加载 + 角色降级明确
- [ ] Step 2 漏斗用户确认
- [ ] 每个事件字段含 user_id / session_id / timestamp
- [ ] user_id 哈希上报已说明
- [ ] 每个事件关联到体验目标
- [ ] 每个事件有监控阈值
- [ ] MVP 必埋覆盖所有 P0 功能
- [ ] 字段命名符合 exec-env 约定
- [ ] 隐私合规说明
- [ ] QA 失败场景对齐埋点
- [ ] 聚合指标三类都有

---

## 不做什么

- **不做**:搭数据后台(只给规格,落地是开发工作)
- **不做**:AB 测试方案详细设计(只标注机会)
- **不做**:在没 framework.md 的情况下硬编体验目标
- **不做**:超出隐私合规范围的字段设计
