# Three.js MVP Pitfalls (Universal + Migration)

Combined from two sources (project-specific traps + general traps), covering esbuild / Puppeteer / Three.js sub-domains.

---

## Part A — Project / Environment / Cross-Platform Traps

### 1. Cross-Platform Traps (Godot edition items 1–7, 12)

1. **Cross-process / port conflicts**: Godot MCP fights for port 6505; Three.js dev server fights for 8877, test server for 8878. **Fix**: `server.js` defaults to PORT 8877; `test_screenshot.js` defaults to PORT 8878; both can be overridden by env vars.
2. **Multiple windows running simultaneously**: use `netstat -ano | findstr :8877` to check occupation. `taskkill /PID xxx /F` to release.
3. **Silent failures**: Godot `editor-run` suppresses some `.tscn` errors; Three.js `esbuild` may also produce a bundle that crashes at runtime → always listen to both `page.on('pageerror')` and `window.onerror`.
4. **Path case sensitivity**: Godot is strict; Three.js on Linux/macOS is strict, Windows is not → **always use the correct case** to avoid cross-platform migration issues.
5. **Resource path prefix**: Godot uses `res://`; Three.js fetch uses relative or absolute paths (default `/res/data/*.csv` from `localhost:8877`).

### 2. ESM / esbuild Traps

6. **`import` paths must include the extension**: ESM strictly requires `import foo from "./foo.mjs"` not `./foo`. esbuild won't error but it fails at runtime with a 404.
7. **Never hand-edit `bundle.js`**: `build.js` bundles from `src/main.mjs` via esbuild; any manual edits will be overwritten on the next build.
8. **CommonJS / ESM mixing**: GSAP and Three.js are both ESM; `import * as THREE from "three"` must be esbuild-bundled before it can run in the browser — do not load it via a bare `<script>` tag.
9. **Top-level `await`**: top-level `await fetch(...)` in `main.mjs` may cause issues under esbuild's IIFE mode → move the await inside an `async function init()`.

### 3. Three.js Rendering Traps

10. **Overexposure**: the default `toneMapping = ACESFilmic` + `exposure = 1.0` + multiple stacked lights will burn out a soft-colour palette. **Fix** (see [palette-from-visual-pack.md](palette-from-visual-pack.md)): use `LinearToneMapping` + `exposure 0.75–0.85` + ambient 0.45 + directional 0.55; disable `emissiveIntensity > 0.10`.
11. **No `camera.current = true` equivalent**: Three.js uses `renderer.render(scene, camera)` to explicitly nominate the camera; there is no "current" concept, but don't forget to switch when using multiple cameras.
12. **InputMap trap**: Godot's default `ui_left/right` don't bind WASD; Three.js browser `KeyboardEvent.code === "KeyW"` is sufficient — **do not** use `event.key === "w"` (case-sensitive).
13. **Pointer lock + focus loss**: Three.js `requestPointerLock()` is automatically released when the tab loses focus. **Fix**: listen to `document.pointerlockchange`; on loss, show "Click to resume" — the same timing issue as Godot's mouse-captured mode.

### 4. UI Mode–Specific Traps

14. **`canvas` not hidden**: UI mode doesn't open WebGL, but `index.html` has a `<canvas>` by default. **Fix**: in UI mode set `canvas.style.display = "none"` to avoid disrupting layout.
15. **CSS `pointer-events: none`**: Godot full-screen Controls default to `mouse_filter = STOP` and swallow events; the web equivalent is `pointer-events: none` on decorative elements, ensuring mouse events pass through to the LEVEL mode canvas.
16. **Multiple pages showing / hiding in wrong order**: implement single-select via `[data-page]` + `.active` class toggle — **do not** use `<dialog>` or a modal lib; over-engineering.

### 5. Self-test / Puppeteer Traps

17. **Puppeteer headless can't see WebGL**: `headless: false` + `--use-gl=angle` + `--enable-webgl` are all required.
18. **`page.on('console')` ordering**: must be attached **before** `page.goto()`, or the first batch of console messages is lost.
19. **`server.js` process lingering**: if `test_screenshot.js` spawns a server but forgets to kill it, the next run hits a port conflict. **Fix**: `process.on('SIGINT', ...)` + `try/finally` both kill the process.
20. **Screenshot race condition**: taking a screenshot before the first `requestAnimationFrame` fires → all black. **Fix**: `await page.evaluate(() => new Promise(r => requestAnimationFrame(r)))`.
21. **`localStorage` data bleed-through**: running self-test twice leaves stale state from the previous run. **Fix**: at the start of `test_screenshot.js`, `await page.evaluate(() => localStorage.clear())`.

### 6. Pack DNA Red Lines (defined by pack.framework.md)

22. **Pure white / pure black surfaces**: grep `#FFFFFF|0xFFFFFF|Color.WHITE|#000000|0x000000` → 0 hits (excluding comments).
23. **Graceful-failure residue** (if `pack.framework.md` declares "no punishment"): grep `red.*screen|punish|hp.*=.*0|player.*die|consume.*on.*fail` → 0 hits.
24. **Combat DPS vocabulary** (if pack declares non-combat gameplay): grep `damage|dps|attack|kill|enemy` → 0 hits.
25. **`emissiveIntensity > 0.10`**: grep `emissiveIntensity:\s*[1-9]` → 0 hits (soft light must not be strong).
26. **`toneMapping ACES`** (soft-colour pack): grep `ACESFilmicToneMapping` → 0 hits (soft-colour packs use `LinearToneMapping`).

### 7. Three.js–Specific Traps (no Godot equivalent)

27. **`SSAO` / `SMAA` / heavy post-processing**: do not enable in MVP; they make soft-colour palettes look grey and muddy. `UnrealBloomPass` is acceptable but keep `threshold ≥ 0.95`, `strength ≤ 0.4`.
28. **`outputColorSpace` defaulting to LinearSRGB**: Three.js r150+ changed the default → soft colours look washed out. **Fix**: `renderer.outputColorSpace = THREE.SRGBColorSpace`.
29. **Large numbers of material icon textures**: each PNG is one fetch + decode; too many cause slow startup and visual inconsistency. MVP must not use > 5 textures (empirically: 50 icons slow startup and look inconsistent). **Fix**: MVP default is **no pre-bundled icons** — use Unicode + emoji + geometry + GSAP; generate icons on demand via [icon-prompt-guide.md](icon-prompt-guide.md) if the pack requires them.
30. **GSAP not imported / wrong path**: `import gsap from "gsap"` resolves through npm `node_modules/gsap` via esbuild — not from CDN. If you get a build error, re-run `npm install`.

### 8. Cross-Skill Traps (inherited from Godot items #28–#30)

31. **HUD mouse_filter equivalent** (Godot trap #25): Godot full-screen Controls swallow events; Three.js does not need this fix (browser event bubbling works correctly). Immune.
32. **Single-authority input listener** (Godot trap #26): Godot Player + HUD both listening to `KEY_E` causes double-trigger; Three.js multiple `addEventListener("keydown")` listeners all fire, but a single toggle won't double-fire by itself — however, **single authority is still required** to avoid other bugs. Recommendation: centralise keyboard handling in `ui-base.mjs`; feature modules subscribe via the event bus.
33. **MVP starting position** (Godot trap #27): same principle for LEVEL mode — the player's initial position should allow reaching the core mechanic within 30 seconds. Three.js implementation: in `level-init.mjs` place `player.position` directly on top of an anchor; do not start at `(0, 0, 0)` far from anything.
34. **Skill is self-contained** (Godot trap #30): this skill has zero external path dependencies — assets and references are all copied inside the skill directory.

### 9. Debugging Tips

- Don't know which step has a bug: put `window.__DEBUG = { ... }` at the top of `main.mjs` to expose all core modules; inspect directly in the DevTools console
- Too many console messages: `test_screenshot.js` writes all collected console output to `screenshots/console.log`; grep through it
- Screenshot is all black: the browser is open but nothing rendered; check `canvas` size, `renderer.setSize()`, and whether `camera.aspect` was set

---

## Part B — General Three.js API Traps (project-agnostic)

### 1. Object.assign on Object3D — FORBIDDEN

Three.js r150+ made `position`, `rotation`, `scale`, and `quaternion` read-only getters.

```js
// Breaks at runtime:
Object.assign(mesh, { position: new THREE.Vector3(1, 2, 3) });

// Correct:
mesh.position.set(1, 2, 3);
```

Applies to any Object3D subclass (Mesh, Group, Light, Camera). AI-generated code that uses `Object.assign` to set transforms will silently crash on load.

**Before publishing**, grep scene code for `Object.assign(new THREE.` and `Object.assign(mesh, { position` / `rotation` / `scale`.

### 2. Post-Processing Bloom Whiteout

Soft-colour palette (values close to 1.0) + UnrealBloomPass = everything blown out to white. The fix requires **tuning multiple knobs together**, not a single slider:

| Knob | Dangerous | Safe value for soft-colour palette |
|------|-----------|-----------------------------------|
| `toneMapping` | `ACESFilmicToneMapping` | `LinearToneMapping` |
| `toneMappingExposure` | >= 1.0 | 0.75 – 0.85 |
| Bloom `threshold` | < 0.9 | 0.95 – 1.0 |
| Bloom `strength` | > 0.5 | 0.25 – 0.4 |
| `AmbientLight` intensity | > 0.7 | 0.45 – 0.6 |
| `DirectionalLight` intensity | > 1.2 | 0.8 – 1.0 |

These are empirical starting points (verified not to blow out in Puppeteer screenshots). Begin here, then fine-tune per scene.

If the screenshot looks washed out, don't only lower bloom — simultaneously check exposure, tone mapping, and light intensities.

### 3. Fog Visibility Trap

Misconfigured fog will silently swallow the entire scene.

- `fog.far` ≥ 2× playable-area radius. Too short → objects disappear before the player can see them.
- `fog.near` > typical camera-to-ground distance; otherwise the ground directly below disappears into fog.
- Fog colour and ground colour must have a noticeable hue contrast. Same colour family (pink fog + cream ground) merges visually.
- **Validate fog from the highest camera height.** Ground-level view hides high-altitude whiteout.

### 4. Scale & Visibility

Procedural objects should be sized relative to camera distance and viewport, not "real-world metres".

Rule of thumb: camera at height `H` m, FOV `55°`, object needs to occupy ~3% of screen height to be legible:

```
min_object_height ≈ H × 0.03 × 2 × tan(FOV / 2)
```

Quick reference:
- Objects the player flies over: ≥ 25–50% of camera height
- On-screen character: if it looks small in the first screenshot, scale 1.2–1.5×
- Ground decorations (flower clusters): radius ≈ camera height ÷ 10

Never rely on "it should look OK" — verify with a screenshot.

### 5. Material & Colour Traps

- **Pure white `#FFFFFF`** on any surface guarantees bloom whiteout. Use off-white (`#FFE8F0`, `#FFF5F0`).
- **Emissive** on large surfaces creates a halo bleed. Keep `emissiveIntensity` at `0.04 – 0.12`; use micro-glow only on focal objects.
- Object colour == fog/sky colour = invisible. Each object's base colour must differ from the background by ≥ 0.15 on at least one normalised RGB channel.
- `MeshStandardMaterial` suits most props. `MeshPhysicalMaterial` suits ground planes (roughness 0.8+, receives shadow) and glass / translucent panels.
- Translucent / additive meshes: always set `depthWrite: false`, or you get edge z-fighting.

### 6. Shadow & Shader Silent Failures

- Shadow requires **three** flags: `renderer.shadowMap.enabled = true`, per-light `.castShadow = true`, per-mesh `.castShadow` / `.receiveShadow`. Miss any one and there are no shadows — no error either.
- `PCFSoftShadowMap` + `shadowMap.size = 2048` is a good default. Only enable shadow on key objects — every `castShadow` mesh participates in the full shadow pass.
- Custom `ShaderMaterial` compile errors **do not throw exceptions**. You get a black or magenta mesh and a single warning in the DevTools console. Puppeteer self-test must capture `console.warning`.

### 7. GLTF / Texture Loading

- Always use `GLTFLoader` from `three/examples/jsm/loaders/GLTFLoader.js`; under esbuild the import path is `three/examples/jsm/loaders/GLTFLoader.js`.
- Set `texture.colorSpace = THREE.SRGBColorSpace` for albedo maps. Keep normal / roughness / metalness maps at `NoColorSpace` (linear).
- Loaded models often come with `MeshStandardMaterial` + `metalness: 1`, which looks black under soft-colour lighting. After loading, traverse the scene and clamp `metalness` to ≤ 0.3, unless a metallic look is intentional.
- GLTF loading is asynchronous. **Await the promise before starting the render loop**, or Puppeteer will screenshot an empty scene (all black).

### 8. Memory & Dispose

Prototypes rebuild frequently. Each `renderer = new THREE.WebGLRenderer(...)` without a corresponding `renderer.dispose()` leaks a GPU context — after ~8–16 reloads, Chrome gives up.

Minimum teardown when switching scenes:

```js
scene.traverse(obj => {
  if (obj.geometry) obj.geometry.dispose();
  if (obj.material) {
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach(m => {
      Object.values(m).forEach(v => { if (v && v.isTexture) v.dispose(); });
      m.dispose();
    });
  }
});
renderer.dispose();
renderer.forceContextLoss();
```

Use `renderer.info.memory` during development to track geometry and texture counts.
