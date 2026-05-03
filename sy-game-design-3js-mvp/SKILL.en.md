---
name: sy-game-design-3js-mvp
description: Generate a browser-playable MVP from a game design spec using Three.js (single HTML file, no build step). Triggers include "做一个3js原型" "生成可玩 demo" "把印象案转成3js" "给我一个可运行的原型" "用 Three.js 实现这个方案". Reads impression/doc pack and outputs one self-contained HTML.
---

# 3.js MVP 原型 Skill

从游戏设计文档（印象案 / system-spec / 文字描述）生成一个**可直接在浏览器打开运行的 Three.js 原型**。

**核心理念**：零构建步骤，单个 HTML 文件，AI 和策划都能直接打开验证玩法方向。

---

## 工作流概览

```
输入：印象案 / system-spec / 文字描述
  ↓
Step 1 · 读取设计文档 + 确认范围
  ↓
Step 2 · 决策：纯 3D / 2D 叠加 / 混合
  ↓
Step 3 · 生成自包含 HTML（单个文件，CDN 引入 Three.js）
  ↓
Step 4 · 自检清单（结构 / 交互 / 性能）
  ↓
Step 5 · 写入文件 + 输出预览链接
```

---

## Step 1 · 读取 + 确认范围

### 必 Read

- 上游印象案（若有）— 读核心循环、情绪峰值、操作方式
- 上游 system-spec（若有）— 读功能列表、状态机
- `{pack}/visual-vocabulary.md`（若有）— 配色、材质参考

### 范围确认

若设计文档缺失关键内容，合并成一次提问：

```
question: "输入文档缺少以下信息，需要确认：{缺失项列表}"
header: "范围确认"
options:
  - label: "按文档已有内容先做"
  - label: "我补充以下内容：{引导用户填写}"
multiSelect: false
```

**不确认核心循环就开始写代码，属于违规。**

---

## Step 2 · 模式决策

``` 
question: "这个原型的呈现方式？"
header: "3.js 模式"
options:
  - label: "纯 3D 场景（推荐）"
    description: "用 Three.js 3D 物体表达所有内容，最通用。"
  - label: "2D 精灵叠加"
    description: "用 Sprite / 2D 图片贴在 3D 场景里，适合卡牌/策略类。"
  - label: "混合模式"
    description: "3D 场景 + 2D UI 叠层，适合需要 HUD 的原型。"
multiSelect: false
```

决策结果写入 HTML 文件顶部的配置注释块。

---

## Step 3 · 生成 HTML

### 3.1 文件结构

单个 HTML 文件，CDN 引入 Three.js：

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>{系统名称} MVP</title>
  <style>/* 全内联 CSS */</style>
</head>
<body>
  <script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script>
  <script>
  //  ==========
  //  SECTION 1: CONFIG（策划可改参数）
  //  ==========
  //  ==========
  //  SECTION 2: INIT（场景 / 相机 / 渲染器）
  //  ==========
  //  ==========
  //  SECTION 3: ASSETS（占位几何体 + 材质）
  //  ==========
  //  ==========
  //  SECTION 4: MECHANICS（核心循环代码）
  //  ==========
  //  ==========
  //  SECTION 5: UI（信息面板 + 操作按钮）
  //  ==========
  //  ==========
  //  SECTION 6: LOOP（动画帧 + 状态机）
  //  ==========
  </script>
</body>
</html>
```

### 3.2 六个 SECTION 的填写规则

**SECTION 1 · CONFIG**

```javascript
const CONFIG = {
  // 从印象案"核心循环"提取
  loop: { tickMs: 100, maxTurns: 50 },
  // 从印象案"参数可调"提取，没有就给合理默认值
  params: { speed: 1.0, range: 5, reward: 10 },
  // 从 visual-pack 提取，没有就用中性配色
  palette: { primary: 0x4fc3f7, bg: 0x1a1a2e },
};
```

**SECTION 2 · INIT**

- 场景 `Scene` + 透视相机 `PerspectiveCamera`
- `WebGLRenderer`，开启抗锯齿
- 轨道控制器 `OrbitControls`（CDN 引入）

**SECTION 3 · ASSETS**

- 用 BoxGeometry / SphereGeometry 等基础几何体占位
- 材质用 `MeshStandardMaterial`，颜色从 `CONFIG.palette` 取
- 灯光：`AmbientLight` + `DirectionalLight`

**SECTION 4 · MECHANICS**

- 按印象案"核心循环"翻译为 JS 函数
- 每个玩家动作对应一个函数（如 `handleCollect()`、`handleMove()`）
- 状态用普通对象或简单状态机管理

**SECTION 5 · UI**

- 用 HTML `div` 绝对定位叠加在 canvas 上
- 信息面板：显示 CONFIG.params 的当前值
- 操作按钮：每个玩家动作一个按钮
- 日志区：最近 5 条操作记录

**SECTION 6 · LOOP**

- `requestAnimationFrame` 驱动
- 按 `CONFIG.loop.tickMs` 分帧更新逻辑
- 状态变更时更新 UI 面板

### 3.3 必须实现的兜底

| 场景 | 处理方式 |
|------|---------|
| Three.js CDN 加载失败 | 显示红色错误提示，附备用 CDN 链接 |
| 脚本执行报错 | `try-catch` 包裹核心循环，错误显示在 UI 面板 |
| 浏览器不支持 WebGL | 显示"浏览器不支持 WebGL，请换 Chrome/Edge" |
| 手机端访问 | 显示"建议在 PC 端体验" |

---

## Step 4 · 自检清单

写入文件前对一遍：

- [ ] HTML 可在无网络环境下用本地 Three.js 运行？→ 否，CDN 引入，但已处理加载失败兜底
- [ ] CONFIG 区的参数可在不碰核心代码的情况下修改？→ 是，所有可调参数集中在 SECTION 1
- [ ] 核心循环可用按钮触发（不需要键盘/鼠标精确操作）？→ 是
- [ ] UI 面板显示当前状态？→ 是
- [ ] 有错误兜底（网络 / WebGL / 脚本报错）？→ 是
- [ ] 文件大小 < 200KB（不含 CDN）？→ 是，单个 HTML 无外部资源
- [ ] 有操作日志（最近 N 条）？→ 是，SECTION 5 日志区

---

## Step 5 · 写入 + 回报

### 文件名

`{系统名称}_3jsMVP_v{版本}.html`

### 路径

与上游印象案 / system-spec 同目录。

### 回报格式

- 绝对路径
- 预览方式（`open` 命令 / 直接拖入浏览器）
- CONFIG 区可调参数清单
- 已知限制（如"无真实美术资源，用占位几何体"）
- 下一步建议：
  - "细化美术表现" → 换真实模型 / 贴图
  - "接入真实游戏引擎" → 将 JS 逻辑移植到 Unity/Godot
  - "做数据打点" → `sy-game-design-data-points`

---

## 写作规则

1. 代码注释使用中英双语（关键逻辑用英文，说明用中文）
2. 不写超出核心循环的内容（如登录、支付、社交）
3. 占位几何体必须有：不同颜色 + 不同形状，便于区分
4. 默认使用 `three@0.160.0`（稳定版 CDN）
5. 不引入 build 工具（Vite / Webpack 等），必须是单文件

---

## 不做什么

- **不做**：生产级代码（无模块化、无测试、无 TS）
- **不做**：美术资产制作（用占位几何体，不给最终贴图）
- **不做**：网络多人同步（纯单机原型）
- **不做**：移动端适配（MVP 阶段以 PC 浏览器为准）

本 skill 只做一件事：把文字方案变成可点击验证的浏览器原型。
