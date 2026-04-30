# 视觉语汇 · Tiny Greenhouse

---

## 一、核心关键词(每个 prompt 必出现)

每张图的 prompt 必须包含:

- **中文锚点**:`治愈系阳台园艺风格、柔光、木纹、玻璃温室`
- **英文锚点**:
  - `cozy greenhouse aesthetic`
  - `inspired by Studio Ghibli + IKEA catalog + Pantone 2024 Peach Fuzz`
- **以下关键词出现 ≥ 3 个**:
  - `soft pastel`
  - `warm afternoon light`
  - `wooden texture`
  - `glass conservatory`
  - `terra cotta`
  - `botanical illustration`
  - `intimate macro shot`

---

## 二、配色系统

| 色位 | 基准色 | 家族范围 | 使用场景 |
|------|--------|---------|---------|
| **奶油白(主背景)** | `#FFF8F0` | `#FFFBF5` – `#F2EAD8` | 花房墙面 / 大面积背景 / 卡片底色 |
| **嫩绿(植物主色)** | `#A8C997` | `#8FB87E` – `#C4DBA8` | 叶子 / 茎 / "新生"反馈高亮 |
| **桃粉(强调点缀)** | `#F5C6A5` | `#EBB48F` – `#F9D6BC` | 花朵 / 主操作按钮 / 玩家积极反馈 |
| **木棕(边框/结构)** | `#A88463` | `#8E6E4D` – `#C29C7C` | 花盆边框 / 货架结构 / 标题分隔线 |
| **玻璃灰蓝(可选)** | `#C5D4D8` | `#A9BCC1` – `#D9E5E8` | 温室玻璃反光 / 水滴 / 雨天背景 |

**严禁使用**:

- **纯白 #FFFFFF**(必定 bloom 泛白,失去温度)
- **纯黑 #000000**(打破柔光感)
- **饱和红 / 警告橙**(违反"松弛")
- **饱和蓝紫**(冷调,违反整体暖色 DNA)

---

## 三、材质语言

| 意图 | 描述关键词 | 反面示例 |
|------|---------|---------|
| **温室结构** | wooden frame / aged copper joints / frosted glass | metal industrial / chrome / plastic |
| **植物本体** | velvety leaf / dewdrop highlight / soft chlorophyll glow | shiny waxy plastic plant |
| **花盆 / 工具** | terra cotta / unglazed ceramic / hand-thrown | mass-produced shiny ceramic |
| **UI 卡片** | soft paper / cream watercolor wash / warm shadow | glossy gradient / glass morphism |

---

## 四、构图 / 光影原则

1. **黄昏 / 清晨柔光优先**,正午硬光最少
2. **景深浅** —— 主体清晰、背景柔焦,让眼睛"歇下来"
3. **暖色 + 一抹冷色**(玻璃灰蓝)做对比,避免画面闷
4. **构图留白 ≥ 30%**,不要塞满
5. **微距视角偏多** —— 蹲下来看花的视角,而不是俯视全场
6. **避免规则对称** —— 一切对称构图都给一点偏移,符合手作感

---

## 五、UI 组件视觉

| 组件 | 描述 |
|------|------|
| 按钮 | 圆角矩形(8px),桃粉底,浅米白边 1px,按下时下沉 2px + 浅阴影 |
| 面板 | 半透明奶油白(opacity 0.92)+ 1px 木棕边 + 4px 软阴影 |
| 图标 | 手绘扁平,圆润边角,描边 1.5px,主色叶绿 / 桃粉二选一 |
| 标题条 | 木棕色细横条 + 装饰性叶子图案左右两端 |
| 选项卡 | 选中态:桃粉底色 + 凸起;未选中:奶油白底 + 木棕字 |
| 进度条 | 嫩绿色填充,圆角末端,动效是水滴生长式涌现 |
| 弹窗 | 中央对齐,温室玻璃感背景模糊,木棕边框,顶部一片小叶子装饰 |

---

## 六、四段式 prompt 模板

```
[Style]   cozy greenhouse aesthetic, soft pastel, warm afternoon light, inspired by Studio Ghibli,
[Subject] {场景或主体描述},
[Material] terra cotta pot, velvety leaf, frosted glass panel,
[Layout/Light] shallow depth of field, golden hour side light, 30% empty space at top
```

### 模板示例 A — 场景图

```
cozy greenhouse aesthetic, soft pastel, warm afternoon light, inspired by Studio Ghibli + IKEA catalog,
a small wooden corner with three terra cotta pots, a half-empty watering can, late spring,
velvety leaf, dewdrop highlight, aged copper window joints, frosted glass behind,
shallow depth of field, golden hour side light from upper-left, 30% empty space at top, subtle film grain
```

### 模板示例 B — UI 图

```
cozy greenhouse aesthetic, cream watercolor UI panel, hand-drawn flat icons, soft pastel,
a planting seed selection screen with 6 seed cards in a 2x3 grid,
soft paper texture panel, terra cotta accent border, peach buttons rounded corners,
warm shadow, 16:9 horizontal, no text yet, layout only
```

### 模板示例 C — 角色定格

```
cozy greenhouse aesthetic, soft pastel, warm afternoon light,
a young gardener (genderless, simple silhouette) crouching to inspect a tiny sprout in their hand,
velvety leaf, terra cotta pot, sunlight through frosted glass behind,
shallow depth of field, intimate macro shot, soft warm bokeh background
```

---

## 七、负面词(negative prompts)

项目绝对要避开的风格:

- `cyberpunk / neon`
- `combat / weapon / sword / armor`
- `dark / horror / gothic`
- `glossy plastic / chrome / hyper-realistic`
- `red warning sign / alert UI`
- `cluttered / chaotic / busy composition`

---

## 八、UI 母版规则

1. **总体气质**:奶油白主调 + 嫩绿 + 桃粉点缀,温室柔光氛围,手绘扁平 UI
2. **颜色体系**:主色奶油白 / 辅色嫩绿 / 强调桃粉(见第二节)
3. **材质语言**:soft paper / cream watercolor wash / warm shadow / 木棕边框
4. **组件语言**:圆角 8px 按钮、半透明面板、手绘图标、水滴式进度条
5. **字体**:无衬线 + 中文圆体,字重 400/600,行距 1.6
6. **装饰母题**:小叶子图标、藤蔓边角、水滴
7. **文字语言**:中文(主)+ 英文标签
8. **主风格归属页**:种植主页(花盆 + 植物)的视觉氛围

UI prompt 固定句式:

- **句 1**:沿用「Tiny Greenhouse 温室主」的统一界面视觉系统,保持奶油白/嫩绿/桃粉、cream paper 材质、
  圆角按钮、藤蔓装饰一致,所有可读文字均为中文
- **句 2**:当前页面为 {页面类型},核心功能是 {本页功能},界面重点展示
  {独有信息},角色与场景以 {叠层方式} 呈现

---

## 九、原型 skill 字段

### icon_style_keywords

```yaml
icon_style_keywords:
  - "soft pastel"
  - "hand-drawn flat"
  - "rounded edges"
  - "warm gradient"
  - "transparent background"
  - "game UI asset"
```

### material_palette

```yaml
material_palette:
  primary:    "#F5C6A5"  # 桃粉,UI 强调 + 主操作按钮
  accent:     "#A8C997"  # 嫩绿,植物 / 反馈高亮
  highlight:  "#FFE5C7"  # 浅杏,稀少 / 节日元素
  shadow:     "#A88463"  # 木棕,边框 / 阴影
  neutral_bg: "#FFF8F0"  # 奶油白,大面积背景
  text_main:  "#3D2E20"  # 深咖,主文字
  text_soft:  "#7A6552"  # 浅咖,次要文字
```
