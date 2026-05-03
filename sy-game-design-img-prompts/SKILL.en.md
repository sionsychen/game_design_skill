---
name: sy-game-design-img-prompts
description: Use when converting a game-design impression doc or direction plan into a structured image-prompts document for concept / mood / prototype images. Triggers include "基于印象案出图" "根据策划案产出生图 prompts" "把这个印象案转成生图 prompt" "先出原型图 prompts" "整理出图提示词". Produces a Markdown prompts doc. Visual vocabulary (keywords, colors, materials, UI master rules) is fully driven by a user-supplied `visual_pack` (no built-in style bias). If any image needs game UI AND pack enables UI master, emits a UI master block before single-image prompts.
---

# Impression Doc → Image Prompts Skill

Transform an existing impression document / direction document into a **prompt Markdown directly feedable to image generation models**.
All visual constraints (keywords, color palette, materials, UI master) come from the **visual pack**.

---

## Workflow Overview

```
Input document + visual pack
  ↓
Step 1 · Pack loading + read two references
  ↓
Step 2 · Path decision + image count decision + style override decision
  ↓
Step 3 · Extract experience skeleton + UI determination
  ↓
Step 4 · If any UI image AND pack enables UI master, write UI master settings block first
  ↓
Step 5 · Generate prompts for each image (using template.md)
  ↓
Step 6 · Append unified style words + negative words (read from pack)
  ↓
Step 7 · Save to disk + path report
```

---

## Step 1 · Pack Loading + Read References

### 1.1 Pack Loading

Pack loading priority:
1. `pack_path` parameter → read `{pack}/visual-vocabulary.md`
2. Single-file parameter `visual_pack_path` → read only that file
3. No pack → ask

When no pack, AskUserQuestion:

```
question: "Image generation needs a visual pack to define keywords, colors, and material constraints. Where is your pack?"
header: "Visual Pack"
options:
  - label: "I have a pack, tell me the path"
    description: "I'll generate prompt rules according to your pack."
  - label: "Skip binding, use plainest descriptions"
    description: "Downgrade mode: prompts only describe scene and subject, no style keywords."
  - label: "Generate a blank pack template for me to fill in first"
    description: "Copy `_shared-examples/blank-pack/visual-vocabulary.md` for you to modify."
multiSelect: false
```

### 1.2 Read References

- `references/ui-master-pattern.md` — UI master rules
- `references/template.md` — output document structure

---

## Step 2 · Three Startup Decisions

### 2.1 Path Decision

```
question: "Where should the image prompts be saved?"
header: "Output Path"
options:
  - label: "{Project Workspace}/img-prompts/ (Recommended)"
    description: "Follow project workspace conventions."
  - label: "Same directory as source document"
    description: "Convenient for paired management."
  - label: "Manually specify current workspace"
    description: "You provide the absolute path."
multiSelect: false
```

### 2.2 Image Count Decision

**First auto-judge** N images (by experience stage, not feature count), show reasoning, then ask:

```
question: "I initially judge {N} images are needed, corresponding to {anchor summary}. Correct?"
header: "Image Count"
options:
  - label: "Correct, {N} images (Recommended)"
    description: "Proceed with my judged count and anchors."
  - label: "I want to adjust the count"
    description: "Tell me how many you want, and which anchors to add/remove."
  - label: "First only 1-2 most critical images"
    description: "Verify style first, then complete the rest later."
multiSelect: false
```

**Default judgment rules**:
- Single core loop → 3-4 images
- Clear 4-stage experience chain → 4 images
- User explicitly wants direction comparison → 5-8 images
- **Do not mechanically pile up images just to "look complete"**

### 2.3 Style Override Decision (only when user provides reference images/special style)

Default uses visual pack baseline, **do not ask user**. Only when the user has already provided new reference images in Step 1 or says "use a different style", then ask:

```
question: "The style you mentioned deviates from the default pack baseline. Partial override or full replacement?"
header: "Style Override"
options:
  - label: "Partial override, keep pack main tone (Recommended)"
    description: "Only change the items you specified (color/material), other pack constraints retained."
  - label: "Full replacement"
    description: "Completely switch to the style you provided, discard all pack constraints."
multiSelect: false
```

If override occurs, this round's output document must include a "Style Override Explanation": new reference source / which items changed / which pack constraints retained / which replaced.

---

## Step 3 · Extract Experience Skeleton + UI Determination

### 3.1 Extract from Document

- Core experience goals
- Player experience chain
- Most memorable points worth visualizing
- 3-6 stages/scenes most visually distinguishable
- Which stages rely on game UI to convey information
- Which stages suit pure scene/character/emotion atmosphere images

### 3.2 UI Determination (do for each experience anchor)

| Visual Focus | Determination |
|---------|------|
| Function understanding, gameplay operation, numeric/feedback reading, interface flow | **UI needed** |
| Atmosphere, companionship, emotion, space, character posture, world-building | **UI not needed** |
| Simultaneously carries emotion + function | **Split into two**: one atmosphere image + one UI image (do not mix) |

**High probability needs UI**: menu/function page / settlement / scoring / quest tracking / map / event main interface / photo / filter / home / shop / collection
**High probability does not need UI**: world-building concept art, first-glance emotion image, clothing material display, scene wonder, exploration moment, story performance

---

## Step 4 · UI Master Settings Block (Conditionally Prepend)

**When both conditions are met**, must write UI master settings block first:
1. Any image in this round needs UI
2. visual pack section 8 (UI Master) is enabled (not in "delete this section" status)

Follow `references/ui-master-pattern.md` sections 2-3, fill in all 8 required fields.

**If pack has not enabled UI master**, UI images still exist, but single-image prompts can be freely organized without forcing a prepend master block.

**If all images in this round are non-UI**, keep this block in the document but mark "No, no UI images in this round".

---

## Step 5 · Generate Prompts for Each Image

Read `references/template.md`, strictly follow its structure.

### 5.1 Each Image Must Fill

- Image title
- Purpose
- UI determination (Yes / No, reasoning)
- 1-2 sets of prompts
- Visual key points

### 5.2 Prompt Hard Rules (all images)

Each set of prompts **must simultaneously**:

1. Include all required anchors defined in visual pack section 1 (Chinese anchor + English anchor + ≥3 keywords)
2. Write at least 2-4 concrete elements from visual pack (color / material / decoration / composition features)
3. Must not omit subject relationship, scene state, emotional tone
4. Avoid deviation styles from visual pack section 7

If pack is not loaded, skip rules 1-2, prompts only keep scene/subject description (downgrade).

### 5.3 UI Image Extra Hard Rules (only when pack enables UI master)

Follow `references/ui-master-pattern.md` sections 4-5:
- **First** UI master summary reference sentence
- **Then** current page difference sentence
- **Then** other supplements (subject, light/shadow, camera)
- Explicitly declare: `shared UI style` / `consistent UI system`
- Any readable text in the image must use the language specified by the pack

### 5.4 Non-UI Image Extra Rules

- **Avoid** adding strong UI elements in prompts
- Keep focus on character, scene, emotion
- Do not reference UI master

---

## Step 6 · Append Unified Style Words + Negative Words

Read from visual pack sections 1 and 7, append at the end of the document:

- Unified style supplement words (reusable, from pack section 1)
- Negative constraint words (from pack section 7)
- Final suggestions (priority image order / which images to verify first)

---

## Step 7 · Save + Report

### Filename

`{gameplay_name}_ImagePrompts.md`

Replace file system invalid characters with underscores first.

### Overwrite Confirmation

If a same-name file already exists:

```
question: "Target file already exists: {path}. How to handle?"
header: "Overwrite Method"
options:
  - label: "Append version number _v2, keep old (Recommended)"
  - label: "Overwrite old file directly"
multiSelect: false
```

### Return Format

After completion, concisely list in reply:

1. Total {N} images planned this round
2. Among them UI images {M} / non-UI images {N-M}
3. 1 set or 2 sets of prompts per image
4. Absolute file path
5. Pack loading status (loaded / downgraded / partially overridden)
6. Next optional actions:
   - "Start batch image generation" → `sy-game-design-prompts-to-img`

---

## Self-Check List

Check before saving:

- [ ] Step 1 pack loading status clear
- [ ] Determined how many images to output, user approved count
- [ ] Each image has a clear experience role
- [ ] Each image has UI / non-UI determination
- [ ] If pack enables UI master AND there are UI images, master settings block is **before** all single-image prompts
- [ ] All UI images reference the same UI master (if master is enabled)
- [ ] All UI image prompts require readable text in the language defined by pack
- [ ] Non-UI image prompts have no unnecessary UI elements
- [ ] Each set of prompts includes all required anchors defined in pack section 1
- [ ] Avoided deviation styles from pack section 7
- [ ] Path confirmed by user in Step 2.1
- [ ] Image count confirmed by user in Step 2.2

---

## What Not To Do

- **Do not**: Actually generate images (let `sy-game-design-prompts-to-img` do that)
- **Do not**: Invent style keywords without a pack (just downgrade, do not fabricate)
- **Do not**: Freely organize all UI images (if pack enables UI master, must follow rules to prepend master block)
