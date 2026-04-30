# 工程环境 · Tiny Greenhouse

---

## 一、技术栈

### 引擎 / 运行时

- **引擎**:Unity 2022.3 LTS
- **版本**:2022.3.30f1
- **目标平台**:PC(Steam)+ iOS + Android(横屏 16:9 主、竖屏 9:16 兜底)

### 语言 / 框架

- **主要逻辑语言**:C# (.NET Standard 2.1)
- **脚本语言**:Lua(剧情对话 + 节日活动热更)
- **UI 框架**:UGUI(主) + UI Toolkit(管理后台)

### 数据 / 后端

- **本地存档**:JSON + 加密(防手贱)
- **服务端**:轻量 REST(只用于云存档 + 节日活动配置下发,无实时多人)
- **数据库**:云端 Postgres + 本地 SQLite
- **配置表格式**:Excel → CSV(策划改 Excel,工具自动导出)

### 关键中间件

- DOTween(动画补间)
- Cinemachine(花房视角切换)
- Newtonsoft.Json(存档序列化)
- Lua + xLua(热更)

---

## 二、团队角色(独立小工作室,5 人)

- [x] **主策划**(system owner) — 1 人(也兼数值)
- [x] **数值策划** — 0(主策划兼)→ numbers skill 输出会偏向"字段清单 + 公式骨架",不出完整曲线
- [ ] 关卡策划 — 0
- [x] **UI / 交互策划** — 1 人(也兼美术)
- [x] **美术组长 / TA** — 同上 1 人
- [x] **程序组长 / TL** — 1 人
- [x] **程序** — 1 人(初级,跟 TL)
- [ ] **QA** — 0 → qa-cases skill 改写为"开发者自测清单"
- [ ] **数据分析** — 0 → data-points skill 降级为"建议埋点"清单
- [x] **PM / 项目经理** — 1 人(创始人兼)

**团队规模**:5 人

---

## 三、开发节奏

### 迭代模式

- 滚动迭代 + 双周回顾(独立工作室不严格 Scrum)

### 迭代周期

- **Sprint 长度**:2 周
- **版本节奏**:每月 1 个 Milestone,季度末出 vertical slice

### 关键节点

- **MVP 目标日期**:2026-09-30(种植 + 浇水 + 1 株植物完整生命周期)
- **Alpha 目标日期**:2026-12-31(5 株植物 + 装饰 + 截图)
- **Beta 目标日期**:2027-04-30(花房布局 + 季节系统 + 节日活动 1 个)
- **正式发布目标日期**:2027-09-30(Steam EA)

### MVP / Alpha / Beta 范围定义

- **MVP**:玩家从 0 种 1 株番茄,完整经历"播种 → 浇水 → 等待 → 开花 → 结果",30 分钟可玩通
- **Alpha**:5 个植物物种 + 简单花房布局 + 截图导出 + 1 个 NPC 来访剧情
- **Beta**:全季节循环(春夏秋冬各 3 株代表植物)+ 节日活动框架 + 云存档

---

## 四、工程规范

### 命名约定

- **C# 类**:PascalCase,组件后缀 `Controller` / `View` / `Model`
- **Lua 脚本**:snake_case,文件名 `event_<id>_<name>.lua`
- **资源文件**:`T_xxx`(贴图)/ `M_xxx`(材质)/ `SM_xxx`(模型)/ `Prefab_xxx`
- **配置字段**:camelCase

### 仓库 / 构建

- **代码仓库**:GitHub(私有)
- **资源仓库**:Git LFS(团队小,够用)
- **构建系统**:GitHub Actions
- **热更方式**:Lua 脚本 + 配置表 CDN 下发,代码不热更

### 文档 / 协作

- **策划文档位置**:Notion(全公开,wiki 风格)
- **任务追踪**:Linear
- **沟通**:Discord(团队私有 server)

---

## 五、已有规则库 / 基础设施

- 所有云请求走 `api.tinygreenhouse.local` 网关(目前是 Cloudflare Worker)
- 配置表必须经过 `tools/config_validator.py` 校验后才允许提交
- UI 必须用 `MVVMKit` 数据绑定,不直接操作 GameObject
- 所有玩家文案过 `tone.md` 黑名单 lint(开发期人工 review,正式版加 CI)
- 不接 SDK 类(不接微信小游戏 / 不接 TapTap SDK,Steam 走 Steamworks 即可)

---

## 六、降级策略

按本团队角色实际情况:

| 缺失 | 降级行为 |
|------|---------|
| 数策 | numbers 输出字段清单 + 公式骨架,曲线让主策划手填 |
| 关卡策 | 关卡设计合并进 system-spec 主流程描述 |
| QA | qa-cases 改写为"开发者自测清单"(给 2 名程序员 + 1 名设计) |
| 数据分析 | data-points 只给建议埋点列表 + 推荐三方工具(GameAnalytics) |

---

## 七、原型引擎声明

```yaml
target_engine: "Unity"
prototype_engine: "Web (Three.js)"   # 用 sy-game-design-3js-mvp 出原型
prototype_purpose: "verify_mechanics"
```

`prototype_engine` ≠ `target_engine` —— 原型 README 第一段必加:
> "本原型用 Web (Three.js) 验证 mechanics,不代表 Unity 的最终表现。"

避免下游团队拿原型当成"美术 / 性能 / 视觉" 参考标准。
