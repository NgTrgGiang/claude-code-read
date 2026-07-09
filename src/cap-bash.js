'use strict';
// PreToolUse(Bash): phát hiện lệnh xả nhiều output.
// Mặc định mode='warn' -> CHỈ nhắc qua additionalContext, KHÔNG sửa lệnh (an toàn).
// mode='rewrite' (tùy chọn) -> chèn '| head -n N' cho vài lệnh đọc thuần.
const { readInput, emit, logAction } = require('./hookio');
const { loadConfig } = require('./config');

function alreadyLimited(cmd) {
  return /\|\s*(head|tail|less|more)\b/.test(cmd) || /\bhead\b|\btail\b/.test(cmd);
}

// Trả { reason, safe } nếu là lệnh xả output; safe=true nghĩa là an toàn để chèn '| head'.
function detect(cmd) {
  if (!cmd || alreadyLimited(cmd)) return null;
  if (/\bgrep\b[^|]*\s(-r|-R|--recursive)\b/.test(cmd)) return { reason: 'grep đệ quy có thể xả rất nhiều dòng', safe: true };
  if (/\brg\b/.test(cmd) && !/(-l|--files-with-matches|-c|--count)\b/.test(cmd)) return { reason: 'rg có thể xả nhiều dòng', safe: true };
  if (/\bfind\b\s+[^|]/.test(cmd) && !/-maxdepth\b/.test(cmd)) return { reason: 'find có thể liệt kê rất nhiều đường dẫn', safe: true };
  if (/\bls\b[^|]*\s(-R|--recursive)\b/.test(cmd)) return { reason: 'ls -R liệt kê đệ quy toàn bộ cây', safe: true };
  if (/\bgit\s+log\b/.test(cmd) && !/(\s-n\s*\d|\s-\d+)/.test(cmd)) return { reason: 'git log không giới hạn số commit', safe: false };
  if (/\bnpm\s+ls\b/.test(cmd) && !/--depth\b/.test(cmd)) return { reason: 'npm ls in cả cây phụ thuộc', safe: false };
  if (/^\s*cat\s+[^|&;><]+$/.test(cmd)) return { reason: 'cat in toàn bộ file (cân nhắc Read có limit, hoặc | head)', safe: true };
  return null;
}

function main() {
  const inp = readInput();
  if (inp.tool_name !== 'Bash') return;
  const cfg = loadConfig().bash;
  if (!cfg || !cfg.enabled) return;

  const cmd = (inp.tool_input && inp.tool_input.command) || '';
  const hit = detect(cmd);
  if (!hit) return;

  const mode = cfg.mode || 'warn';
  if (mode === 'rewrite' && hit.safe) {
    const n = cfg.capHeadLines || 200;
    const newCmd = `${cmd} | head -n ${n}`;
    logAction(`cap-bash rewrite: ${cmd} -> | head -n ${n}`);
    emit({ hookSpecificOutput: {
      hookEventName: 'PreToolUse', permissionDecision: 'allow',
      updatedInput: Object.assign({}, inp.tool_input, { command: newCmd }),
      permissionDecisionReason: `Tự giới hạn output (${hit.reason}) để tiết kiệm token.`
    } });
    return;
  }

  // Mặc định: chỉ nhắc, không đụng lệnh.
  logAction(`cap-bash warn: ${cmd} (${hit.reason})`);
  emit({ hookSpecificOutput: {
    hookEventName: 'PreToolUse', permissionDecision: 'allow',
    additionalContext: `[cc-token-saver] Lệnh này ${hit.reason}. Cân nhắc thêm \`| head -n ${cfg.capHeadLines || 200}\` hoặc cờ giới hạn để đỡ tốn token — nếu bạn CẦN toàn bộ output thì cứ chạy như cũ.`
  } });
}

try { main(); } catch (_) { /* fail-safe */ }
