---
name: sy-game-design-art-brief
description: Use when producing a structured art requirement list (美术需求单) from a system-spec (+ optional ui-spec). Triggers include "出美术需求单" "列美术资源" "排美术工作量" "做美术任务清单" "给美术组发需求". Produces a per-asset table with ID / name / type / spec / purpose / reference / count / priority / estimated hours / deadline. Reads system-spec + ui-spec + exec-env pack.
---

# 游戏美术需求单 Skill

基于 system-spec(+ ui-spec)中识别到的美术资源需求,产出**结构化、可排工的美术需求单**。
美术组长读完能直接分任务、估工时、管外包。

---

## 工作流概览

```
上游 system-spec + ui-spec(可选) + exec-env
  ↓
Step 1 · 读 pack + 上游 spec
  ↓
Step 2 · 按类别汇总资源需求(角色/场景/UI/特效/动画/音效)
  ↓
Step 3 · 每项填表(ID / 规格 / 用途 / 参考 / 优先级 / 工时 / 截止)
  ↓
Step 4 · 规格要求 + 命名约定 + 交付流程
  ↓
Step 5 · 落盘 + 下游线索
```

---

## Step 1 · 加载 + 读上游

### 必 Read

- 上游 `*_SystemSpec_v*.md`(主输入)
- 上游 `*_UISpec_v*.md`(若有)— 识别 UI 图标 / 插画
- `{pack}/exec-env.md` — 命名约定 / 性能约束 / 仓库位置
- `{pack}/visual-vocabulary.md`(若有)— 参考样式

---

## Step 2 · 按类别汇总

从 system-spec 第八节"给 art-brief 的线索"和 ui-spec 组件清单提取,分 8 类:

1. **角色 / 生物** — 角色立绘、NPC、敌人
2. **场景 / 环境** — 背景、小场景、元素
3. **UI 图标** — 按钮图标、功能图标
4. **UI 插画** — 背景、装饰图、占位图
5. **特效 / 粒子** — 反馈、环境、战斗
6. **动画** — 帧动画、骨骼动画、UI 动效
7. **音效** — SFX、BGM、环境音
8. **字体** — 特殊字体(若需要)

预览给用户:

```markdown
## 资源需求统计(初估)

| 类别 | 数量 |
|------|------|
| 角色 | 3 |
| 场景 | 2 |
| UI 图标 | 15 |
| ... | |
```

AskUserQuestion:

```
question: "资源初估如上。开始填详细表格,还是先调整?"
header: "推进方式"
options:
  - label: "开始填表 (推荐)"
  - label: "估值有偏差,我调整"
  - label: "只做 MVP 部分"
multiSelect: false
```

---

## Step 3 · 逐项填表

按 `references/template.md` 第二节,每类一张表。关键字段:

| 字段 | 说明 |
|------|------|
| ID | `ART-{类别}-{编号}`,从 exec-env.md 命名约定 |
| 名称 | 简短中文名 |
| 类型 | 2D / 3D / 粒子 / 帧序列 等 |
| 规格 | 尺寸 / 面数 / 时长 / 格式 |
| 用途 | 对应哪个 F-XXX / UI-XXX |
| 参考图 | 路径或描述(若有 visual pack 可引用其关键词) |
| 数量 | 同款需几份 |
| 优先级 | P0 / P1 / P2 |
| 预估工时 | **AI 只给粗估**,美术组长最终确认 |
| 截止日期 | 基于 exec-env.md 的 MVP/Alpha/Beta 节点 |

### 工时预估的免责

AI 不擅长估工时。给出的估值必须在回报里说明:
- 基于"通用经验"(如一个 UI 图标 0.5 天,一个 3D 角色 3-5 天)
- 不考虑项目具体流水线复杂度
- 最终以美术组长或 TA 的判断为准

---

## Step 4 · 规格 / 命名 / 交付

从 exec-env.md 读取:
- 命名约定(角色前缀、场景前缀、图标前缀)
- 资源仓库位置
- 沟通工具
- 目标平台(决定分辨率基准)

填入 `references/template.md` 第三到五节:
- 命名约定
- 规格要求汇总(分辨率 / 格式 / 性能约束)
- 交付流程(评审节点 / 接入约定 / 沟通渠道)

---

## Step 5 · 落盘

### 文件名

`{系统名}_ArtBrief_v{版本}.md`

### 路径

```
question: "美术需求单落盘到哪里?"
header: "输出路径"
options:
  - label: "{项目工作区}/art-brief/ (推荐)"
  - label: "与 system-spec 同目录"
  - label: "当前工作区手动指定"
multiSelect: false
```

### 回报

- 绝对路径
- 资源总数 + 分类统计
- 总预估工时(含免责)
- 关键路径资源(P0 + 截止最早的)
- 下一步建议:
  - "要不要给部分需求生成参考图?" → `sy-game-design-img-prompts` + `sy-game-design-prompts-to-img`
  - "dev-plan 可以汇总美术工作量" → `sy-game-design-dev-plan`

---

## 自检清单

- [ ] 上游 system-spec + ui-spec(若有)读过
- [ ] 8 类资源都检查过(没有的类别明确写"无")
- [ ] 每项都有 ID / 规格 / 用途 / 优先级
- [ ] 命名符合 exec-env.md 约定
- [ ] 规格基于目标平台
- [ ] 工时预估带免责
- [ ] 未决项明确列出
- [ ] 下游建议给出(特别是是否要出参考图)

---

## 不做什么

- **不做**:真实出美术资源(只出需求单)
- **不做**:替代美术组长的工时判断(只给粗估 + 免责)
- **不做**:外包管理细节(合同 / 付款 / 质检,不在本 skill 范围)
- **不做**:在没 ui-spec 的情况下硬编 UI 资源清单(没有就少写这部分,并标注)
