// ui-init.mjs · UI 模式启动
// 纯 DOM,不开 WebGL — canvas 隐藏
import { log } from "../../core/log-protocol.mjs";
import { gameState } from "../../core/game-state.mjs";
import { dataLoader } from "../../core/data-loader.mjs";
import { outfitSystem } from "../../core/outfit-system.mjs";
import { uiBase } from "../../core/ui-base.mjs";

export async function start({ expectedCsvs = [], outfitHooks = {}, outfitMultipliers = {}, onReady }) {
  // 隐藏 WebGL canvas,UI 模式不需要
  const canvas = document.getElementById("gl-canvas");
  if (canvas) canvas.style.display = "none";

  // 调色板标注
  log.palette("Pink", { hex: "#FFB7C5" });
  log.palette("Gold", { hex: "#F5D5A0" });
  log.palette("Mint", { hex: "#A8E6CF" });
  log.palette("Cream_bg", { hex: "#FFF8E7" });

  // 基础系统初始化
  gameState.init();
  outfitSystem.init();
  outfitSystem.configure(outfitHooks, outfitMultipliers);

  // 加载 CSV
  if (expectedCsvs.length > 0) {
    await dataLoader.loadAll(expectedCsvs);
  }

  // 默认切到 HomePage(项目可在 onReady 里改)
  uiBase.transitionTo("HomePage");

  // 给业务层机会挂 F-XXX 实例 + refresh 回调 + AutoDriver sequence
  if (typeof onReady === "function") {
    await onReady();
  }

  console.log("[UI-MODE:ready]");
}
