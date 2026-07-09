'use strict';
// Đọc cấu hình cc-token-saver: default (đi kèm) chồng bởi override của người dùng.
const fs = require('fs');
const os = require('os');
const path = require('path');

const DEFAULTS = {
  read:   { enabled: true, capLines: 1500, dedup: true, allowlist: [] },
  bash:   { enabled: true, mode: 'warn', capHeadLines: 200 },
  budget: { enabled: true, warnUSD: 5, blockUSD: null },
  statusline: { enabled: true }
};

function deepMerge(base, over) {
  if (Array.isArray(over)) return over.slice();
  if (over && typeof over === 'object') {
    const out = Object.assign({}, base);
    for (const k of Object.keys(over)) {
      out[k] = deepMerge(base ? base[k] : undefined, over[k]);
    }
    return out;
  }
  return over === undefined ? base : over;
}

function userConfigPath() {
  return path.join(os.homedir(), '.claude', 'cc-token-saver.config.json');
}

function loadConfig() {
  let cfg = JSON.parse(JSON.stringify(DEFAULTS));
  // default đi kèm trong thư mục cài (nếu có) cũng được nạp trước override người dùng
  try {
    const bundled = path.join(__dirname, 'cc-token-saver.config.default.json');
    if (fs.existsSync(bundled)) {
      cfg = deepMerge(cfg, JSON.parse(fs.readFileSync(bundled, 'utf8')));
    }
  } catch (_) { /* bỏ qua */ }
  try {
    const p = userConfigPath();
    if (fs.existsSync(p)) {
      cfg = deepMerge(cfg, JSON.parse(fs.readFileSync(p, 'utf8')));
    }
  } catch (_) { /* bỏ qua, dùng default */ }
  return cfg;
}

module.exports = { DEFAULTS, loadConfig, deepMerge, userConfigPath };
