# Palette from Visual Pack

How to read the visual vocabulary from `pack.visual-vocabulary.md`, then derive Three.js materials, lighting, fog parameters, and DOM-layer CSS variables from it. **The pack is the sole source of colour** — this skill does not bundle any brand colours of its own.

---

## 1. Visual Vocabulary Field Conventions

`pack.visual-vocabulary.md` must contain at least the following fields:

```yaml
material_palette:         # 4–8 hex values for both 3D materials and 2D UI
  - "#FFB7C5"             # primary (player / main action)
  - "#F5D5A0"             # accent (landmark / anchor / interactive highlight)
  - "#A8E6CF"             # highlight (reward / collectible)
  - "#FFF8E7"             # neutral_bg (scene base colour — not pure white)
  - "#5A4A6A"             # text (dark — not pure black)
  - "#9B8AAB"             # text_soft
  - "#E8B5C2"             # warn (soft-colour warning — not red)

fog_color: "#FFF0E0"      # optional; falls back to neutral_bg
scene_background: "#FFF8E7"   # optional; falls back to neutral_bg
tone_mapping: "linear"    # linear / aces. Use linear for soft-colour packs
exposure: 0.78            # safe zone for soft-colour packs: 0.75 – 0.85

icon_style_keywords:      # used by icon-prompt-guide.md; does not affect geometry
  - "kawaii"
  - "soft pastel"
  - "gold trim"
```

**Detection rules**:
- `material_palette` is **required** (all mappings below depend on it)
- Missing optional fields fall back to the rules defined in this file

---

## 2. Mapping to CSS Variables

After reading `material_palette`, write the values into `:root` in `styles.css`:

```css
:root {
  --color-primary:   #FFB7C5;   /* material_palette[0] */
  --color-accent:    #F5D5A0;   /* material_palette[1] */
  --color-highlight: #A8E6CF;   /* material_palette[2] */
  --color-neutral:   #FFF8E7;   /* material_palette[3] */
  --color-text:      #5A4A6A;   /* material_palette[4] */
  --color-text-soft: #9B8AAB;   /* material_palette[5] */
  --color-warn:      #E8B5C2;   /* material_palette[6] */
  --color-shadow:    rgba(180, 140, 160, 0.18);   /* derived from primary */
}
```

**Derivation rules** (when pack provides ≤ 6 colours):
- `--color-shadow` = `primary` RGB × 0.7 + alpha 0.18
- `--color-text-soft` = `text` RGB + 50 lumen
- UI component classes (`.btn-main` `.panel` `.card` `.bar` `.toast`) must use `var(--color-*)` exclusively — **no hardcoded hex values**

---

## 3. Mapping to Three.js Materials

```js
import palette from "./palette-from-pack.json";  // derived from pack by the skill at build time

const matPrimary   = new THREE.MeshStandardMaterial({ color: palette.primary,   roughness: 0.7 });
const matAccent    = new THREE.MeshStandardMaterial({ color: palette.accent,    roughness: 0.5 });
const matHighlight = new THREE.MeshStandardMaterial({ color: palette.highlight, roughness: 0.6 });
const matGround    = new THREE.MeshPhysicalMaterial({ color: palette.neutral,   roughness: 0.85 });
```

**Semantic mapping** (consistent with affordances in level-design-principles.md):

| Semantic | Three.js usage |
|----------|---------------|
| `primary`   | Player character mesh / main-action 3D button |
| `accent`    | Anchor column / clickable NPC / interactive highlight |
| `highlight` | Collectible / reward prop |
| `neutral`   | Ground plane / large wall surfaces |
| `text`      | 3D Sprite text / Label3D only |
| `warn`      | Error-state 3D UI elements (rare) |

---

## 4. Mapping to scene.background + Fog

```js
scene.background = new THREE.Color(palette.scene_background ?? palette.neutral);

if (needFog) {
  scene.fog = new THREE.Fog(
    palette.fog_color ?? palette.neutral,
    fogNear,   // > typical camera-to-ground distance
    fogFar     // >= 2× playable-area radius
  );
}

// Tone mapping baseline (see threejs-pitfalls.md §1)
renderer.toneMapping = palette.tone_mapping === "aces"
  ? THREE.ACESFilmicToneMapping
  : THREE.LinearToneMapping;
renderer.toneMappingExposure = palette.exposure ?? 0.78;
renderer.outputColorSpace = THREE.SRGBColorSpace;
```

**Notes**:
- Three.js r150+ defaults to `outputColorSpace = LinearSRGB` — **always** set `SRGBColorSpace` explicitly, or soft colours will look washed out
- Fog colour and ground colour must differ by ≥ 0.15 on at least one channel, or the fog will visually swallow the ground

---

## 5. Fallback: Pack Has No Palette

If the pack is completely missing the `material_palette` field:

1. **At Step 2, ask the user once** — "The pack has no colour palette declared. The MVP will use grey-scale + one brand accent colour. Please provide an accent hex, or choose 'skip' to use the default grey."
2. User chooses "skip" → use the following fallback:
   ```
   primary:   #888888
   accent:    #4A90E2   (default brand blue)
   highlight: #F5A623
   neutral:   #F4F4F4
   text:      #333333
   text_soft: #888888
   warn:      #D0021B
   ```
3. User provides a hex → use it as `accent`; keep the rest as greyscale
4. **Do not** silently fall back to default pink-gold-mint — that is the **wrong** behaviour when pack is undeclared

---

## 6. Relationship with icon_style_keywords

`material_palette` governs **geometry + CSS block-level fill colour** only. `icon_style_keywords` (e.g. `kawaii`, `soft pastel`, `gold trim`) are fed to [icon-prompt-guide.md](icon-prompt-guide.md) to compose image-gen prompts (the actual image-gen skill is routed via `pack.image-gen.primary.skill_name`, defaulting to nano-banana-pro). The two do **not** cross-influence:

- Geometry / button background colour → `material_palette`
- PNG icon style → `icon_style_keywords`
- Visual consistency is the pack author's responsibility (pink in palette vs "pastel pink" in keywords)

---

## 7. Print Protocol

**Palette application self-check**: log one line per colour applied:

```
[PALETTE:primary:#FFB7C5]
[PALETTE:accent:#F5D5A0]
[PALETTE:highlight:#A8E6CF]
[PALETTE:neutral:#FFF8E7]
[PALETTE:source:pack.visual-vocabulary.md]
```

The self-test expects ≥ 3 distinct `[PALETTE:]` lines (**at least** the first 3 colours in `material_palette` are genuinely in use, confirming that derivation is working).

---

## 8. Self-check Checklist

- [ ] `styles.css :root` uses only `var(--color-*)` — no hardcoded hex values
- [ ] Three.js material colours are read from `palette-from-pack.json` — no inline `0xFFB7C5` literals
- [ ] `scene.background` is not `#FFFFFF`; `text` is not `#000000` (pack red lines)
- [ ] `renderer.outputColorSpace = SRGBColorSpace` is set
- [ ] `[PALETTE:]` console lines ≥ 3, and the hex values match the pack
- [ ] If pack has no palette, the user confirmed a fallback choice at Step 2
