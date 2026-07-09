'use strict';
// Statusline: đọc JSON từ stdin -> in 1 dòng: model, context %, cache hit, cost, rate-limit.
// Fail-safe: lỗi -> in dòng tối thiểu. Tôn trọng biến môi trường NO_COLOR.
const { readInput } = require('./hookio');

const useColor = !process.env.NO_COLOR;
const c = (code, s) => (useColor ? `\x1b[${code}m${s}\x1b[0m` : String(s));

function bar(pct) {
  const slots = 5;
  const filled = Math.max(0, Math.min(slots, Math.round((pct / 100) * slots)));
  return '▓'.repeat(filled) + '░'.repeat(slots - filled);
}

function main() {
  const d = readInput() || {};
  const cw = d.context_window || {};
  const cu = cw.current_usage || {};
  const cost = d.cost || {};
  const rl = (d.rate_limits && d.rate_limits.five_hour) || {};

  const model = (d.model && d.model.display_name) || 'Claude';
  const effort = (d.effort && d.effort.level) ? `·${d.effort.level}` : '';

  const pct = Math.round(cw.used_percentage || 0);
  const used = cw.total_input_tokens || 0;
  const size = cw.context_window_size || 200000;
  const k = n => `${Math.round(n / 1000)}k`;

  // màu theo mức dùng context
  let ctxColor = 32; // xanh
  if (pct >= 75) ctxColor = 31; else if (pct >= 50) ctxColor = 33; // đỏ / vàng
  let ctx = c(ctxColor, `${bar(pct)} ${pct}%`) + c(2, ` ${k(used)}/${k(size)}`);
  if (d.exceeds_200k_tokens || pct >= 90) ctx += ' ' + c(31, '⚠/clear');

  // cache hit = cacheRead / (input + cacheRead + cacheWrite)
  const denom = (cu.input_tokens || 0) + (cu.cache_read_input_tokens || 0) + (cu.cache_creation_input_tokens || 0);
  const cacheHit = denom > 0 ? Math.round(((cu.cache_read_input_tokens || 0) / denom) * 100) : null;
  const cacheStr = cacheHit == null ? '' : ' | ' + c(2, 'cache ') + c(cacheHit >= 60 ? 32 : 33, `${cacheHit}%`);

  const costStr = cost.total_cost_usd != null ? ` | ${c(36, '$' + Number(cost.total_cost_usd).toFixed(2))}` : '';
  const rlStr = rl.used_percentage != null ? c(2, ` | 5h:${Math.round(rl.used_percentage)}%`) : '';

  process.stdout.write(`${c(35, '['+model+effort+']')} ${ctx}${cacheStr}${costStr}${rlStr}`);
}

try { main(); } catch (_) { try { process.stdout.write('[cc-token-saver]'); } catch (e) {} }
