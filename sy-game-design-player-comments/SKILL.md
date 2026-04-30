---
name: sy-game-design-player-comments
description: Use when simulating player-community reactions to a game-design doc, feature change, numeric tweak, or activity plan — forecasts which player groups will push back, what negative topics will surface, and what real comment threads would look like. Triggers include "模拟玩家评论" "预估玩家会怎么骂" "根据文档生成玩家视角评论" "做上线前评论区舆情预演" "从玩家口吻产出负反馈样本". For launched projects, uses WebSearch to ground simulations in real community data. NOT a neutral design review.
allowed-tools: Bash Read Write Edit Glob Grep WebSearch WebFetch AskUserQuestion
---

# 玩家舆情模拟 Skill

把输入的策划文档 / 功能说明 / 数值改动,当成"玩家即将感知到的一次更新",
模拟真实社区的评论反应。

**目标不是中性评审,而是找出:**
- 哪些变化最容易引发负面情绪
- 哪些玩家群体最敏感
- 用真实评论区口吻(带平台感、带项目特有表达)模拟讨论

**核心能力差异**:已上线项目可以用 WebSearch 抓真实评论做锚点,未上线项目
基于 player-segments pack 做推断。

---

## 工作流概览

```
输入文档 + pack + 项目状态
  ↓
Step 1 · Pack 加载 + project_status 决策(已上线 / 未上线)
  ↓
Step 2 · 四个启动决策(强度 / 输出模式 / 焦点议题 / 搜索深度)
  ↓
Step 3 · 已上线:WebSearch 抓真实评论锚点
         未上线:读 pack 画像做推断
  ↓
Step 4 · 匹配玩家群体和议题(基于 pack 敏感度矩阵)
  ↓
Step 5 · 按 comment-generation-rules.md 生成评论串
  ↓
Step 6 · 按 output_mode 和 response_format 输出(含搜索溯源)
```

---

## Step 1 · Pack 加载 + 项目状态

### 1.1 Pack 加载

本 skill **强依赖 player-segments pack**。

Pack 加载优先级:
1. `pack_path` 参数 → 读 `{pack}/player-segments.md` 和 `{pack}/tone.md`
2. 单文件参数 → 读指定文件
3. 无 pack → 询问

无 pack 时:

```
question: "玩家舆情模拟需要 player-segments pack 定义玩家画像。你的 pack 在哪?"
header: "pack 路径"
options:
  - label: "我有 pack,告诉我路径"
  - label: "先生成空白 pack 模板,我填完再来"
    description: "复制 `_shared-examples/blank-pack/player-segments.md` 供你修改。"
  - label: "跳过本 skill"
    description: "本次方案暂不做玩家舆情模拟。"
multiSelect: false
```

**不提供路径或模板完成之前,不执行模拟**。玩家画像不能凭空假设。

### 1.2 Project Status 决策(必问)

**这是关键决策,决定要不要用 WebSearch**:

```
question: "这次模拟的项目是已上线还是未上线?"
header: "项目状态"
options:
  - label: "已上线(有真实社区,可搜)(推荐)"
    description: "我会用 WebSearch 抓真实评论锚点,再基于画像模拟本次设计改动的反应。"
  - label: "未上线 / 内部早期方案"
    description: "没有真实社区数据,完全基于 pack 画像和情绪模式推断。"
  - label: "已上线但希望纯推断(不搜)"
    description: "跳过 WebSearch,按未上线模式做。"
multiSelect: false
```

若选第一项,必须询问项目名:

```
question: "项目正式名称是什么?我用它做搜索查询的关键词。"
(自由文本输入)
```

---

## Step 2 · 三个启动决策(强度 / 输出 / 焦点)

### 2.1 负面强度决策(必问)

```
question: "希望这次模拟的玩家舆情有多刺耳?"
header: "负面强度"
options:
  - label: "3 级 — 真实社区混合声 (推荐)"
    description: "正面、中性、吐槽混合,符合真实社区基调。"
  - label: "1-2 级 — 克制,偏建议式"
    description: "温和提醒潜在风险,适合早期方案,避免打击士气。"
  - label: "4 级 — 明显烦躁,碎片化发泄"
    description: "模拟明确不满的玩家群体,带情绪。"
  - label: "5 级 — 冰冷 / 决绝 / 弃坑"
    description: "最刺耳版本。用于压力测试设计边界,心理准备要足。"
multiSelect: false
```

**不要默认 3 级就开跑**。负面强度决定输出气质,必须让用户明确选择。

### 2.2 输出模式决策(当用户语义模糊时问)

默认 `both`。模糊时问:

```
question: "这次输出什么?"
header: "输出模式"
options:
  - label: "评论 + 风险判断 (推荐)"
    description: "先出评论串,再出风险评估和玩家分群。"
  - label: "只要评论"
    description: "直接出议题分组的评论串,不要分析。"
  - label: "只要风险评估"
    description: "风险判断 + 负面议题 + 玩家分群,不出评论正文。"
multiSelect: false
```

### 2.3 focus_topics 决策(可选,用户提了就用)

若用户在输入里没限定议题,从 pack 第二节敏感度矩阵**自动推断** 2-3 个最可能触发的议题
(文档涉及的改动 × 敏感度高的群体)。推断结果展示给用户,用户确认就用,不对就手动指定。

### 2.4 搜索深度决策(仅 project_status=launched)

```
question: "真实评论抓多少?"
header: "搜索深度"
options:
  - label: "每议题 2-3 条 (推荐)"
    description: "够用作为风格锚点,不会过度占用 token。"
  - label: "每议题 5-6 条"
    description: "更丰富的风格样本,适合议题多或情绪复杂时。"
  - label: "只跑 1 轮,点到为止"
    description: "每议题 1 条,仅用于验证语感,不做大量搜索。"
multiSelect: false
```

---

## Step 3 · 证据获取

### 3.1 已上线项目 → WebSearch 抓锚点

对 Step 2.3 确认的每个 focus_topic,构造搜索查询:

```
{项目名} {议题关键词} {负面情绪词}
```

**负面情绪词**可轮换(中文):抱怨 / 吐槽 / 差评 / 不满 / 失望 / 骂 / 弃坑。
英文:complaint / rant / disappointed / refund / quit。

**搜索策略**:
1. 先做一次通用搜索(不限平台)
2. 按 pack 第三节定义的平台偏好,追加平台限定词(如 `bilibili.com`、`taptap.com`、`reddit.com`)
3. 目标条数由 Step 2.4 决定

**对每条搜索结果**:
- 记录来源 URL
- 抽取原文摘要(1-2 句)
- 判断这条属于 pack 第一节哪个玩家群体
- 存为 `evidence_anchor`

**关键纪律**:
- **不复制**原文作为模拟评论 — 那是别人的反馈,不是本次的
- **只借**原文的句式、口吻、情绪模式
- 所有真实评论来源必须出现在最终输出的 `search_meta.evidence_urls`

### 3.2 未上线项目 → 纯 pack 推断

跳过搜索。Read `{pack}/player-segments.md` 全文:
- 第一节 — 玩家画像
- 第二节 — 敏感度矩阵
- 第三节 — 平台口吻
- 第四节 — 项目特有情绪模式

所有模拟评论的句式和口吻从 pack 第四节语料借鉴。
在 `assumptions` 字段标注"无真实数据,基于 pack 画像推断"。

### 3.3 搜索空结果兜底

若 Step 3.1 实际搜出 0 条相关结果:
- 记录到 `search_meta.empty_searches`
- 自动降级到 3.2 流程
- `assumptions` 标注:"已上线但未搜到本议题相关评论,基于画像推断"

---

## Step 4 · 匹配玩家群体和议题

Read `{pack}/player-segments.md`,完成两件事:

1. **匹配议题桶**:把 document_text 中的玩家可感知变化映射到 pack 第二节定义的议题桶

2. **识别敏感群体**:对照第二节敏感度矩阵,找出命中 **高** 敏感度的群体
   - 这些群体必须出现在 `player_segments` 输出中
   - 这些群体的代表声音必须出现在评论串中

---

## Step 5 · 生成评论串

Read `references/comment-generation-rules.md`,严格按其规则:

- **议题串结构**:每议题 4-7 条(2-3 长 + 2-3 中 + 2-4 短)
- **负面等级**:按 Step 2.1 用户选的等级
- **平台口吻**:每条评论带一个 pack 第三节定义的平台感
- **轻度互动**:附和 / 补刀 / 我也 / 情绪升级 / 温柔共鸣
- **项目特有情绪模式**:优先借用 pack 第四节语料的句式

### 对已上线项目

- 每条评论下可关联一条 `evidence_anchor`(原文摘要 + URL)
- 标注 `voice_source: "real_anchor" | "pack_pattern" | "inferred"`
- 真实锚点不是必须,但有比没有好

### 对未上线项目

- 所有评论 `voice_source: "pack_pattern"` 或 `"inferred"`
- 相似度高的表达在 `assumptions` 里标出"借鉴 XX 项目模式"

---

## Step 6 · 输出

### JSON 模式(`response_format=json`)

```json
{
  "overall_risk": { "level": "low|medium|high", "reason": "..." },
  "likely_reactions": [ { "topic": "...", "summary": "...", "risk_level": "..." } ],
  "top_negative_topics": [ { "topic": "...", "why_triggered": "...", "evidence": [...] } ],
  "player_segments": [ { "segment": "...", "sensitivity": "...", "likely_focus": [...] } ],
  "simulated_comments": [
    {
      "topic": "...",
      "negativity_level": 1-5,
      "tone": "...",
      "platform": "...",
      "segment": "...",
      "comment": "...",
      "voice_source": "real_anchor | pack_pattern | inferred",
      "evidence_anchor": {
        "excerpt": "(若 voice_source=real_anchor)",
        "url": "..."
      }
    }
  ],
  "search_meta": {
    "project_status": "launched | pre_launch",
    "searches_ran": [ { "query": "...", "result_count": 3 } ],
    "empty_searches": [ { "query": "..." } ],
    "evidence_urls": ["url1", "url2", "..."]
  },
  "assumptions": ["..."]
}
```

### 文本模式 both

**严格按以下顺序**:

1. 模拟评论(议题分组,每组 4-7 条)
2. 风险判断(1-2 段)
3. 主要负面议题(bullet list)
4. 玩家分群(表格或 bullet)
5. 搜索溯源(若 launched):本次搜了哪些查询、拿到的证据 URL 列表

**评论块必须在最前**,不要先写分析框架。

### 文本模式 comments / assessment

同上但只出对应段落。

---

## 自检清单

输出前对一遍:

- [ ] Step 1.1 pack 加载明确
- [ ] Step 1.2 project_status 用户选了
- [ ] Step 2.1 让用户选了负面强度,不是默认 3
- [ ] 评论口吻像真人发言,不像分析师
- [ ] 没有"玩家会 / 可能 / 大概"式观察者句式
- [ ] 没有英文单词 / 缩写 / 中英混写(除非 pack 允许)
- [ ] 每议题 4-7 条,有长有中有短
- [ ] 议题间有互动
- [ ] 至少 2-3 个玩家群体被代表(pack 第一节)
- [ ] 每条评论能看出平台感(pack 第三节)
- [ ] level 5 评论"更伤"而不是"更大声"
- [ ] 若 launched:WebSearch 实际跑过,evidence_urls 列出
- [ ] 若 pre_launch:assumptions 明确标注"基于画像推断"
- [ ] 未复制原文作为模拟评论,只借句式

---

## 搜索输出的合规性

引用真实玩家评论时:

- **引用原文摘要 ≤ 40 字**,不全文复制
- 必须标注 URL 或平台
- 不暴露用户 ID 或个人信息
- 只用于"学习风格",不传播

---

## 不做什么

- **不做**:中性设计评审(本 skill 只关心负面情绪)
- **不做**:正面舆情预测(本 skill 只关心负面)
- **不做**:真实玩家 ID 生成(除非用户明确要)
- **不做**:在 pre_launch 模式下伪造搜索结果
- **不做**:在 launched 模式下跳过搜索直接凭空编(除非 Step 1.2 选"不搜")
