---
name: sy-game-design-ui-spec
description: Use when producing UI specification (线框图 / 页面流程 / 组件规范 / 交互状态) from a system-spec. Triggers include "出 UI 规范" "画线框图" "做页面流程" "UI 交互细则" "出 UI 规格书". Produces wireframes (ASCII), page flow diagrams, component specs, state lists, and interaction flows. Reads system-spec + visual-vocabulary (optional) + exec-env pack. Degrades output to "merge-into-system-spec" if no UI designer role.
---

# 游戏 UI 规格 Skill

基于 system-spec 中 UI 相关线索,产出**可交付给前端/美术**的 UI 规格案。
ASCII 线框图 + 页面流程 + 组件规范 + 交互状态 + 反馈动效约束。

---

## 工作流概览

```
上游 system-spec + visual pack(可选)+ exec-env
  ↓
Step 1 · 读 pack + 上游 spec + 角色降级判断
  ↓
Step 2 · 抽取页面清单 + 页面流转图
  ↓
Step 3 · 用户确认页面清单后,逐页展开
  ↓
Step 4 · 组件规范(跨页面复用)
  ↓
Step 5 · 弹窗 / 多端 / 无障碍约束
  ↓
Step 6 · 落盘 + 下游线索
```

---

## Step 1 · 加载 + 角色降级

### 1.1 必 Read

- 上游 `*_SystemSpec_v*.md`(主输入)
- `{pack}/exec-env.md` — 主要看目标平台、团队角色
- `{pack}/visual-vocabulary.md`(若有)— UI 组件视觉规范

### 1.2 角色降级

读 exec-env.md 第二节:

- **有 UI 交互策划** → 完整输出(本文档模式)
- **无** → 降级策略二选一,询问用户:

```
question: "本项目无 UI 交互策划。UI 规格怎么办?"
header: "UI 降级"
options:
  - label: "输出合并进 system-spec 对应模块 (推荐)"
    description: "每个 F-XXX 下面直接加 UI 描述,不产生独立 ui-spec 文档。"
  - label: "仍然输出独立 ui-spec,但精简版"
    description: "省略多端、无障碍、复杂动效约束,只给线框图+组件清单。"
  - label: "跳过 UI 规格"
    description: "本阶段先不做。"
multiSelect: false
```

---

## Step 2 · 页面清单预览(决策节点)

从 system-spec 第八节"给 ui-spec 的线索"抽取:
- 需要做的页面清单
- 页面间跳转关系
- 关键组件

展示给用户:

```markdown
## 页面清单(草案)

| 页面 ID | 页面名 | 类型 | MVP? | 对应功能 |
|---------|-------|------|------|---------|
| UI-001 | 主页 | 主页 | 是 | F-001 |
| UI-002 | 选择页 | 功能页 | 是 | F-002 |
| UI-003 | 结算弹窗 | 弹窗 | 是 | F-003 |
| UI-004 | 设置页 | 功能页 | 否 | F-004 |
```

然后 AskUserQuestion:

```
question: "页面清单如上。展开完整规格,还是先调整?"
header: "展开方式"
options:
  - label: "清单对,全部展开 (推荐)"
  - label: "只展开 MVP 的页面"
  - label: "清单要加/删"
multiSelect: false
```

---

## Step 3 · 逐页展开

按 `references/template.md` 第二节,对每个 UI-XXX 填写:

- 基本信息(类型 / 进入退出 / 优先级 / 阶段)
- ASCII 线框布局
- 组件清单表
- 状态表(加载 / 正常 / 空 / 错误)
- 交互流程(Mermaid)
- 反馈 / 动效约束
- 文案清单

### ASCII 线框的约束

- 宽度不超过 80 字符
- 用 `┌─┐└─┘├┤` 画边
- 按钮用 `[文字]` 标记
- 区域用注释说明用途
- 保持可读,不追求视觉精确

---

## Step 4 · 组件规范

跨页面复用的组件集中在"三、组件规范"节定义:

- 主操作按钮
- 次要按钮
- 图标按钮
- 输入框
- 卡片
- 列表项
- 标签
- 进度条
- 弹窗容器

每个组件:用途 / 外观约束(引用 visual pack)/ 文案约束 / 状态 / 动效。

---

## Step 5 · 弹窗 / 多端 / 无障碍

### 5.1 弹窗规范

- 确认弹窗
- Toast 提示
- 加载 / 错误页

### 5.2 多端响应式

按 exec-env.md 的目标平台展开。

### 5.3 无障碍

- 字号最小值
- 触控区最小尺寸
- 对比度
- 色盲友好

精简版可省略 5.2 和 5.3,只保留 5.1。

---

## Step 6 · 落盘

### 文件名

`{系统名}_UISpec_v{版本}.md`

### 路径

```
question: "UI 规格案落盘到哪里?"
header: "输出路径"
options:
  - label: "{项目工作区}/ui-spec/ (推荐)"
  - label: "与 system-spec 同目录"
  - label: "当前工作区手动指定"
multiSelect: false
```

### 回报

- 绝对路径
- 页面数量 + MVP/Alpha/Beta 分布
- 组件规范数量
- 下一步建议:
  - "art-brief 可以基于这些页面列美术资源" → `sy-game-design-art-brief`
  - "qa-cases 可以基于这些交互写测试" → `sy-game-design-qa-cases`

---

## 自检清单

- [ ] 上游 system-spec 读过
- [ ] UI 降级判断明确
- [ ] Step 2 页面清单用户确认
- [ ] 每个页面都有线框图 + 组件清单 + 状态表 + 交互流程
- [ ] Mermaid 流转图语法正确
- [ ] 组件规范跨页面复用(未重复描述)
- [ ] 多端约束基于 exec-env.md 的目标平台
- [ ] 文案清单明确区分"默认"和"待填"
- [ ] 下游 art-brief / qa-cases / dev-plan 线索齐全

---

## 不做什么

- **不做**:高保真视觉稿(那是 UI 美术的工作)
- **不做**:具体美术资源(交给 `sy-game-design-art-brief`)
- **不做**:交互动效的具体曲线参数(只约束"按下反馈 100ms",不给 ease curve)
- **不做**:代码实现(不写 React / Unity UGUI 的具体代码)
