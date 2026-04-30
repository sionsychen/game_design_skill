// data-loader.mjs · CSV → 对象数组
import { log } from "./log-protocol.mjs";

class DataLoader {
  constructor() {
    this.tables = {};
  }

  // skill 生成项目时填充这个数组,例如:
  // ["res/data/Foods.csv", "res/data/Decors.csv", "res/data/PetStateTuning.csv"]
  async loadAll(paths) {
    for (const p of paths) {
      const fname = p.split("/").pop();
      const name = fname.replace(/\.csv$/i, "");
      try {
        const rows = await this.loadCsv(p);
        this.tables[name] = rows;
        if (rows.length > 0) {
          log.dataLoaded(name, rows.length);
        } else {
          console.warn(`[DATA:missing_or_empty ${p}]`);
        }
      } catch (e) {
        console.warn(`[DATA:missing ${p}]`, e.message);
      }
    }
  }

  async loadCsv(path) {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const txt = await res.text();
    const lines = txt.replace(/^﻿/, "").trim().split(/\r?\n/);
    if (lines.length < 1) return [];
    const header = this.parseCsvLine(lines[0]);
    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const cells = this.parseCsvLine(lines[i]);
      if (cells.length === 0 || cells[0] === "") continue;
      if (cells.length < header.length) continue;
      const obj = {};
      header.forEach((h, idx) => obj[h] = cells[idx] ?? "");
      rows.push(obj);
    }
    return rows;
  }

  // 简易 CSV 解析(不支持引号嵌入逗号 — MVP 数据不需要)
  parseCsvLine(line) {
    return line.split(",");
  }

  getRow(table, keyField, keyValue) {
    const rows = this.tables[table] || [];
    return rows.find(r => r[keyField] === String(keyValue)) || {};
  }

  getTable(table) {
    return this.tables[table] || [];
  }
}

export const dataLoader = new DataLoader();

if (typeof window !== "undefined") window.__dataLoader = dataLoader;
