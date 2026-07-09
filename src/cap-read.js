'use strict';
// PreToolUse(Read): chặn đọc lại file đã đọc (dedup) + cắt file quá lớn (chèn limit).
// Fail-safe tuyệt đối: mọi lỗi -> không in gì -> Read chạy bình thường.
const fs = require('fs');
const path = require('path');
const { readInput, emit, logAction } = require('./hookio');
const { loadConfig } = require('./config');
const { parseJsonl, lastFullReadTimes } = require('./transcript');

function countLines(file) {
  try {
    const txt = fs.readFileSync(file, 'utf8');
    let n = 1;
    for (let i = 0; i < txt.length; i++) if (txt.charCodeAt(i) === 10) n++;
    return n;
  } catch (_) { return -1; }
}

function main() {
  const inp = readInput();
  if (inp.tool_name !== 'Read') return;

  const cfg = loadConfig().read;
  if (!cfg || !cfg.enabled) return;

  const ti = inp.tool_input || {};
  const file = ti.file_path;
  if (!file) return;
  const resolved = path.resolve(file);

  // Allowlist: khớp chuỗi con -> bỏ qua hoàn toàn.
  if (Array.isArray(cfg.allowlist) && cfg.allowlist.some(p => p && resolved.includes(p))) return;

  const hasBound = ti.limit != null || ti.offset != null;

  // --- DEDUP: đọc lại NGUYÊN file đã đọc & chưa đổi -> deny ---
  if (cfg.dedup && !hasBound && inp.transcript_path) {
    try {
      const lastRead = lastFullReadTimes(parseJsonl(inp.transcript_path)).get(resolved) || 0;
      if (lastRead > 0) {
        let mtime = 0;
        try { mtime = fs.statSync(resolved).mtimeMs; } catch (_) {}
        if (mtime > 0 && mtime <= lastRead) {
          logAction(`dedup deny: ${resolved}`);
          emit({ hookSpecificOutput: {
            hookEventName: 'PreToolUse', permissionDecision: 'deny',
            permissionDecisionReason: 'File này đã được đọc trong phiên và chưa thay đổi. Dùng lại nội dung đã có thay vì đọc lại (tiết kiệm token). Nếu thật sự cần một phần khác, Read với offset/limit.'
          } });
          return;
        }
      }
    } catch (_) { /* dedup lỗi -> bỏ qua, tiếp tục cap */ }
  }

  if (hasBound) return; // agent đã chủ đích giới hạn -> tôn trọng

  // --- CAP: file quá lớn -> chèn limit ---
  const capLines = cfg.capLines || 1500;
  const lines = countLines(resolved);
  if (lines > capLines) {
    logAction(`cap-read: ${resolved} (${lines} dòng) -> limit ${capLines}`);
    emit({ hookSpecificOutput: {
      hookEventName: 'PreToolUse', permissionDecision: 'allow',
      updatedInput: Object.assign({}, ti, { limit: capLines }),
      permissionDecisionReason: `File ${lines} dòng — tự giới hạn đọc ${capLines} dòng đầu để tiết kiệm token. Cần phần sau thì Read tiếp với offset, hoặc dùng Grep tìm đúng chỗ.`
    } });
  }
}

try { main(); } catch (_) { /* fail-safe */ }
