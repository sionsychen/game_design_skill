// state-machine.mjs · 基类,所有 F-XXX 状态机 extend 它
// 自动 console.log [STATE:F-XXX:OLD->NEW]
// 强制柔和失败:每个状态机必须有 gracefulReturn 路径
import { log, bus } from "./log-protocol.mjs";

export class StateMachineBase {
  constructor({ fId, stateNames, transitions, initialState, idleStateValue }) {
    this.fId = fId || "F-XXX";
    this.stateNames = stateNames || {};
    this.transitions = transitions || {};
    this.initialState = (initialState !== undefined) ? initialState : -1;
    this.idleStateValue = (idleStateValue !== undefined) ? idleStateValue : -1;
    this.currentState = this.initialState;
    this.previousState = -1;

    if (this.initialState === -1) {
      console.error(`[${this.fId}:init_no_initial_state]`);
    } else {
      log.state(this.fId, "INIT", this._stateName(this.currentState));
      this._callEnter(this.currentState);
    }
  }

  changeState(newState) {
    if (!this._isValidTransition(this.currentState, newState)) {
      console.warn(`[STATE:${this.fId}:invalid:${this._stateName(this.currentState)}->${this._stateName(newState)}]`);
      return false;
    }
    const old = this.currentState;
    this._callExit(old);
    this.previousState = old;
    this.currentState = newState;
    log.state(this.fId, this._stateName(old), this._stateName(newState));
    bus.dispatchEvent(new CustomEvent(`on_state_changed_${this.fId}`, {
      detail: { fId: this.fId, oldState: old, newState }
    }));
    this._callEnter(newState);
    return true;
  }

  // 柔和失败:任意状态 → idle 主循环,绕过 transitions 限制
  gracefulReturn(reason) {
    log.graceful(this.fId, reason);
    if (this.idleStateValue === -1) {
      console.error(`[${this.fId}:no_idle_state_defined]`);
      return;
    }
    const old = this.currentState;
    this._callExit(old);
    this.previousState = old;
    this.currentState = this.idleStateValue;
    console.log(`[STATE:${this.fId}:${this._stateName(old)}->${this._stateName(this.idleStateValue)}:via_graceful]`);
    this._callEnter(this.idleStateValue);
  }

  // 强制切换(不经 transitions 验证),给睡觉/唤醒等柔和失败路径用
  forceTo(newState) {
    if (this.currentState === newState) return;
    const old = this.currentState;
    this._callExit(old);
    this.previousState = old;
    this.currentState = newState;
    log.state(this.fId, this._stateName(old), this._stateName(newState));
    this._callEnter(newState);
  }

  getStateName() {
    return this._stateName(this.currentState);
  }

  _isValidTransition(from, to) {
    return (this.transitions[from] || []).includes(to);
  }

  _stateName(s) {
    return this.stateNames[s] || `UNKNOWN_${s}`;
  }

  _callEnter(s) {
    const name = (this._stateName(s) || "").toLowerCase();
    const fn = `onEnter_${name}`;
    if (typeof this[fn] === "function") this[fn]();
  }

  _callExit(s) {
    const name = (this._stateName(s) || "").toLowerCase();
    const fn = `onExit_${name}`;
    if (typeof this[fn] === "function") this[fn]();
  }
}
