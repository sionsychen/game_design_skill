// log-protocol.mjs · 统一前缀 console.log helper
// 引擎/工具链无关的 print 协议,Puppeteer page.on('console') 解析

export const log = {
  state: (fId, oldName, newName) =>
    console.log(`[STATE:${fId}:${oldName}->${newName}]`),

  outfitCheck: (fId, status) =>     // status: passed / blocked / skipped_no_outfit
    console.log(`[OUTFIT:check:${fId}:${status}]`),

  outfitMultiplier: (fId, outfit, mult) =>
    console.log(`[OUTFIT:multiplier:${fId}:${outfit}:×${mult.toFixed(2)}]`),

  outfitEquipped: (id) =>
    console.log(`[OUTFIT:equipped:${id}]`),

  outfitUnequipped: (id) =>
    console.log(`[OUTFIT:unequipped:${id}]`),

  graceful: (fId, reason) =>
    console.log(`[GRACEFUL:${fId}:${reason}]`),

  dataLoaded: (name, count) =>
    console.log(`[DATA:loaded ${name}=${count}]`),

  uiTransition: (pageId) =>
    console.log(`[UI:transition_to:${pageId}]`),

  uiHint: (text) =>
    console.log(`[UI:hint:${text}]`),

  palette: (label, kvs = {}) => {
    const tail = Object.entries(kvs).map(([k, v]) => `${k}=${v}`).join("|");
    console.log(`[PALETTE:${label}${tail ? "|" + tail : ""}]`);
  },

  gameStateSet: (key, value) =>
    console.log(`[GAMESTATE:set:${key}=${JSON.stringify(value)}]`),

  gameStateInit: () =>
    console.log("[GAMESTATE:init]"),

  gameStateFresh: () =>
    console.log("[GAMESTATE:fresh_save]"),

  gameStateLoaded: (n) =>
    console.log(`[GAMESTATE:loaded:keys=${n}]`),

  feature: (fId, event, kvs = {}) => {
    const tail = Object.entries(kvs).map(([k, v]) => `${k}=${v}`).join("|");
    console.log(`[${fId}:event=${event}${tail ? "|" + tail : ""}]`);
  },

  selftestStart: () => console.log("[SELFTEST:start]"),
  selftestStep: (name) => console.log(`[SELFTEST:step=${name}]`),
  selftestDone: () => console.log("[SELFTEST:done]"),

  mainInit: () => console.log("[MAIN:init]"),
  mode: (m) => console.log(`[MODE:${m}]`),

  asset: (node, file) =>
    console.log(`[ASSET:applied:${node}:${file}]`),
};

// 共享事件总线(等价于 Godot 的 signal)
export const bus = new EventTarget();

// 给浏览器 DevTools 暴露(开发期 inspect 用)
if (typeof window !== "undefined") {
  window.__log = log;
  window.__bus = bus;
}
