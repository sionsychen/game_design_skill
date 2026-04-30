# 工程环境 · {项目名}

> **填写指南**:这份文件定义你的项目**工程环境**。可执行策划相关的 skill
> (system-spec / numbers / ui-spec / art-brief / qa-cases / data-points / dev-plan)
> 会按这里的字段调整输出粒度。
>
> 例:没有数策时,numbers 降级为"字段清单";没有 QA 时 qa-cases 输出简化。
>
> 若项目还不做可执行策划,可以不填本文件(只做提案时不会被读取)。

---

## 一、技术栈

### 引擎 / 运行时

- **引擎**:`{Unity / Unreal / Godot / 自研 / H5 / 其他}`
- **版本**:`{引擎版本号}`
- **目标平台**:`{iOS / Android / PC / PS5 / Switch / H5 / 多端}`

### 语言 / 框架

- **主要逻辑语言**:`{C# / C++ / Lua / TypeScript / 其他}`
- **脚本语言**(若有):`{Lua / Python}`
- **UI 框架**:`{UGUI / NGUI / UMG / Godot Control / React / 其他}`

### 数据 / 后端

- **本地存档**:`{格式}`
- **服务端**:`{是否联网 / 协议 / 框架}`
- **数据库**:`{MySQL / Redis / MongoDB / 其他 / 不适用}`
- **配置表格式**:`{Excel / CSV / JSON / Proto / 其他}`

### 关键中间件

- `{中间件 1,如热更框架、动画系统、特效系统}`
- `{中间件 2}`
- `{中间件 3}`

---

## 二、团队角色

**勾选项目团队实际存在的角色**,skill 会据此调整输出:

- [ ] 主策划(system owner)
- [ ] 数值策划(numbers owner) — 若无,numbers skill 降级为字段清单
- [ ] 关卡策划
- [ ] UI / 交互策划 — 若无,ui-spec skill 产出交给主策划
- [ ] 美术组长 / TA
- [ ] 程序组长 / TL
- [ ] QA — 若无,qa-cases skill 产出作为"自测清单"给开发者
- [ ] 数据分析 — 若无,data-points skill 降级为"建议埋点"清单
- [ ] PM / 项目经理 — 若无,dev-plan skill 需要提供团队管理建议

**团队规模**:`{核心团队人数}` 人

---

## 三、开发节奏

### 迭代模式

- `{敏捷 Scrum / 看板 / 瀑布 / 滚动迭代 / 其他}`

### 迭代周期

- **Sprint 长度**(若敏捷):`{1 周 / 2 周 / 3 周 / 4 周}`
- **版本节奏**:`{每 N 周一个 Milestone / 不定期}`

### 关键节点

- **MVP 目标日期**:`{YYYY-MM-DD 或 "未定"}`
- **Alpha 目标日期**:`{YYYY-MM-DD 或 "未定"}`
- **Beta 目标日期**:`{YYYY-MM-DD 或 "未定"}`
- **正式发布目标日期**:`{YYYY-MM-DD 或 "未定"}`

### MVP / Alpha / Beta 范围定义

- **MVP**:`{用一句话说明 MVP 必须具备的最小体验}`
- **Alpha**:`{相对 MVP 新增哪类内容}`
- **Beta**:`{相对 Alpha 新增哪类内容}`

---

## 四、工程规范

### 命名约定

- **功能模块命名**:`{如 PascalCase / snake_case / 项目特有约定}`
- **资源文件命名**:`{如 T_xxx 贴图 / SM_xxx 模型 / 项目特有约定}`
- **配置字段命名**:`{如 camelCase / snake_case}`

### 仓库 / 构建

- **代码仓库**:`{GitHub / GitLab / Perforce / SVN}`
- **资源仓库**:`{同上 / 单独的 Perforce / 单独的 OSS}`
- **构建系统**:`{Jenkins / GitHub Actions / 其他}`
- **热更方式**(若有):`{资源热更 / 代码热更 / 两者 / 不支持}`

### 文档 / 协作

- **策划文档位置**:`{Confluence / Notion / Feishu / Git 仓库 / 其他}`
- **任务追踪**:`{Jira / 禅道 / TAPD / Linear / 其他}`
- **沟通**:`{Slack / 企微 / 飞书 / Discord}`

---

## 五、已有规则库 / 基础设施(可选)

项目已经沉淀的底层约束,可执行策划 skill 会按这些约束做可行性检查:

- `{规则 1,例如 "所有网络请求必须走 A 网关"}`
- `{规则 2,例如 "所有配置表必须通过 B 工具导入"}`
- `{规则 3,例如 "UI 必须用 MVVM 框架,不接受直接操作 GameObject"}`
- `{规则 4}`

这些内容可以和 `rules/` 子目录的底层系统风险规则库互补——前者是**已确定的硬约束**,
后者是**分析时要检查的风险规则**。

---

## 六、降级策略(重要)

当本文件字段不全或某角色缺失时,skill 的降级约定:

| 缺失 | 降级行为 |
|------|---------|
| 没填技术栈 | 输出不含技术选型建议 / 技术依赖只标"需补充" |
| 没有数策角色 | numbers skill 输出字段清单,不出公式/曲线 |
| 没有 UI 策划 | ui-spec 输出合并进 system-spec 对应模块 |
| 没有 QA | qa-cases 改写为"开发者自测清单" |
| 没有数据分析 | data-points 只给"建议埋点"列表,不给字段类型 |
| 没有 PM | dev-plan 附加"团队协作建议"段落 |
| 没填 MVP/Alpha/Beta 节点 | dev-plan 只做"范围划分"不给日期 |

本文件可以后续补充,skill 下次调用时会重新读取。

---

## 七、原型引擎声明(可选,只给 sy-game-design-3js-mvp 用)

若项目会跑白盒 MVP 原型,填这一节。原型 skill 用它判断要不要给产物加"原型 ≠ 目标引擎"免责。
若不跑原型,删除本节。

```yaml
target_engine: "{UE5 / Unity / Godot / Web (Three.js) / 自研 / 其他}"
prototype_engine: "{同上 — 若 target 不是 Web/Godot 但原型想快速验证,可以选 Web 或 Godot}"
prototype_purpose: "{verify_mechanics | verify_art | verify_numbers}"
```

字段含义:

- **target_engine**:项目最终要发布的引擎
- **prototype_engine**:原型实际用的引擎(可以和 target 不同 —— 原型快速,target 慢)
- **prototype_purpose**:原型主要验什么 —— **verify_mechanics**(机制循环) / **verify_art**(美术风) / **verify_numbers**(数值循环)

**重要规则**:
若 `prototype_engine` ≠ `target_engine`,原型 skill 产出的 README 第一段必须有:
> "本原型用 {prototype_engine} 验证 {prototype_purpose},不代表 {target_engine} 的最终表现。"

避免下游团队拿原型当成"美术 / 性能 / 视觉" 参考标准。
