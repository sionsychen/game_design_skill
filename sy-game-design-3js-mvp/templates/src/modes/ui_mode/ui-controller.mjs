// ui-controller.mjs · UI 模式页面流转控制器(项目可在 onReady 里按需实例化)
// 这里只做通用工具,具体 F-XXX 由项目层写
import { uiBase } from "../../core/ui-base.mjs";

export function createUIController() {
  return {
    transitionTo: uiBase.transitionTo.bind(uiBase),
    showPage: uiBase.showPage.bind(uiBase),
    hidePage: uiBase.hidePage.bind(uiBase),
    showHint: uiBase.showHint.bind(uiBase),

    // 常见快捷:给按钮绑 click → transition
    bindNav(buttonSel, targetPageId) {
      const btn = document.querySelector(buttonSel);
      if (btn) btn.addEventListener("click", () => uiBase.transitionTo(targetPageId));
    },
  };
}
