// Tüm sembollerin günlük verisini data/ klasörüne indirir (GitHub Pages için çevrimdışı kopya).
// Çalıştır: node scripts/fetch-data.mjs
import { writeFile, mkdir } from 'node:fs/promises';
import { SYMBOLS, fileName } from '../js/symbols.js';

const OUT = new URL('../data/', import.meta.url);
await mkdir(OUT, { recursive: true });
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/124 Safari/537.36' };
const r4 = v => v == null ? null : +(+v).toPrecision(6);

async function yahoo(s) {
  const j = await (await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?range=10y&interval=1d`, { headers: UA })).json();
  const x = j.chart.result[0], q = x.indicators.quote[0];
  const rows = x.timestamp.map((t, i) => [t, q.open[i], q.high[i], q.low[i], q.close[i], q.volume[i]]).filter(r => r[4] != null && r[1] != null);
  return { cur: x.meta.currency, rows, price: x.meta.regularMarketPrice, ptime: x.meta.regularMarketTime };
}
async function binance(s) {
  let rows = [], start = Date.now() - 8 * 365 * 864e5;
  for (let k = 0; k < 4; k++) {
    const j = await (await fetch(`https://data-api.binance.vision/api/v3/klines?symbol=${s}&interval=1d&limit=1000&startTime=${start}`)).json();
    if (!j.length) break;
    rows.push(...j.map(a => [a[0] / 1000, +a[1], +a[2], +a[3], +a[4], +a[5]]));
    start = j.at(-1)[0] + 864e5;
    if (j.length < 1000) break;
  }
  return { cur: 'USD', rows, price: rows.at(-1)[4], ptime: Math.floor(Date.now() / 1000) };
}

let ok = 0;
for (const sym of SYMBOLS) {
  try {
    const d = sym.src === 'binance' ? await binance(sym.s) : await yahoo(sym.s);
    const out = { s: sym.s, cur: d.cur || sym.cur, updated: Date.now(), price: d.price, ptime: d.ptime, rows: d.rows.map(r => [r[0], r4(r[1]), r4(r[2]), r4(r[3]), r4(r[4]), Math.round(r[5] || 0)]) };
    await writeFile(new URL(fileName(sym.s) + '.json', OUT), JSON.stringify(out));
    ok++; console.log('✓', sym.s, out.rows.length);
  } catch (e) { console.log('✗', sym.s, e.message); }
  await new Promise(r => setTimeout(r, 250));
}
console.log(`${ok}/${SYMBOLS.length} sembol yazıldı.`);
