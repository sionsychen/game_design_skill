# sy-game-design-prompts-to-img · Output Report Template

After each batch run, strictly report per the following structure. Do NOT omit, do NOT vaguely say "completed".

```md
# Batch Image Generation Results

## Execution Summary
- This batch: Full batch / Single image / Supplementary run / HD re-run
- Images generated:
- Output resolution: 1K / 2K / 4K
- Output directory: {absolute path}

## First-Image Preview Decision (if any)
- First image preview path:
- User feedback: Satisfied, continue / Adjust prompt / Stop

## Image Results
- Image 1: {title}
  - Prompt used: {Prompt 1A}
  - Output file: {absolute path}
  - Status: Success / Failed / Pending retry

- Image 2: {title}
  - Prompt used: {Prompt 2A}
  - Output file: {absolute path}
  - Status: Success / Failed / Pending retry

- ... (list image by image, do NOT merge)

## Supplementary Notes
- Failed items: {explicitly list, do NOT omit}
- Suggested retry: {which image, why}
- Whether to suggest continuing to upscale to 2K / 4K: Yes / No / Wait for your review first
```

---

## Usage Requirements#

- Path **MUST** be an absolute path
- Mark which images were run this time, do NOT vaguely write "completed"
- Failed items must be explicitly listed, **NEVER** omitted
- Next-step suggestions must be specific: retry that image / change resolution / switch to B version prompt / modify prompt / proceed to next-stage skill

