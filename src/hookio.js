'use strict';
// I/O chung cho các hook: đọc JSON từ stdin, in JSON ra stdout, ghi log.
const fs = require('fs');
const os = require('os');
const path = require('path');

function readInput() {
  try {
    const raw = fs.readFileSync(0, 'utf8'); // fd 0 = stdin
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

// In JSON ra stdout. Nếu object rỗng -> không in gì (hook không can thiệp).
function emit(obj) {
  if (obj && Object.keys(obj).length) process.stdout.write(JSON.stringify(obj));
}

function logAction(line) {
  try {
    const dir = path.join(os.homedir(), '.claude', 'cc-token-saver');
    fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(path.join(dir, 'actions.log'), `[${new Date().toISOString()}] ${line}\n`);
  } catch (_) { /* log lỗi cũng không được phá phiên */ }
}

module.exports = { readInput, emit, logAction };
