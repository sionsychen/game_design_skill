// outfit-system.mjs · 换装钩子
//
// 两种钩子模式:
//   gating(REQUIRED_OUTFITS):空数组 = 不阻挡;非空 = 必须穿其中一件才能触发
//   bonus(OUTFIT_MULTIPLIERS):加成型,不阻挡只调系数
//
// skill 生成项目时根据 system-spec 第二节"服装钩子"列填充这两个表
import { log, bus } from "./log-protocol.mjs";

class OutfitSystem {
  constructor() {
    this.equipped = "";
    this.REQUIRED_OUTFITS = {};   // 例:{ "F-002": ["floating_swan"] }
    this.OUTFIT_MULTIPLIERS = {}; // 例:{ "F-002": { fluffy_maid: 1.2 } }
  }

  init() {
    console.log("[OUTFIT:init]");
  }

  configure(required, multipliers) {
    this.REQUIRED_OUTFITS = required || {};
    this.OUTFIT_MULTIPLIERS = multipliers || {};
  }

  equip(outfitId) {
    this.equipped = outfitId;
    log.outfitEquipped(outfitId);
    bus.dispatchEvent(new CustomEvent("on_outfit_equipped", { detail: { outfitId } }));
  }

  unequip() {
    log.outfitUnequipped(this.equipped);
    this.equipped = "";
    bus.dispatchEvent(new CustomEvent("on_outfit_equipped", { detail: { outfitId: "" } }));
  }

  checkOutfitUnlock(fId) {
    const required = this.REQUIRED_OUTFITS[fId] || [];
    const passed = required.length === 0 || required.includes(this.equipped);
    log.outfitCheck(fId, passed ? "passed" : "blocked");
    bus.dispatchEvent(new CustomEvent("on_outfit_check", { detail: { fId, passed } }));
    return passed;
  }

  getMultiplier(fId) {
    const table = this.OUTFIT_MULTIPLIERS[fId] || {};
    const m = table[this.equipped] || 1.0;
    if (m !== 1.0) log.outfitMultiplier(fId, this.equipped, m);
    return m;
  }

  getRequiredFor(fId) {
    return this.REQUIRED_OUTFITS[fId] || [];
  }
}

export const outfitSystem = new OutfitSystem();

if (typeof window !== "undefined") window.__outfitSystem = outfitSystem;
