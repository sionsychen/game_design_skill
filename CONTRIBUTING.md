# Contributing to sy-game-design-skill

感谢有兴趣贡献。本文档定义贡献流程、skill 结构约定、PR 标准。

---

## 贡献类型

| 类型 | 描述 | 走 PR? |
|---|---|---|
| Bug fix | SKILL.md / references 文档错字、链接失效、命令错误 | ✅ 直接 PR |
| 新增 skill | 加一个 `sy-game-design-XXX/` | ✅ 先开 issue 讨论范围,再 PR |
| 改进现有 skill | 修工作流、加新决策节点、改 references | ✅ 直接 PR(说清动机) |
| 新增 pack 字段 | `_shared-examples/blank-pack/` 加新 slot | ✅ 先开 issue 对齐(影响 N 个 skill) |
| 新增 example pack | `_shared-examples/<theme>-pack/` | ✅ 直接 PR |
| 新增对外集成 | 接新生图 skill / 新引擎 / 新 IDE | ✅ 先开 issue |
| 文档改进 | README / CONTRIBUTING / CHANGELOG | ✅ 直接 PR |

不接受的贡献:
- 把项目专属内容硬编码进 skill(违反 pack-routed 设计)
- 把 API KEY / token 直接写文件(只能用 `api_key_env` 环境变量名)
- 添加任何形式的网络请求做事件追踪 / 用户数据采集

---

## Skill 结构约定

每个 `sy-game-design-XXX/` skill 必须包含:

```
sy-game-design-XXX/
├── SKILL.md           ← 必选,frontmatter + 工作流主体
├── references/        ← 推荐,具体规则细则
│   └── *.md
├── templates/         ← 可选,可复制的脚手架文件
└── scripts/           ← 可选,辅助脚本
```

### SKILL.md frontmatter 必填字段

```yaml
---
name: sy-game-design-XXX               # 必须 sy- 前缀,与目录名一致
description: Use when ...              # Use when 开头,列触发场景 + 触发短语
allowed-tools: Read Write Edit ...     # 显式 allowlist,不要写 *
---
```

### Pack 注入约定

- skill **不硬编码**项目特有内容(配色 / 玩家画像 / 评分维度等)
- 所有项目特有内容通过 `pack.{slot}.md` 注入
- pack 缺失时优雅降级 + 明确告知用户
- API KEY 类机密只读 `pack.image-gen.api_key_env` 指定的环境变量,**绝不**写文件

---

## PR 标准

### 必做

1. **PR 标题**:`[skill-name] 一句话改了什么`,例如 `[sy-game-design-numbers] 加上经济闭环示例`
2. **PR 描述**:
   - 动机(为什么改)
   - 改动列表(修了哪几个文件)
   - 兼容性(是否破坏现有 pack 用户的工作流)
3. **自检 grep**:跑一遍下面的命令确认没引入硬编码:

```bash
# 不应有项目专属名词残留(若你 fork 自某项目,把该项目的代号 / 角色名 / 系统名填入引号内自查)
grep -ri "<your project codename>\|<character name>\|<internal system id>" sy-game-design-*/ _shared-examples/

# 不应有绝对路径硬编码
grep -rE "D:\\\\_|C:\\\\Users|/Users/[a-z]" sy-game-design-*/ _shared-examples/

# 不应有 API KEY 实体
grep -rE "sk-[a-zA-Z0-9]{20,}|ghp_|hf_[a-zA-Z0-9]{20,}|AIza[a-zA-Z0-9]{20,}" .
```

### 推荐做

- 改动涉及的 skill 写一份**示例 pack 输出**到 PR 描述,演示改动后效果
- 加 / 改 reference 文件时,在 SKILL.md `## 何时读哪份 reference` 表格里同步加行

---

## Skill 命名规则

- 前缀:`sy-game-design-` (固定)
- 主体:小写 + 短横线分隔,描述职责(如 `numbers` / `qa-cases` / `3js-mvp`)
- 长度:整体 ≤ 40 字符
- **不**用编号(避免 ordering 暗示)
- **不**用项目专属代号

---

## 提交 issue

issue template 推荐字段:

```
[场景]:我在做什么(具体到 skill 名 + pack 类型)
[期望]:期望的行为
[实际]:实际看到的行为(贴 SKILL.md / references / pack 内容相关片段)
[环境]:Claude Code 版本 / Node 版本 / OS / 其他相关 skill 版本
```

---

## Code of Conduct

- 直说事实,不对人。
- 接受 review 反馈先理解再回应。
- 拒绝任何引入项目专有耦合的 PR(开源版的核心价值是骨架 + pack 注入)。
- 拒绝任何把第三方 API KEY 写文件的 PR。
