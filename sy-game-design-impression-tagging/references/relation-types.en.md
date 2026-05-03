# 4 Relation Types · Internal Reference for sy-game-design-impression-tagging

> Criteria for judging relationships between impression-doc pairs.
> Each relation type has explicit qualifying conditions —
> do not annotate by feel. When in doubt, "no annotation" is better than a wrong one.

---

## 1. Overview of the 4 Relation Types

| Type | Section heading | Essence |
|------|----------------|---------|
| Functional Linkage | `### Functional Linkage` | A and B cooperate at the functional level, share resources, or feed into each other |
| Advanced Feature | `### Advanced Feature` | A is the foundation for B; B is a deepening of A (progressive relationship) |
| System Conflict | `### ⚠️ System Conflict` | A and B clash at the **functional implementation** level |
| Design Conflict | `### ⚠️ Design Conflict` | A and B clash at the **design philosophy / player-experience goal** level |

Use only these 4 types. **Do not add new types** or create sub-categories.

---

## 2. Functional Linkage — Qualifying Criteria

Two systems directly cooperate at the functional level: A's output feeds into B's input, or A and B share the same underlying mechanism.

**At least 1 of the following must match**:

- A produces content / resources that B consumes (e.g. workshop produces outfits → trade circulation)
- A and B share the same data / tags / scoring system (e.g. outfit ranking and resonance tower share tag weights)
- A provides a space or context; B runs within it (e.g. home provides space → photo wall displays inside it)
- A and B operate on the same underlying entity (same character, same vehicle, same NPC)

**Does not count as Functional Linkage**:
- Two systems share the same worldview → not linkage (that's worldview overlap, not functional cooperation)
- Two systems both require the player to click buttons → not linkage (same interaction pattern ≠ linkage)

---

## 3. Advanced Feature — Qualifying Criteria

A is the deepening, extension, or higher-level version of B; a **progressive relationship** exists, not a parallel one.

**At least 1 of the following must match**:

- B requires A's foundation in order to function (e.g. upgrade progression requires an outfit acquisition system first)
- A and B are different depth levels of the same system (e.g. basic exploration → pet-assisted exploration → sky-island exploration)
- B adds a social / competitive / economic dimension on top of A (e.g. photography → UGC contest)
- A is the entry-level version; B is the expert version

**Annotation direction**:
- In document A, annotate "B is the advanced version of this system"
- In document B, annotate "A is the foundation of this system"
- **Both sides must be annotated** — annotating only one side is not allowed

---

## 4. ⚠️ System Conflict — Qualifying Criteria

Two systems may conflict at the **functional implementation** level, causing player confusion, resource contention, or experience contradictions.

**At least 1 of the following must match**:

- Two systems compete for the same player resource (time / materials / energy / entry points)
- The functional boundaries of the two systems are blurry; players can't tell which one to use
- Two systems share an underlying module but have conflicting requirements (e.g. the same vehicle needs slow-travel vs. racing feel)
- Two systems coexist and destabilise the economic system (e.g. two progression paths both consume the same material type but at inconsistent conversion rates)
- Two systems crowd out each other in UI / entry-point placement

**Note: distinction from "Functional Linkage"**: sharing an underlying layer but **harmoniously** = Linkage; sharing an underlying layer but **clashing** = Conflict.

---

## 5. ⚠️ Design Conflict — Qualifying Criteria

Two systems are in tension at the level of design intent or design philosophy, potentially causing the player's experience goals to contradict each other.

**At least 1 of the following must match**:

- Two systems give opposite answers to "how the player should spend their time online"
- Two systems hold contradictory expectations for "what emotion the player should feel"
- Two systems take opposing stances on "should assets circulate or accumulate"
- Two systems conflict on "player freedom vs. optimal competitive strategy"
- Two systems conflict on pacing: "slow down and stay vs. speed up and consume"

**Distinction from System Conflict**:
- System Conflict = **technical / functional** clash (resource contention, UI crowding, numerical contradiction)
- Design Conflict = **philosophical / intentional** clash (slow vs. fast, companionship vs. competition, accumulate vs. circulate)

---

## 6. Writing Format

Every bi-directional link must include a **one-sentence explanation** (after the `—` dash):

```markdown
### Functional Linkage
- [[【v0.1】{project-prefix}_XX_XXXX_Impression]] — cards produced by this system can be displayed in the XX system
```

### Requirements for the one-sentence explanation

- No more than 30 characters
- State the **specific** linkage point — do not write "there is a connection"
- Write at the player-action level, not the module level:
  - ❌ "functional modules overlap"
  - ✅ "photos taken in this system appear in XX's album page"

---

## 7. Bidirectional Consistency

**Relations must be annotated in both directions.** If A → B is tagged as "Functional Linkage", B → A must also be tagged as "Functional Linkage".

| Type | Wording at A → B | Wording at B → A |
|------|-----------------|-----------------|
| Functional Linkage | "this system produces → XX system consumes" | "XX system produces → this system consumes" |
| Advanced Feature | "XX is the advanced version of this system" | "XX is the foundation of this system" |
| System Conflict | "conflicts with XX over Y resource" | "conflicts with XX over Y resource" |
| Design Conflict | "XX leans competitive; this system leans companionship" | "XX leans companionship; this system leans competitive" |

### Verification rule

After scanning all documents, cross-check once:
- For every A → B relation, check whether document B has a corresponding B → A relation
- If missing → add it
- If the two sides contradict (e.g. A annotates Linkage, B annotates Conflict) → **stop and ask the user; do not adjudicate unilaterally**
