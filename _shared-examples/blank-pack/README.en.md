# Blank Pack · Empty Style Template

A **completely blank** pack template. Copy it to your own project and fill it in.

**What is a Pack?** A set of Markdown files describing your project's unique:
- Design framework (emotional tone, evaluation dimensions, system types)
- Visual vocabulary (color palette, materials, image generation keywords)
- Player segments (personas, sensitivity, language tone)
- Writing tone (allowlist / blocklist words)

The `game-design-*` series skills read the files in your pack as style context injected into the workflow during execution.

---

## File List

| File | Used by Skill | Required? |
|------|---------------|-----------|
| [framework.md](framework.md) | `sy-game-design-impression`, `sy-game-design-impression-more` | Required |
| [visual-vocabulary.md](visual-vocabulary.md) | `sy-game-design-img-prompts` | Only if doing image generation |
| [player-segments.md](player-segments.md) | `sy-game-design-player-comments` | Only if doing player sentiment simulation |
| [tone.md](tone.md) | All design / polishing skills | Recommended |

---

## How to Start

1. Copy the entire `blank-pack/` directory to your project and rename:
   ```
   cp -r _shared-examples/blank-pack/ /path/to/your/project-pack/
   ```

2. Replace the placeholders (`{...}`) in each file following the "filling guide" at the top of each file. Keep the structure; only change the content.

3. Pass your pack path when calling a skill:

   **Claude Code**:
   ```
   > Use D:\my-project\style-pack\ to create an impression proposal, system name "xxx"
   ```

   **OpenClaw / API**:
   ```json
   {
     "pack_path": "/path/to/your/project-pack/"
   }
   ```

---

## Minimum Viable Pack

Want to quickly validate the entire workflow? **You only need two files**:
- `framework.md` (defines evaluation dimensions)
- `tone.md` (defines writing tone)

Other files can be added later. Skills will downgrade or prompt when the pack is missing corresponding files.

---

## Pack Design Tips

- **Emotional DNA** (framework.md §1) determines the entire pack's temperament. Fill this section thoroughly before writing others.
- **Evaluation dimensions** (framework.md §2) have no limit, but fewer than 3 dimensions makes scoring meaningless, and more than 8 dimensions is hard to read at a glance. Recommended: 3-6 dimensions.
- **Player segments** (player-segments.md) must be based on **real observation**. Do not use generic frameworks like Bartle's taxonomy to fill this in.
- When **updating the pack**, if you rename fields, remember to search for all callers using this pack.
