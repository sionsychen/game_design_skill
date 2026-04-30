// ui-base.mjs · HTML page 切换 + show_hint
// UI 模式:页面用 <section data-page="..."> + .active class 控制显隐
import { log } from "./log-protocol.mjs";

let _hintTimeout = null;
let _hintEl = null;

function getHintEl() {
  if (_hintEl) return _hintEl;
  _hintEl = document.getElementById("toast-hint");
  if (!_hintEl) {
    _hintEl = document.createElement("div");
    _hintEl.id = "toast-hint";
    _hintEl.className = "toast";
    document.body.appendChild(_hintEl);
  }
  return _hintEl;
}

export const uiBase = {
  // 切到指定页面(其它页隐藏)
  transitionTo(pageId) {
    const pages = document.querySelectorAll(".page");
    pages.forEach(p => p.classList.remove("active"));
    const target = document.querySelector(`[data-page="${pageId}"]`);
    if (target) {
      target.classList.add("active");
      log.uiTransition(pageId);
      // 给当前页面调用 refresh()(若挂了)
      const refresh = target.__pageRefresh;
      if (typeof refresh === "function") refresh();
    } else {
      console.warn(`[UI:transition_to:${pageId}:page_not_found]`);
    }
  },

  // 同时显示一个 page(叠加,弹窗用)— 不隐藏其它
  showPage(pageId) {
    const target = document.querySelector(`[data-page="${pageId}"]`);
    if (target) {
      target.classList.add("active");
      log.uiTransition(pageId);
      const refresh = target.__pageRefresh;
      if (typeof refresh === "function") refresh();
    }
  },

  hidePage(pageId) {
    const target = document.querySelector(`[data-page="${pageId}"]`);
    if (target) target.classList.remove("active");
  },

  // 柔和 toast(柔和失败)
  showHint(text, duration = 2500) {
    const el = getHintEl();
    el.textContent = text;
    el.classList.add("show");
    log.uiHint(text);
    if (_hintTimeout) clearTimeout(_hintTimeout);
    _hintTimeout = setTimeout(() => el.classList.remove("show"), duration);
  },

  // 注册页面 refresh 回调
  registerPageRefresh(pageId, fn) {
    const target = document.querySelector(`[data-page="${pageId}"]`);
    if (target) target.__pageRefresh = fn;
  },
};

if (typeof window !== "undefined") window.__uiBase = uiBase;
