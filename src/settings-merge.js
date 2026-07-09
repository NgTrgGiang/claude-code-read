'use strict';
// Gắn/tháo hook + statusLine của cc-token-saver vào ~/.claude/settings.json.
// Luôn backup, idempotent (nhận diện entry của mình qua chuỗi 'cc-token-saver').
// Cũng cung cấp setProfile() cho lệnh `ccts cheap|balanced|deep`.
const fs = require('fs');
const os = require('os');
const path = require('path');

const HOME = os.homedir();
const CLAUDE_DIR = path.join(HOME, '.claude');
const SETTINGS = path.join(CLAUDE_DIR, 'settings.json');
const CCTS_DIR = path.join(CLAUDE_DIR, 'cc-token-saver');
const MARK = 'cc-token-saver';

function scriptCmd(name) {
  const p = path.join(CCTS_DIR, name).replace(/\\/g, '/');
  return `node "${p}"`;
}

function loadSettings() {
  try { return JSON.parse(fs.readFileSync(SETTINGS, 'utf8')); }
  catch (_) { return {}; }
}

function backup() {
  if (!fs.existsSync(SETTINGS)) return null;
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const dst = `${SETTINGS}.bak-${ts}`;
  try { fs.copyFileSync(SETTINGS, dst); return dst; } catch (_) { return null; }
}

function saveSettings(obj) {
  fs.mkdirSync(CLAUDE_DIR, { recursive: true });
  fs.writeFileSync(SETTINGS, JSON.stringify(obj, null, 2) + '\n');
}

// Bỏ mọi hook-entry của mình ra khỏi mảng của một event.
function stripOurs(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.filter(group => {
    const hooks = (group && group.hooks) || [];
    return !hooks.some(h => h && typeof h.command === 'string' && h.command.includes(MARK));
  });
}

function addHook(settings, event, matcher, cmd) {
  settings.hooks = settings.hooks || {};
  settings.hooks[event] = settings.hooks[event] || [];
  const group = { hooks: [{ type: 'command', command: cmd }] };
  if (matcher) group.matcher = matcher;
  settings.hooks[event].push(group);
}

function install() {
  const bak = backup();
  const s = loadSettings();

  // Bỏ mọi entry cũ của mình MỘT LẦN trước khi thêm lại (idempotent).
  s.hooks = s.hooks || {};
  for (const ev of ['PreToolUse', 'Stop']) s.hooks[ev] = stripOurs(s.hooks[ev]);

  addHook(s, 'PreToolUse', 'Read', scriptCmd('cap-read.js'));
  addHook(s, 'PreToolUse', 'Bash', scriptCmd('cap-bash.js'));
  addHook(s, 'Stop', undefined, scriptCmd('budget.js'));

  // statusLine: lưu lại cái cũ (nếu không phải của mình) để uninstall khôi phục.
  const ourStatus = scriptCmd('statusline.js');
  if (s.statusLine && s.statusLine.command && !String(s.statusLine.command).includes(MARK)) {
    try {
      fs.mkdirSync(CCTS_DIR, { recursive: true });
      fs.writeFileSync(path.join(CCTS_DIR, 'prev-statusline.json'), JSON.stringify(s.statusLine));
    } catch (_) {}
  }
  s.statusLine = { type: 'command', command: ourStatus };

  saveSettings(s);
  return { bak };
}

function uninstall() {
  const bak = backup();
  const s = loadSettings();
  if (s.hooks) {
    for (const ev of Object.keys(s.hooks)) {
      s.hooks[ev] = stripOurs(s.hooks[ev]);
      if (s.hooks[ev].length === 0) delete s.hooks[ev];
    }
    if (Object.keys(s.hooks).length === 0) delete s.hooks;
  }
  // Khôi phục statusLine cũ nếu có.
  if (s.statusLine && String(s.statusLine.command || '').includes(MARK)) {
    const prevFile = path.join(CCTS_DIR, 'prev-statusline.json');
    let restored = false;
    try {
      if (fs.existsSync(prevFile)) { s.statusLine = JSON.parse(fs.readFileSync(prevFile, 'utf8')); restored = true; }
    } catch (_) {}
    if (!restored) delete s.statusLine;
  }
  saveSettings(s);
  return { bak };
}

// Đổi model + effort nhanh cho lệnh ccts cheap|balanced|deep.
const PROFILES = {
  cheap:    { model: 'haiku',  effortLevel: 'low' },
  balanced: { model: 'opus',   effortLevel: 'medium' },
  deep:     { model: 'opus',   effortLevel: 'xhigh' }
};
function setProfile(name) {
  const p = PROFILES[name];
  if (!p) throw new Error(`Profile không hợp lệ: ${name} (chọn cheap|balanced|deep)`);
  const bak = backup();
  const s = loadSettings();
  s.model = p.model;
  s.effortLevel = p.effortLevel;
  saveSettings(s);
  return { bak, applied: p };
}

module.exports = { install, uninstall, setProfile, loadSettings, SETTINGS, CCTS_DIR, PROFILES };

// CLI: node settings-merge.js install|uninstall
if (require.main === module) {
  const cmd = process.argv[2];
  try {
    if (cmd === 'install') { const r = install(); console.log('✅ Đã gắn hook + statusLine vào settings.json' + (r.bak ? ` (backup: ${path.basename(r.bak)})` : '')); }
    else if (cmd === 'uninstall') { const r = uninstall(); console.log('✅ Đã tháo cc-token-saver khỏi settings.json' + (r.bak ? ` (backup: ${path.basename(r.bak)})` : '')); }
    else { console.error('Dùng: node settings-merge.js install|uninstall'); process.exit(1); }
  } catch (e) { console.error('Lỗi:', e.message); process.exit(1); }
}
