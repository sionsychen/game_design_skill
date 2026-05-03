# Design Framework · Tiny Greenhouse (Healing Balcony Gardening)

---

## 1. Emotional DNA

| Keyword | Meaning | Negative Counterpoint |
|---------|---------|----------------------|
| **Relaxed** | Player can enter a "zoning out" state within 30 seconds of opening the game, no pressure, no countdown, no forced operations | ❌ Time-limited challenges, ❌ stamina consumption countdown, ❌ red warning flashing |
| **Micro-Order** | The sense of "mild OCD satisfaction" when the player organizes pots / arranges tools / prunes branches | ❌ Completely free chaos, ❌ grid forced alignment (deprives player choice) |
| **Living in the Moment** | Within a single session (5-15 minutes), only focus on the 1-2 plants in front of you, not interrupted by global tasks | ❌ Multi-threaded concurrent tasks, ❌ notification red dots, ❌ push-style daily lists |
| **Self-Expression** | Player leaves a "this is mine" imprint in the greenhouse through plant choices / decorations / lighting | ❌ Single optimal solution, ❌ system scores player aesthetics, ❌ forced stylization |

**Emotional Peak Judgment**:

> If the design's peak is "completed a high-difficulty challenge / got a rare reward", that is not this project's style.
> This project's peak is "a plant I've nurtured for three weeks finally bloomed / the evening sunlight slants in and the player stops to admire their greenhouse".

---

## 2. Evaluation Dimensions

| Dimension | What the Player Is Doing | 0 pts | 1 pt | 2 pts |
|-----------|--------------------------|-------|------|-------|
| **Sense of Relaxation** | Whether the player's heartbeat is steady and shoulders are relaxed while doing it | Operation is tense / time pressure | Single operation is relaxing, but external task progression exists | Zero pressure throughout, player can leave at any time |
| **Micro-Order** | Proportion of fine operations like organizing / arranging / pruning | Almost no fine operations | Exists but < 30% | Core operation is fine organizing |
| **Living in the Moment** | Whether attention is distracted within a single 5-15 minute session | Multiple tasks competing for attention | Main task is clear but there are distractions | Each time only focuses on 1-2 objects |
| **Self-Expression** | How much the player's final result reflects their own aesthetics | No expression space | Has decoration slots but few options | Large free combination + significant differences between players' works |
| **Biological Feel** | Whether plants / tools are treated as living objects with their own "personality" | Pure data | Visual differences but no behavioral differences | Different plants have different growth habits + feedback |

**Total Score Threshold** (full score 10):
- ≥ 7 → Direction qualified
- 4-6 → Some dimensions weak, strengthen them
- < 4 → Does not match style, redo

---

## 3. Core Mechanic Hook

> The core mechanic of this project is **"Plant Personification Feedback"** —— Each plant has its own state (thirsty / satiated / excited / wilting / waiting to bloom) + anthropomorphic micro-animations +
> Micro-expression changes after player care. Impression proposals must explain "whether this system links with plant personification feedback, and how". Even if there is no linkage,
> explicitly write "does not involve plant personification feedback".

---

## 4. Risk Deweighting Signals

When the following signals appear, the document must flag them in red or downgrade:

- **Combat / Confrontation / Killing** —— The protagonist is a gardener, not a warrior
- **Countdown Pressure / Stamina / Death** —— Violates "Relaxed"
- **Red UI Warnings / Flashing Notifications** —— Visual aggressiveness
- **Forced Daily Lists / Check-ins** —— Violates "Living in the Moment"
- **Single Optimal Solution / Scoring Player Aesthetics** —— Violates "Self-Expression"
- **Numerical Stacking / Gacha Pity Dominated** —— Not a numerical game

---

## 5. System Type Pool (Direction Variant Optional Pool)

| Type | One-Sentence Core Loop | Dominant Dimension(s) | Typical Output |
|------|------------------------|----------------------|---------------|
| **Planting & Nurturing** | Choose seeds → Water & prune → Wait for bloom → Place in pot | Biological Feel + Living in the Moment | A potted flower in bloom |
| **Greenhouse Decoration** | Collect pot racks / decorations → Place → Adjust lighting → Screenshot | Self-Expression + Micro-Order | A greenhouse screenshot |
| **Plant Index** | Collect seeds → Experiment with crossbreeding → Record blooming conditions → Unlock entries | Biological Feel + Micro-Order | A complete plant index |
| **Seasonal Workshop** | Seasonal raw materials → Dry / Press / Distill → Bottle and give to friends | Micro-Order + Self-Expression | A set of seasonal crafts |
| **Greenhouse Visitor** | Neighbor NPC visits → Sees player's flowers → Gives / Learns / Leaves a story | Self-Expression + Relaxed | NPC relationship map |

### Differentiation Hard Rules

- Different types → Default qualified
- Same type → Must have significant difference in "dominant dimension combination" or "player time scale"
- Two directions "one-sentence description can be merged" → Is a reskin, must redo

---

## 6. UX Verb List

```yaml
ux_verb_list:
  - name: "Plant"
    weight: 9
    typical_ui: "Seed selection / Sowing animation / Seedbed"
  - name: "Tend"
    weight: 8
    typical_ui: "Watering / Pruning / Fertilizing toolbar"
  - name: "Admire"
    weight: 7
    typical_ui: "Greenhouse free camera / Screenshot / Time-of-day switch"
  - name: "Decorate"
    weight: 6
    typical_ui: "Decoration drag / Lighting color adjustment / Theme preset"
  - name: "Log"
    weight: 5
    typical_ui: "Index / Calendar / Notes"
```
