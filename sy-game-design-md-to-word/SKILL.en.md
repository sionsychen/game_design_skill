---
name: sy-game-design-md-to-word
description: Use when packaging a game-design Markdown doc plus an image directory into an editable Word (.docx) proposal. Triggers include "把 md 和图片整理成 word" "把策划案和原型图做成 docx" "用 python-docx 生成 Word 提案" "把图文提案整理成可编辑 Word" "把策划稿排版成 Word 交付件" "把文档润色成提案版 Word" "输出提案润色版 docx". Uses scripts/build_docx.py, supports TOC, Markdown tables, inline images via anchor or semantic match, and optional end-gallery.ion. reads tone pack (if provided) for polish voice and cover-image preference.
---

# Game Design Markdown + Images → Word Skill

Package a Markdown main document + image directory into a deliverable Word document.
The core executor is `scripts/build_docx.py` (python-docx). This skill is responsible for **decision guidance** and **style alignment**: the user makes choices on "what kind of Word" and performs minimally necessary polish according to the project tone pack.

---

## Workflow Overview

```
Input md + image directory (+ optional tone pack)
  ↓
Step 1 · Read references + verify input three-piece set + read tone pack (if any)
  ↓
Step 2 · Output path decision
  ↓
Step 3 · Layout decision (TOC / illustrations / gallery)
  ↓
Step 4 · Proposal polish decision (minimal polish per tone pack vs use original draft directly)
  ↓
Step 5 · Cover image decision (default first image / auto per tone pack preference / specify / none)
  ↓
Step 6 · Call scripts/build_docx.py to generate
  ↓
Step 7 · Report per output-template.md
```

---

## Step 1 · Input Verification + Pack Loading

### 1.1 Must Read

- `references/input-patterns.md` — input conventions and image anchor workflow
- `references/output-template.md` — report template

### 1.2 Verify Three-Piece Set

1. **Main Markdown file** — exists and is UTF-8
2. **Image directory** — exists and has at least 1 `.png/.jpg/.jpeg/.webp`
3. **Output .docx path** — to be decided by user in Step 2

If any is not satisfied, **do not force run**; report error and ask user to supplement.

### 1.3 Tone Pack Loading (Optional)

If user provided `tone_pack_path` (or there is `tone.md` under the entire `pack_path`), read it:
- Blocklist/allowlist words (for polish calibration in Step 4)
- Style attribution description (for cover image preference in Step 5)

If no tone pack provided, skip style calibration, use neutral default.

---

## Step 2 · Output Path Decision

```
question: "Where should this Word document be saved?"
header: "Output Path"
options:
  - label: "{Your Workspace}/Word_Delivery/{gameplay_name}/ (Recommended)"
    description: "Save per project conventions, convenient for unified management."
  - label: "Same directory as main Markdown"
    description: "Word and source together, convenient for paired management."
  - label: "Manually specify current workspace"
    description: "You provide the absolute path."
multiSelect: false
```

Gameplay name auto-extracted from the first `# ` heading in Markdown. If unsuitable, let user override.

### Overwrite Confirmation

If target docx already exists:

```
question: "Target file already exists: {path}. How to handle?"
header: "Overwrite Method"
options:
  - label: "Append timestamp, keep old (Recommended)"
    description: "Filename gets _YYYYMMDD-HHMM, both old and new preserved."
  - label: "Overwrite directly"
    description: "Old Word cannot be recovered."
multiSelect: false
```

---

## Step 3 · Layout Decision

3 independent toggles:

### 3.1 Whether to Include TOC Page

```
question: "Add a table of contents page?"
header: "TOC Page"
options:
  - label: "Add (Recommended)"
    description: "Auto-generate simple TOC from Markdown # / ## / ###. Suitable for formal proposals."
  - label: "Do not add"
    description: "Start directly from body. Suitable for short documents or quick review versions."
multiSelect: false
```

### 3.2 Body Illustration Placement

```
question: "How to insert images?"
header: "Illustration Strategy"
options:
  - label: "Explicit anchor (Recommended, most stable)"
    description: "Precise illustration at places where ![caption](image-name.png) is written in Markdown."
  - label: "Section semantic matching"
    description: "Script auto-matches based on section headings and image filenames. Convenient but unstable, heuristic."
  - label: "Only end-of-document gallery, no inline illustrations"
    description: "All images concentrated at the end of the document, body stays pure text."
multiSelect: false
```

### 3.3 Whether to Keep End-of-Document Gallery

```
question: "Add a gallery at the end of the document?"
header: "End Gallery"
options:
  - label: "Add gallery (Default)"
    description: "Images not used in body are concentrated at the end, avoiding omissions."
  - label: "Do not add gallery (Recommended for proposal scenarios)"
    description: "Formal proposal does not pile up images; --gallery-position none."
multiSelect: false
```

**Recommended combinations**:
- Formal proposal delivery → TOC ✓ / explicit anchor / no gallery
- Quick review version → no TOC / semantic matching / add gallery

---

## Step 4 · Proposal Polish Decision

```
question: "Apply minimal necessary proposal-style polish to the Markdown first?"
header: "Polish"
options:
  - label: "Minimal necessary polish (Recommended)"
    description: "Adjust headings, paragraph wording, caption voice, conclusion page expression. Do not change gameplay conclusions, scope boundaries, or risk judgments."
  - label: "Use original draft directly"
    description: "Original draft is the final Word content. Suitable for internal quick-turnaround versions."
  - label: "I prepared a polished version md separately"
    description: "Tell me the polished md path, I'll use it directly to generate Word."
multiSelect: false
```

### Polish Principles (only when "minimal necessary polish" is chosen)

**May do**:
- Headings from draft-style → formal expression
- Colloquial fragments in paragraphs changed to written expression
- Caption voice adjusted to "Schematic: xxx" style
- Conclusion page from casually arranged → clearly layered

**Must not do**:
- Change gameplay conclusions / scope boundaries / risk judgments
- Add or remove main paragraphs
- Adjust wording at the decision level ("suggest" cannot be changed to "must")
- Unilaterally unify terminology (unless user explicitly requests)

### Style Calibration (Key)

**If tone pack is loaded**, strictly follow tone pack's blocklist/allowlist during polish:
- **Avoid** writing words from tone pack section 2 blocklist (e.g., business jargon, combat-leaning expressions)
- **Prefer** using words from tone pack section 3 allowlist
- Compare with tone pack section 4 example table for tone correction

**If tone pack is not loaded**, use general neutral principles:
- Avoid strong imperatives like "must / immediately / right now"
- Avoid business jargon (enablement, grasp point, closed loop, LTV)
- Prefer soft expressions like "suggest / can / suitable"

---

## Step 5 · Cover Image Decision

```
question: "Which image to use as cover?"
header: "Cover Image"
options:
  - label: "Auto-select (per project style preference) (Recommended)"
    description: "Auto-select per preferences defined in tone pack section 5. Falls back to first by timestamp/filename when tone pack not loaded."
  - label: "I'll specify one"
    description: "Tell me the filename, I'll use --cover-image to specify."
  - label: "No cover image"
    description: "Skip cover page, start directly from body/TOC."
multiSelect: false
```

### Auto-Select Preference Reading

1. **Has tone pack**: Read the "style attribution" description in `tone.md` section 5, score per its preferences
   - Example: if pack says "prefers warm colors/high brightness", then cool colors/dark images get negative scores
   - Example: if pack says "prefers simple composition", then overly dense images get negative scores
   - Highest score wins
2. **No tone pack**: first image by timestamp or filename order

Auto-select result must explain "why this image was chosen" in the report (reference tone pack field or "default first image").

---

## Step 6 · Generate Word

### Command Template

```bash
python scripts/build_docx.py \
  --md "<markdown-absolute-path>" \
  --images-dir "<images-dir-absolute-path>" \
  --output "{path chosen in Step 2}/{gameplay_name}.docx" \
  [--toc]                                # If Step 3.1 chose "add"
  [--inline-images]                      # If Step 3.2 chose anchor or semantic matching
  [--gallery-position none]             # If Step 3.3 chose "do not add"
  [--cover-image "xxx.png"]             # If Step 5 chose "specify" or "auto-selected one"
```

### Optional Parameters (not passed when user doesn't explicitly mention)

- `--title` — override front page title
- `--subtitle` — override subtitle, default `AI Assisted Compilation`
- `--date` — override front page date
- `--font` — Chinese font name, default `Microsoft YaHei`

### Typesetting Conventions (script auto-handles)

- `# ` / `## ` / `### ` → Word heading levels
- Normal paragraphs → body text
- `- ` / `* ` / `1. ` → lists
- `> ` → highlighted callout
- Standard Markdown tables → Word tables
- `![caption](file.png)` → explicit illustration anchor

### Input Cleanup

When Markdown is messy, perform minimal cleanup:
- Remove irrelevant control characters
- Remove broken code blocks
- Remove large stretches of meaningless blank lines

**Do not** unilaterally rewrite planning content.

---

## Step 7 · Report

Per `references/output-template.md` structure, must include:

- **Markdown**: input path
- **Image directory**: input path
- **Output Word**: absolute path
- **Recognized image count**: `image_count`
- **Body illustration count**: `used_inline_images`
- **Whether TOC enabled**: `toc`
- **End gallery**: `gallery_position`
- **Front page title**: `title`
- **Cover image**: which image was actually used + reason for selection
- **Whether proposal polish was applied**: yes/no + scope
- **Tone pack application status** (if loaded): whether blocklist/allowlist words were triggered, trigger count

If there are anomalies or limitations, append explanation:
- Simple TOC does not have real page numbers
- Markdown tables do not support merged cells
- Semantic matching illustration is heuristic

### Next-Step Suggestions

At the end of the report, provide (tone per tone pack, neutral if no pack):
- "Want to tweak the caption voice"
- "Want to output a pure PDF version as well"
- "This document can use `sy-game-design-impression-tagging` to do relation graph tagging"

---

## Self-Check List

Verify before completion:

- [ ] Input three-piece set verified (md / image dir / writable path)
- [ ] tone pack loading status is clear
- [ ] Step 2 path chosen by user
- [ ] Step 3 three layout toggles all asked
- [ ] Step 4 polish method chosen by user
- [ ] Step 5 cover image chosen (or explicitly using default)
- [ ] If polished, did not change gameplay conclusions / scope boundaries / risk judgments
- [ ] If tone pack loaded, polish result passes blocklist/allowlist verification
- [ ] After generation, verify script JSON output: `output` exists, `image_count` non-zero, `title` not placeholder
- [ ] Report per `output-template.md`
- [ ] Report explains cover image selection reason

---

## What Not To Do

- **Do not**: Rewrite planning content (only minimal necessary polish)
- **Do not**: Manually rewrite python-docx logic in conversation (always go through `scripts/build_docx.py`)
- **Do not**: Overwrite existing docx without overwrite confirmation
- **Do not**: Load tone pack and then ignore its constraints (if loaded, must comply)
- **Do not**: Claim auto-selected a cover image but cannot explain the reason
