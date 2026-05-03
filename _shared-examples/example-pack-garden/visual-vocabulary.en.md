# Visual Vocabulary · Tiny Greenhouse

---

## 1. Core Keywords (Must Appear in Every Prompt)

Every image's prompt must include:

- **Chinese Anchor**: `Healing balcony gardening style, soft light, wood grain, glass greenhouse`
- **English Anchor**:
  - `cozy greenhouse aesthetic`
  - `inspired by Studio Ghibli + IKEA catalog + Pantone 2024 Peach Fuzz`
- **At least 3 of the following keywords**:
  - `soft pastel`
  - `warm afternoon light`
  - `wooden texture`
  - `glass conservatory`
  - `terra cotta`
  - `botanical illustration`
  - `intimate macro shot`

---

## 2. Color System

| Color Slot | Base Color | Family Range | Usage Scenario |
|------------|-------------|---------------|-----------------|
| **Cream White (Main BG)** | `#FFF8F0` | `#FFFBF5` – `#F2EAD8` | Greenhouse walls / large background / card base |
| **Tender Green (Plant Main)** | `#A8C997` | `#8FB87E` – `#C4DBA8` | Leaves / stems / "new life" feedback highlight |
| **Peach Pink (Accent)** | `#F5C6A5` | `#EBB48F` – `#F9D6BC` | Flowers / main action buttons / player positive feedback |
| **Wood Brown (Border/Structure)** | `#A88463` | `#8E6E4D` – `#C29C7C` | Pot border / shelf structure / title separator |
| **Glass Gray-Blue (Optional)** | `#C5D4D8` | `#A9BCC1` – `#D9E5E8` | Greenhouse glass reflection / water droplets / rainy day background |

**Strictly Prohibited**:

- **Pure white #FFFFFF** (will definitely bloom into whiteout, loses warmth)
- **Pure black #000000** (breaks soft light feel)
- **Saturated red / warning orange** (violates "Relaxed")
- **Saturated blue-purple** (cold tone, violates overall warm-color DNA)

---

## 3. Material Language

| Intent | Description Keywords | Negative Example |
|--------|----------------------|------------------|
| **Greenhouse Structure** | wooden frame / aged copper joints / frosted glass | metal industrial / chrome / plastic |
| **Plant Body** | velvety leaf / dewdrop highlight / soft chlorophyll glow | shiny waxy plastic plant |
| **Pot / Tools** | terra cotta / unglazed ceramic / hand-thrown | mass-produced shiny ceramic |
| **UI Card** | soft paper / cream watercolor wash / warm shadow | glossy gradient / glass morphism |

---

## 4. Composition / Lighting Principles

1. **Dusk / early morning soft light preferred**, noon harsh light minimal
2. **Shallow depth of field** —— Subject clear, background soft focus, lets the eyes "rest"
3. **Warm color + one cool color** (glass gray-blue) for contrast, avoid a stuffy image
4. **Composition whitespace ≥ 30%**, do not cram full
5. **More macro angles** —— Crouch-down-to-look-at-flowers perspective, not overhead full view
6. **Avoid perfectly symmetrical** —— All symmetrical compositions get a slight offset, fitting the handmade feel

---

## 5. UI Component Visuals

| Component | Description |
|-----------|-------------|
| Button | Rounded rectangle (8px), peach pink base, light cream white border 1px, sinks 2px on press + light shadow |
| Panel | Semi-transparent cream white (opacity 0.92) + 1px wood brown border + 4px soft shadow |
| Icon | Hand-drawn flat, rounded corners, stroke 1.5px, primary color tender green / peach pink choose one |
| Title Bar | Wood brown thin horizontal bar + decorative leaf pattern at both ends |
| Tab | Selected state: peach pink background + raised; unselected: cream white background + wood brown text |
| Progress Bar | Tender green fill, rounded end, animation is water-drop growth style emergence |
| Popup | Center aligned, greenhouse glass feel background blur, wood brown border, small leaf decoration at top |

---

## 6. Four-Part Prompt Template

```
[Style]   cozy greenhouse aesthetic, soft pastel, warm afternoon light, inspired by Studio Ghibli,
[Subject] {scene or subject description},
[Material] {material keywords},
[Layout/Light] {composition and lighting description}
```

### Template Example A — Scene Image

```
cozy greenhouse aesthetic, soft pastel, warm afternoon light, inspired by Studio Ghibli + IKEA catalog,
a small wooden corner with three terra cotta pots, a half-empty watering can, late spring,
velvety leaf, dewdrop highlight, aged copper window joints, frosted glass behind,
shallow depth of field, golden hour side light from upper-left, 30% empty space at top, subtle film grain
```

### Template Example B — UI Image

```
cozy greenhouse aesthetic, cream watercolor UI panel, hand-drawn flat icons, soft pastel,
a planting seed selection screen with 6 seed cards in a 2x3 grid,
soft paper texture panel, terra cotta accent border, peach buttons rounded corners,
warm shadow, 16:9 horizontal, no text yet, layout only
```

### Template Example C — Character Still

```
cozy greenhouse aesthetic, soft pastel, warm afternoon light,
a young gardener (genderless, simple silhouette) crouching to inspect a tiny sprout in their hand,
velvety leaf, terra cotta pot, sunlight through frosted glass behind,
shallow depth of field, intimate macro shot, soft warm bokeh background
```

---

## 7. Negative Words (Negative Prompts)

Styles the project absolutely must avoid:

- `cyberpunk / neon`
- `combat / weapon / sword / armor`
- `dark / horror / gothic`
- `glossy plastic / chrome / hyper-realistic`
- `red warning sign / alert UI`
- `cluttered / chaotic / busy composition`

---

## 8. UI Template Rules

1. **Overall Temperament**: Cream white main tone + tender green + peach pink accent, greenhouse soft light atmosphere, hand-drawn flat UI
2. **Color System**: Primary cream white / secondary tender green / accent peach pink (see Section 2)
3. **Material Language**: soft paper / cream watercolor wash / warm shadow / wood brown border
4. **Component Language**: 8px rounded buttons, semi-transparent panels, hand-drawn icons, water-drop style progress bar
5. **Typography**: Sans-serif + Chinese rounded font, weight 400/600, line spacing 1.6
6. **Decorative Motif**: Small leaf icons, vine corners, water droplets
7. **Text Language**: Chinese (primary) + English labels
8. **Main Style Belonging Page**: Planting main page (pot + plant) visual atmosphere

UI prompt fixed sentence pattern:

- **Sentence 1**: Inherits the "Tiny Greenhouse Greenhouse Main" unified interface visual system, maintains cream white/tender green/peach pink, cream paper material, rounded buttons, vine decorations consistently, all readable text is in Chinese
- **Sentence 2**: The current page is a {page type}, core function is {this page's function}, the interface focuses on displaying {unique information}, characters and scenes are presented in a {layered manner}

---

## 9. Prototype Skill Fields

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
  primary:    "#F5C6A5"  # Peach pink, UI accent + main action button
  accent:     "#A8C997"  # Tender green, plant / feedback highlight
  highlight:  "#FFE5C7"  # Light apricot, scarce / holiday elements
  shadow:     "#A88463"  # Wood brown, border / shadow
  neutral_bg: "#FFF8F0"  # Cream white, large background
  text_main:  "#3D2E20"  # Dark coffee, main text
  text_soft:  "#7A6552"  # Light coffee, secondary text
```
