---
name: sy-game-design-prompts-to-img
description: Use when a user has a ready prompts Markdown doc or pasted prompt list and wants to batch-render them into actual image files via the image-gen skill configured in `pack.image-gen.md` (default fallback to user prompt if pack missing). Triggers include "把 prompts 直接出图" "把这个 prompt 文档批量生图" "连续出 N 张图" "依次生图" "按 prompts 文件逐张生成原型图" "把 prompts 跑成图片". Defaults to sequential 1K sampling and previews the first image before committing to the full batch. Reports every output path.
---

# Game Design Prompts → Image Skill

Take an existing prompts plan and **stably** render it into a batch of actual images.
This skill only does execution, not prompt writing — writing prompts is `sy-game-design-img-prompts`'s job.

This skill is independent of project style and can be used standalone. The image generation service is injected via `pack.image-gen.md`, **not locked to any specific model**.

---

## Workflow Overview

```
prompts input + image-gen pack
  ↓
Step 1 · Read prompts + load image-gen config
  ↓
Step 2 · Path / resolution / batch 3 startup decisions
  ↓
Step 3 · First image preview (key decision node)
  ↓
Step 4 · Batch run remaining images (no interruption, fallback on failure)
  ↓
Step 5 · Summary + report per batch-output-template.md
```

**Core design**: The first-image preview node prevents wasting work when "the style is wrong." After the first image is generated, show it to the user — only **after user confirms satisfaction** should the full batch be run in one go, without interruption mid-way.

---

## Handoff Relationships

- **Upstream**: `sy-game-design-img-prompts` (produces prompts Markdown)
- **Underlying**: `@skill://${pack.image-gen.primary.skill_name}` (dynamic routing, typically `nano-banana-pro` / `gpt-image-2` / your team's custom skill)
- **Downstream**: optional `sy-game-design-md-to-word` (package md + images into Word)

If the user doesn't have a prompt document yet, do not run this skill; redirect to `sy-game-design-img-prompts`.

---

## Step 1 · Read Prompts + Load Image-Gen Config

### 1.1 Read Prompts

Read `references/prompt-input-pattern.md`, extract 4 fields per image per its rules:
Image number / image title / prompt number / prompt body.

Input source priority:
1. Markdown path provided by user
2. Prompt text directly pasted by user
3. Prompt plan already in conversation context

Display a short list to the user: "Identified N images, respectively ... "

If not even image numbers can be identified, **do not force run**. Prompt the user to paste clearer input.

### 1.2 Load Image-Gen Config

Read image generation config per the following priority:

1. `image_gen_path` parameter passed by user → Read that path
2. `{pack_path}/image-gen.md` → Read
3. Neither exists → AskUserQuestion:

```
question: "Which image generation service to use for this run?"
header: "Image Generation Service"
options:
  - label: "One-time specify: nano-banana-pro"
    description: "Use @skill://nano-banana-pro. Valid this time only, not saved to pack."
  - label: "One-time specify: other skill name"
    description: "You provide the skill name (e.g., gpt-image-2 / dall-e-3 / your custom skill). Valid this time only."
  - label: "Go fill pack/image-gen.md first, then come back"
    description: "I'll give you the template path to fill in, then restart."
  - label: "Skip image generation stage"
    description: "Do not generate images this round; only report 'prompts identified'."
multiSelect: false
```

After reading config, display one line: "This round uses `${primary.skill_name}` (model: `${primary.model || 'default'}`, fallback: `${fallback.skill_name || 'none'}`)."

---

## Step 2 · Three Startup Decisions

### 2.1 Path Decision

```
question: "Where should this batch of images be saved?"
header: "Output Path"
options:
  - label: "{Project Workspace}/generated-imgs/{date}/ (Recommended)"
    description: "Save per project conventions, sub-directory by date for easy traceability."
  - label: "Same directory as prompts file"
    description: "Images and prompt source together, convenient for paired management."
  - label: "Manually specify current workspace"
    description: "You provide the absolute path."
multiSelect: false
```

### 2.2 Resolution Decision

Default value taken from `pack.image-gen.primary.default_resolution`. Ask user whether to override:

```
question: "What resolution? (pack default: ${default_resolution})"
header: "Resolution"
options:
  - label: "Use pack default (Recommended)"
    description: "${default_resolution}"
  - label: "1K draft"
    description: "Fast, for verifying style."
  - label: "2K"
    description: "Medium quality."
  - label: "4K"
    description: "Highest quality, use after prompt is locked."
multiSelect: false
```

### 2.3 Batch Type (usually auto-determined, ask only when ambiguous)

Auto-determination rules see `references/prompt-input-pattern.md` section 5.
**Only when user semantics are ambiguous** (e.g., just says "generate images", "run images"), AskUserQuestion:

```
question: "Run all {N} identified images, or only select a few?"
header: "Batch Scope"
options:
  - label: "All {N} images (Recommended)"
    description: "Run sequentially in order, batch completion after first-image confirmation."
  - label: "Only select a few"
    description: "Tell me which ones (can be image number list, e.g., 1, 3, 4)."
  - label: "Re-run only the failed ones"
    description: "Only run the ones that failed last time, skip others."
multiSelect: false
```

---

## Step 3 · First Image Preview (Key Decision Node)

**This is the most important design improvement in this skill**. Do not directly run all images.

### 3.1 Run the First Image

Use image 1's main prompt (usually 1A), resolution per Step 2.2, call `@skill://${primary.skill_name}` to run it.
If primary fails/times out/no KEY and pack has fallback configured → automatically switch to `@skill://${fallback.skill_name}` for one retry, record warning.
If fallback also fails or isn't configured → go to 3.3.

### 3.2 Display to User + Ask

```
question: "First image generated (path above, using ${actual_skill_used}). Satisfied with the style? Continue batch running the remaining {N-1} images?"
header: "Whether to Continue Batch"
options:
  - label: "Satisfied, batch run remaining {N-1} images (Recommended)"
    description: "I'll run through without interruption. Summarize all paths when finished."
  - label: "Style has issues, stop first"
    description: "Tell me what's wrong; you can adjust the prompt and re-run, or go back to modify the prompts document."
  - label: "Satisfied but only run some of them"
    description: "Specify which image numbers to run (e.g., 2, 3, 5)."
multiSelect: false
```

### 3.3 When First Image Fails

- Report clear failure reason (skill / API / network / KEY missing)
- AskUserQuestion: retry / switch to B version prompt / change resolution / change image service / stop

**Do not directly run the remaining batch when the first image fails** — there's a high chance the entire batch will fail.

---

## Step 4 · Batch Execute Remaining Images

After the user selects "batch run" in Step 3, **continuously call** `@skill://${primary.skill_name}`,
**without interruption or follow-up questions** between images, only stopping in these 3 situations:

1. A specific image has a clear error → try fallback for one retry; if still failed, record and continue (do not interrupt subsequent ones)
2. An image enters a long async task → launch and move to next image; check uniformly at the end
3. User actively interrupts

### 4.1 Requirements Per Image

- Per resolution decided in Step 2.2
- Main prompt (A, unless the document explicitly says only B)
- Output filename per `references/prompt-input-pattern.md` section 6
- Record generation path + status + actual skill_name used (primary or fallback)
- If pack has `audit.log_path`, append one line of jsonl (prompt + skill + duration)

### 4.2 Handling Failed Items

Failed items **do not affect** the remaining batch from continuing. After all images are run, then uniformly report + suggest re-run in Step 5.

---

## Step 5 · Summary Report

Read `references/batch-output-template.md`, report per its structure:

- Execution summary (batch, image count, resolution, directory, primary/fallback actual usage ratio)
- First-image preview decision result
- Each image's title / prompt / output path / status / **actual image generation skill** (list image by image, do not merge)
- Failed items (explicitly listed, never omitted)
- Next-step suggestions:
  - Retry those images / modify prompt / switch to B version
  - If first round was 1K draft, suggest whether to upgrade to 2K / 4K
  - Or enter `sy-game-design-md-to-word` to package into Word

---

## Self-Check List

Verify before execution:

- [ ] Extracted from prompts: "image number + image title + prompt number + prompt body"
- [ ] Image-gen config loaded (pack file / temporary specify / skip)
- [ ] User Step 2.1 / 2.2 explicitly chose path and resolution
- [ ] Batch type clear (auto-determined correctly, or user Step 2.3 chose)
- [ ] Ran first image first, Step 3 let user confirm style
- [ ] Only batch execute after first image passed
- [ ] Each image has stable, readable, file-system-friendly filename
- [ ] Failed items not hidden, explicitly listed at the end
- [ ] Each image recorded actual skill_name used (primary or fallback)
- [ ] All paths in report are absolute paths, not relative
- [ ] Gave next-step suggestions (not stopping at "completed")

---

## What Not To Do

- **Do not**: Write prompts from design documents (let `sy-game-design-img-prompts` do that)
- **Do not**: Without permission run all A/B alternative prompts (A is default, unless user explicitly says)
- **Do not**: Run all images after the first image isn't confirmed — **absolutely not**
- **Do not**: Failed items handled by self modifying prompt and retrying — let the user decide
- **Do not**: Hardcode specific image generation skill (route via `pack.image-gen.primary.skill_name`)
- **Do not**: Write API_KEY directly into any file / log / output (only read environment variables)

---

## Reply Rules

At the end, concisely tell the user:

1. How many images were actually generated this round / how many failed
2. Which prompts were used (numbers) + actual image generation skill (primary count / fallback count)
3. Where all images were saved (absolute path)
4. Next optional actions:
   - Re-run failed images
   - Switch to B version prompt and re-run
   - Upgrade to 2K / 4K
   - Enter next-stage skill (e.g., `sy-game-design-md-to-word`)
