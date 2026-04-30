# 关卡设计原则 · game-design skill 内部引用

> 本文件总结《The Art of Game Design》(Jesse Schell)和《Level Up!》(Scott Rogers)
> 等经典游戏设计书的核心原则,**翻译成 LEVEL / FIXED_CAM 模式 MVP 原型可直接执行的清单**。
> UI 模式仅适用其中一部分(主要是反馈与可供性)。
>
> 这些是写给 LevelPlayer / main 场景 / HUD 的 design contract,不是空泛理论。

---

## 一、Schell 的 Tenth-of-a-Second Rule(十分之一秒规则)

> "Response to button pushes should be within 1/10 of a second."(Schell, AoGD §15)

**实操**:
- 玩家按键 → 视觉/听觉反馈必须在 **100ms 内**到达
- LevelPlayer 用 `_physics_process(delta)` (60fps = 16ms/帧) 处理输入,远低于 100ms ✅
- HUD 的 `show_hint()` 用 Tween 0.25s 渐入 — **过界**,但因为 pack 柔和基调,允许首帧 ≤ 50ms 的颜色变化提示

**自检**:玩家按 W → 角色立即开始移动,无明显 lag。如果超过 100ms,优先级:输入处理 > 物理 > 渲染。

---

## 二、Schell 的 Juiciness(微动作大反馈)

> 一个小输入引发**多层叠加的反馈**(视觉 + 听觉 + 触觉 + 数值)。

**LEVEL 模式必备 Juicy 反馈**(通用模板,具体动作由 system-spec 填充):

| 玩家动作 | 必须有的反馈层 |
|---------|--------------|
| 按某键切换装备/道具 | ① 显示 Label 文字变化 ② show_hint 柔色提示 ③ `[OUTFIT:equipped]` print ④ (Alpha) 切换粒子飞起 |
| 长按 Space + 穿载关键能力道具 | ① 玩家物理参数切换(若 glide 类:重力变小)② show_hint("反应来了~")③ FOV 微扩大 ④ `[STATE:F-XXX:OLD->NEW]` print ⑤ (Alpha) 展开粒子 |
| 长按 Space + 没穿 | ① show_hint("先准备好 XX 吧~")② `[GRACEFUL:F-XXX:no_outfit]` print ③ 玩家继续自由下落,**不阻塞、不振动**(柔和失败) |
| 落地/达成 | ① 玩家姿态(MVP 简化:物理归位)② `[F-XXX:event=landing]` ③ HUD 数值滚动 ④ (Alpha) 光晕粒子 + 新物件生成 |

**反 Juicy 红线**(若 pack 声明柔和基调):屏幕震动 / 红色伤害特效 / 高频声音轰鸣 — **不允许**。柔和 pack 的 Juicy 是"加层"而非"加重",粒子/音效/UI 多层柔和叠加。

---

## 三、Player-Centric Design(以玩家为中心)

> "The most important skill for a game designer is listening — to Team, Audience, Game, Client, and Self."(Schell)

**实操到 MVP**:
- HUD 底部 ControlsLabel 必有(玩家**总能看到**操作说明)
- capability_check 在玩家装备变化时立即广播,UI 实时同步(避免"玩家不知道现在能不能做某事")
- 任何"失败"路径都要给**柔色文字提示**(柔和失败 + show_soft_hint)— 不能让玩家瞎猜为什么失败

**反例**:玩家长按 Space 没反应,既无声音也无文字提示 → 玩家会以为是 bug。**修法**:钩子拒绝时立即 `show_hint("先准备好 XX 吧~")`。

---

## 四、Affordance · 可供性(Rogers / Totten)

> 物体的视觉外观应该暗示玩家能对它做什么。

**占位调色板的 Affordance 语言**(颜色由 pack.visual-vocabulary.md 定义,下列为示例语义映射):

| 颜色槽位 | 暗示 | 占位用途 |
|---------|------|---------|
| `--color-primary`(主色) | "这是你 / 你能控制的" | 玩家方块 / 主操作按钮 |
| `--color-accent`(重点) | "这是地点 / 关键点 / 重要物" | 目标锚点 / 可点击 NPC / 交互高亮 |
| `--color-highlight`(奖励) | "这是奖励 / 收集物 / 目标" | 收集物 / 完成提示 |
| `--color-neutral`(背景) | "中性背景 / 不是目标" | 地面 / 卡片底 / 大块墙体 |
| `--color-secondary`(气氛) | "气氛区域,可能有秘密" | 阴影 / 室内深处 / 特殊区 |

**实操**:玩家走进场景看到 5 根**重点色柱子**,不需要文字提示就知道"那应该是值得去的地方"。

---

## 五、Sightlines · 视线引导(Rogers)

> 用环境构图把玩家的视线导向下一个目标,不靠文字 / 任务标记。

**MVP 占位场景的 Sightline 检查**:

- 玩家初始位置 (0, 1, 0),正前方 (-Z 方向)是什么?— 不能空,该有至少 1 个重点色锚点(例:A005 在 (7, 3, 7),斜前方可见)
- 5 锚点不能围成完美圆形(玩家会觉得"被框住"),应该疏密有致
- 高位锚点(6m)应该在天际线轮廓上**一眼就能看到**(✅ 当前天空 vs 重点色对比足够)

**实施清单**(Step 5 占位场景必查):
- [ ] 玩家初始视野前 90° 扇形内至少有 1 个重点色物体(下一个目标暗示)
- [ ] 高位锚点在天空背景下轮廓清晰(色对比 ≥ 0.3)
- [ ] 没有"死角"区域(场景里某个区域玩家走过去什么都没有)

---

## 六、Pacing · 节奏(Rogers / Schell)

> 紧张 ↔ 放松,新机制 ↔ 熟悉机制,激烈 ↔ 静默,交替进行。

**若 pack 基调为柔和,Pacing 是"柔和起伏",不是"紧张-高潮"**:

| Beat | 玩家在做什么 | MVP 实现 |
|------|------------|---------|
| 静默(开局) | 站在地面,看周围锚点 | 默认开局玩家未穿关键装备,慢慢走逛 |
| 第一次惊喜 | 装备后,被告知"长按试试" | 主操作按钮旁加 hint "试试长按 Space" |
| 第一次触发 | 站到锚点边长按,反应起来 | 启动有 hint "反应来了~" + FOV 微变 |
| 静默(使用中) | N 秒柔和体验,只听环境音 | 过程中 HUD 隐藏(只留必要 hint) |
| 落地仪式 | 1.5s 锁镜头看周围 | 结束时镜头柔和拉远(MVP 简化:仅 Tween HUD) |
| 静默(结果) | 看到新物件、奖励数值到账 | HUD 数字滚动 + show_hint |

**反 Pacing**:不要每 5 秒一个新机制 / 一个新提示。柔和 pack 节奏是"小高潮 → 长静默 → 小高潮"。

---

## 七、Tutorialize Before Challenge · 先教再考(Rogers)

> 引入新机制时,先在低风险场景教会玩家,再在高风险场景考它。

**MVP 应用**:

- HUD 底部 ControlsLabel 始终可见 — 等于"被动 tutorial",不打断
- 玩家第一次穿装备时 → show_hint("装备好了 · 试试长按空格") — 主动 hint
- 玩家第一次进入锚点 5m 内 → show_hint("从这里试试") — 上下文 tutorial
- **不该有的**:开局弹"教程对话框",阻塞玩家自由探索

---

## 八、Verticality · 垂直性(Totten / Rogers)

> 关卡空间不是 2D 平面,Y 轴的"上下"是设计利器。

**MVP 应用**:

- 锚点高度 = 6m,**远高于玩家**(2m)— 玩家必须找路爬上去(MVP 阶段简化:可跳上去 / 后续用能力从其他高处过来)
- 奖励提示放在 6.5m(锚点顶 + 0.5m) — 视觉上"漂浮在锚点上方",暗示"移动过来才能拿"
- 地面 + 锚点 = 两个垂直层。Alpha 阶段加飘浮岛(15-25m),进一步分层
- **垂直 = 探索奖励**:站得越高,看得越远,该有 sightline 的远景奖励

---

## 九、Foreshadowing & Breadcrumbs · 预示与面包屑(Totten)

> 远处看到的东西,后来玩家应该能去到 + 沿途有奖励诱导。

**MVP 应用**:

- 玩家第一次站在地面看锚点 → 锚点是"远处看到的"
- 玩家到达高位点 → 实现"远处的 → 现在站在上面"的闭环
- 锚点周围生成奖励概率 15% → "面包屑"奖励路线
- **MVP 阶段够了**;Alpha 加飘浮岛 + 散落物件 + NPC,丰富 breadcrumbs

---

## 十、MDA / 8 Kinds of Fun(Mark LeBlanc · Schell §6)

> Sensation / Fantasy / Narrative / Challenge / Fellowship / Discovery / Expression / Submission

**Fun 权重由 pack.framework.md 的 `fun_profile` 字段声明**。示例(柔和探索 pack):

| Fun 种类 | 该 pack 权重 | MVP 实现 |
|---------|------------|---------|
| Sensation 感官 | **高** | 镜头 / FOV / 视觉 / 环境音 |
| Fantasy 幻想 | **高** | pack 设定的世界观 |
| Discovery 发现 | **高** | N 锚点 + 隐藏收集物 |
| Expression 表达 | 中 | 拍照 / 分享模式 |
| Narrative 叙事 | 中 | 短任务 |
| Challenge 挑战 | **低** | 主机制不是技能挑战,是体验 |
| Fellowship 社交 | 低 | MVP 单人 |
| Submission 沉浸 | 中 | 低惩罚,玩家放空 |

**反面**:不要把柔和 pack 的主机制做成"挑战 + 计时 + 失败 retry"——那违反 Sensation/Discovery 主导的 fun 定位,违反柔和失败契约。

---

## 十一、Iteration · 迭代(Schell · The Rule of the Loop)

> "The more times you test and improve your design, the better your game will be."

**Iron Rule(SKILL.md §1)就是这条原则**:Open → Run → Read Output → Verify → Fix → Deliver。每轮迭代 < 30 分钟,跑 ≥ 3 轮再交付。

**MVP 阶段触发迭代的信号**:
- 玩家(自己)试玩 30s 后说"我不知道下一步该干啥" → tutorial 缺
- 玩家长按 Space 后没反馈 → Juicy 缺
- 玩家走到锚点没注意到 → Sightline 缺
- 玩家觉得"体验不爽" → 物理参数调

---

## 十二、自检清单(LEVEL 模式必过)

- [ ] **十分之一秒**:WASD / Space / 鼠标视角响应 < 100ms
- [ ] **Juicy**:切装备引发 ≥ 3 层反馈(Label + hint + print)
- [ ] **Affordance**:pack 三色按用途分配,不混
- [ ] **Sightline**:玩家初始视野前 90° 至少有 1 个目标暗示
- [ ] **Tutorialize**:HUD 底部 ControlsLabel 始终可见,首次动作时 show_hint
- [ ] **Verticality**:至少 1 个锚点显著高于玩家(≥ 5x)
- [ ] **Foreshadowing**:玩家初始位置能看到至少 1 个高位目标
- [ ] **柔和失败 Pacing**(若 pack 启用):无失败 retry,无计时压力,无惩罚弹窗
- [ ] **Fun 定位**:符合 pack.framework.md#fun_profile(若柔和探索:Sensation+Discovery+Fantasy 主导)
- [ ] **Iteration**:跑了至少 3 轮 fix-test-fix

---

## 参考来源

- Jesse Schell, *The Art of Game Design: A Book of Lenses* (2014/2019), [Notes by Lex 摘要](https://notesbylex.com/the-art-of-game-design-a-book-of-lenses-2nd-edition-by-jesse-schell)
- Scott Rogers, *Level Up! The Guide to Great Video Game Design* (3rd Ed.), [Wiley](https://www.wiley.com/en-us/Level+Up!+The+Guide+to+Great+Video+Game+Design,+3rd+Edition-p-9781394298761)
- Christopher Totten, *An Architectural Approach to Level Design*(Affordance / Verticality / Breadcrumbs 概念)
- Mark LeBlanc, *MDA Framework / 8 Kinds of Fun*([gamedesigning.org 摘要](https://gamedesigning.org/gaming/the-art-of-game-design/))
- [Game Studies Wiki — The Art of Game Design](https://game-studies.fandom.com/wiki/The_Art_of_Game_Design:_A_Book_of_Lenses)
