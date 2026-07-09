'use strict';
// Tiện ích đọc transcript *.jsonl của Claude Code (dùng cho dedup, budget, report).
const fs = require('fs');
const os = require('os');
const path = require('path');

function projectsDir() {
  return path.join(os.homedir(), '.claude', 'projects');
}

// Đọc 1 file JSONL -> mảng object; bỏ qua dòng hỏng (an toàn tuyệt đối).
function parseJsonl(file) {
  const out = [];
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch (_) { return out; }
  for (const line of text.split(/\r?\n/)) {
    const s = line.trim();
    if (!s) continue;
    try { out.push(JSON.parse(s)); } catch (_) { /* bỏ qua dòng hỏng */ }
  }
  return out;
}

// Liệt kê mọi transcript trong ~/.claude/projects/*/*.jsonl
function listAllTranscripts() {
  const root = projectsDir();
  const files = [];
  let dirs;
  try { dirs = fs.readdirSync(root, { withFileTypes: true }); } catch (_) { return files; }
  for (const d of dirs) {
    if (!d.isDirectory()) continue;
    const sub = path.join(root, d.name);
    let items;
    try { items = fs.readdirSync(sub); } catch (_) { continue; }
    for (const f of items) if (f.endsWith('.jsonl')) files.push(path.join(sub, f));
  }
  return files;
}

// Lấy các khối tool_use trong một entry transcript (dòng assistant).
function toolUsesOf(entry) {
  const uses = [];
  const content = entry && entry.message && entry.message.content;
  if (Array.isArray(content)) {
    for (const b of content) if (b && b.type === 'tool_use') uses.push(b);
  }
  return uses;
}

// Trả về map: file_path đã Read -> thời điểm đọc cuối (ms) trong 1 transcript.
// Chỉ tính các Read đọc NGUYÊN file (không có offset).
function lastFullReadTimes(entries) {
  const map = new Map();
  for (const e of entries) {
    const ts = Date.parse(e && e.timestamp) || 0;
    for (const u of toolUsesOf(e)) {
      if (u.name !== 'Read') continue;
      const inp = u.input || {};
      if (inp.offset || inp.limit) continue; // đọc một phần thì không tính dedup
      if (!inp.file_path) continue;
      const key = path.resolve(inp.file_path);
      const prev = map.get(key) || 0;
      if (ts >= prev) map.set(key, ts);
    }
  }
  return map;
}

// Gom usage theo model từ một transcript (cho report/budget).
function usageRecords(entries) {
  const recs = [];
  for (const e of entries) {
    const m = e && e.message;
    const u = m && m.usage;
    if (!u) continue;
    recs.push({
      model: m.model || 'unknown',
      input: u.input_tokens || 0,
      output: u.output_tokens || 0,
      cacheRead: u.cache_read_input_tokens || 0,
      cacheWrite: u.cache_creation_input_tokens || 0,
      timestamp: e.timestamp || null
    });
  }
  return recs;
}

module.exports = {
  projectsDir, parseJsonl, listAllTranscripts,
  toolUsesOf, lastFullReadTimes, usageRecords
};
