// test_screenshot.js · Puppeteer + console.log 协议自检
// 镜像 [3js-self-test-harness.md]
// 启动 server.js → 打开 localhost:8878 → 收集 console + 截图 → 解析协议 → 写报告

const puppeteer = require("puppeteer");
const fs = require("node:fs/promises");
const path = require("node:path");
const { spawn } = require("node:child_process");

const PORT = process.env.PORT || 8878;
const MODE = process.env.MODE || "ui";          // level / ui / fixed
const AUTORUN = process.env.AUTORUN === "1";
const SHOTS_DIR = "screenshots";

const STATES = [
  { id: "01_initial_home", action: async (page) => {
      // 等 HYBRID 布局稳定,不跑 AutoDriver
      await sleep(2500);
      await page.evaluate(() => {
        // 强制所有 modal 隐藏
        document.querySelectorAll(".modal").forEach(el => el.setAttribute("hidden", ""));
        if (window.setActionMode) window.setActionMode("home");
      });
      await sleep(800);
    }
  },
  { id: "02_feed_mode", action: async (page) => {
      // 先手动切 feed 模式截,此时 AutoDriver 还没开始喂
      await page.evaluate(() => {
        document.querySelectorAll(".modal").forEach(el => el.setAttribute("hidden", ""));
        if (window.naming) window.naming.setPetName("Avatar");
        if (window.setActionMode) window.setActionMode("feed");
      });
      await sleep(1000);
    }
  },
  { id: "03_dress_mode", action: async (page) => {
      await page.evaluate(() => {
        document.querySelectorAll(".modal").forEach(el => el.setAttribute("hidden", ""));
        if (window.setActionMode) window.setActionMode("dress");
      });
      await sleep(1000);
    }
  },
  { id: "04_after_selftest", action: async (page) => {
      try {
        await page.waitForFunction(() => window.__selftest_done === true, { timeout: 30000 });
      } catch (e) {
        console.warn("  [warn] AUTODRIVER didn't signal done within 30s,继续");
      }
      await page.evaluate(() => {
        const lu = document.getElementById("levelup-overlay");
        if (lu) lu.hidden = true;
        const nd = document.getElementById("name-dialog");
        if (nd) nd.hidden = true;
        if (window.setActionMode) window.setActionMode("home");
      });
      await sleep(600);
    }
  },
];

async function run() {
  console.log(`Spawning server.js on PORT=${PORT}…`);
  const server = spawn("node", ["server.js"], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: "inherit",
  });
  await sleep(1500);

  await fs.mkdir(SHOTS_DIR, { recursive: true });

  const browser = await puppeteer.launch({
    headless: false,
    args: ["--use-gl=angle", "--enable-webgl", "--disable-application-cache"],
    defaultViewport: { width: 1280, height: 720 },
  });

  // ========= 轮 1:纯手动截 3 张(不 autorun)=========
  const page1 = await browser.newPage();
  await page1.setCacheEnabled(false);
  const collected1 = [];
  page1.on("console", msg => {
    const t = msg.text();
    collected1.push(t);
    if (process.env.VERBOSE) console.log("  [R1]", t);
  });
  page1.on("pageerror", err => collected1.push(`[PAGEERROR] ${err.message}`));
  await page1.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });

  const url1 = `http://localhost:${PORT}/?mode=${MODE}`;
  console.log("[R1] open no-autorun:", url1);
  await page1.goto(url1);
  await sleep(3000);

  for (const s of STATES.slice(0, 3)) {
    try { await s.action(page1); } catch (e) { console.warn(`  [state ${s.id}]`, e.message); }
    await sleep(300);
    const file = path.join(SHOTS_DIR, `${s.id}.png`);
    await page1.screenshot({ path: file, fullPage: false });
    console.log(`📸  ${s.id}.png`);
  }
  await page1.close();

  // ========= 轮 2:autorun 跑完整 selftest 协议 =========
  const page2 = await browser.newPage();
  await page2.setCacheEnabled(false);
  const collected = [];
  page2.on("console", msg => {
    const t = msg.text();
    collected.push(t);
    if (process.env.VERBOSE) console.log("  [R2]", t);
  });
  page2.on("pageerror", err => collected.push(`[PAGEERROR] ${err.message}`));
  await page2.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch (e) {} });

  const url2 = `http://localhost:${PORT}/?mode=${MODE}${AUTORUN ? "&autorun=1&quitondone=1" : ""}`;
  console.log("[R2] open autorun:", url2);
  await page2.goto(url2);
  await sleep(2000);

  const lastState = STATES[STATES.length - 1];
  try { await lastState.action(page2); } catch (e) { console.warn(`  [state ${lastState.id}]`, e.message); }
  await sleep(300);
  await page2.screenshot({ path: path.join(SHOTS_DIR, `${lastState.id}.png`), fullPage: false });
  console.log(`📸  ${lastState.id}.png`);

  // 写 console + summary
  await fs.writeFile(path.join(SHOTS_DIR, "console.log"), collected.join("\n"));
  const summary = analyze(collected);
  await fs.writeFile(path.join(SHOTS_DIR, "summary.json"), JSON.stringify(summary, null, 2));

  console.log("\n=== Self-test Summary ===");
  console.log(`STATE 行: ${summary.states.length}`);
  console.log(`OUTFIT 行: ${summary.outfits.length}`);
  console.log(`GRACEFUL 行: ${summary.gracefuls.length}`);
  console.log(`DATA loaded 行: ${summary.data.length}`);
  console.log(`UI transition 行: ${summary.ui.length}`);
  console.log(`PALETTE 行: ${summary.palette.length}`);
  console.log(`错误行: ${summary.errors.length}`);
  if (summary.errors.length > 0) {
    console.log("---错误详情---");
    summary.errors.forEach(e => console.log(" ", e));
  }

  await browser.close();
  server.kill();
  console.log("✓ done");
}

function analyze(lines) {
  return {
    states: lines.filter(l => l.includes("[STATE:")),
    outfits: lines.filter(l => l.includes("[OUTFIT:")),
    gracefuls: lines.filter(l => l.includes("[GRACEFUL:")),
    data: lines.filter(l => l.includes("[DATA:loaded")),
    ui: lines.filter(l => l.includes("[UI:transition_to:")),
    palette: lines.filter(l => l.includes("[PALETTE:")),
    errors: lines.filter(l => l.includes("[PAGEERROR]") || /^ERROR:/.test(l)),
  };
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

run().catch(err => { console.error(err); process.exit(1); });
