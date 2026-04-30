# 3js Self-test Harness · Puppeteer + console.log 协议

Self-test 用 Puppeteer 的 `page.on('console')` 收集 print,前缀字面量(`[STATE:` `[OUTFIT:` `[GRACEFUL:` `[DATA:` `[UI:` `[PALETTE:` `[ICON:`)是引擎/工具链无关的协议标记,**字面量不得改**。

---

## 一、test_screenshot.js 结构

```js
import puppeteer from "puppeteer";
import fs from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";

const PORT = process.env.PORT || 8878;       // 区分 dev server 8877
const MODE = process.env.MODE || "ui";        // level / ui / fixed / hybrid
const SHOTS_DIR = "screenshots";
const STATES = [
  { id: "01_initial",      action: async () => {} },
  { id: "02_after_setup",  action: async (page) => { await sleep(800); } },
  // 由 skill 生成时按 system-spec 填充
];

async function run() {
  const server = spawn("node", ["server.js"], { env: { ...process.env, PORT }, stdio: "inherit" });
  await sleep(1500);

  await fs.mkdir(SHOTS_DIR, { recursive: true });
  const browser = await puppeteer.launch({
    headless: false,            // headed 看见
    args: ["--use-gl=angle", "--enable-webgl"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });

  // 收集所有 console
  const collected = [];
  page.on("console", msg => {
    const t = msg.text();
    collected.push(t);
    console.log("  [browser]", t);
  });
  page.on("pageerror", err => {
    collected.push(`[PAGEERROR] ${err.message}`);
    console.error("  [page error]", err);
  });

  await page.goto(`http://localhost:${PORT}/?mode=${MODE}`);
  await sleep(2000);

  for (const s of STATES) {
    await s.action(page);
    await sleep(500);
    await page.screenshot({ path: path.join(SHOTS_DIR, `${s.id}.png`), fullPage: false });
    console.log(`shot  ${s.id}`);
  }

  // 汇总 console 协议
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
    data:      lines.filter(l => l.includes("[DATA:loaded")),
    ui:        lines.filter(l => l.includes("[UI:transition_to:")),
    palette:   lines.filter(l => l.includes("[PALETTE:")),
    errors:    lines.filter(l => l.includes("[PAGEERROR]") || l.includes("ERROR:")),
  };
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
run().catch(err => { console.error(err); process.exit(1); });
```

---

## 二、AutoDriver(浏览器内 self-test)

跟 Godot 的 AutoDriver.gd 等价。在 main.mjs 里挂一个 `auto_run` 标志,默认 `false`,self-test 模式下 puppeteer 在跑前往 URL 加 `&autorun=1` 启用。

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
// main.mjs 里
const autorun = new URLSearchParams(location.search).get("autorun") === "1";
if (autorun) {
  // skill 根据 system-spec 填充 sequence(以下为占位示例,非具体玩法)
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

## 三、自检清单(交付前必过)

| 条目 | 怎么验 |
|------|------|
| build 0 error | `node build.js` 退出码 0 |
| 启动无 pageerror | `summary.errors.length === 0` |
| 状态机覆盖 | `summary.states.length` ≥ system-spec 里所有 stateDiagram-v2 转换数 |
| 换装钩子双路径(pack 若启用) | `summary.outfits.includes("[OUTFIT:check:F-XXX:passed]")` 且至少 1 条 `:blocked` 或 `:multiplier:` |
| 柔和失败(pack 若启用) | `summary.gracefuls.length` ≥ 1 |
| CSV 加载 | `summary.data.every(l => /=([1-9]\d*)\]/.test(l))` 全部 N > 0 |
| UI 流转 | `summary.ui.length` ≥ 2 |
| 调色板 | `summary.palette.length` ≥ 3,且包含 pack.visual-vocabulary 中声明的至少 3 色 |
| 截图无白屏 | Read 每张 png,验 RGBA 平均不全是 (255,255,255) |
| FPS ≥ 50 | 在最后 1 秒 `requestAnimationFrame` 计数 ≥ 50 |

---

## 四、SELF_TEST_REPORT.md 格式

跑完输出到项目根:

```markdown
# Three.js MVP Self-Test Report · {系统名}

## 项目
- 路径
- mode (level/ui/fixed/hybrid)
- Three.js 版本

## Delivery Checklist
- [x] build 0 error
- [x] no pageerror
- [x] 状态机覆盖率 X/X (X%)
- [x] 换装钩子双路径(若启用)
- [x] 柔和失败 X 次(若启用)
- ...

## Console 协议统计
| 前缀 | 出现次数 |
|------|---------|
| [STATE:] | N |
| [OUTFIT:] | N |
| ...

## 已知 warning(可忽略)
1. ...

## 验收结论
N/N pass,可以交付。
```

---

## 五、与 Godot 版的差异

- Godot 用 `_process(delta)` 60fps 自动 tick,Three.js 用 `requestAnimationFrame`
- Godot console 来自 stdout,Three.js console 来自 `page.on('console')`
- Godot 静态强类型(GDScript),Three.js 用 esbuild 但无类型检查 — 必须靠跑出来才能发现问题
- Godot 一个进程,Three.js dev server + puppeteer 两个进程要管理生命周期
- Godot 有 LSP `mcp__godot__lsp-diagnostics`,Three.js 没有 — esbuild 只能查语法,运行时错误靠 page.on('pageerror')
