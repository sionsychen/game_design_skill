# Palette from Visual Pack

如何从 `pack.visual-vocabulary.md` 读取视觉词表,派生出 Three.js 材质、灯光、雾参数,以及 DOM 层 CSS 变量。**pack 是唯一颜色来源**,本 skill 不内置任何品牌色。

---

## 一、Pack 视觉词表字段约定

`pack.visual-vocabulary.md` 必须至少包含以下字段:

```yaml
material_palette:         # 4-8 个 hex,用于 3D 材质 + 2D UI 双层
  - "#FFB7C5"             # primary(玩家/主操作)
  - "#F5D5A0"             # accent(地点/锚点/交互高亮)
  - "#A8E6CF"             # highlight(奖励/收集物)
  - "#FFF8E7"             # neutral_bg(场景底色,非纯白)
  - "#5A4A6A"             # text(深色,非纯黑)
  - "#9B8AAB"             # text_soft
  - "#E8B5C2"             # warn(柔色警示,非红色)

fog_color: "#FFF0E0"      # 可选。缺省用 neutral_bg
scene_background: "#FFF8E7"   # 可选。缺省用 neutral_bg
tone_mapping: "linear"    # linear / aces。柔色 pack 用 linear
exposure: 0.78            # 0.75 – 0.85 柔色安全区

icon_style_keywords:      # 供 icon-prompt-guide.md 使用,不影响几何
  - "kawaii"
  - "soft pastel"
  - "gold trim"
```

**检测原则**:
- `material_palette` **必填**(下面的映射全靠它)
- 其他字段缺省时使用本文件的 fallback 规则

---

## 二、映射到 CSS Variables

读出 `material_palette` 后,写入 `styles.css` 的 `:root`:

```css
:root {
  --color-primary:   #FFB7C5;   /* material_palette[0] */
  --color-accent:    #F5D5A0;   /* material_palette[1] */
  --color-highlight: #A8E6CF;   /* material_palette[2] */
  --color-neutral:   #FFF8E7;   /* material_palette[3] */
  --color-text:      #5A4A6A;   /* material_palette[4] */
  --color-text-soft: #9B8AAB;   /* material_palette[5] */
  --color-warn:      #E8B5C2;   /* material_palette[6] */
  --color-shadow:    rgba(180, 140, 160, 0.18);   /* 从 primary 派生 */
}
```

**派生规则**(pack 只给 ≤ 6 色时):
- `--color-shadow` = `primary` 的 RGB × 0.7 + alpha 0.18
- `--color-text-soft` = `text` 的 RGB + 50 lumen
- UI 组件类(`.btn-main` `.panel` `.card` `.bar` `.toast`)一律只用 `var(--color-*)`,**不写死 hex**

---

## 三、映射到 Three.js 材质

```js
import palette from "./palette-from-pack.json";  // 由 skill 在构建时从 pack 派生

const matPrimary   = new THREE.MeshStandardMaterial({ color: palette.primary,   roughness: 0.7 });
const matAccent    = new THREE.MeshStandardMaterial({ color: palette.accent,    roughness: 0.5 });
const matHighlight = new THREE.MeshStandardMaterial({ color: palette.highlight, roughness: 0.6 });
const matGround    = new THREE.MeshPhysicalMaterial({ color: palette.neutral,   roughness: 0.85 });
```

**语义映射**(与 level-design-principles.md Affordance 一致):

| 语义 | Three.js 用途 |
|------|-------------|
| `primary`   | 玩家角色方块 / 主操作按钮 3D |
| `accent`    | 锚点柱 / 可点击 NPC / 交互高亮 |
| `highlight` | 收集物 / 奖励 prop |
| `neutral`   | 地面 / 大块墙体 |
| `text`      | 只在 3D Sprite 文字 / Label3D 使用 |
| `warn`      | 错误态 UI 3D 元素(罕见) |

---

## 四、映射到 scene.background + Fog

```js
scene.background = new THREE.Color(palette.scene_background ?? palette.neutral);

if (needFog) {
  scene.fog = new THREE.Fog(
    palette.fog_color ?? palette.neutral,
    fogNear,   // > 典型相机到地距离
    fogFar     // ≥ 2× 可玩区半径
  );
}

// tone mapping 基线(见 threejs-pitfalls.md §1)
renderer.toneMapping = palette.tone_mapping === "aces"
  ? THREE.ACESFilmicToneMapping
  : THREE.LinearToneMapping;
renderer.toneMappingExposure = palette.exposure ?? 0.78;
renderer.outputColorSpace = THREE.SRGBColorSpace;
```

**注意**:
- Three.js r150+ 默认 `outputColorSpace = LinearSRGB`,**必须**显式设 `SRGBColorSpace`,不然柔色发灰
- fog 色和地面色要 ≥ 0.15 通道差,不然雾吃地面

---

## 五、Fallback:pack 无 palette 怎么办

如果 pack 完全缺失 `material_palette` 字段:

1. **Step 2 向用户问一次** — "pack 未声明调色板,MVP 用 grey-scale + 一个品牌强调色,请给一个 accent hex 或选跳过用默认灰"
2. 用户选"跳过" → 用下面的 fallback:
   ```
   primary:   #888888
   accent:    #4A90E2   (默认品牌蓝)
   highlight: #F5A623
   neutral:   #F4F4F4
   text:      #333333
   text_soft: #888888
   warn:      #D0021B
   ```
3. 用户给一个 hex → accent 用该色,其余保持灰阶
4. **不要**静默用默认粉金薄荷 — 那是 pack 未声明时的**错误**行为

---

## 六、与 icon_style_keywords 的关系

`material_palette` 只管**几何 + CSS 块级填色**。`icon_style_keywords`(如 `kawaii` `soft pastel` `gold trim`)给 [icon-prompt-guide.md](icon-prompt-guide.md) 拼生图 prompt(实际生图 skill 由 `pack.image-gen.primary.skill_name` 路由,默认 nano-banana-pro)。两者**不交叉**:

- 几何 / 按钮底色:走 `material_palette`
- PNG 图标风格:走 `icon_style_keywords`
- 结果一致性由 pack 同作者保证(palette 里的粉 vs keywords 里的 "pastel pink")

---

## 七、Print 协议

**palette 应用自检**:每应用一色,打一行 console.log:

```
[PALETTE:primary:#FFB7C5]
[PALETTE:accent:#F5D5A0]
[PALETTE:highlight:#A8E6CF]
[PALETTE:neutral:#FFF8E7]
[PALETTE:source:pack.visual-vocabulary.md]
```

self-test 期望 ≥ 3 条不同 `[PALETTE:]`(**至少** material_palette 前 3 色都真的用到了,说明派生有效)。

---

## 八、自检清单

- [ ] `styles.css :root` 只用 `var(--color-*)`,无写死 hex
- [ ] Three.js 材质颜色从 `palette-from-pack.json` 读,无内联 `0xFFB7C5` 常量
- [ ] `scene.background` 不是 `#FFFFFF`,`text` 不是 `#000000`(pack 红线)
- [ ] `renderer.outputColorSpace = SRGBColorSpace` 已设
- [ ] `[PALETTE:]` console 行 ≥ 3 条,且 hex 匹配 pack
- [ ] 如果 pack 无 palette,Step 2 用户确认过 fallback 选择
