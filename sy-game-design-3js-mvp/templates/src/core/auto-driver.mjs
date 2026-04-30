// auto-driver.mjs · self-test 序列驱动
// 默认 disabled,只在 ?autorun=1 时跑(test_screenshot.js 用这个 flag)
import { log } from "./log-protocol.mjs";

const sleep = ms => new Promise(r => setTimeout(r, ms));

export class AutoDriver {
  constructor(sequence = []) {
    this.sequence = sequence;        // [{ name, fn, delay }]
    this.autoRun = false;
    this.quitOnDone = false;
  }

  setSequence(seq) {
    this.sequence = seq;
  }

  enableFromUrl() {
    const params = new URLSearchParams(location.search);
    if (params.get("autorun") === "1") this.autoRun = true;
    if (params.get("quitondone") === "1") this.quitOnDone = true;
  }

  async run() {
    if (!this.autoRun) {
      console.log("[AUTODRIVER:disabled]");
      return;
    }
    console.log(`[AUTODRIVER:start:steps=${this.sequence.length}]`);
    log.selftestStart();
    for (const step of this.sequence) {
      log.selftestStep(step.name);
      try {
        await step.fn();
      } catch (e) {
        console.error(`[SELFTEST:step_failed:${step.name}]`, e);
      }
      await sleep(step.delay || 150);
    }
    log.selftestDone();
    console.log("[AUTODRIVER:done]");
    if (this.quitOnDone) {
      // 给 puppeteer 一个信号,window.__selftest_done = true
      window.__selftest_done = true;
    }
  }
}

if (typeof window !== "undefined") window.__AutoDriver = AutoDriver;
