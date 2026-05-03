# Output Report Template

After generation completes, prioritize reporting the following information to the user:

If this delivery is a "polished proposal / reporting draft" version, suggest additionally explaining:

- Whether Markdown was polished for proposal delivery this time
- Which parts were mainly involved in polishing (e.g., headings, paragraph wording, captions, conclusion page expression)
- Whether anchored workflow was retained, to ensure stable inline image insertion

```text
Word generation completed:
- Markdown: <md path>
- Image directory: <images dir>
- Output document: <docx path>
- Recognized image count: <image_count>
- Inline images inserted: <used_inline_images>
- TOC enabled: <toc>
- End-of-doc gallery position: <gallery_position>
- Cover title: <title>
```

If there are limitations or anomalies, supplement together:

```text
Notes:
- Current TOC page is a simple TOC, does not carry real page numbers
- Markdown tables support basic structure, does not support complex merged cells
- Inline images are heuristic matching; if precise positioning is needed, suggest writing explicit image references in Markdown
```

## Result Check Points#

1. Output path exists and suffix is `.docx`
2. Image count matches actual recognizable images in directory
3. Cover title is not empty, also not placeholder text
4. If user provided a specified cover image, confirm cover image path exists
5. If `--inline-images` is enabled, check `used_inline_images` — if it is obviously abnormally 0; if 0, prioritize checking whether Markdown lacks image references, or whether section headings and image filenames have almost no semantically matchable content
6. If script reports error, prioritize checking input path, whether image directory exists, whether output path suffix is correct

