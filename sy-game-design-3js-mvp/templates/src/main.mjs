// main.mjs · 入口,根据 ?mode=level/ui/fixed 启动对应模式
// 项目可在 src/main.mjs 里覆盖这个文件做业务层 wiring
import { log } from "./core/log-protocol.mjs";
import { AutoDriver } from "./core/auto-driver.mjs";

log.mainInit();

const params = new URLSearchParams(location.search);
const mode = params.get("mode") || "ui";
log.mode(mode);

// 业务层应该:
// 1. 在 onReady 里实例化 F-XXX 状态机 / 业务模块
// 2. 把它们存到 window 上方便 AutoDriver / DevTools 访问
// 3. 给 AutoDriver 填 sequence
// 4. 调 autoDriver.run() (autoDriver.enableFromUrl() 已读 ?autorun=1)

const autoDriver = new AutoDriver();
autoDriver.enableFromUrl();
window.__autoDriver = autoDriver;

async function boot() {
  if (mode === "level") {
    const m = await import("./modes/level_mode/level-init.mjs");
    await m.start({
      // skill 生成时填:
      expectedCsvs: [],
      outfitHooks: {},
      outfitMultipliers: {},
      onReady: async ({ scene, camera, renderer, player }) => {
        // 项目层:实例化 F-XXX,挂 HUD,填 AutoDriver 序列
      },
    });
  } else if (mode === "fixed") {
    const m = await import("./modes/fixed_cam_mode/fixed-init.mjs");
    await m.start({
      expectedCsvs: [],
      outfitHooks: {},
      outfitMultipliers: {},
      onReady: async ({ scene, camera, renderer }) => {},
    });
  } else {
    const m = await import("./modes/ui_mode/ui-init.mjs");
    await m.start({
      expectedCsvs: [],
      outfitHooks: {},
      outfitMultipliers: {},
      onReady: async () => {},
    });
  }

  // self-test 序列(项目层填好后)
  await autoDriver.run();
}

boot().catch(err => {
  console.error("[MAIN:boot_failed]", err);
  const dbg = document.getElementById("debug");
  if (dbg) dbg.textContent = "Boot failed: " + err.message;
});
