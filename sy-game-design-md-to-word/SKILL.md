---
name: sy-game-design-md-to-word
description: Use when packaging a game-design Markdown doc plus an image directory into an editable Word (.docx) proposal. Triggers include "把 md 和图片整理成 word" "把策划案和原型图做成 docx" "用 python-docx 生成 Word 提案" "把图文提案整理成可编辑 Word" "把策划稿排版成 Word 交付件" "把文档润色成提案版 Word" "输出提案润色版 docx". Uses scripts/build_docx.py, supports TOC, Markdown tables, inline images via anchor or semantic match, and optional end-gallery. Reads tone pack (if provided) for polish voice and cover-image preference.
---

# 游戏策划 Markdown + 图片 → Word Skill

把 Markdown 主稿 + 图片目录打包成可交付的 Word 文档。
核心执行器是 `scripts/build_docx.py`(python-docx),本 skill 负责**决策引导**和
**风格对齐**:用户在"出哪种 Word"上做选择,并按项目 tone pack 做风格合格的润色。

---

## 工作流概览

```
输入 md + 图片目录(+ 可选 tone pack)
  ↓
Step 1 · 读 references + 核验输入三件套 + 读 tone pack(若有)
  ↓
Step 2 · 输出路径决策
  ↓
Step 3 · 版式决策(目录 / 插图 / 图集)
  ↓
Step 4 · 提案润色决策(按 tone pack 做最小润色 vs 直接用原稿)
  ↓
Step 5 · 封面图决策(默认首张 / 按 tone pack 偏好自动 / 指定 / 不要)
  ↓
Step 6 · 调 scripts/build_docx.py 生成
  ↓
Step 7 · 按 output-template.md 回报
```

---

## Step 1 · 输入核验 + pack 加载

### 1.1 必 Read

- `references/input-patterns.md` — 输入约定与带图锚点工作流
- `references/output-template.md` — 回报模板

### 1.2 核验三件套

1. **主 Markdown 文件** — 存在且 UTF-8
2. **图片目录** — 存在且至少 1 张 `.png/.jpg/.jpeg/.webp`
3. **输出 .docx 路径** — 待用户 Step 2 决定

若任一不满足,**不要硬跑**,报错并让用户补。

### 1.3 Tone Pack 加载(可选)

若用户提供了 `tone_pack_path`(或整个 `pack_path` 下有 `tone.md`),Read 它:
- 黑白名单词(用于 Step 4 润色校准)
- 风格归属描述(用于 Step 5 封面图偏好)

若没提供 tone pack,跳过风格校准,用中性默认。

---

## Step 2 · 输出路径决策

```
question: "这份 Word 要落到哪里?"
header: "输出路径"
options:
  - label: "{你的工作区}/Word_Delivery/{玩法名}/ (推荐)"
    description: "按项目规范落盘,便于统一管理。"
  - label: "与主 Markdown 同目录"
    description: "Word 和源稿放一起,便于成对管理。"
  - label: "当前工作区手动指定"
    description: "你给绝对路径。"
multiSelect: false
```

玩法名从 Markdown 第一个 `# ` 标题自动抽取。不合适时让用户覆盖。

### 覆盖确认

若目标 docx 已存在:

```
question: "目标文件已存在:{路径}。怎么办?"
header: "覆盖方式"
options:
  - label: "追加时间戳,保留旧的 (推荐)"
    description: "文件名加 _YYYYMMDD-HHmm,新旧都留。"
  - label: "直接覆盖"
    description: "旧 Word 无法恢复。"
multiSelect: false
```

---

## Step 3 · 版式决策

3 个独立开关:

### 3.1 是否要目录页

```
question: "要不要加目录页?"
header: "目录页"
options:
  - label: "加 (推荐)"
    description: "从 Markdown 的 # / ## / ### 自动生成简易目录。适合正式提案。"
  - label: "不加"
    description: "直接从正文开始。适合短文档或快速审阅版。"
multiSelect: false
```

### 3.2 正文插图位置

```
question: "图片怎么插?"
header: "插图策略"
options:
  - label: "显式锚点(推荐,最稳定)"
    description: "Markdown 里写 ![caption](image-name.png) 的地方精确插图。"
  - label: "章节语义匹配"
    description: "脚本根据章节标题与图片文件名自动匹配。便捷但不稳定,启发式。"
  - label: "只做文末图集,正文不插图"
    description: "所有图集中放在文档末尾,正文保持纯文字。"
multiSelect: false
```

### 3.3 是否保留文末图集

```
question: "要不要在文档末尾补一个图集?"
header: "文末图集"
options:
  - label: "补图集(默认)"
    description: "正文没用到的图片集中在最后,避免遗漏。"
  - label: "不补图集 (提案场景推荐)"
    description: "正式提案稿不堆图;--gallery-position none。"
multiSelect: false
```

**推荐组合**:
- 正式提案交付 → 目录 ✓ / 显式锚点 / 不补图集
- 快速审阅版 → 无目录 / 语义匹配 / 补图集

---

## Step 4 · 提案润色决策

```
question: "要不要先对 Markdown 做最小必要的提案化润色?"
header: "润色"
options:
  - label: "最小必要润色 (推荐)"
    description: "调整标题、段落措辞、图注口吻、结论页表达。不改玩法结论、范围边界、风险判断。"
  - label: "直接用原稿"
    description: "原稿即最终 Word 内容。适合内部快速过版。"
  - label: "我另外准备了润色版 md"
    description: "告诉我润色版 md 路径,我直接用它生成 Word。"
multiSelect: false
```

### 润色原则(仅当选最小必要润色时)

**可以做的**:
- 标题从草稿式 → 正式表述
- 段落里的口语化碎片改成书面表达
- 图注口吻调整为"示意图:xxx" 式
- 结论页从随意排列改成层次清晰

**不能做的**:
- 改玩法结论 / 范围边界 / 风险判断
- 增删主要段落
- 调整决策层面的措辞("建议"不能改成"必须")
- 擅自统一术语(除非用户明确要求)

### 风格校准(关键)

**若加载了 tone pack**,润色时严格按 tone pack 的黑白名单:
- **避免**写入 tone pack 第二节的黑名单词(如业务黑话、战斗向表达)
- **优先**使用 tone pack 第三节的白名单词
- 对照 tone pack 第四节的示例表做语气校正

**若未加载 tone pack**,采用通用中性原则:
- 避免"必须 / 立即 / 马上"这类强命令式
- 避免业务黑话(赋能、抓手、闭环、LTV)
- 优先使用"建议 / 可以 / 适合"这类软表达

---

## Step 5 · 封面图决策

```
question: "用哪张图做封面?"
header: "封面图"
options:
  - label: "自动选(按项目风格偏好)(推荐)"
    description: "按 tone pack 第五节定义的偏好自动选。未加载 tone pack 时退回按时间戳/文件名第一张。"
  - label: "我指定某张"
    description: "告诉我文件名,我用 --cover-image 指定。"
  - label: "不要封面图"
    description: "跳过封面页,直接从正文/目录开始。"
multiSelect: false
```

### 自动选的偏好读取

1. **有 tone pack**:读 `tone.md` 第五节的"风格归属"描述,按其偏好打分
   - 例:若 pack 写"偏好暖色/高明度",则冷色/暗色图片打负分
   - 例:若 pack 写"偏好简洁构图",则元素过密的图片打负分
   - 打分最高者胜出
2. **无 tone pack**:按时间戳或文件名排序的首张图

自动选结果必须在回报里说明"为什么选这张"(引用 tone pack 字段或"默认首张")。

---

## Step 6 · 生成 Word

### 命令模板

```bash
python scripts/build_docx.py \
  --md "<markdown-absolute-path>" \
  --images-dir "<images-dir-absolute-path>" \
  --output "{Step 2 选的路径}\{玩法名}.docx" \
  [--toc]                              # 若 Step 3.1 选"加"
  [--inline-images]                    # 若 Step 3.2 选锚点或语义匹配
  [--gallery-position none]            # 若 Step 3.3 选"不补"
  [--cover-image "xxx.png"]            # 若 Step 5 选"我指定"或"自动选了某张"
```

### 可选参数(用户未明说时不传)

- `--title` — 覆盖首页标题
- `--subtitle` — 覆盖副标题,默认 `AI 辅助整理`
- `--date` — 覆盖首页日期
- `--font` — 中文字体名,默认 `Microsoft YaHei`

### 排版约定(脚本自动处理)

- `#` / `##` / `###` → Word 标题层级
- 普通段落 → 正文
- `-` / `*` / `1.` → 列表
- `> ` → 高亮 callout
- 标准 Markdown 表格 → Word 表格
- `![caption](file.png)` → 显式插图锚点

### 输入清理

Markdown 很脏时做最小清理:
- 去无关控制字符
- 去残缺代码块
- 去大段无意义空行

**不要**擅自重写策划内容。

---

## Step 7 · 回报

按 `references/output-template.md` 结构,必须包含:

- **Markdown**:输入路径
- **图片目录**:输入路径
- **输出 Word**:绝对路径
- **识别图片数**:`image_count`
- **正文插图数**:`used_inline_images`
- **是否启用目录**:`toc`
- **文末图集**:`gallery_position`
- **首页标题**:`title`
- **封面图**:实际用了哪张 + 选择理由
- **是否做了提案润色**:是/否 + 范围
- **tone pack 应用情况**(若加载):黑白名单词是否触发、触发次数

若有异常或限制,追加说明:
- 简易目录不带真实页码
- Markdown 表格不支持合并单元格
- 语义匹配插图是启发式

### 下一步建议

回报末尾给出(语气按 tone pack,若无 pack 用中性):
- "要不要微调图注口吻"
- "要不要再出一版纯 PDF 版"
- "这份文档可以用 `sy-game-design-impression-tagging` 做关系图谱标注"

---

## 自检清单

- [ ] 输入三件套核验过(md / 图目录 / 可写路径)
- [ ] tone pack 是否加载已明确
- [ ] Step 2 路径由用户选
- [ ] Step 3 三个版式开关都问过
- [ ] Step 4 润色方式由用户选
- [ ] Step 5 封面图由用户选(或明确用默认)
- [ ] 若润色过,没改玩法结论 / 范围边界 / 风险判断
- [ ] 若加载了 tone pack,润色结果通过黑白名单校验
- [ ] 生成后核验脚本 JSON 输出:`output` 存在、`image_count` 非 0、`title` 不是占位
- [ ] 按 `output-template.md` 回报
- [ ] 回报里说明了封面图选择理由

---

## 不做什么

- **不做**:重写策划内容(只做最小必要润色)
- **不做**:在对话里重复手写 python-docx 逻辑(一律走 `scripts/build_docx.py`)
- **不做**:未经覆盖确认直接覆盖已有 docx
- **不做**:加载 tone pack 后忽视其约束(加载了就要遵守)
- **不做**:宣称自动选了某张封面却没有解释理由
