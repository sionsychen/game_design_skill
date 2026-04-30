# 通用游戏设计原则 · game-design skill 内部引用

> **来源**:Schell《The Art of Game Design》+ Rogers《Level Up!》+ Salen/Zimmerman《Rules of Play》
> + LeBlanc《MDA / 8 Kinds of Fun》+ ikamei/GameMechanic 中文知识图谱
> + 《游戏设计的 100 个原理》(中译本) + Adams/Dormans《Game Mechanics》
>
> 本文件**不重复 [level-design-principles.md](level-design-principles.md)**(那份专做 LEVEL/FIXED_CAM 模式)。
> 这份覆盖**通用 game design 原则**,适用于所有模式的 MVP 设计。

---

## 一、核心循环(Core Loop)硬约束

> ikamei + Schell:游戏由一系列**动词**构成。核心循环必须易理解、易操作、有趣、有直接反馈、可组合、可扩展。
> **核心循环有缺陷 → 几乎无法靠其他元素补救。**

### UX verb list ↔ 核心循环对应

**UX verb list 由 pack 定义**(见 `pack.framework.md#ux_verb_list`)。不同题材的 verb list 不同。示例模板(以 pack 为准):

| verb 类别主导 | 玩家动词序列 | 反馈层 | 循环时长 |
|-------------|------------|------|---------|
| UI 类(选择/展示) | 选 → 确认 → 反馈 → 收藏 | UI 高亮 + 动效 + 音效 + 数值变化 | 1-3 分钟 |
| 收集/抽取类 | 看图鉴 → 缺哪 → 抽/获取 → 入库 | 演出 + 卡片浮起 + 图鉴格亮 + 数值 | 30 秒-2 分钟 |
| 探索类(LEVEL 模式) | 走 → 看到 → 移动 → 收集 → 解锁 | 镜头 + 环境音 + 落点 + UI 数值 | 1-3 分钟 |
| 成长/长线类 | 看进度 → 选投资 → 推进 → 解锁 | 数值滚动 + 解锁 toast + 新功能可见 | 跨多次会话 |

**自检**(SKILL.md §6 Step 7 后):闭眼写出本系统玩家的 5 个核心动词,能写出来 = 核心循环清晰;写不出 = 设计还没定型。

---

## 二、心流量化 + 动态难度调整

> 《心流》Csikszentmihalyi 三阶段:入门 → 练习 → 心流。
> 挑战过高 → 挫败;过低 → 无聊。

**pack 可声明玩法不靠"挑战"驱动心流**(由 pack.framework.md 的 `challenge_vs_aesthetic` 字段决定)。若 pack 为"审美/探索/收集驱动":

- 不做隐性动态难度(秘密调敌血)
- 改做的"动态":
  - 稀有收集物出现概率随玩家近期发现率自动微调(玩家好运 → 概率降;玩家长时无收 → 概率升)
  - 解锁难度根据参与天数滑动
  - 评分阈值初期偏低,让玩家先尝甜头

---

## 三、Min/Max 与玩家自由

> 100 原理 #4:玩家会"最优化"任何可量化的系统。

**应对方案**(按 pack 强度从低到高):

1. **预设值方案**:阶段性能力固定,无加点空间(MVP 推荐)
2. **属性互联方案**:道具 A 偏 verb-X + 道具 B 偏 verb-Y → 玩家必须切换情境(Alpha 推荐)
3. **主题强调**:道具数值不影响通关,只影响"美学/风格评分"(Beta)

MVP 阶段走 #1(简单)+ 柔和失败(无惩罚)防止 min/max 玩家过度焦虑。

---

## 四、解谜结构(Puzzles + Boxes + Locks)

> ikamei:解谜的通用框架是 Puzzles(谜题) + Boxes(可解空间) + Locks(钥匙锁机制)。

**换装钩子玩法的 P-B-L 映射**(pack 若启用换装钩子):

- **Puzzles**:玩家在目标点 → "怎么触发某机制?"
- **Boxes**:N 个独立解点
- **Locks**:某些解点需要道具/装备 A,有些需要 B → 道具即钥匙

**MVP 简化**:所有解点都用同一把钥匙,一致性好,Alpha 再加分支。

---

## 五、伏笔解锁(Mechanical Foreshadowing)

> ikamei:用前置场景预示未来机制 / 道具 — 玩家"看见但还不能用",激活时给愉悦感。

**应用示例**:

- 玩家在开场就**看到**某高位地标(远景),但不能到达
- 完成某前置任务后才**能解锁**关键能力 → 第一次到达 → 第一次体验
- 这个"看见 → 解锁 → 体验"的弧线 = Mechanical Foreshadowing

**实施**:Step 5 占位场景**远处放至少 1 个高位目标**(MVP 用 6m 地标),玩家初见时无法到达 → 能力解锁后能到达。

---

## 六、Fitts 定律(UI 操作)

> 移动时间 ∝ 距离;反比于目标尺寸。**高频操作元素应大且近。**

**MVP HUD 应用**:

- 主操作按钮在 TopBar(高频),字号 18pt,可点击区域 ≥ 44×44
- CenterHint 居中(玩家自然焦点),无需点击
- ControlsLabel 在底部(辅助参考,允许小)

**反例**:把高频按钮放屏幕右下角 20×20px → 玩家找不到 + 难点中。

---

## 七、Hick 定律(决策优化)

> 选项越多,决策时间对数增长。**最优 3-6 选项。**

**MVP UI 应用**:

- 视角预设 **3** 个(俯拍 / 平视 / 特写) ✅
- 方向定稿:**3** 方向(A/B/C) ✅
- 反例:扔玩家 20 件道具一次性选 — 改成类别 tab(每页 ≤ 6)

**MVP HUD 检查**:玩家任意一屏可见的可点击 UI ≤ 6 个。

---

## 八、加倍/减半平衡法

> 100 原理:把核心变量 ×2 或 ×0.5,快速暴露平衡问题。

**MVP 调参流程**(示例:某持续时间参数):

1. 起始:`max_seconds = 30`
2. 加倍:试 60s — 玩家觉得"太长了无聊"?
3. 减半:试 15s — 玩家觉得"还没爽就结束"?
4. 锁定中间值:30s 接近 ok,微调 ±5s

**Iron Rule(Schell · Rule of the Loop)**:每改一个参数,跑一次 self-test,记数据,反复迭代。

---

## 九、3 支柱原则

> 100 原理:任何项目定义 3 个核心支柱,合并成 1 句话。

**MVP 3 支柱模板**(由 pack + 方向定稿填充):

1. **核心钩子**(主机制 = 玩家能力关联)
2. **柔和反馈风格**(无惩罚 + 环境音 + 柔和视觉)
3. **探索 / 表达维度**(垂直性 + sightline / 表达 + 分享)

合并一句话的示例:**"穿上一件东西,去看看新地方。"**/ **"挑一个组合,拍下想给别人看的样子。"**

每次 implementation 决策都问:"这个改动对 3 支柱中的哪个起作用?如果都不,大概率是杂念,删除。"

---

## 十、快速 / 廉价 / 高质三角

> 三角形只能选两边。

**MVP 选 "快速 + 廉价"**(质量妥协,所以是"白盒"):

- 快速:Iron Rule 每次循环 < 30 分钟
- 廉价:占位几何 / CSS,无真实美术
- 质量牺牲:不做最终视觉,不做多端,不做生产级性能

**承诺**:不要用 MVP 验视觉或多端一致性 — 只验**机制可玩性**。

---

## 十一、80/20 法则

> 玩家 80% 时间用 20% 功能。

**应用示例**:

- 80% 时间:核心动作循环
- 20% 时间:图鉴 / 切装备 / 调参数

**MVP 优先级 P0** = 核心循环;**P1** = 次要循环;**P2** = 图鉴 / 数据看板。

**反例**:花 50% 工时做后期滤镜(20% 玩家用)→ 错置投入。

---

## 十二、环境叙事(优于过场动画)

> ikamei:用环境元素传达叙事,避免过场打断。

**应用示例**:

- 场景顶端放一个"被遗忘的旧道具" → 不需对话,玩家自然好奇
- 关键点周围散落相关小物件 → 暗示"这里曾经发生过什么"
- HUD ControlsLabel 在底部 → 玩家始终知道操作,无需停下问

**实施**:Step 5 占位场景至少留 1 个**故事物件**,Alpha 加完整 prop。

---

## 十三、注意力管理(7-10 分钟)

> 100 原理:人类注意力极限 7-10 分钟。

**Pacing 应用**:

- 每 7-10 分钟,玩家应看到 **1 个新东西**(新地标 / 新道具预告 / 新故事 prop)
- MVP 解锁节奏:第 0/3/6/10/15 分钟各 1 个
- HUD show_hint 出现频率 ≤ 每分钟 1 次(避免疲劳)

**社交向 / 抽卡向核心循环**:压缩到 1-2 分钟。

---

## 十四、测试方法速查

> ikamei + 100 原理:不同测试方法应对不同问题。

| 方法 | MVP 适用 |
|------|--------------|
| 纸上原型 | 印象案阶段(Phase 1)就用 |
| **白盒测试** | **本 skill 的 self-test 协议**(`[STATE:` `[OUTFIT:` 等 print 行验证) |
| Kleenex 测试(每人只用一次)| Alpha 阶段邀请新玩家盲测首次体验 |
| 黑盒测试 | Beta 阶段公测 |
| 负载测试 | 上线前服务端压测 |

**基本归因错误**(100 原理 #80+):测试失败时先假设是**设计**问题,而非用户问题。MVP 跑不通先看 spec → 节点结构 → 脚本逻辑,**别先怪玩家不会玩**。

---

## 十五、MVP 起手位置 · 30 秒触达核心机制

> Schell 的 Lens of Curiosity + Rogers 的 Onboarding Pacing:
> 玩家进入 MVP 应在 30 秒内**直接碰到核心机制**,否则核心机制等于不存在。

**反例**:
- Player 起手在地面 (0, 1, 0),核心机制 = 长按空格使用能力
- 玩家走 30 秒发现:跳跃高度 1.3m 够不到 6m 高点 → 没法上去触发 → "机制坏了"
- 实际机制好的,只是起手位置错。**起手位置错 = 机制等于不存在**

**正例**:
- Player 起手直接放高点 (10, 7.5, 0)
- 玩家进游戏看到自己在高处 → 试着按空格 → 长按 → "反应来了!"
- 核心机制在 5 秒内触达

**实施清单**(LEVEL/FIXED_CAM 模式):
1. 列出本系统的核心机制
2. 问:玩家从起手位置到第一次触达机制需要几秒?
3. > 30 秒 → 改起手位置 / 加传送 / 加引导 NPC 直接送
4. **不要**用"巧妙的 onboarding 引导"代替"近距离起手位置" — 引导都需要时间

**特殊豁免**:
- 抽卡 / 商店等纯 UI 系统:核心机制就是首屏按钮,通常 0 秒触达,不适用
- 故事剧情系统:开场过场动画 = onboarding 一部分,30 秒规则替换为"过场后 30 秒"

**与 [level-design-principles.md](level-design-principles.md) Sightlines 配套**:
- 起手位置不仅近核心机制,还要**看得到**核心机制的目标(高处地标 / 可交互对象 / 第一个关键物)
- "看得到" + "够得着" = 玩家会主动尝试 — 这是 affordance 完整闭环

---

## 十六、Iteration · Rule of the Loop(关键)

> Schell:迭代 N 次比一次性出"完美设计"重要 100 倍。

**本 skill 的 Iron Rule = Rule of the Loop 的具体执行**。MVP 阶段:

1. 跑 → 看 → 修 → 跑 第 1 轮(< 30 分钟)
2. 第 2 轮:玩家(自己)试玩 60 秒,记 3 个不爽点
3. 第 3 轮:针对 3 个不爽点改,再跑
4. 至少 3 轮再交付。**不允许"一次写完不再跑"**。

---

## 参考来源

- Jesse Schell, *The Art of Game Design: A Book of Lenses* — [Game Studies Wiki](https://game-studies.fandom.com/wiki/The_Art_of_Game_Design:_A_Book_of_Lenses)
- Scott Rogers, *Level Up!* — [Wiley](https://www.wiley.com/en-us/Level+Up!+The+Guide+to+Great+Video+Game+Design,+3rd+Edition-p-9781394298761)
- Adams & Dormans, *Game Mechanics: Advanced Game Design*(经济系统 / 正负反馈)
- Salen & Zimmerman, *Rules of Play*
- 《游戏设计的 100 个原理》中译本 — [OrangeViolin Gist 摘录](https://gist.github.com/OrangeViolin/53ad898cdbc8734d8bb5c6a6ddf5cec4)
- ikamei/GameMechanic 中文知识图谱 — [GitHub](https://github.com/ikamei/GameMechanic)
- Csikszentmihalyi, *Flow: The Psychology of Optimal Experience*
- Mark LeBlanc, *MDA Framework / 8 Kinds of Fun*
