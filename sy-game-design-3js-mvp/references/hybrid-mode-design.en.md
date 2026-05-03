# HYBRID Mode Design Rationale: 3D Core Object + 2D HUD#

HYBRID is the **4th MVP mode** (between LEVEL and UI) — core 3D object + 2D icon UI, suitable for **single-protagonist focused gameplay**: **role-playing / dress-up / collection display / realistic simulation / desktop interaction / dress-up stage**.

---

## 1. When to Use HYBRID Mode#

### Typical Gameplay#

| Gameplay Category | Core 3D Object | 2D HUD |
|------------------|---------------|---------|
| **Role-Playing (Single Protagonist)** | Protagonist model + Interactive props | Status + Level + Action buttons |
| **Dress-Up** | NPC / Protagonist 3D standing | Clothing/Accessories thumbnail grid |
| **Collection Display** | Display pedestal + 3D exhibits | Index grid + Detail panel |
| **Realistic Simulation** | Simulated object (potted plant/pet/...) 3D | Parameter adjustment + Feedback |
| **Desktop Interaction** | Desk + 3D prop placement | Step hints + Finished product rating |

### NOT Suitable for HYBRID Gameplay#

- **Pure UI** (gacha / index / shop) → Use UI mode
- **Large world exploration** (exploration / collection) → Use LEVEL mode
- **Pure story cutscene** (dialogue / performance) → Use FIXED_CAM mode#

---

## 2. Layout Model#

```
┌─────────────────────────────────────────────────────┐
│           3D Canvas (60-70%)                     │ ← Core object
│      ┌─────────────────────────┐                    │
│      │                         │  ┌───────────┐     │
│      │   [ 3D Core Object ]        │  │  2D HUD   │     │
│      │                         │  │  (right    │     │
│      │   [ 3D props surrounding ]        │  │   30-40%) │     │
│      │                         │  └───────────┘     │
│      └─────────────────────────┘                    │
└─────────────────────────────────────────────────────┘
```

Compact layout for mobile (< 1200px): Top-bottom layout
```
┌─────────────────────────┐
│                         │
│    3D Canvas (top 70%)    │
│                         │
├─────────────────────────┤
│    2D HUD (bottom 30%)  │
└─────────────────────────┘
```

### CSS Grid Implementation#

```css
#hybrid-layout {
  display: grid;
  grid-template-rows: 1fr auto;      /* default vertical */
  grid-template-areas: "stage" "hud";
}
@media (min-width: 1200px) {
  #hybrid-layout {
    grid-template-rows: 1fr;
    grid-template-columns: 1fr 420px;
    grid-template-areas: "stage hud";
  }
}
```

---

## 3. Prop Arrangement Algorithm#

Core object at center (y=0.8, z=0), arrange N props around it:

```js
const N = props.length;
for (let i = 0; i < N; i++) {
  // Front arc -90° ~ +90° (not behind, camera cannot see)
  const a = (i / (N - 1)) * Math.PI - Math.PI / 2;
  const r = 2.8;          // radius (away from core body, avoid clipping)
  const z_scale = 1.5;    // Z depth ratio (front shallow, back deep, camera doesn't penetrate)
  prop.position.set(
    Math.sin(a) * r,          // x
    1.2,                       // y (slightly above core body center, human eye level)
    Math.cos(a) * z_scale + 1.2,  // z (nearest point at z=2.7, camera at z=5.5 far enough)
  );
}
```

**Formula principles**:
- N props arranged on front arc, use sin/cos distribution
- Radius ≥ core object bounding sphere × 2.5 (generally 2.8 is large enough)
- Prop y slightly below core object center, simulating "presented to you" feeling
- z depth scale 1.5 makes both ends near camera, middle deeper, visual depth feel

---

## 4. Camera Settings#

```js
camera.position.set(0, 2, 5.5);    // Slightly high overhead view, far enough
camera.lookAt(0, 1.1, 0);           // Look toward core object center, slightly above
camera.fov = 40;                    // Narrow FOV, objects have enclosing feel
```

**Disabled**: OrbitControls / FPS controls (HYBRID does NOT allow player to freely rotate camera — maintain compositional framing).

---

## 5. Interaction Model (Raycaster)#

### Click = Apply / Equip / Trigger#

```js
function handle3DClick(group) {
  switch (group.userData.type) {
    case "consumable":  onApplyConsumable(group.userData.id); break;
    case "decor":       onEquipDecor(group.userData.decorId); break;
    case "character":   onPatCharacter(); break;
  }
}
```

### Hover feedback = Enlarge + Soft glow ring#

```js
function setHover(group, on) {
  group.scale.setScalar(on ? 1.08 : 1.0);
  const ring = group.getObjectByName("hover_ring");
  if (ring) ring.material.opacity = on ? 0.7 : 0;
  canvas.style.cursor = on ? "pointer" : "";
}
```

Pre-place a `RingGeometry` (name="hover_ring", initial opacity 0) under each prop Group, fade in on hover.

---

## 6. Action Mode Switching#

HYBRID core: **action-mode determines which props display + which HUD panel displays**.

```js
function setActionMode(action) {
  // 1. HTML: switch HUD panel
  document.querySelectorAll(".action-mode").forEach(el => {
    el.hidden = (el.dataset.action !== action);
  });
  // 2. 3D: switch prop group visibility
  consumablePropsGroup.visible = (action === "apply");
  decorPropsGroup.visible      = (action === "dress");
  // 3. Log on switch for self-test
  log.uiTransition(`action:${action}`);
}
```

### Common actions#

| Action | 3D Layer Display | 2D HUD Panel |
|--------|-------------------|----------------|
| `home`    | Only core object | Main action button |
| `apply`   | Core + Consumable props | Daily use count + Back button |
| `dress`   | Core + Accessory props | Undo button + Complete button |
| `album`   | Core (static) | Photo grid |
| `catalog` | Core (static) | Accessory grid |

**Design point**: When action=home/album/catalog, core object still animates, player doesn't lose "protagonist" feeling.

---

## 7. Core 3D Object: Pure Geometry Assembly#

Complex GLTF assets aren't always available, use geometry assembly method which is self-contained and sufficient:

### Anthropomorphic Character Example (character-avatar-3d.mjs)#

```
Body     : SphereGeometry(1.0) × scale(1, 0.9, 1)  — Slightly flat sphere
Ears × 2 : SphereGeometry(0.28) × scale(0.6, 1.2, 0.8)  — Flat ellipsoid
Ear inner: SphereGeometry(0.16) × scale(0.5, 1.1, 0.4)  — Small flat inner ear
Eyes × 2   : SphereGeometry(0.08)                        — Small black balls
Cheeks ×  2   : CircleGeometry(0.12) + opacity 0.6          — Translucent circles
Feet ×   4   : CylinderGeometry(0.15, 0.18, 0.3)           — Short cylinders
Accessory slots   : Group(name=slot_head/neck/body)             — Empty slots
```

Material: `MeshPhongMaterial` micro shininess (6) + cool specular (0x2a2235) — **do NOT** use MeshLambertMaterial (too flat), also NOT too high shininess (>20 looks plastic).

### Desktop Scene Example (expandable)#

```
Table surface  : PlaneGeometry(5, 5) + Translucent MeshPhysicalMaterial
Prop handles   : CylinderGeometry(0.02, 0.02, 2.5) + Slight tilt
Guide lines     : Line (Y direction, thin guide line)
Markers      : SphereGeometry(0.08, 8, 6) two-color
Interaction obj (jump): ConeGeometry + SphereGeometry combo
```

---

## 8. State-Driven Visuals (4-State Character Example)#

```js
function setState(newState) {
  // Eye shape
  eye.scale.y = newState === "SLEEPING" ? 0.1 : 1.0;
  // Ear inner color deepen
  earInner.material.color.setHex(newState === "CLOSE" ? 0xFF94A8 : 0xFFB7C5);
  // Cheek transparency
  cheekMat.opacity = { UNFAMILIAR: 0.2, FAMILIAR: 0.5, CLOSE: 0.75, SLEEPING: 0.4 }[newState];
  // Zzz particles visibility
  zzzGroup.visible = newState === "SLEEPING";
  heartGroup.visible = newState === "CLOSE";
}
```

**Core**: State changes **do NOT change body shape** (player wouldn't recognize), only modify expression / color / particles / blinking.

---

## 9. Accessory Slot Mounting#

```js
function equipDecor(slotName, decorId) {
  const slot = root.getObjectByName(`slot_${slotName}`);
  while (slot.children.length) slot.remove(slot.children[0]);
  if (!decorId) return;
  const mesh = buildDecorMesh(decorId);   // Accessory assembled from pure geometry
  slot.add(mesh);
}
```

**Key**:
- `slot_head` at y=1.95 (above head, for crowns / hats / face masks)
- `slot_neck` at y=0.45, z=0.5 (front of neck, for necklaces / scarves)
- `slot_body` at y=0.8 (body center, for capes / clothes)
- Accessory mesh center aligned with slot.position, no extra offset needed

---

## 10. Particle Atmosphere (Soft-Color Petals)#

```js
for (let i = 0; i < 18; i++) {
  const petal = new THREE.Mesh(
    new THREE.CircleGeometry(0.05, 6),
    new THREE.MeshBasicMaterial({
      color: paletteFromPack[i % paletteFromPack.length],
      transparent: true, opacity: 0.6, side: THREE.DoubleSide,
    }),
  );
  petal.userData = { speed: 0.3 + Math.random() * 0.4, drift: Math.random() * Math.PI * 2 };
  // update: y -= speed*dt; x = x0 + sin(drift) * 0.3; y< -0.2 → reset
}
```

**Quantity**: 15-20 petals (too many hurts performance, too few lacks atmosphere). Colors read from `pack.visual-vocabulary.md#material_palette`.

---

## 11. Lighting Setup (Prevent Overexposure + Bright Enough)#

```js
const ambient = new THREE.AmbientLight(0xFFF0E0, 0.85);   // Slightly warm, brighter
const hemi = new THREE.HemisphereLight(0xFFFAF0, 0xFFE8DD, 0.5);  // Hemisphere fills, prevent underground dark
const sun = new THREE.DirectionalLight(0xFFEFD8, 0.7);    // Main light, warm color
const fill = new THREE.DirectionalLight(0xFFB7C5, 0.3);   // Soft-color fill light

renderer.toneMapping = THREE.LinearToneMapping;    // NOT ACES (soft fog, not daylight style)
renderer.toneMappingExposure = 0.82;
renderer.outputColorSpace = THREE.SRGBColorSpace;  // Otherwise soft colors turn gray
```

###实测坑#

- Default ambient < 0.6 → Protagonist face darkens like mud gray, player thinks it didn't load
- AmbientLight 0.85 + HemisphereLight 0.5 together are brightest without glare
- **Do NOT add** PointLight / SpotLight (unidirectional light source makes protagonist one side bright one side dark, anti-soft tone pack)

---

## 12. Typical Pitfall Checklist (Attention During Implementation)#

1. **Canvas dimensions = 0**: First-frame CSS layout isn't complete, `canvas.clientHeight` = 0 → renderer setSize(0, 0) → Black screen. Use `ResizeObserver` to monitor + re-calibrate every 200ms for first 2s.
2. **Action Mode switch + canvas re-layout**: Grid area changed, canvas size also changes. ResizeObserver auto-adjusts.
3. **Modal + `[hidden]` CSS priority**: `.modal { display: flex }` class selector overrides `[hidden] { display: none }`. **MUST add** `.modal[hidden] { display: none; }`
4. **Props clipping through body**: Radius ≥ core object diameter × 1.5, preferably 2.0+.
5. **Props obstructing face**: y not set too high (character eye height y=1.1, prop y=1.2勉强), preferably around y=0.8.
6. **AutoDriver and screenshot race condition**: Screenshot script should run two passes — first pass `autorun=0` captures N-1 static images, second pass `autorun=1` captures selftest complete state.
7. **MeshPhongMaterial specular too bright**: Default 0xffffff, soft-color pack will shine silver and look plastic. Reduce to `0x2a2235` (purple-gray) or `0x665566`.
8. **Three.js default outputColorSpace = LinearSRGB** (r150+): Explicitly set `SRGBColorSpace`, otherwise soft colors turn gray.

---

## 13. Self-Test Protocol (Inherits UI/LEVEL/FIXED modes)#

HYBRID mode's console print protocol is **exactly the same** as other modes (convenient for cross-mode comparison):

```
[MAIN:init]
[MODE:hybrid]
[DATA:loaded ItemsA=5]
[DATA:loaded ItemsB=5]
[STATE:F-001:INIT->UNFAMILIAR]
[STATE:F-001:UNFAMILIAR->FAMILIAR]
[OUTFIT:check:F-002:passed]
[OUTFIT:multiplier:F-002:example_equip:×1.20]
[GRACEFUL:F-002:daily_cap_reached]
[UI:transition_to:action:apply]
[PALETTE:HybridHUD|char_state=CLOSE|meter=41|lv=4]
[HYBRID-MODE:ready]
```

Extra HYBRID-exclusive logs:
- `[PALETTE:HybridMode|layout=3D_core+2D_overlay]` (startup declaration)
- `[PALETTE:HybridHUD|...]` (HUD refresh timing)

---

## 14. Comparison with UI / LEVEL / FIXED_CAM#

| Dimension | UI | HYBRID | FIXED_CAM | LEVEL |
|-----------|-----|--------|-----------|-------|
| Visual主体 | Pure DOM | 3D core + 2D right side | 3D fixed view | 3D large world + HUD |
| Camera | None | Fixed overhead view | Fixed front view | Third-person follow |
| Player movement | None | None (click only) | None (click/hover only) | WASD |
| Suitable gameplay | Gacha / Shop / Index | **Role-play / Dress-up / Collection Display / Simulation** | Dialog / Performance / Desktop operation | Exploration / Levels |
| 3D bundle | Don't use Three.js | Use, ~960KB | Use | Use |
| Development complexity | Low | Medium | Medium | High |

**Selection decision tree**:
```
Player needs to move character? → LEVEL
No movement, but need to display 3D scene? → Is character fixed?
  └─ Character is core interaction object (dress-up/collection/display/simulation)? → HYBRID
  └─ Scene is core interaction (desktop operation/dialog/performance)? → FIXED_CAM
Neither needs 3D? → UI
```
