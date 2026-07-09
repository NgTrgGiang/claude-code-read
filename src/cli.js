'use strict';
// CLI `ccts`: report | cheap|balanced|deep | doctor
const fs = require('fs');
const path = require('path');
const sm = require('./settings-merge');

function doctor() {
  const problems = [];
  console.log('🩺 cc-token-saver doctor\n');

  console.log(`  Node: ${process.version}`);
  const major = parseInt(process.version.slice(1), 10);
  if (major < 18) problems.push('Node < 18 — nên nâng cấp.');

  const scripts = ['cap-read.js', 'cap-bash.js', 'budget.js', 'statusline.js', 'config.js', 'transcript.js', 'pricing.js'];
  const missing = scripts.filter(f => !fs.existsSync(path.join(sm.CCTS_DIR, f)));
  console.log(`  Scripts (${sm.CCTS_DIR}): ${missing.length ? '❌ thiếu ' + missing.join(', ') : '✅ đủ'}`);
  if (missing.length) problems.push('Thiếu script — chạy lại install.');

  let s = {};
  try { s = sm.loadSettings(); } catch (_) {}
  const cmds = JSON.stringify(s.hooks || {});
  const hooksOk = cmds.includes('cc-token-saver');
  console.log(`  Hooks trong settings.json: ${hooksOk ? '✅ đã gắn' : '❌ chưa gắn'}`);
  if (!hooksOk) problems.push('Hook chưa gắn — chạy install (hoặc node settings-merge.js install).');

  const slOk = s.statusLine && String(s.statusLine.command || '').includes('cc-token-saver');
  console.log(`  Statusline: ${slOk ? '✅ đã bật' : '⚠️ chưa dùng của cc-token-saver'}`);

  console.log(`  Model/effort hiện tại: ${s.model || '(mặc định)'} / ${s.effortLevel || '(mặc định)'}`);

  console.log('');
  if (problems.length) { problems.forEach(p => console.log('  ⚠️  ' + p)); process.exitCode = 1; }
  else console.log('  ✅ Mọi thứ ổn.');
}

function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  switch (cmd) {
    case 'report':
      require('./report').run(rest);
      break;
    case 'cheap':
    case 'balanced':
    case 'deep': {
      const r = sm.setProfile(cmd);
      console.log(`✅ Đã đổi sang profile '${cmd}': model=${r.applied.model}, effort=${r.applied.effortLevel}` +
        (r.bak ? ` (backup: ${path.basename(r.bak)})` : ''));
      console.log('   (Áp dụng cho phiên Claude Code mới.)');
      break;
    }
    case 'doctor':
      doctor();
      break;
    default:
      console.log(`ccts — cc-token-saver
Cách dùng:
  ccts report [--json]      Báo cáo token/cost/cache (offline)
  ccts cheap                Đổi nhanh: model=haiku, effort=low
  ccts balanced             model=opus,  effort=medium
  ccts deep                 model=opus,  effort=xhigh
  ccts doctor               Kiểm tra cài đặt`);
      if (cmd && cmd !== 'help') process.exitCode = 1;
  }
}

try { main(); } catch (e) { console.error('Lỗi:', e.message); process.exit(1); }
