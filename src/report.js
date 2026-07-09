'use strict';
// `ccts report`: đọc mọi transcript, tổng hợp token/cost/cache. Offline, không tốn token.
const path = require('path');
const { listAllTranscripts, parseJsonl, usageRecords } = require('./transcript');
const { costOf } = require('./pricing');

function fmt(n) { return n.toLocaleString('en-US'); }
function money(n) { return '$' + n.toFixed(2); }

function collect() {
  const byModel = {};   // model -> {input,output,cacheRead,cacheWrite,cost}
  const byDay = {};     // yyyy-mm-dd -> {tokens, cost}
  const bySession = []; // {name, tokens, cost}
  let total = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0 };

  for (const file of listAllTranscripts()) {
    const recs = usageRecords(parseJsonl(file));
    if (!recs.length) continue;
    let sTok = 0, sCost = 0;
    for (const r of recs) {
      const cost = costOf(r);
      const m = byModel[r.model] || (byModel[r.model] = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, cost: 0 });
      m.input += r.input; m.output += r.output; m.cacheRead += r.cacheRead; m.cacheWrite += r.cacheWrite; m.cost += cost;
      total.input += r.input; total.output += r.output; total.cacheRead += r.cacheRead; total.cacheWrite += r.cacheWrite; total.cost += cost;
      const tok = r.input + r.output + r.cacheRead + r.cacheWrite;
      sTok += tok; sCost += cost;
      if (r.timestamp) {
        const day = String(r.timestamp).slice(0, 10);
        const dd = byDay[day] || (byDay[day] = { tokens: 0, cost: 0 });
        dd.tokens += tok; dd.cost += cost;
      }
    }
    bySession.push({ name: path.basename(file).replace(/\.jsonl$/, '').slice(0, 8), tokens: sTok, cost: sCost });
  }
  return { byModel, byDay, bySession, total };
}

function run(argv) {
  const data = collect();
  if (argv.includes('--json')) {
    process.stdout.write(JSON.stringify(data, null, 2));
    return;
  }
  const { byModel, total, bySession } = data;
  const cacheHit = (total.input + total.cacheRead + total.cacheWrite) > 0
    ? Math.round((total.cacheRead / (total.input + total.cacheRead + total.cacheWrite)) * 100) : 0;

  console.log('\n📊 cc-token-saver — báo cáo token (ước tính, có thể lệch hóa đơn thật)\n');
  console.log('Theo model:');
  for (const [m, v] of Object.entries(byModel).sort((a, b) => b[1].cost - a[1].cost)) {
    console.log(`  ${m.padEnd(34)} in ${fmt(v.input).padStart(12)}  out ${fmt(v.output).padStart(10)}  ~${money(v.cost)}`);
  }
  console.log('\nTop 5 phiên đốt nhiều nhất:');
  bySession.sort((a, b) => b.cost - a.cost).slice(0, 5).forEach(s => {
    console.log(`  ${s.name}  ${fmt(s.tokens).padStart(12)} tok  ~${money(s.cost)}`);
  });
  console.log('\nTổng cộng:');
  console.log(`  token: ${fmt(total.input + total.output + total.cacheRead + total.cacheWrite)}  |  cache hit: ${cacheHit}%  |  ước tính: ${money(total.cost)}\n`);
}

module.exports = { collect, run };

if (require.main === module) run(process.argv.slice(2));
