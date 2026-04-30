# 埋点规格模板 · {系统名称}

> 本文件由 sy-game-design-data-points 生成,面向数据分析团队 / 开发者。
> 每个埋点含:事件名 / 触发时机 / 字段 / 用于验证的体验目标 / 监控异常阈值。

---

## 文档信息

- 版本号:
- 对应系统:
- 对应 system-spec:{路径}
- 对应 framework.md:{路径,用于验证体验目标}
- 撰写人:AI 辅助生成
- 时间:

---

## 一、埋点目标

### 1.1 要验证的体验目标

来自 framework.md(或上游印象案)的体验目标:

| 目标 | 假设 | 如何用数据验证 |
|------|------|--------------|
| `{目标 1,如 玩家感到治愈}` | 玩家会重复访问 | 留存率 / 日均访问次数 |
| `{目标 2,如 玩家记住亮点}` | 玩家谈论 / 分享 | 分享率 / 社媒提及 |
| `{目标 3}` | | |

### 1.2 核心转化漏斗

对本系统的主流程,定义漏斗:

```
入口曝光 → 进入 → 完成首步 → 完成主流程 → 成功退出
   100%      X%       Y%         Z%          W%
```

每一步都是一个关键埋点。

---

## 二、埋点清单

### 2.1 事件总表

| 事件名 | 对应 F-XXX | 优先级 | 触发频率估算 |
|-------|-----------|-------|-----------|
| `{evt_xxx_enter}` | F-001 | P0 | 每用户每日 N 次 |
| `{evt_xxx_action}` | F-002 | P0 | 每用户每日 M 次 |
| `{evt_xxx_complete}` | F-003 | P0 | 每用户每日 K 次 |
| `{evt_xxx_error}` | F-异常 | P1 | 低频,关键 |
| ... | | | |

### 2.2 每个事件的详情

对每个事件展开。

#### evt_xxx_enter · {人类可读名}

- **触发时机**:玩家打开 {UI-001} / 系统启动
- **触发位置**(代码):`{估计:UI-001 的 onShow 回调}`
- **优先级**:P0
- **覆盖阶段**:MVP / Alpha / Beta

**字段**:

| 字段名 | 类型 | 是否必填 | 含义 | 取值约束 |
|-------|------|--------|------|---------|
| user_id | string | 是 | 玩家 ID | 哈希后上报 |
| user_level | int | 是 | 当前等级 | ≥ 1 |
| session_id | string | 是 | 会话 ID | |
| entry_source | string | 是 | 从哪里进入 | enum:main_menu / notification / deeplink / ... |
| timestamp | int64 | 是 | 毫秒时间戳 | |
| `{自定义字段 1}` | | | | |

**用于验证的体验目标**:
- 目标 1(见第一节)的某一步

**监控异常阈值**:
- 日触发次数波动 > ±30% → 告警
- 单用户每秒触发次数 > 10 → 可能是脚本,告警

#### evt_xxx_action · {人类可读名}
(结构同上)

---

## 三、按阶段分组

### MVP 必埋(5-10 个)

核心转化漏斗的关键节点:

- evt_xxx_enter
- evt_xxx_first_action
- evt_xxx_complete
- evt_xxx_exit
- evt_xxx_error(聚合)

### Alpha 扩展

细化行为分析:

- evt_xxx_sub_action_*(子操作)
- evt_xxx_retry

### Beta 完善

长期监控 / AB 测试用:

- evt_xxx_satisfaction(显式反馈)
- evt_xxx_shared

---

## 四、聚合指标定义

### 4.1 漏斗指标

| 指标名 | 定义 | 预期值 | 告警阈值 |
|-------|------|-------|---------|
| enter_rate | `evt_xxx_enter / DAU` | > 30% | < 20% 告警 |
| first_action_rate | `evt_xxx_first_action / evt_xxx_enter` | > 70% | < 50% 告警 |
| complete_rate | `evt_xxx_complete / evt_xxx_first_action` | > 50% | < 30% 告警 |
| error_rate | `evt_xxx_error / evt_xxx_*` | < 1% | > 3% 告警 |

### 4.2 留存指标

| 指标名 | 定义 | 预期值 |
|-------|------|-------|
| d1_retention | 当日进入 & 次日进入的比例 | > 30% |
| d7_retention | 当日进入 & 7 日内再次进入 | > 15% |
| avg_daily_visits | 日均进入次数 | > 1.5 |

### 4.3 数值健康

若加载了 numbers spec,基于其设计目标:

| 指标名 | 定义 | 对应 numbers 设计 |
|-------|------|-----------------|
| level_distribution | 玩家等级分布 | numbers 第二节成长曲线 |
| resource_inflation | 资源库存增长率 | numbers 第三节经济闭环 |
| gacha_miss_ratio | 保底前未命中比例 | numbers 第四节概率 |

---

## 五、埋点对齐 QA 用例

从 qa-cases 的失败场景推反埋点:

| QA 用例 | 失败场景 | 对应埋点 |
|--------|---------|---------|
| TC-NUM-001 | 等级公式错误 | level_distribution 偏离 |
| TC-UI-001 | 空状态未显示 | empty_state_show_rate |
| ... | | |

---

## 六、数据上报规范

根据 pack 的 exec-env.md 第三节:

- **上报方式**:{SDK / HTTP / 自研}
- **上报频率**:{实时 / 批量 N 秒一次 / 次日}
- **离线补报**:{支持 / 不支持}
- **字段命名**:{snake_case / camelCase}
- **隐私合规**:{用户 ID 哈希 / 敏感字段脱敏 / GDPR 合规}

---

## 七、未决 / 待补

- `{未决 1,如 "satisfaction 显式反馈用 5 星还是 NPS"}`
- `{未决 2,如 "分享归因需要后端支持 share_token"}`

---

## 八、下游建议

### 给 `sy-game-design-dev-plan`
- 埋点接入工作量(SDK 集成 / 字段落地 / 测试验证)
- MVP 必埋的 P0 事件数量
- 服务端数据看板需要开发的时间

### 给数据分析团队
- 建议建立的报表:{漏斗报表 / 留存报表 / 数值健康报表}
- 建议的 AB 测试机会(若有)
