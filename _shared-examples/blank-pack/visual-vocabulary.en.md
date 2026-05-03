# Visual Vocabulary · {Project Name}

> **Filling Guide**: This file defines your project's visual constraints during image generation.
> `sy-game-design-img-prompts` will embed the keywords, color palette, and materials here into every image generation prompt.
>
> Replace placeholders section by section. Every section is a hard constraint; do not leave blank.

---

## 1. Core Keywords (Must Appear in Every Prompt)

Every image's prompt must include:

- **Chinese Anchor**: `{your style Chinese description, e.g., XXX style}`
- **English Anchor (at least one)**:
  - `{English style name}`
  - `inspired by {English reference}`
- **At least 3 of the following keywords**:
  - `{keyword 1}`
  - `{keyword 2}`
  - `{keyword 3}`
  - `{keyword 4}`
  - `{keyword 5}`
  - `{keyword 6+}`

---

## 2. Color System

List the project's colors; deviation is strictly prohibited.

| Color Slot | Base Color | Family Range | Usage Scenario |
|------------|-------------|---------------|----------------|
| `{Color Slot 1 Name}` | `{#HEXHEX}` | `{#HEXHEX}` – `{#HEXHEX}` | `{usage scenario}` |
| `{Color Slot 2}` | ... | ... | ... |
| `{Color Slot 3}` | ... | ... | ... |
| `{Color Slot 4}` (optional) | ... | ... | ... |

**Strictly Prohibited**:

- `{Prohibited Color 1, e.g., pure white #FFFFFF}` (`{reason, e.g., will definitely bloom into whiteout}`)
- `{Prohibited Color 2}`
- `{Prohibited Color 3}`

---

## 3. Material Language

| Intent | Description Keywords | Negative Example |
|--------|----------------------|------------------|
| `{Intent 1}` | `{keyword list}` | `{materials that cannot be used}` |
| `{Intent 2}` | ... | ... |
| `{Intent 3}` | ... | ... |
| `{Intent 4}` | ... | ... |

---

## 4. Composition / Lighting Principles

1. `{Principle 1, one-sentence description}`
2. `{Principle 2}`
3. `{Principle 3}`
4. `{Principle 4}`
5. `{Principle 5}`
6. `{Principle 6}` (optional)

---

## 5. UI Component Visuals

Used when generating UI / HUD-type images.

| Component | Description |
|-----------|-------------|
| Button | `{button shape, material, edge, shadow}` |
| Panel | `{panel transparency, border, background}` |
| Icon | `{icon outer frame, interior, decoration}` |
| Title Bar | `{title bar decoration style}` |
| Tab | `{tab morphology}` |
| Progress Bar | `{progress bar animation / material}` |
| Popup | `{popup border, background}` |

---

## 6. Four-Part Prompt Template

All prompts follow this structure:

```
[Style]   {style anchor}, {Chinese + English keyword combination},
[Subject] {scene or character description},
[Material] {material keywords},
[Layout/Light] {composition and lighting description}
```

### Template Example A — Scene Image

```
{Fill in a complete prompt example}
```

### Template Example B — UI Image

```
{Fill in a complete prompt example}
```

### Template Example C — Character Still

```
{Fill in a complete prompt example}
```

---

## 7. Negative Words (Negative Prompts)

Styles the project absolutely must avoid:

- `{off-target style 1, Chinese + English}`
- `{off-target style 2}`
- `{off-target style 3}`
- `{off-target style 4}`
- `{off-target style 5}`
- `{off-target style 6}`

---

## 8. UI Template Rules (Optional)

If the project needs strongly unified UI style (UI images from the same batch look like the same product), enable UI templates.

Before single-image prompts, you must first write the UI template definition block, with 8 required fields:

1. **Overall Temperament**: {keyword combination}
2. **Color System**: Primary / Secondary / Accent colors (see Section 2)
3. **Material Language**: {summarized from Section 3}
4. **Component Language**: {summarized from Section 5}
5. **Typography**: {font weight, hierarchy, readability preference}
6. **Decorative Motif**: {project-specific decorative elements}
7. **Text Language**: `{Chinese | English | Other}`
8. **Main Style归属 Page**: {which page temperament the current UI template inherits}

UI prompt fixed sentence pattern:

- **Sentence 1**: Inherits the `{template name}` unified interface visual system, maintains {primary/secondary colors}, {materials}, {components}, {decoration} consistently, all readable text is in `{language}`
- **Sentence 2**: The current page is a {page type}, core function is {this page's function}, the interface focuses on displaying {unique information}, characters and scenes are presented in a {layered manner}

If the project does not need strongly unified UI, delete this section.

---

## 9. Prototype Skill Fields (Optional, only for sy-game-design-3js-mvp)

If the project will run a white-box MVP prototype, fill in these two fields. The prototype skill uses them to generate icons at runtime + derive material palettes.
If not running a prototype, delete this section.

### icon_style_keywords (Required, if running prototype)

When the prototype skill calls `@skill://${pack.image-gen.primary.skill_name}` (routed by `pack.image-gen.md`, default `nano-banana-pro`) to generate UI icons, this string of keywords will be concatenated into each prompt:

```yaml
icon_style_keywords:
  - "{style keyword 1, e.g., flat / gradient / hand-painted / pixel / neon / low-poly}"
  - "{style keyword 2}"
  - "{style keyword 3}"
  - "transparent background"
  - "game UI asset"
```

Example: `["soft pastel", "rounded", "warm gradient", "transparent background", "game UI asset"]`.

If missing, the prototype skill falls back to Unicode + geometric placeholders, no image generation call.

### material_palette (Optional, if running prototype)

4-8 hex colors; the prototype skill derives CSS variables + Three.js / Godot materials from these:

```yaml
material_palette:
  primary:    "#{HEXHEX}"  # Primary color, UI accent + main character material
  accent:     "#{HEXHEX}"  # Secondary color, decoration + hints
  highlight:  "#{HEXHEX}"  # Accent color, scarce elements
  shadow:     "#{HEXHEX}"  # Dark color, shadows + text
  neutral_bg: "#{HEXHEX}"  # Neutral background
  text_main:  "#{HEXHEX}"  # Main text color
  text_soft:  "#{HEXHEX}"  # Soft text color
```

If missing, the prototype skill uses grayscale + one brand color (ask user for 1 in Step 2) as placeholder.
