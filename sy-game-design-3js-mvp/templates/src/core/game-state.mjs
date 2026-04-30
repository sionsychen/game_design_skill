// game-state.mjs · 数据 + 事件总线 + localStorage 持久化
import { log, bus } from "./log-protocol.mjs";

const SAVE_KEY = "threejs_mvp_state";

class GameState {
  constructor() {
    this.values = {};
  }

  init() {
    log.gameStateInit();
    this.loadPersisted();
  }

  getValue(key, defaultVal = null) {
    return this.values[key] ?? defaultVal;
  }

  setValue(key, val) {
    const before = this.values[key];
    this.values[key] = val;
    if (before !== undefined && typeof before === typeof val &&
        (typeof before === "number") && before !== val) {
      bus.dispatchEvent(new CustomEvent("on_resource_changed", {
        detail: { key, before, after: val },
      }));
    }
    log.gameStateSet(key, val);
  }

  addValue(key, delta) {
    this.setValue(key, (this.values[key] || 0) + delta);
  }

  // 柔和失败红线:返回 false 时调用方走 graceful,不允许扣除后柔和补偿
  consumeResource(key, amount) {
    const current = this.values[key] || 0;
    if (current < amount) {
      console.log(`[GAMESTATE:consume_blocked:${key}:need=${amount}:have=${current}]`);
      return false;
    }
    this.setValue(key, current - amount);
    return true;
  }

  persist() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.values));
      console.log("[GAMESTATE:persisted]");
      bus.dispatchEvent(new CustomEvent("on_state_persisted"));
    } catch (e) {
      console.warn("[GAMESTATE:persist_failed]", e);
    }
  }

  loadPersisted() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) {
        log.gameStateFresh();
        return;
      }
      this.values = JSON.parse(raw);
      log.gameStateLoaded(Object.keys(this.values).length);
      bus.dispatchEvent(new CustomEvent("on_state_loaded"));
    } catch (e) {
      console.warn("[GAMESTATE:load_failed]", e);
    }
  }

  reset() {
    this.values = {};
    localStorage.removeItem(SAVE_KEY);
    console.log("[GAMESTATE:reset]");
  }
}

export const gameState = new GameState();

if (typeof window !== "undefined") window.__gameState = gameState;
