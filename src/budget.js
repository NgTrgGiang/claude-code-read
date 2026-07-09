'use strict';
// Stop hook: ước tính chi phí phiên từ transcript. Vượt warnUSD -> cảnh báo; vượt blockUSD -> dừng.
// Mặc định blockUSD=null (chỉ cảnh báo). Fail-safe: lỗi -> không in gì.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { readInput, emit, logAction } = require('./hookio');
const { loadConfig } = require('./config');
const { parseJsonl, usageRecords } = require('./transcript');
const { totalCost } = require('./pricing');

function stateFile(sessionId) {
  return path.join(os.homedir(), '.claude', 'cc-token-saver', `budget-${sessionId || 'x'}.json`);
}

function main() {
  const inp = readInput();
  const cfg = loadConfig().budget;
  if (!cfg || !cfg.enabled) return;
  const tp = inp.transcript_path;
  if (!tp) return;

  const cost = totalCost(usageRecords(parseJsonl(tp)));
  const warn = cfg.warnUSD, block = cfg.blockUSD;

  // BLOCK (best-effort): dừng phiên.
  if (block != null && cost >= block) {
    logAction(`budget BLOCK: ~$${cost.toFixed(2)} >= $${block}`);
    emit({ continue: false, stopReason:
      `💸 Chạm trần ngân sách $${block} (ước tính đã dùng ~$${cost.toFixed(2)}). Dừng lại. Sửa 'budget.blockUSD' trong ~/.claude/cc-token-saver.config.json nếu muốn tiếp.` });
    return;
  }

  // WARN 1 lần / phiên (throttle qua file trạng thái).
  if (warn != null && cost >= warn) {
    const sf = stateFile(inp.session_id);
    let last = { warned: false };
    try { last = JSON.parse(fs.readFileSync(sf, 'utf8')); } catch (_) {}
    if (!last.warned) {
      try { fs.mkdirSync(path.dirname(sf), { recursive: true }); fs.writeFileSync(sf, JSON.stringify({ warned: true })); } catch (_) {}
      logAction(`budget WARN: ~$${cost.toFixed(2)} >= $${warn}`);
      emit({ systemMessage:
        `⚠️ Chi phí phiên ước tính ~$${cost.toFixed(2)} (ngưỡng $${warn}). Cân nhắc /clear hoặc kết thúc sớm để đỡ tốn.` });
    }
  }
}

try { main(); } catch (_) { /* fail-safe */ }
