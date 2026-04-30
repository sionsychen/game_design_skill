# 园艺模拟器 · 示例 pack

这是一份完整填好的示例 pack,主题为「治愈系阳台园艺模拟器」。
直接复制到自己的项目目录改名,或对照填出你自己的 pack。

```bash
cp -r _shared-examples/example-pack-garden ~/my-pack
# 然后改 my-pack/*.md 里的占位
```

---

## 主题简介

**项目代号**:Tiny Greenhouse  
**类型**:治愈系单人种植 / 装饰沙盒  
**目标平台**:PC + iOS + Android(横屏)  
**预期受众**:25-40 岁,工作压力大、想要小确幸的女性玩家(80%) + 男性玩家(20%)  
**核心情绪**:松弛 / 微秩序 / 专注当下 / 自我表达

---

## 文件清单

| 文件 | 是否填好 | 给哪些 skill 用 |
|---|---|---|
| `framework.md` | ✅ 完整填好 | impression / impression-more / data-points |
| `visual-vocabulary.md` | ✅ 完整填好 | img-prompts / 3js-mvp(派生 palette) |
| `player-segments.md` | ✅ 完整填好 | player-comments |
| `tone.md` | ✅ 完整填好 | md-to-word / 全 skill 文风 |
| `exec-env.md` | ✅ 完整填好(团队规模 5 人独立工作室) | system-spec / numbers / dev-plan / 等 |
| `image-gen.md` | ✅ 完整填好(nano-banana-pro 主,gpt-image-2 备) | prompts-to-img / 3js-mvp |

---

## 怎么验证 pack 可用

### 最快验证(2 分钟)

在 Claude Code 里调:

```
> 用 _shared-examples/example-pack-garden 做"温室扩建"印象案
```

预期产出:1 份 markdown,情绪关键词命中"松弛 / 微秩序 / 专注当下 / 自我表达",评分维度按 framework.md 的 5 个维度打分。

### 完整验证(30 分钟)

跑全工作流:

```
> 用 _shared-examples/example-pack-garden 走完整工作流,主题"温室扩建",终点选 🅑 可执行
```

预期产出:7 份文档(system-spec / numbers / ui-spec / art-brief / qa-cases / data-points / dev-plan)+ 一份 dev-plan 含完整依赖图 + 范围划分。

---

## 这份 pack 的设计选择

- **小团队(5 人)** —— 体现 exec-env 的角色降级矩阵效果(没有数据分析角色 → data-points 降级为"建议埋点")
- **PC + 移动端 + 横屏** —— 触发 ui-spec 的多端考虑
- **HYBRID 模式适合** —— 单主角(玩家自己是花匠)+ 大量 2D HUD(种子/工具/温度湿度) → 3js-mvp 的 HYBRID 模式默认值
- **不做战斗 / 不做对抗** —— framework.md 风险信号明确禁掉,避免 AI 带偏方向
- **柔色 pastel + 木纹 + 玻璃** —— visual-vocabulary 提供完整调色板和材质语言,3js-mvp 直接派生

---

## 与 blank-pack 的关系

`blank-pack/` 是空白模板,所有字段都是占位符 `{...}`。
`example-pack-garden/` 是这个空白模板的一份**已填好实例**,展示"填好后大概长什么样"。

新人看 blank-pack 不知道怎么填 → 先看 example-pack-garden 的填法 → 再回 blank-pack 改自己的。
