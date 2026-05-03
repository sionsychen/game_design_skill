# Design Framework · {Project Name}

> **Filling Guide**: This file defines what counts as "qualified design" for your project.
> Skills evaluate every impression proposal and direction plan against the standards here.
>
> Replace placeholders (`{...}`) section by section. Do not delete subsection headings.

---

## 1. Emotional DNA

The core emotional tone of your project. Choose 3-5 keywords, each with a "negative counterpoint" to clarify boundaries.

| Keyword | Meaning | Negative Counterpoint |
|---------|---------|----------------------|
| `{Keyword 1}` | {What this emotion means to the player} | {What would be wrong} |
| `{Keyword 2}` | ... | ... |
| `{Keyword 3}` | ... | ... |
| `{Keyword 4}` (optional) | ... | ... |
| `{Keyword 5}` (optional) | ... | ... |

**Emotional Peak Judgment**:

> If the design's peak is "{wrong peak type, e.g., pure sense of achievement}", that is not this project's style.
> This project's peak is "{correct peak description, 1 sentence + visual}".

---

## 2. Evaluation Dimensions

Skills use these dimensions to evaluate proposals. **No limit on number, recommended 3-6 dimensions**. Each dimension scored 0/1/2.

| Dimension | What the Player Is Doing | 0 pts | 1 pt | 2 pts |
|-----------|--------------------------|-------|------|-------|
| `{Dimension 1}` | `{player action description}` | None | Weak | Strong |
| `{Dimension 2}` | ... | ... | ... | ... |
| `{Dimension 3}` | ... | ... | ... | ... |
| `{Dimension 4}` (optional) | ... | ... | ... | ... |

**Total Score Threshold** (adjust by number of dimensions):
- ≥ {2/3 of full score} → Direction qualified
- Middle range → Some dimensions weak, strengthen them
- < {1/2 of full score} → Does not match style, redo

---

## 3. Core Mechanic Hook (Optional)

If the project has an "exclusive mechanic deeply tied to gameplay" (e.g., a certain ability system, interaction mechanic),
define it here: **Impression proposals must fill in the field "Linkage between this proposal and this mechanic"**.

> The core mechanic of this project is `{mechanic name}`. Impression proposals must explain
> "whether this system links with {mechanic name}, and how". Even if there is no linkage,
> explicitly write "does not involve {mechanic name}".

If there is no such exclusive mechanic, delete this section.

---

## 4. Risk Deweighting Signals

When the following signals appear, the document must flag them in red or downgrade. Fill in according to your project's characteristics:

- `{Signal 1, e.g., pure numerical stacking}`
- `{Signal 2, e.g., excessive daily burden}`
- `{Signal 3}`
- `{Signal 4}`
- `{Signal 5}`
- `{Signal 6}`

---

## 5. System Type Pool (Direction Variant Optional Pool)

When doing direction variants (`sy-game-design-impression-more`), directions are selected from the following types.
**Core loops must differ between types**; reskins are not allowed.

| Type | One-Sentence Core Loop | Dominant Dimension(s) | Typical Output |
|------|------------------------|----------------------|---------------|
| `{Type 1}` | `{player loop}` | `{corresponding dimension}` | `{what the player gets}` |
| `{Type 2}` | ... | ... | ... |
| `{Type 3}` | ... | ... | ... |
| `{Type 4}` (optional) | ... | ... | ... |
| `{Type 5}` (optional) | ... | ... | ... |
| `{Type 6}` (optional) | ... | ... | ... |

### Differentiation Hard Rules

- Different types → Default qualified
- Same type → Must have significant difference in "dominant dimension combination" or "player time scale"
- Two directions "one-sentence descriptions can be merged" → Is a reskin, must redo

---

## 6. UX Verb List (Optional, only for sy-game-design-3js-mvp)

If the project has a clearly defined set of core interaction verbs (user verbs, e.g., "Collect / Express / Nurture / Explore", "Hit / Push / Pull / Jump"),
the prototype skill will arrange UI / node positions by these verbs' priority when mapping spec → scene.

```yaml
ux_verb_list:
  - name: "{Verb 1, e.g., Express}"
    weight: {1-10}    # Visual weight in prototype layout
    typical_ui: "{corresponding UI type, e.g., dressing table / shop / index}"
  - name: "{Verb 2}"
    weight: {1-10}
    typical_ui: "{...}"
  - name: "{Verb 3}"
    weight: {1-10}
    typical_ui: "{...}"
```

If missing, the prototype skill arranges using the spec's F-XXX tree order (default behavior).

If not running a prototype, delete this section.
