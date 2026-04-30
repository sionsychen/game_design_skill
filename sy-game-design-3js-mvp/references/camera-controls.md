# Camera Controls for Third-Person Prototypes

Load when authoring or debugging a 3C (Camera-Character-Control) scheme.

---

## 1. Camera-Relative WASD

Third-person orbit cameras are the most common source of "controls feel
reversed" bugs. The key insight:

```
camera = target + (sin(az), elevation, cos(az)) × distance
```

`(sin(az), 0, cos(az))` points from target **toward** the camera — that is,
**backward** in screen space. So:

```js
const fwd = new THREE.Vector3(-Math.sin(az), 0, -Math.cos(az));  // away from camera
const rgt = new THREE.Vector3(-Math.cos(az), 0,  Math.sin(az));  // screen-right
```

Map keys to **screen-space** directions:
- W → `+fwd`
- S → `-fwd`
- A → `+rgt` (screen-left, because rgt is the negative of left)
- D → `-rgt` (screen-right)

Test every direction after any change to movement or camera code. A Puppeteer
harness can press each key for 1–2 s and confirm position changed in the
expected axis via the debug overlay.

---

## 2. Pointer-Lock Free-Look (open-world exploration style)

Open-world exploration games use pointer-lock free-look, **not** click-drag
orbit. Mouse movement always rotates the camera; the player never holds a
button to look around. One hand stays on WASD at all times.

### Input map

| Input | Action |
|-------|--------|
| Mouse movement | Rotates camera around character (cursor hidden) |
| Click canvas | Enters pointer-lock (captures mouse) |
| Left Alt (hold) | Temporarily releases pointer-lock, shows cursor |
| ESC | Exits pointer-lock (browser default) |
| WASD | Camera-relative movement, character faces move direction |
| LMB | Action (attack/interact/grapple in aiming mode) |
| Space | Jump / mode toggle |
| Left Shift | Sprint |

### Implementation

```js
let pointerLocked = false;

renderer.domElement.addEventListener('click', () => {
  if (!pointerLocked) renderer.domElement.requestPointerLock();
});

document.addEventListener('pointerlockchange', () => {
  pointerLocked = document.pointerLockElement === renderer.domElement;
});

window.addEventListener('keydown', e => {
  if (e.code === 'AltLeft' || e.code === 'AltRight') {
    e.preventDefault();            // suppress browser menu bar
    if (pointerLocked) document.exitPointerLock();
  }
});

window.addEventListener('mousemove', e => {
  if (!pointerLocked) return;
  camAz -= e.movementX * 0.003;
  // Vertical range: -1.0 (look up) to 1.3 (look steeply down).
  camEl = Math.max(-1.0, Math.min(1.3, camEl + e.movementY * 0.002));
});

window.addEventListener('mousedown', e => {
  if (e.button === 0 && state === 'SEARCHING') fireAction();
});
```

### Camera position from elevation angle

```js
const tX = char.x + Math.sin(camAz) * dist * Math.cos(camEl);
const tY = Math.max(0.5, char.y + 2 + Math.sin(camEl) * dist);
const tZ = char.z + Math.cos(camAz) * dist * Math.cos(camEl);
```

Why the magic numbers:
- `Math.sin(camEl) * dist` — negative `camEl` places the camera **below** the
  character so the player can look up at the sky. Positive places it above,
  looking down.
- `+ 2` — typical shoulder height offset above the character's feet origin.
  Adjust for your character scale.
- `Math.max(0.5, ...)` — floor at 0.5 m prevents the camera going underground
  when elevation is very negative. Use half the character height if different.

---

## 3. Puppeteer Testing for Pointer-Lock

Pointer-lock requires a real user gesture in Chromium, so in tests:

1. Grant permission via CDP:
   `cdp.send('Browser.grantPermissions', { permissions: ['pointerLock'], origin })`
2. Click the canvas: `page.mouse.click(640, 360)` — triggers `requestPointerLock`.
3. Simulate free-look with synthetic events (real `page.mouse.move` does not
   deliver `movementX/Y` once locked):

```js
await page.evaluate(() => {
  window.dispatchEvent(new MouseEvent('mousemove', {
    movementX: -8,
    movementY: -3,
  }));
});
```

---

## 4. Common Mistakes

- Clamping `camEl` to positive values only (e.g. `0.05 – 1.2`) — prevents
  looking up; camera feels stuck.
- Forgetting `e.preventDefault()` on Alt — the browser menu bar appears.
- No "click to start" hint while pointer is unlocked — players think the
  game is broken.
- Missing the `Math.max` floor on camera Y — camera clips under the ground
  at negative elevation.
- Using `page.mouse.move` in tests after pointer-lock — movementX/Y are zero
  unless you synthesise the MouseEvent yourself.
