# Input Organization Conventions

## Minimum Required Input#

1. One main Markdown file
   - Typically a design impression proposal, proposal body, gameplay description, or organized Markdown draft
   - Suggested UTF-8 encoding
2. One image directory
   - Stores already-generated prototype images, concept images, reference images
   - Supports `.png`, `.jpg`, `.jpeg`, `.webp`
3. One output `.docx` absolute path

## Recommended Directory Pattern#

```text
<project-root>/
├─ proposal.md
├─ proposal_anchored.md
├─ images/
│  ├─ 2026-04-21-17-55-00-invite-entrance.png
│  ├─ 2026-04-21-17-55-00-coop-process.png
│  └─ ...
└─ output/
   └─ proposal.docx
```

## Title & Summary Source#

- **Document title**: Prioritize first `# ` title in Markdown
- **Document summary**: Default to earliest 1-2 paragraphs of body text after title
- **Document date**: Default to execution date, can override via `--date`

## Image Order#

- Prioritize sorting by timestamp in filename prefix, e.g., `2026-04-21-17-55-00-xxx.png`
- If no timestamp, sort by filename ascending
- Default first image can be used for cover, or for first image in gallery

## Recommended Workflow: Anchored Markdown Version#

When user requests "insert images at specified positions in body text" or "need stable image-text layout", prioritize maintaining an anchored Markdown version, e.g., `proposal_anchored.md`.

If user further requests "more like a formal proposal / more suitable for reporting / output polished version", suggest maintaining a **polished Markdown** version on this basis:

Recommended relationship:

- `proposal.md`: Original body draft
- `proposal_anchored.md`: Anchored version for stable inline image positions
- `proposal_polished.md` or `proposal_polished_anchored.md`: Polished version for formal proposal delivery

Recommended writing pattern:

```md
Here is body paragraph.

![Entrance invitation image](2026-04-21-17-55-00-invite-entrance.png)

Here continues the next paragraph of body text.
```

Principles:

- In `()` try to write the **actual filename** in the image directory, do not write only semantic aliases
- Caption text written directly in `[]`, used as image caption source in Word
- When strict position control is needed, do not rely on section semantics to guess images
- If the goal is formal proposal delivery, suggest polishing the Markdown's section headings, conclusion wording, and caption tone before entering Word generation step
- Proposal polishing should adhere to "minimum necessary modification" principle: only elevate expression, do not arbitrarily rewrite gameplay conclusions, scope boundaries, and risk judgments

## Enhanced Input Conventions#

### Table of Contents Page#

- After passing `--toc`, a simple table of contents page will be auto-generated based on `#` / `##` / `###` in Markdown
- Current TOC page does not carry real page numbers, suitable for proposal drafts and image-text delivery drafts

### Markdown Tables#

- Supports standard tables:

```md
| Col 1 | Col 2 |
| --- | --- |
| A   | B   |
```

- The second row must be a standard separator row, otherwise it will not be recognized as a table

### Inline Images in Body#

- If Markdown has image references like `![caption](image-name.png)`, and the image directory has a file with the same name, prioritize inserting the image at the reference position
- If `--inline-images` is enabled but body text has no explicit image references, the script will attempt semantic matching based on section headings and image filenames, inserting images under adjacent sections
- Semantic matching is heuristic, not guaranteed to hit perfectly every time; for formal delivery, prioritize using anchored Markdown

## Known Limitations#

- Current TOC page is a simple TOC, does not generate real Word field page numbers
- Markdown tables only support basic structure, does not handle merged cells, complex alignment, and nested blocks
- Inline images without explicit anchors is only "best-effort matching", not strongly semantically bound
- If Markdown contains very complex HTML fragments, need manual cleanup before execution

