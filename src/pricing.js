'use strict';
// Bảng giá ước tính (USD / 1 triệu token). CHỈ để ước lượng — có thể lệch hóa đơn thật.
// Sửa ở đây nếu giá thay đổi. cacheRead ~ 0.1x input; cacheWrite ~ 1.25x input.
const TABLE = [
  // [regex khớp tên model, input, output]
  { match: /opus/i,   input: 15,   output: 75 },
  { match: /sonnet/i, input: 3,    output: 15 },
  { match: /haiku/i,  input: 0.80, output: 4 }
];
const FALLBACK = { input: 3, output: 15 }; // coi như Sonnet nếu không nhận ra

function rateOf(model) {
  for (const r of TABLE) if (r.match.test(model || '')) return r;
  return FALLBACK;
}

// Chi phí ước tính của 1 usage record (đơn vị: USD).
function costOf(rec) {
  const r = rateOf(rec.model);
  const perTok = (n, price) => (n / 1e6) * price;
  return (
    perTok(rec.input, r.input) +
    perTok(rec.output, r.output) +
    perTok(rec.cacheRead, r.input * 0.1) +
    perTok(rec.cacheWrite, r.input * 1.25)
  );
}

function totalCost(records) {
  let sum = 0;
  for (const rec of records) sum += costOf(rec);
  return sum;
}

module.exports = { rateOf, costOf, totalCost, TABLE };
