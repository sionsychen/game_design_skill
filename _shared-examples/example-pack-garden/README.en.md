# Gardening Simulator · Example Pack

This is a fully filled example pack on the theme of "Healing Balcony Gardening Simulator".
Copy directly to your own project directory and rename, or fill in your own pack by comparison.

```bash
cp -r _shared-examples/example-pack-garden ~/my-pack
# Then modify the placeholders in my-pack/*.md
```

---

## Theme Overview

**Project Codename**: Tiny Greenhouse  
**Genre**: Healing single-player planting / decoration sandbox  
**Target Platform**: PC + iOS + Android (landscape)  
**Expected Audience**: Ages 25-40, stressed from work, seeking small comforts, female players (80%) + male players (20%)  
**Core Emotion**: Relaxed / Micro-order / Living in the moment / Self-expression

---

## File List

| File | Filled? | Used by Which Skill |
|------|----------|----------------------|
| `framework.md` | ✅ Fully filled | impression / impression-more / data-points |
| `visual-vocabulary.md` | ✅ Fully filled | img-prompts / 3js-mvp (derive palette) |
| `player-segments.md` | ✅ Fully filled | player-comments |
| `tone.md` | ✅ Fully filled | md-to-word / all skill writing styles |
| `exec-env.md` | ✅ Fully filled (team size 5, indie studio) | system-spec / numbers / dev-plan / etc. |
| `image-gen.md` | ✅ Fully filled (nano-banana-pro primary, gpt-image-2 fallback) | prompts-to-img / 3js-mvp |

---

## How to Validate Pack Usability

### Quickest Validation (2 minutes)

In Claude Code, call:

```
> Use _shared-examples/example-pack-garden to create an "Greenhouse Expansion" impression proposal
```

Expected output: 1 markdown file, emotional keywords hit "Relaxed / Micro-order / Living in the moment / Self-expression", evaluation dimensions scored by the 5 dimensions in framework.md.

### Full Validation (30 minutes)

Run the full workflow:

```
> Use _shared-examples/example-pack-garden to run the full workflow, theme "Greenhouse Expansion", endpoint select 🅑 Executable
```

Expected output: 7 documents (system-spec / numbers / ui-spec / art-brief / qa-cases / data-points / dev-plan) + a dev-plan with complete dependency graph + scope partitioning.

---

## Design Choices of This Pack

- **Small team (5 people)** —— Demonstrates the role downgrade matrix effect of exec-env (no data analyst → data-points downgrades to "suggested analytics events" list)
- **PC + mobile + landscape** —— Triggers ui-spec's multi-platform considerations
- **HYBRID mode suitable** —— Single protagonist (player is the gardener) + lots of 2D HUD (seeds/tools/temp/humidity) → 3js-mvp's HYBRID mode default value
- **No combat / no confrontation** —— framework.md risk signals explicitly block, preventing AI from steering directions off-track
- **Soft pastel + wood grain + glass** —— visual-vocabulary provides a complete palette and material language, directly inherited by 3js-mvp

---

## Relationship with blank-pack

`blank-pack/` is a blank template; all fields are placeholders `{...}`.
`example-pack-garden/` is a **filled-in example** of this blank template, showing "what it looks like after filling".

Newcomers don't know how to fill in blank-pack → First look at example-pack-garden's filling method → Then go back to blank-pack to modify their own.
