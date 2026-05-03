# sy-game-design-prompts-to-img · Input Recognition Rules

This file specifies how to extract "one image's" elements from various forms of prompt input.
Inaccurate recognition will cause wrong images to be generated or images to be missed. Please strictly follow these rules.

---

## 1. Prioritized Recognition of Markdown Structure#

```md
## Image 1: {Experience anchor name}
### Prompt 1A
{prompt body}

### Prompt 1B
{prompt body}

## Image 2: {Experience anchor name}
### Prompt 2A
{prompt body}
```

Minimum 4 fields to extract:
- Image number (1, 2, 3...)
- Image title (subtitle)
- Prompt number (1A / 1B / 2A)
- Prompt body (entire prompt text)

This is the standard output structure of `sy-game-design-img-prompts`. Most cases should be able to hit this.

---

## 2. Fault-Tolerant Recognition#

If the input document does not completely follow the previous section's format, still try to recognize:

| Clue | Should Recognize As |
|-------|-------------------|
| "Image N", "Image N", "第 N 张" | Image number |
| Descriptive phrase in secondary / tertiary heading | Image title |
| "Prompt N/A / N/B", "Version A / Version B", "方案 1 / 方案 2" | Prompt number |
| Code block content, text after "Prompt:" | Prompt body |

If even the image number cannot be recognized, **do NOT guess hard**, directly ask the user to paste clearer input.

---

## 3. Cases Where User Directly Pastes Prompts#

When the user directly pastes several groups of prompts in conversation (no Markdown structure):

- Each independent text = one image, number sequentially 1, 2, 3 in the order pasted
- When there is no explicit title, use the first 5-8 Chinese characters of the prompt as a short name
- When there is no A/B distinction, only run this one prompt per image

---

## 4. Handling Rules for A/B Alternative Prompts#

When both 1A / 1B groups exist in the document:

- **Default**: Only run A, do NOT run B
- User says "Run all" / "Both A and B" / "Try both groups": Run both A and B as independent batches
- User says "Run B version": Only run B
- When user does NOT mention A/B, **do NOT arbitrarily** run all alternatives — that will double the number of images and exceed user expectations.

---

## 5. Batch Type Recognition#

Default batch judgment:

| User phrasing | Judged As |
|---------------|-------------|
| "Generate images in order" / "Continuous images" / "All needed" / "All 4 images" | **Full batch** |
| "First generate image 2" / "Run Prompt 3A" / Only naming specific image | **Partial batch** |
| "Fill in the 4th image" / "Re-run the failed one" | **Supplementary batch** |
| "Upscale these to 2K" / "Re-generate HD version" | **HD re-run** |

When uncertain, ask at startup (reference SKILL.md Step 2.2).

---

## 6. Output Filename Rules#

Each image's filename must be stable, readable, and Windows-friendly:

```
yyyy-mm-dd-hh-mm-ss-{short-name}.png
```

- `short-name` transliterated from image title to lowercase English + hyphens
- Example: `2026-04-24-18-30-12-invite-entrance.png`
- Only allowed: lowercase English, digits, hyphens `-`
- Forbidden: Spaces, colons, slashes, Chinese, underscores (underscores easily conflict with version suffixes)
- Multi-version suffix: `-v2` / `-alt-b` / `-4k`

