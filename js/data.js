// Veri katmanı: gerçek piyasa verisi (Yahoo Finance + Binance) — önbellekli, yedekli.
import { SYMBOLS, fileName } from './symbols.js';
import { idbGet, idbSet } from './idb.js';

const mem = new Map();
const TTL = 15 * 60e3;
let localApi = null;
const PROXIES = [u => 'https://corsproxy.io/?url=' + encodeURIComponent(u), u => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u)];
export const status = { source: {}, errors: {} };

export function symInfo(s) {
  return SYMBOLS.find(x => x.s === s) || custom().find(x => x.s === s) || { s, n: s, g: 'Diğer', cur: s.endsWith('.IS') ? 'TRY' : 'USD', src: /USDT$/.test(s) ? 'binance' : 'yahoo' };
}
export function custom() { try { return JSON.parse(localStorage.getItem('bs-custom-syms') || '[]'); } catch { return []; } }
export function addCustom(x) { const c = custom().filter(y => y.s !== x.s); c.push(x); localStorage.setItem('bs-custom-syms', JSON.stringify(c)); }
export function removeCustom(s) { localStorage.setItem('bs-custom-syms', JSON.stringify(custom().filter(y => y.s !== s))); }
export function allSymbols() { return [...SYMBOLS, ...custom()]; }

async function hasLocalApi() {
  if (localApi !== null) return localApi;
  try { const r = await fetch('api/ping', { signal: AbortSignal.timeout(2000) }); localApi = r.ok && (await r.json()).ok; } catch { localApi = false; }
  return localApi;
}

function withTimeout(p, ms) { return Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('zaman aşımı')), ms))]); }

function parseYahoo(j) {
  const x = j.chart.result[0], q = x.indicators.quote[0];
  const bars = [];
  x.timestamp.forEach((t, i) => { if (q.close[i] != null && q.open[i] != null) bars.push({ t, o: q.open[i], h: q.high[i], l: q.low[i], c: q.close[i], v: q.volume[i] || 0 }); });
  return { cur: x.meta.currency, bars, price: x.meta.regularMarketPrice, ptime: x.meta.regularMarketTime };
}

async function fromYahoo(s) {
  const path = `v8/finance/chart/${encodeURIComponent(s)}?range=10y&interval=1d`;
  if (await hasLocalApi()) {
    try { const r = await fetch(`api/chart?s=${encodeURIComponent(s)}&range=10y`); if (r.ok) return { ...parseYahoo(await r.json()), via: 'Yahoo (yerel sunucu)' }; } catch { }
  }
  for (const px of PROXIES) {
    try { const r = await withTimeout(fetch(px('https://query1.finance.yahoo.com/' + path)), 9000); if (r.ok) return { ...parseYahoo(await r.json()), via: 'Yahoo (proxy)' }; } catch { }
  }
  return fromSnapshot(s);
}

async function fromBinance(s) {
  try {
    let bars = [], start = Date.now() - 8 * 365 * 864e5;
    for (let k = 0; k < 4; k++) {
      const j = await withTimeout(fetch(`https://data-api.binance.vision/api/v3/klines?symbol=${s}&interval=1d&limit=1000&startTime=${start}`).then(r => r.json()), 10000);
      if (!Array.isArray(j) || !j.length) break;
      bars.push(...j.map(a => ({ t: a[0] / 1000, o: +a[1], h: +a[2], l: +a[3], c: +a[4], v: +a[5] })));
      start = j.at(-1)[0] + 864e5;
      if (j.length < 1000) break;
    }
    if (!bars.length) throw new Error('boş');
    return { cur: 'USD', bars, price: bars.at(-1).c, ptime: Date.now() / 1000, via: 'Binance (canlı)' };
  } catch { return fromSnapshot(s); }
}

async function fromSnapshot(s) {
  const r = await fetch(`data/${fileName(s)}.json`, { cache: 'no-cache' });
  if (!r.ok) throw new Error('Veri alınamadı: ' + s);
  const j = await r.json();
  return { cur: j.cur, bars: j.rows.map(a => ({ t: a[0], o: a[1], h: a[2], l: a[3], c: a[4], v: a[5] })), price: j.price, ptime: j.ptime, via: 'Günlük kopya (' + new Date(j.updated).toLocaleDateString('tr-TR') + ')' };
}

// Ana fonksiyon: { s, cur, bars:[{t,o,h,l,c,v}], price, ptime, via }
export async function getBars(s, { force = false } = {}) {
  const m = mem.get(s);
  if (!force && m && Date.now() - m.at < TTL) return m.data;
  if (!force && m?.pending) return m.pending;
  const info = symInfo(s);
  const pending = (async () => {
    let d;
    try {
      if (info.src === 'csv') { const c = await idbGet('csv:' + s); if (!c) throw new Error('CSV verisi yok'); d = { ...c, via: 'CSV (kendi verin)' }; }
      else d = info.src === 'binance' ? await fromBinance(s) : await fromYahoo(s);
      d.bars = clean(d.bars);
      if (!d.bars.length) throw new Error('Veri boş');
      d.s = s; d.cur = d.cur || info.cur;
      if (!d.price) d.price = d.bars.at(-1).c;
      // Yahoo'nun son günlük mumunu canlı fiyatla güncelle
      const last = d.bars.at(-1);
      if (d.price && d.ptime && d.ptime >= last.t && d.ptime - last.t < 86400) { last.c = d.price; last.h = Math.max(last.h, d.price); last.l = Math.min(last.l, d.price); }
      idbSet('bars:' + s, d).catch(() => { });
      status.source[s] = d.via; delete status.errors[s];
    } catch (e) {
      const c = await idbGet('bars:' + s).catch(() => null);
      if (!c) { mem.delete(s); status.errors[s] = e.message; throw e; }
      d = { ...c, via: 'Önbellek (çevrimdışı)' };
      status.source[s] = d.via;
    }
    mem.set(s, { at: Date.now(), data: d });
    return d;
  })();
  mem.set(s, { ...(m || {}), pending, at: m?.at || 0 });
  return pending;
}

function clean(bars) {
  const out = []; let lastDay = '';
  for (const b of bars) {
    if (!(b.c > 0)) continue;
    const day = new Date(b.t * 1000).toISOString().slice(0, 10);
    const o = b.o > 0 ? b.o : b.c, h = Math.max(b.h || 0, o, b.c), l = Math.min(b.l > 0 ? b.l : Infinity, o, b.c);
    const nb = { t: b.t, o, h, l, c: b.c, v: b.v || 0, d: day };
    if (day === lastDay) out[out.length - 1] = nb; else out.push(nb);
    lastDay = day;
  }
  return out;
}

export async function quote(s) {
  const d = await getBars(s);
  const b = d.bars, last = b.at(-1), prev = b.at(-2) || last;
  return { s, price: last.c, prev: prev.c, chg: last.c / prev.c - 1, cur: d.cur, t: last.t, via: d.via };
}

// Kurlar: TRY bazında. FX.USD = 1 USD kaç TL
export const FX = { TRY: 1, USD: NaN, EUR: NaN, at: 0 };
export async function loadFx(force) {
  if (!force && Date.now() - FX.at < TTL && FX.USD > 0) return FX;
  try { const u = await getBars('USDTRY=X', { force }); FX.USD = u.bars.at(-1).c; FX.usdHist = u.bars; } catch { }
  try { const e = await getBars('EURTRY=X', { force }); FX.EUR = e.bars.at(-1).c; } catch { }
  if (!(FX.USD > 0)) {
    try { const j = await (await fetch('https://api.frankfurter.dev/v1/latest?base=USD&symbols=TRY,EUR')).json(); FX.USD = j.rates.TRY; FX.EUR = j.rates.TRY / j.rates.EUR; } catch { }
  }
  FX.at = Date.now();
  return FX;
}
export function conv(amount, from, to) {
  if (from === to) return amount;
  const a = FX[from], b = FX[to];
  return amount * a / b;
}

// Kullanıcı CSV verisi: Tarih,Açılış,Yüksek,Düşük,Kapanış,Hacim
export async function importCsv(s, name, cur, text) {
  const rows = text.trim().split(/\r?\n/).map(l => l.split(/[;,\t]/));
  const bars = [];
  for (const r of rows) {
    const t = Date.parse(r[0]); if (isNaN(t)) continue;
    const n = r.slice(1).map(x => parseFloat(String(x).replace(',', '.')));
    if (n.length >= 4) bars.push({ t: t / 1000, o: n[0], h: n[1], l: n[2], c: n[3], v: n[4] || 0 });
    else if (n.length >= 1) bars.push({ t: t / 1000, o: n[0], h: n[0], l: n[0], c: n[0], v: 0 });
  }
  bars.sort((a, b) => a.t - b.t);
  if (bars.length < 30) throw new Error('En az 30 satır gerekli (Tarih,Açılış,Yüksek,Düşük,Kapanış,Hacim)');
  await idbSet('csv:' + s, { cur, bars });
  addCustom({ s, n: name || s, g: 'Kendi verim', cur, src: 'csv' });
  mem.delete(s);
}

export async function searchYahoo(q) {
  if (!(await hasLocalApi())) return [];
  try { const j = await (await fetch('api/search?q=' + encodeURIComponent(q))).json(); return (j.quotes || []).filter(x => x.symbol).map(x => ({ s: x.symbol, n: x.shortname || x.longname || x.symbol, ex: x.exchDisp, type: x.typeDisp })); } catch { return []; }
}
export const isLocal = hasLocalApi;
