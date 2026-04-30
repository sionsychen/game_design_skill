// level-hud.mjs · LEVEL 模式 HTML HUD overlay(顶栏 + 底部提示)
// 玩家在 3D scene 里跑,HUD 叠加显示状态
import { uiBase } from "../../core/ui-base.mjs";

export function createLevelHud({ outfitLabel = "(未穿)", controlsText = "WASD 走 · Space 跳 · Esc 鼠标" } = {}) {
  // 项目里可以直接在 index.html 写 HUD 结构,也可以程序化注入
  let container = document.getElementById("level-hud");
  if (!container) {
    container = document.createElement("div");
    container.id = "level-hud";
    container.className = "level-hud-root";
    container.innerHTML = `
      <div class="hud-top" id="level-hud-top">
        <span id="level-outfit">服装: ${outfitLabel}</span>
        <span id="level-status"></span>
      </div>
      <div class="hud-bottom">
        <span>${controlsText}</span>
      </div>
    `;
    document.body.appendChild(container);
  }

  return {
    setOutfit(label) {
      document.getElementById("level-outfit").textContent = `服装: ${label}`;
    },
    setStatus(text) {
      document.getElementById("level-status").textContent = text;
    },
    hint(text) {
      uiBase.showHint(text);
    },
  };
}
