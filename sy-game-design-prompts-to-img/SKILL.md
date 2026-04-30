---
name: sy-game-design-prompts-to-img
description: Use when a user has a ready prompts Markdown doc or pasted prompt list and wants to batch-render them into actual image files via the image-gen skill configured in `pack.image-gen.md` (default fallback to user prompt if pack missing). Triggers include "把 prompts 直接出图" "把这个 prompt 文档批量生图" "连续出 N 张图" "依次生图" "按 prompts 文件逐张生成原型图" "把 prompts 跑成图片". Defaults to sequential 1K sampling and previews the first image before committing to the full batch. Reports every output path.
---

# 游戏策划 Prompts → Image Skill

把已存在的 prompts 方案**稳定地**跑成一批实际图片。
本 skill 只做执行,不写 prompt——写 prompt 是 `sy-game-design-img-prompts` 的职责。

本 skill 与项目风格无关,可独立使用。生图服务通过 `pack.image-gen.md` 注入,**不锁死任何具体模型**。

---

## 工作流概览

```
prompts 输入 + image-gen pack
  ↓
Step 1 · 读取 prompts + 加载 image-gen 配置
  ↓
Step 2 · 路径 / 分辨率 / 批次 三个启动决策
  ↓
Step 3 · 首张预览(关键决策节点)
  ↓
Step 4 · 批量跑完剩余图(不打断,失败走 fallback)
  ↓
Step 5 · 汇总 + 按 batch-output-template.md 回报
```

**核心设计**:首张预览节点解决"风格错了才发现"的浪费。第一张跑完,展示给用户,
确认风格满意后**再批量一口气跑完**,中途不打断。

---

## 衔接关系

- **上游**:`sy-game-design-img-prompts`(产出 prompts Markdown)
- **底层**:`@skill://${pack.image-gen.primary.skill_name}`(动态路由,典型选择 `nano-banana-pro` / `gpt-image-2` / 你团队自建的 skill)
- **下游**:可选 `sy-game-design-md-to-word`(把 md + 图打包成 Word)

若用户还没 prompt 文档,不做本 skill,转 `sy-game-design-img-prompts`。

---

## Step 1 · 读取 prompts + 加载 image-gen 配置

### 1.1 读 prompts

Read `references/prompt-input-pattern.md`,按其规则抽取每张图的 4 字段:
图序号 / 图标题 / prompt 编号 / prompt 正文。

输入来源优先级:
1. 用户给的 Markdown 路径
2. 用户直接贴的 prompt 文本
3. 对话上下文里已有的 prompt 方案

展示给用户一个简短清单:"识别到 N 张图,分别是 …"

若连图序号都识别不出,**不要硬跑**。提示用户贴更清晰的输入。

### 1.2 加载 image-gen 配置

按以下优先级读生图配置:

1. 用户传入的 `image_gen_path` 参数 → Read 该路径
2. `{pack_path}/image-gen.md` → Read
3. 都没有 → AskUserQuestion:

```
question: "本次出图用哪个生图服务?"
header: "生图服务"
options:
  - label: "临时指定一次:nano-banana-pro"
    description: "走 @skill://nano-banana-pro。本次有效,不入 pack。"
  - label: "临时指定一次:其他 skill 名"
    description: "你给 skill 名(如 gpt-image-2 / dall-e-3 / 你自建的 skill)。本次有效。"
  - label: "先去补 pack/image-gen.md 再来"
    description: "我给你模板路径,你填完再启动。"
  - label: "跳过生图阶段"
    description: "本次不出图,只回报"prompts 已识别"。"
multiSelect: false
```

读到配置后展示一句:"本次用 `${primary.skill_name}`(model: `${primary.model || 'default'}`,fallback: `${fallback.skill_name || 'none'}`)"。

---

## Step 2 · 三个启动决策

### 2.1 路径决策

```
question: "这批图要落盘到哪里?"
header: "输出路径"
options:
  - label: "{项目工作区}/generated-imgs/{日期}/ (推荐)"
    description: "按项目规范落盘,按日期分目录方便回溯。"
  - label: "与 prompts 文件同目录"
    description: "图片和 prompt 源放一起,便于成对管理。"
  - label: "当前工作区手动指定"
    description: "你给绝对路径。"
multiSelect: false
```

### 2.2 分辨率决策

默认值取自 `pack.image-gen.primary.default_resolution`。问用户是否覆盖:

```
question: "分辨率要多少?(pack 默认: ${default_resolution})"
header: "分辨率"
options:
  - label: "用 pack 默认 (推荐)"
    description: "${default_resolution}"
  - label: "1K 打样"
    description: "快,用于验证风格。"
  - label: "2K"
    description: "中等质量。"
  - label: "4K"
    description: "最高质量,prompt 锁定后再用。"
multiSelect: false
```

### 2.3 批次类型(通常能自动判断,不确定才问)

自动判断规则见 `references/prompt-input-pattern.md` 第五节。
**仅当用户语义模糊时**(如只说"出图"、"跑图"),AskUserQuestion:

```
question: "这次跑全部识别到的 {N} 张图,还是只挑几张?"
header: "批次范围"
options:
  - label: "全部 {N} 张 (推荐)"
    description: "按顺序依次跑,首张确认后批量一口气完成。"
  - label: "只挑几张"
    description: "告诉我哪几张(可以是图号列表,如 1, 3, 4)。"
  - label: "补跑失败的"
    description: "只跑上次失败的,其他跳过。"
multiSelect: false
```

---

## Step 3 · 首张预览(关键决策节点)

**这是本 skill 最重要的设计改进**。不要直接跑完所有图。

### 3.1 跑第一张

用图 1 的主 prompt(通常是 1A),分辨率按 Step 2.2,调用 `@skill://${primary.skill_name}` 跑完。
若 primary 失败/超时/无 KEY 且 pack 配了 fallback → 自动切 `@skill://${fallback.skill_name}` 重试一次,记 warning。
若 fallback 也失败或没配 → 进 3.3。

### 3.2 展示给用户 + 询问

```
question: "首张图已出(路径如上,使用 ${actual_skill_used})。风格满意吗?要继续批量跑剩余 {N-1} 张吗?"
header: "是否批量继续"
options:
  - label: "满意,批量跑完剩余 {N-1} 张 (推荐)"
    description: "我一口气跑完,不再打断你,结束时汇总所有路径。"
  - label: "风格有问题,先停下"
    description: "告诉我哪里不对,你可以调 prompt 再跑,或回去改 prompts 文档。"
  - label: "满意但只跑其中几张"
    description: "指定要跑的图号(如 2, 3, 5)。"
multiSelect: false
```

### 3.3 首张失败时

- 报清楚失败原因(skill / API / 网络 / KEY 缺失)
- AskUserQuestion:重试 / 切 B 版本 prompt / 改分辨率 / 改生图服务 / 停止

**不要在首张失败时直接跑完剩余批次**——很可能全批都会失败。

---

## Step 4 · 批量执行剩余图

用户在 Step 3 选"批量跑完"后,**连续调用** `@skill://${primary.skill_name}`,
每张图之间**不打断、不追问**,只在以下三种情况才停:

1. 某张发生明确报错 → 走 fallback 重试一次,仍失败则记录并继续(不中断后续)
2. 某张进入长时异步任务 → 发起后转下一张,最后统一检查
3. 用户主动打断

### 4.1 每张图要求

- 按 Step 2.2 的分辨率
- 主 prompt(A,除非文档明说只有 B)
- 输出文件名按 `references/prompt-input-pattern.md` 第六节
- 记录生成路径 + 状态 + 实际使用的 skill_name(primary or fallback)
- 若 pack 有 `audit.log_path`,追加一行 jsonl(prompt + skill + duration)

### 4.2 失败项的处理

失败项**不影响**剩余批次继续。所有图跑完后,再在 Step 5 里统一汇报 + 建议补跑。

---

## Step 5 · 汇总回报

Read `references/batch-output-template.md`,按其结构回报:

- 执行摘要(批次、张数、分辨率、目录、primary/fallback 实际使用比例)
- 首张预览决策结果
- 每张图的标题 / prompt / 输出路径 / 状态 / **实际生图 skill**(逐张列出,不合并)
- 失败项(明确列,绝不省略)
- 下一步建议:
  - 重试该张 / 改 prompt / 切 B 版本
  - 若首轮是 1K 打样,建议是否升 2K / 4K
  - 或进入 `sy-game-design-md-to-word` 打包 Word

---

## 自检清单

执行完对一遍:

- [ ] 从 prompts 抽到了"图序号 + 图标题 + prompt 编号 + prompt 正文"
- [ ] image-gen 配置已加载(pack 文件 / 临时指定 / 跳过)
- [ ] 用户 Step 2.1 / 2.2 明确过路径和分辨率
- [ ] 批次类型明确(自动判断正确,或用户 Step 2.3 选过)
- [ ] 先跑首张,Step 3 让用户确认过风格
- [ ] 首张通过后才批量执行
- [ ] 每张图有稳定、可读、文件系统友好的文件名
- [ ] 失败项不隐藏,在结尾明确列出
- [ ] 每张图记录了实际使用的 skill_name(primary or fallback)
- [ ] 回报里全部路径是绝对路径,不是相对
- [ ] 给了下一步建议(不是停在"已完成")

---

## 不做什么

- **不做**:从策划文档写 prompts(让 `sy-game-design-img-prompts` 做)
- **不做**:擅自把所有 A/B 备选 prompt 都跑(A 默认,除非用户明说)
- **不做**:首张没确认就跑完 8 张——**绝不**
- **不做**:失败项靠自己改 prompt 重试——让用户决策
- **不做**:硬编码具体生图 skill(走 pack.image-gen.primary.skill_name 路由)
- **不做**:把 API_KEY 直接写进任何文件 / 日志 / 输出(只读环境变量)

---

## 回复规则

结束时简洁告诉用户:

1. 这次实际生成了几张图 / 几张失败
2. 用了哪些 prompt(编号)+ 实际生图 skill(primary 多少张 / fallback 多少张)
3. 图片都落到了哪里(绝对路径)
4. 下一步可选:
   - 补跑失败图
   - 切 B 版本 prompt 重跑
   - 升 2K / 4K
   - 进入下一阶段 skill(如 `sy-game-design-md-to-word`)
