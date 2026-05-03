# UI Master Style Block · Rules and Template

> Whenever **any image** in the current batch is classified as "requires UI", a
> UI Master Style Block must be generated at the top of the output document before
> writing the per-image prompts.
>
> The purpose of the UI Master Block is to make all UI images produced in the same batch
> look as though they belong to **the same product and the same UI system**.

**Note**: this skill applies the UI Master Block **only when the visual pack has enabled a UI Master section** (section 8 or equivalent field). If the pack has not enabled the UI Master, individual image prompts may be organised freely without a mandatory master block prefix.

---

## 1. Why the Master Block Must Come First

Looking at each UI prompt in isolation makes it easy to pick "good-looking UI descriptions" for each one independently. The result:
- Page 1: glassmorphism + rounded corners
- Page 2: lace decoration + sharp corners
- Page 3: glowing HUD + thin outlines

Each image looks fine on its own; placed side by side they look like three different games. The UI Master Block locks the **overall visual system** first so each image can only describe "what makes this page different" — it cannot rewrite the visual language.

---

## 2. The 8 Items Every UI Master Block Must Cover

Fields are read from section 8 of the visual pack (if the pack does not provide them, use skeleton defaults but explicitly state that downgrade has occurred):

| Item | Description | Source |
|------|-------------|--------|
| 1. Overall aesthetic | How the UI as a whole feels | visual pack section 8 |
| 2. Colour system | Primary / secondary / accent / glow colours | visual pack section 2 |
| 3. Material language | Material descriptions for panels / buttons / decorations | visual pack section 3 |
| 4. Component language | Unified design of buttons / tabs / cards / dialogs | visual pack section 5 |
| 5. Typography / layout | Font weight, hierarchy, readability | visual pack section 8 |
| 6. Decorative motif | Decorative elements that run through every page | visual pack section 8 |
| 7. Text language | Language of all readable text in the UI | visual pack section 8 |
| 8. Style reference page | Which page type in the project this UI Master primarily inherits from | visual pack section 8 |

---

## 3. UI Master Style Block Output Template

```markdown
## UI Master Style Block

- **UI requirement detected**: yes / no
- **UI Master name**: {internal name for this batch's UI Master}
- **Primary style reference page**: {from pack section 8}
- **Overall aesthetic**: {}
- **Primary / secondary / accent colour**: {from pack section 2}
- **Material and light quality**: {from pack section 3}
- **Common component language**: {from pack section 5}
- **Decorative motif**: {from pack section 8}
- **Default text language**: {from pack section 8}
- **Master reference keywords** (all subsequent UI image prompts must reuse these):
  - Follow "{UI Master name}"
  - `shared UI style`
  - `consistent UI system`
  - `unified interface visual language`
  - `same product UI family`
- **Permitted variation**: page-specific functional differences only — overall visual system drift is not allowed
```

---

## 4. Fixed Sentence Structure for Each UI Image

Order is mandatory. **Always write the master summary reference sentence first, then the current-page difference sentence**, before adding any body, lighting, or camera details.

### Sentence 1 · UI Master Summary Reference (required)

```
Following the unified interface visual system of "{UI Master name}",
maintaining consistent {primary/secondary/accent colour}, {material language}, {component language}, {decorative motif},
with all readable text in {text language}
```

### Sentence 2 · Current Page Difference (required)

```
The current page is a {page type} whose core function is {this page's function},
the interface foregrounds {unique information hierarchy / action area / feedback area},
with character and scene presented as {layering method / compositional relationship}
```

### Optional additions (recommended, not mandatory)

- Subject (who)
- Action / state (doing what)
- Scene (where)
- Mood (what feeling)
- Camera / composition / lighting

---

## 5. Hard Rules for UI Image Prompts

Each UI image prompt **must simultaneously satisfy**:

1. Explicitly state "game UI interface" / `game UI` / `game interface`
2. State the interface perspective (guided by "primary style reference page" in pack section 8)
3. State layout features: buttons, tabs, cards, overlays, status bars, quest trackers, currency area, score area
4. State the relationship between UI and character / scene: overlay / semi-transparent layer / right-side panel / bottom action bar
5. Maintain the overall aesthetic defined in pack section 1 (if pack doesn't define it, at minimum "readable, polished")
6. Explicitly declare reference to the UI Master: "following UI Master style block" / `shared UI style` / `consistent UI system`
7. If the image contains any buttons, tabs, titles, hints, or labels, those text elements **must use the text language defined in the pack**

---

## 6. Handling Non-UI Images

If an image is classified as "does not require UI" (mood shot, atmosphere illustration, character freeze-frame):

- **Avoid** adding strong interface elements to the prompt (buttons, panels, status bars)
- Keep the image focused on character, scene, and mood
- No need to reference the UI Master
- Still required to satisfy the keyword requirements in visual pack section 1
