# 3js Self-Test Harness · Puppeteer + console.log Protocol#

The self-test uses Puppeteer's `page.on('console')` to collect print-prefixed literal markers (`[STATE:`, `[OUTFIT:`, `[GRACEFUL:`, `[DATA:`, `[UI:`, `[PALETTE:`, `[ICON:`). These are engine/toolchain-agnostic protocol markers — **do NOT change literal markers**.

---

## 1. `test_screenshot.js` Structure#

```js
import puppeteer from "puppeteer";
import fs from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";

const PORT = process.env.PORT || 8878;       // distinguish dev server 8877
const MODE = process.env.MODE || "ui";        // level / ui / fixed / hybrid
const SHOTS_DIR = "screenshots";
const STATES = [
  { id: "01_initial",      action: async () => {} },
  { id: "02_after_setup",  action: async (page) => { await sleep(800); } },
  // filled by skill during generation per system-spec
];

async function run() {
  const server = spawn("node", ["server.js"], { env: { ...process.env, PORT }, stdio: "inherit" });
  await sleep(1500);

  await fs.mkdir(SHOTS_DIR, { recursive: true });
  const browser = await puppeteer.launch({
    headless: false,            // see it running
    args: ["--use-gl=angle", "--enable-webgl"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });

  // collect ALL console
  const collected = [];
  page.on("console", msg => {
    const t = msg.text();
    collected.push(t);
    console.log(`  [browser] ${t}`);
  });
  page.on("pageerror", err => {
    collected.push(`[PAGEERROR] ${err.message}`);
    console.error(`  [page error] ${err}`);
  });

  await page.goto(`http://localhost:${PORT}/?mode=${MODE}`);
  await sleep(2000);

  for (const s of STATES) {
    await s.action(page);
    await sleep(500);
    await page.screenshot({ path: path.join(SHOTS_DIR, `${s.id}.png`), fullPage: false });
    console.log(`shot ${s.id}`);
  }

  // summarise console protocol
  const summary = analyze(collected);
  await fs.writeFile(path.join(SHOTS_DIR, "console.log"), collected.join("\n"));
  await fs.writeFile(path.join(SHOTS_DIR, "summary.json"), JSON.stringify(summary, null, 2));

  await browser.close();
  server.kill();
}

function analyze(lines) {
  return {
    states:    lines.filter(l => l.includes("[STATE:")),
    outfits:   lines.filter(l => l.includes("[OUTFIT:")),
    gracefuls: lines.filter(l => l.includes("[GRACEFUL:")),
    data:      lines.filter(l => l.includes("[DATA:")),
    ui:        lines.filter(l => l.includes("[UI:")),
    palette:   lines.filter(l => l.includes("[PALETTE:")),
    errors:    lines.filter(l => l.includes("[PAGEERROR]") || l.includes("ERROR:")),
  };
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
run().catch(err => { console.error(err); process.exit(1); });
```

---

## 2. AutoDriver (In-Browser Self-Test)#

Equivalent to Godot's `AutoDriver.gd`. Set a `auto_run` flag in `main.mjs`, default `false`. In self-test mode, Puppeteer appends `&autorun=1` to the URL when navigating.

```js
// core/auto-driver.mjs
export class AutoDriver {
  constructor(sequence) {
    this.sequence = sequence;
  }

  async run() {
    console.log("[SELFTEST:start]");
    for (const step of this.sequence) {
      console.log(`[SELFTEST:step=${step.name}]`);
      await step.fn();
      await sleep(step.delay || 100);
    }
    console.log("[SELFTEST:done]");
  }
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
```

```js
// in main.mjs
const autorun = new URLSearchParams(location.search).get("autorun") === "1";
if (autorun) {
  // sequence filled by skill per system-spec (placeholder below, not actual gameplay)
  const driver = new AutoDriver([
    { name: "step_a", fn: () => systemA.init() },
    { name: "step_b", fn: async () => { for (let i=0; i<4; i++) systemA.tick(); }},
    { name: "step_c", fn: () => systemB.apply("example_item") },
    // ...
  ]);
  driver.run();
}
```

---

## 3. Self-Checklist (Must Pass Before Delivery)#

| Item | How to Verify |
|------|---------------|
| Build 0 errors | `node build.js` exit code 0 |
| No pageerror on start | `summary.errors.length === 0` |
| State machine coverage | `summary.states.length` ≥ number of transitions in system-spec's stateDiagram-v2 |
| Outfit hook dual path (if pack enabled) | `summary.outfits.includes("[OUTFIT:check:F-XXX:passed]")` AND at least 1 `:blocked` or `:multiplier:` |
| Graceful failure (if pack enabled) | `summary.gracefuls.length` ≥ 1 |
| CSV loaded | `summary.data.every(l => /\[1-9]\d*/.test(l))` all N > 0 |
| UI transition | `summary.ui.length` ≥ 2 |
| Palette | `summary.palette.length` ≥ 3, AND contains at least 3 colours declared in `pack.visual-vocabulary` |
| No white-screen screenshots | Read each PNG, verify RGBA average is NOT (255,255,255) |
| FPS ≥ 50 | In last 1s `requestAnimationFrame` count ≥ 50 |

---

## 4. `SELF_TEST_REPORT.md` Format#

Output to project root after running:

```markdown
# Three.js MVP Self-Test Report · {System Name}

## Build
- `node build.js` exit code: 0

## Delivery Checklist
- [x] Build 0 errors
- [x] No pageerror
- [x] State machine coverage X / X (X%)
- [x] Outfit hook dual path (if enabled)
- [x] Graceful failure X times (if enabled)
- ...

## Console Protocol Statistics
| Prefix | Occurrences |
|--------|-------------|
| [STATE:] | N |
| [OUTFIT:] | N |
| ... | ... |

## Known Warnings (Can Ignore)
1. ...

## Acceptance Conclusion
N / N pass, ready for delivery.
```

---

## 5. Differences from Godot Version#

| Aspect | Godot | Three.js |
|--------|--------|----------|
| Tick | `_process(delta)` 60fps auto-tick | `requestAnimationFrame` |
| Console source | stdout | `page.on('console')` |
| Typing | Static typing (GDScript) | esbuild but NO type checking — must run to discover issues |
| Process | Single process | dev server + Puppeteer two processes, must manage lifecycle |
| LSP | `mcp__godot__lsp-diagnostics` | None — esbuild only checks syntax, runtime errors via `page.on('pageerror')` |
