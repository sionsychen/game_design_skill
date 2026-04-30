---
name: sy-game-design-qa-cases
description: Use when producing QA test cases for a system spec. Triggers include "出测试用例" "写 QA case" "做测试清单" "自测清单" "边界测试". Produces structured test cases per functional spec with priority, preconditions, steps, expected results, and regression hints. Reads system-spec (+ optional numbers + ui-spec). Degrades to "developer self-test checklist" if no QA role exists.
---

# 游戏 QA 用例 Skill

基于 system-spec(+ numbers + ui-spec)产出**结构化、可执行的测试用例**。
QA 能直接据此跑回归,开发者能据此做自测。

---

## 工作流概览

```
上游 spec + numbers + ui-spec + exec-env
  ↓
Step 1 · 读 pack + 上游 spec + QA 角色降级判断
  ↓
Step 2 · 用例类型覆盖面预览
  ↓
Step 3 · 逐类型展开(正向/异常/边界/数值/UI/多端/性能/回归)
  ↓
Step 4 · 自动化建议 + 未决项
  ↓
Step 5 · 落盘 + 下游线索
```

---

## Step 1 · 加载 + 角色降级

### 1.1 必 Read

- 上游 `*_SystemSpec_v*.md`(主输入)
- `*_Numbers_v*.md`(若有)— 数值边界 / 概率
- `*_UISpec_v*.md`(若有)— UI 边界
- `{pack}/exec-env.md` — QA 角色、目标平台、性能指标

### 1.2 QA 角色降级

读 exec-env.md 第二节:

- **有 QA** → 完整输出,面向 QA
- **无 QA** → 改为"开发者自测清单":
  - 文档头部标注 `⚠️ 本项目无 QA,本清单为开发者自测用`
  - 简化"回归用例"(依赖关系开发者已知)
  - 简化"自动化建议"(开发者直接决定跑什么)

若 exec-env.md 未填,询问:

```
question: "本项目有专职 QA 吗?"
header: "QA 角色"
options:
  - label: "有,完整输出 QA 用例 (推荐)"
  - label: "没有,改为开发者自测清单"
multiSelect: false
```

---

## Step 2 · 覆盖面预览

从上游 spec 提取,输出覆盖面清单:

```markdown
## 用例覆盖面(草案)

| 功能 ID | 功能名 | 正向 | 异常 | 边界 | 数值 | UI |
|---------|-------|------|------|------|------|-----|
| F-001 | | 2 | 3 | 2 | 1 | 2 |
| F-002 | | 1 | 2 | 1 | 0 | 1 |
| ...    | | | | | | |

估算总用例数:{N}
P0 用例数:{M}(阻塞级,必须过)
```

AskUserQuestion:

```
question: "用例覆盖面如上。展开全部,还是先做 P0?"
header: "展开范围"
options:
  - label: "全部展开 (推荐)"
  - label: "只做 P0 用例,其他留骨架"
  - label: "覆盖面不对,我调整"
multiSelect: false
```

---

## Step 3 · 逐类型展开

按 `references/template.md` 第二到九节,展开 8 类用例:

### 3.1 正向流程(P)

每个 F-XXX 的主流程,至少 1 个 P0 正向用例。

### 3.2 异常分支(E)

每个 F-XXX 的异常路径:
- 资源不足 / 上限满 / 冷却中
- 网络异常 / 存档冲突 / 版本不匹配
- 权限不足 / 条件未满足

### 3.3 边界值(B)

对每个输入字段检查:
- 最小值 / 最大值 / 0 / 1 / -1
- 浮点精度 / 整数溢出
- 空 / 单元素 / 满元素
- 超长字符串

### 3.4 数值边界(NUM)

若加载了 numbers spec:
- 成长曲线精确性(公式计算 vs 实际值)
- 概率保底达成
- 仿真分布检查(p50 / p90)

### 3.5 UI 边界(UI)

若加载了 ui-spec:
- 空状态
- 极长文案(截断/换行)
- 超多数据(滚动/分页)
- 极快点击(防重入)

### 3.6 多端一致性(MULTI)

若 exec-env 目标平台 > 1:
- 每个 P0 正向用例 × 每个端

### 3.7 性能(PERF)

基于 exec-env 的性能指标(若定义):
- 入口帧率
- 内存峰值
- 加载时间

### 3.8 回归(REG)

从 system-spec 第一节"被其他系统依赖"识别:
- 本系统改动 → 影响的外部功能 → 推荐回归用例

---

## Step 4 · 自动化建议 + 未决项

### 4.1 自动化建议

分类标注:
- **适合自动化**:纯逻辑(数值计算、仿真、多端基线)
- **不适合自动化**:视觉 / 体验感受(需人工)

### 4.2 未决项

明确标出"本次没给出完整用例,需要后续补"的项。常见原因:
- 某数值期望值未定(需数策给)
- 某异常场景需要看开发实现
- 某性能指标需要真机测

---

## Step 5 · 落盘

### 文件名

`{系统名}_QACases_v{版本}.md`

### 路径

```
question: "QA 用例落盘到哪里?"
header: "输出路径"
options:
  - label: "{项目工作区}/qa-cases/ (推荐)"
  - label: "与 system-spec 同目录"
  - label: "当前工作区手动指定"
multiSelect: false
```

### 回报

- 绝对路径
- 用例总数 + 分类统计 + P0 数量
- 未决项清单
- 下一步建议:
  - "data-points 可以基于这些用例的失败场景设计埋点" → `sy-game-design-data-points`
  - "dev-plan 的 MVP 必须先保证 P0 用例过" → `sy-game-design-dev-plan`

---

## 自检清单

- [ ] Step 1 QA 角色降级判断明确
- [ ] Step 2 覆盖面用户确认
- [ ] 每个 F-XXX 至少 1 个 P0 正向用例
- [ ] 每个 F-XXX 至少 1-2 个异常用例
- [ ] 数值用例(若有 numbers)基于公式
- [ ] UI 用例(若有 ui-spec)覆盖 4 种边界
- [ ] 多端用例按 exec-env 目标平台铺开
- [ ] 性能用例基于 exec-env 指标
- [ ] 回归用例从 system-spec 依赖图出
- [ ] 自动化建议分类明确
- [ ] 未决项列出

---

## 不做什么

- **不做**:真实跑测试(本 skill 只写用例)
- **不做**:性能分析 / 调优建议(超出 QA 范围)
- **不做**:代码级 bug 定位(QA 发现 bug 后是开发的工作)
- **不做**:在没 numbers/ui-spec 的情况下硬编数值/UI 用例(没就省略该类型)
