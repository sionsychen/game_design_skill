# Level Design Principles · Internal Reference for game-design Skill#

> This file summarizes core principles from *The Art of Game Design* (Jesse Schell) and *Level Up!* (Scott Rogers)
> and other classic game design books, translated into a **directly executable checklist for LEVEL mode MVP prototypes**.
> UI mode only applies to part of these (mainly feedback and affordance).
>
> These are design contracts written FOR the LevelPlayer / main scene / HUD, not empty theory.

---

## 1. Schell's Tenth-of-a-Second Rule (One-Tenth-of-a-Second Rule)#

> "Response to button pushes should be within 1/10 of a second." (Schell, AoGD §15)

**Practical application**:
- Player presses key → visual/auditory feedback must arrive within **100ms**
- LevelPlayer uses `_physics_process(delta)` (60fps = 16ms/frame) to process input, far below 100ms ✅
- HUD's `show_hint()` uses Tween 0.25s fade-in — **borderline**, but because pack has soft基调, allowing first frame ≤ 50ms color change hint.

**Self-check**: Player presses W → character immediately starts moving, no noticeable lag. If over 100ms, priority: Input processing > Physics > Rendering.

---

## 2. Schell's Juiciness (Layered Feedback for Small Actions)#

> A small input triggers **multi-layered feedback** (visual + auditory + tactile + numerical).

### LEVEL Mode Essential Juicy Feedback# (generic template, specific actions filled by system-spec):

| Player Action | Must-Have Feedback Layers |
|--------------|----------------------------------|
| Press key to switch equipment/item | ① Label text change ② show_hint soft-color hint ③ `[OUTFIT:equipped]` print ④ (Alpha) switch particle float-up |
| Long-press Space + traverse key ability prop | ① Player physics params switch (if glide class: gravity变小) ② show_hint("Reaction is coming~") ③ FOV微 enlarge ④ `[STATE:F-XXX:OLD->NEW]` print ⑤ (Alpha) expand particles |
| Long-press Space + NOT traverse | ① show_hint("Prepare XX first~") ② `[GRACEFUL:F-XXX:no_outfit]` print ③ Player continues free-fall, **non-blocking, no vibration** (soft failure) |
| Landing / Achievement | ① Player posture (MVP simplified: physics reset) ② `[F-XXX:event=landing]` ③ HUD numerical scroll ④ (Alpha) light halo particles + new object spawn |

**Anti-Juicy Red Line** (if pack declares soft基调): Screen shake / Red damage VFX / High-frequency sound blare — **NOT allowed**. Soft pack's Juicy is "additive layers" not "add weight", particle/SOUND/UI multi-layer soft overlay.

---

## 3. Player-Centric Design (Player-Centric)#

> "The most important skill for a game designer is listening — to Team, Audience, Game, Client, and Self." (Schell)

**Practice for MVP**:
- HUD bottom ControlsLabel MUST exist (player **always sees** operation instructions)
- capability_check broadcasts immediately on player equipment change, UI syncs in real-time (avoid "player doesn't know if they can do something now")
- Any "failure" path must give **soft-color text hint** (soft failure + show_soft_hint) — cannot let player guess why it failed.

**Anti-example**: Player long-presses Space with no reaction, no sound nor text hint → player thinks it's a bug. **Fix**: Hook rejection immediately `show_hint("Prepare XX first~")`.

---

## 4. Affordance · Affordance (Rogers / Totten)#

> Object's visual appearance should hint what player can do with it.

### Placeholder Palette's Affordance Language# (colors defined by pack.visual-vocabulary.md, below is semantic mapping example):

| Color Slot | Hints | Placeholder Usage |
|------------|--------|---------------------|
| `--color-primary` (main color) | "This is you / what you control" | Player cube / Main action button |
| `--color-accent` (accent) | "This is a place / key point / important object" | Target landmark / Clickable NPC / Interactable highlight |
| `--color-highlight` (reward) | "This is reward / collectible / target" | Collectible / Completion hint |
| `--color-neutral` (background) | "Neutral background / not a target" | Ground / Card background / Large block wall |
| `--color-secondary` (atmosphere) | "Atmosphere zone, maybe has secret" | Shadow / Indoor depth / Special zone |

**Practice**: Player walks into scene and sees **5m-away **accent-color pillar**, no text hint needed to know "that should be a place worth going to".

---

## 5. Sightlines · Sightline Guide (Rogers)#

> Use compositional sightlines to guide player's gaze toward the next target, not relying on text / task markers.

### MVP Placeholder Scene's Sightline Check#

- Player initial position (0, 1, 0), what is directly ahead (-Z direction)?
- Cannot be empty, should have at least 1 accent-color object (example: A005 at (7, 3, 7), visible from diagonal front)
- 5 accent objects cannot be arranged in a perfect circle (player will feel "boxed in"), should have dense-sparse variation
- High landmark (6m) should be **clearly visible against skyline contour** (✅ Current sky vs accent color contrast sufficient)

**Implementation Checklist** (Step 5 placeholder scene must check):
- [ ] Player's initial sight-front 90° sector has at least 1 accent-color object (next target hint)
- [ ] High landmark's color contrast against sky ≥ 0.3
- [ ] No "dead zones" (areas where player walks past and there's nothing)

---

## 6. Pacing · Rhythm (Rogers / Schell)#

> Tension ↔ Relaxation, New mechanic ↔ Familiar mechanic, Intense ↔ Quiet, alternate.

**If pack基调 is soft, pacing is "soft undulation", NOT "tension-climax"**:

| Beat | What Player Is Doing | MVP Implementation |
|------|---------------------|-----------------------|
| Quiet (opening) | Standing on ground, looking at surrounding landmarks | Default opening, player has NOT yet obtained key equipment, slowly walks around |
| First surprise | After equipping, being told "Try long-pressing" | Add hint "Try long-pressing Space" next to main action button |
| First trigger | Standing at landmark, long-pressing to react | Startup has hint "Reaction is coming~" + FOV微变 |
| Quiet (during use) | N-second soft experience, only ambient sound | During process HUD hides (only leave necessary hint) |
| Landing ritual | 1.5s lock camera to look around | At end, camera gently pulls back (MVP simplified: only Tween HUD) |
| Quiet (result) | Sees new object, reward numerical arrives | HUD number scroll + show_hint |

**Anti-Pacing**: Do NOT do "new mechanic every 5 seconds" / "new hint every 5 seconds". Soft pack's pacing is "small climax → long quiet → small climax".

---

## 7. Tutorialize Before Challenge · Teach Before Test (Rogers)#

> When introducing new mechanics, first teach in low-risk scene, then test in high-risk scene.

**MVP Application**:

- HUD bottom ControlsLabel always visible — equals "passive tutorial", does not interrupt
- Player first equips → show_hint("Equipped. Try long-pressing Space") — active hint
- Player first arrives at landmark 5m away → show_hint("Try from here") — context tutorial
- **Should NOT have**: Opening popup "Tutorial Dialog", blocking free exploration.

---

## 8. Verticality · Verticality (Totten / Rogers)#

> Level space is NOT a 2D plane; the Y-axis "up-down" is a design tool.

**MVP Application**:

- Landmark altitude = 6m, **far above player** (2m) — player must find a way to climb up (MVP stage simplified: can jump up / later use ability to get from other heights)
- Reward hint placed at 6.5m (landmark top + 0.5m) — visually "floating above landmark", hinting "move over to pick up"
- Ground + Landmark = two vertical layers. Alpha stage adds floating islands (15-25m), further layering
- **Vertical = Exploration Reward**: The higher you climb, the farther you see, there should be sightline's distant reward.

---

## 9. Foreshadowing & Breadcrumbs · Foreshadowing & Breadcrumbs (Totten)#

> What you see in the distance, player should later be able to reach + rewards along the way induce.

**MVP Application**:

- Player first stands on ground looking at landmark → landmark is "what you see in the distance"
- Player reaches high point → fulfill "distant → now standing on top" closed loop
- Scatter reward probability 15% around landmark — "breadcrumb" reward path
- **MVP stage enough**; Alpha adds floating islands + scattered props + NPCs, enriching breadcrumbs.

---

## 10. MDA / 8 Kinds of Fun (Mark LeBlanc · Schell §6)#

> Sensation / Fantasy / Narrative / Challenge / Discovery / Expression / Submission.

**Fun weight defined by pack/framework.md's `fun_profile` field**. Example (soft exploration pack):

| Fun Type | Pack Weight | MVP Implementation |
|----------|-------------|-----------------------|
| Sensation (sensory) | **High** | Camera / FOV / Visual / Ambient SOUND |
| Fantasy (fantasy) | **High** | Worldview set by pack |
| Discovery (discovery) | **High** | N landmark + Hidden collectibles |
| Expression (expression) | Medium | Photo / Sharing mode |
| Narrative (narrative) | Medium | Short quest |
| Challenge (challenge) | **Low** | Main mechanic is NOT skill challenge, it's experience |
| Fellowship (social) | Low | MVP single-player |
| Submission (immersion) | Medium | Low punishment, player zones out |

**Opposite**: Do NOT make soft pack's main mechanic into "challenge + timer + failure retry" — that violates Sensation/Discovery-dominated fun positioning, violates soft failure contract.

---

## 11. Iteration · Iterate (Schell · The Rule of the Loop)#

> "The more times you test and improve your design, the better your game will be."

**Iron Rule (SKILL.md §1) is this principle**: Open → Run → Read Output → Verify → Fix → Deliver. Each iteration < 30 min, run ≥ 3 rounds before delivering.

**Signals that trigger iteration in MVP stage**:
- Player (yourself) plays 30s then says "I don't know what to do next" → tutorial lacking
- Player long-presses Space then no feedback → Juicy lacking
- Player walks to landmark without noticing it → Sightline lacking
- Player feels "experience is not enjoyable" → physics params need tuning.

---

## 12. Self-Checklist (Must Pass for LEVEL Mode)#

- [ ] **One-tenth-of-a-second**: WASD / Space / Mouse view response < 100ms
- [ ] **Juicy**: Equipment switch triggers ≥ 3 feedback layers (Label + hint + print)
- [ ] **Affordance**: Pack 3 colors assigned by usage, no mixing
- [ ] **Sightline**: Player's initial sight-front 90° has at least 1 target hint
- [ ] **Tutorialize**: HUD bottom ControlsLabel always visible, first action shows show_hint
- [ ] **Verticality**: At least 1 landmark significantly higher than player (≥ 5x)
- [ ] **Foreshadowing**: Player's initial position can see at least 1 high target
- [ ] **Soft failure pacing** (if pack enabled): No failure retry, no timer pressure, no punishment popups
- [ ] **Fun positioning**: Conforms to pack/framework.md#fun_profile (if soft exploration: Sensation+Discovery+Fantasy dominated)
- [ ] **Iteration**: Ran at least 3 rounds of fix-test-fix.

---

## References#

- Jesse Schell, *The Art of Game Design: A Book of Lenses* (2014/2019), [Notes by Lex Summary](https://notesbylex.com/the-art-of-game-design-a-book-of-lenses-2nd-edition-by-jesse-schell)
- Scott Rogers, *Level Up! The Guide to Great Video Game Design* (3rd Ed.), [Wiley](https://www.wiley.com/en-us/Level+Up!+The+Guide+to+Great+Video+Game+Design,+3rd+Edition-p-9781394298761)
- Christopher Totten, *An Architectural Approach to Level Design* (Affordance / Verticality / Breadcrumbs concepts)
- Mark LeBlanc, *MDA Framework / 8 Kinds of Fun* ([gamedesigning.org Summary](https://gamedesigning.org/gaming/the-art-of-game-design/))
- [Game Studies Wiki — The Art of Game Design](https://game-studies.fandom.com/wiki/The_Art_of_Game_Design:_A_Book_of_Lenses)
