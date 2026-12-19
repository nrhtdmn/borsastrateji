// Geriye dönük test (backtest) motoru, performans metrikleri, piyasa rejimi analizi, Monte Carlo ve optimizasyon.
// Kural: i. günün kapanışında üretilen sinyal, (i+1). günün AÇILIŞINDA uygulanır → geleceği görme (look-ahead) hatası yok.
import * as I from './ind.js';

export const ppyOf = sym => /USDT$/.test(sym) ? 365 : 252;

export function backtest(bars, strat, params, o = {}) {
  const opt = { capital: 100000, fee: 0.1, slip: 0.05, size: 100, sl: 0, tp: 0, trail: 0, atrStop: 0, allowShort: false, from: null, to: null, ppy: 252, ...o };
  const n = bars.length;
  let i0 = 1, i1 = n - 1;
  if (opt.from) { const k = bars.findIndex(b => b.d >= opt.from); if (k > 0) i0 = k; }
  if (opt.to) { let k = -1; for (let j = n - 1; j >= 0; j--) if (bars[j].d <= opt.to) { k = j; break; } if (k > 0) i1 = k; }
  const sig = strat.build(bars, params, { ...opt, i0 });
  const atrA = opt.atrStop > 0 ? I.atr(bars, 14) : null;
  const fee = opt.fee / 100, slip = opt.slip / 100, size = opt.size / 100;
  let cash = opt.capital, qty = 0, lastSig = 0, pending = null, curTarget = 0;
  let trade = null, peak = 0, trough = Infinity, stopLvl = NaN;
  const equity = [], pos = [], trades = [], markers = [], bh = [];
  const bh0 = bars[i0].o;
  // ısınma: başlangıçtan önceki sinyalleri oku (durum bilgisi için) ama işlem yapma
  for (let i = 0; i < i0; i++) { const s = sig(i); if (s != null) lastSig = clampSig(s, opt); }
  if (lastSig !== 0) pending = lastSig;
  let totalFees = 0, nextSignal = null;
  const pendingToday = s => { nextSignal = s; };

  function fill(i, target, px, reason) {
    const eqNow = cash + qty * px;
    const desired = target * size * eqNow / px;
    let dq = desired - qty;
    if (Math.abs(dq * px) < 1e-6 * eqNow) return;
    // Yön değişimi (uzundan kısaya) → önce kapat
    if (qty !== 0 && Math.sign(desired) !== Math.sign(qty)) { exec(i, -qty, px, reason); dq = desired; }
    if (Math.abs(dq) > 1e-12) exec(i, dq, px, reason);
  }
  function exec(i, dq, px0, reason) {
    const buy = dq > 0, px = px0 * (buy ? 1 + slip : 1 - slip);
    const f = Math.abs(dq * px) * fee;
    cash -= dq * px + f; totalFees += f;
    const before = qty; qty += dq;
    if (Math.abs(qty) < 1e-12) qty = 0;
    const eqNow = cash + qty * px;
    if (before === 0) { // yeni işlem
      trade = { side: qty > 0 ? 'uzun' : 'kısa', entryI: i, entryT: bars[i].t, entry: px, qty: Math.abs(qty), cost: Math.abs(dq * px), pnl: -f, fees: f, eq0: eqNow + f, maxQ: Math.abs(qty) };
      peak = bars[i].h; trough = bars[i].l;
      stopLvl = atrA && !isNaN(atrA[i - 1]) ? (qty > 0 ? px - opt.atrStop * atrA[i - 1] : px + opt.atrStop * atrA[i - 1]) : NaN;
      markers.push({ time: bars[i].t, position: qty > 0 ? 'belowBar' : 'aboveBar', color: qty > 0 ? '#22c55e' : '#f97316', shape: qty > 0 ? 'arrowUp' : 'arrowDown', text: qty > 0 ? 'AL' : 'AÇIĞA' });
    } else if (trade) {
      const sameDir = Math.sign(dq) === Math.sign(before);
      if (sameDir) { trade.entry = (trade.entry * Math.abs(before) + px * Math.abs(dq)) / Math.abs(qty); trade.cost += Math.abs(dq * px); trade.maxQ = Math.max(trade.maxQ, Math.abs(qty)); }
      else { trade.pnl += (px - trade.entry) * Math.abs(dq) * Math.sign(before); }
      trade.pnl -= f; trade.fees += f;
      if (qty === 0) {
        trade.exitI = i; trade.exitT = bars[i].t; trade.exit = px; trade.reason = reason;
        trade.ret = trade.pnl / trade.cost; trade.eqRet = trade.pnl / trade.eq0; trade.bars = i - trade.entryI;
        trades.push(trade); trade = null;
        markers.push({ time: bars[i].t, position: before > 0 ? 'aboveBar' : 'belowBar', color: reason === 'sinyal' ? '#ef4444' : '#eab308', shape: before > 0 ? 'arrowDown' : 'arrowUp', text: reason === 'sinyal' ? 'SAT' : reason.toUpperCase() });
      }
    }
  }

  for (let i = i0; i <= i1; i++) {
    const b = bars[i];
    if (pending !== null) { fill(i, pending, b.o, 'sinyal'); curTarget = pending; pending = null; }
    // Stop / kâr al kontrolleri (gün içi yüksek/düşük ile)
    if (qty !== 0 && trade) {
      const long = qty > 0, e = trade.entry;
      peak = Math.max(peak, b.h); trough = Math.min(trough, b.l);
      let stop = long ? -Infinity : Infinity, why = '';
      const upd = (lvl, w) => { if (long ? lvl > stop : lvl < stop) { stop = lvl; why = w; } };
      if (opt.sl > 0) upd(long ? e * (1 - opt.sl / 100) : e * (1 + opt.sl / 100), 'zarar kes');
      if (opt.trail > 0) upd(long ? peak * (1 - opt.trail / 100) : trough * (1 + opt.trail / 100), 'iz süren stop');
      if (!isNaN(stopLvl)) upd(stopLvl, 'ATR stop');
      const tpL = opt.tp > 0 ? (long ? e * (1 + opt.tp / 100) : e * (1 - opt.tp / 100)) : NaN;
      if (why && (long ? b.l <= stop : b.h >= stop)) { fill(i, 0, long ? Math.min(b.o, stop) : Math.max(b.o, stop), why); curTarget = 0; }
      else if (!isNaN(tpL) && (long ? b.h >= tpL : b.l <= tpL)) { fill(i, 0, long ? Math.max(b.o, tpL) : Math.min(b.o, tpL), 'kâr al'); curTarget = 0; }
    }
    const eq = cash + qty * b.c;
    equity.push({ t: b.t, d: b.d, v: eq });
    bh.push({ t: b.t, d: b.d, v: opt.capital * b.c / bh0 });
    pos.push(qty === 0 ? 0 : qty * b.c / eq);
    const s = sig(i);
    if (s != null) { const cs = clampSig(s, opt); if (cs !== lastSig) { lastSig = cs; if (i < i1) pending = cs; else pendingToday(cs); } }
  }
  // açık işlemi son fiyattan değerle (kapatılmış saymadan)
  const open = trade ? { ...trade, exit: bars[i1].c, unreal: (bars[i1].c - trade.entry) * qty } : null;
  const m = metrics(equity, trades, bh, opt, pos);
  m.fees = totalFees;
  return { equity, bh, pos, trades, open, markers, metrics: m, i0, i1, opt, lastSig, nextSignal, curTarget };
}
const clampSig = (s, opt) => { s = +s; if (!opt.allowShort && s < 0) s = 0; return Math.max(-1, Math.min(1, s)); };

export function drawdown(eq) {
  let pk = -Infinity; return eq.map(p => { pk = Math.max(pk, p.v); return { t: p.t, v: p.v / pk - 1 }; });
}

export function metrics(equity, trades, bh, opt, pos = []) {
  const ppy = opt.ppy || 252, n = equity.length;
  if (n < 2) return {};
  const r = []; for (let i = 1; i < n; i++) r.push(equity[i].v / equity[i - 1].v - 1);
  const mean = r.reduce((a, x) => a + x, 0) / r.length;
  const sd = Math.sqrt(r.reduce((a, x) => a + (x - mean) ** 2, 0) / r.length);
  const dsd = Math.sqrt(r.reduce((a, x) => a + Math.min(0, x) ** 2, 0) / r.length);
  const start = equity[0].v, end = equity[n - 1].v, years = (n - 1) / ppy;
  const dd = drawdown(equity); let mdd = 0, ddDur = 0, cur = 0;
  for (const p of dd) { mdd = Math.min(mdd, p.v); cur = p.v < 0 ? cur + 1 : 0; ddDur = Math.max(ddDur, cur); }
  const wins = trades.filter(t => t.pnl > 0), losses = trades.filter(t => t.pnl <= 0);
  const gw = wins.reduce((a, t) => a + t.pnl, 0), gl = -losses.reduce((a, t) => a + t.pnl, 0);
  let streak = 0, maxLoseStreak = 0; for (const t of trades) { streak = t.pnl <= 0 ? streak + 1 : 0; maxLoseStreak = Math.max(maxLoseStreak, streak); }
  const bhEnd = bh.at(-1).v, bhDD = Math.min(...drawdown(bh).map(x => x.v));
  const cagr = years > 0 ? (end / start) ** (1 / years) - 1 : 0;
  const bhCagr = years > 0 ? (bhEnd / bh[0].v) ** (1 / years) - 1 : 0;
  return {
    total: end / start - 1, cagr, vol: sd * Math.sqrt(ppy), sharpe: sd ? mean / sd * Math.sqrt(ppy) : 0, sortino: dsd ? mean / dsd * Math.sqrt(ppy) : 0,
    mdd, ddDur, calmar: mdd ? cagr / -mdd : 0, trades: trades.length, winRate: trades.length ? wins.length / trades.length : 0,
    avgWin: wins.length ? wins.reduce((a, t) => a + t.ret, 0) / wins.length : 0, avgLoss: losses.length ? losses.reduce((a, t) => a + t.ret, 0) / losses.length : 0,
    pf: gl ? gw / gl : gw ? Infinity : 0, expectancy: trades.length ? trades.reduce((a, t) => a + t.ret, 0) / trades.length : 0,
    avgBars: trades.length ? trades.reduce((a, t) => a + t.bars, 0) / trades.length : 0, best: trades.length ? Math.max(...trades.map(t => t.ret)) : 0, worst: trades.length ? Math.min(...trades.map(t => t.ret)) : 0,
    maxLoseStreak, exposure: pos.length ? pos.filter(x => x !== 0).length / pos.length : 0, bhTotal: bhEnd / bh[0].v - 1, bhCagr, bhMdd: bhDD, years, end, start,
  };
}

// --- Piyasa rejimleri: Trend (Boğa/Ayı/Yatay) ve Oynaklık (Yüksek/Düşük) ---
export function regimes(bars, ppy = 252) {
  const c = I.closes(bars), s = I.sma(c, 200), hv = I.hvol(c, 20, ppy), hvAvg = I.sma(hv.map(x => isNaN(x) ? NaN : x), 252);
  const trend = [], vol = [];
  for (let i = 0; i < bars.length; i++) {
    if (isNaN(s[i]) || i < 220) { trend.push(null); } else {
      const slope = s[i] / s[i - 20] - 1;
      trend.push(c[i] > s[i] && slope > 0 ? 'Boğa' : c[i] < s[i] && slope < 0 ? 'Ayı' : 'Yatay');
    }
    vol.push(isNaN(hvAvg[i]) ? null : hv[i] > hvAvg[i] ? 'Yüksek oynaklık' : 'Düşük oynaklık');
  }
  return { trend, vol };
}
export const REGIME_LABELS = ['Boğa', 'Yatay', 'Ayı', 'Düşük oynaklık', 'Yüksek oynaklık'];

export function perRegime(res, bars, reg) {
  const out = {};
  for (const L of REGIME_LABELS) out[L] = { days: 0, s: 1, b: 1, up: 0, inMkt: 0 };
  const off = res.i0;
  for (let k = 1; k < res.equity.length; k++) {
    const i = off + k, rs = res.equity[k].v / res.equity[k - 1].v, rb = res.bh[k].v / res.bh[k - 1].v;
    for (const L of [reg.trend[i - 1], reg.vol[i - 1]]) {
      if (!L) continue; const o = out[L];
      o.days++; o.s *= rs; o.b *= rb; if (rs > 1) o.up++; if (res.pos[k - 1] !== 0) o.inMkt++;
    }
  }
  const ppy = res.opt.ppy;
  for (const L in out) { const o = out[L]; o.sAnn = o.days ? o.s ** (ppy / o.days) - 1 : NaN; o.bAnn = o.days ? o.b ** (ppy / o.days) - 1 : NaN; o.edge = o.sAnn - o.bAnn; }
  return out;
}

// --- Monte Carlo: işlemleri rastgele sırayla yeniden örnekle ---
export function monteCarlo(trades, runs = 1000) {
  const rs = trades.map(t => t.eqRet).filter(x => isFinite(x));
  if (rs.length < 5) return null;
  const finals = [], dds = [];
  for (let k = 0; k < runs; k++) {
    let e = 1, pk = 1, mdd = 0;
    for (let j = 0; j < rs.length; j++) { e *= 1 + rs[Math.floor(Math.random() * rs.length)]; pk = Math.max(pk, e); mdd = Math.min(mdd, e / pk - 1); }
    finals.push(e - 1); dds.push(mdd);
  }
  finals.sort((a, b) => a - b); dds.sort((a, b) => a - b);
  const q = (a, p) => a[Math.floor(p * (a.length - 1))];
  return { p5: q(finals, .05), p50: q(finals, .5), p95: q(finals, .95), dd5: q(dds, .05), dd50: q(dds, .5), lossProb: finals.filter(x => x < 0).length / runs, finals, n: rs.length };
}

// --- Parametre optimizasyonu (ızgara arama) + örneklem içi / dışı ---
export function optimize(bars, strat, base, pa, pb, opt, split = 0.7, metric = 'sharpe') {
  const i0 = opt.from ? Math.max(1, bars.findIndex(b => b.d >= opt.from)) : 1;
  const cut = bars[Math.floor(i0 + (bars.length - i0) * split)].d;
  const range = p => { const a = []; for (let v = p.min; v <= p.max + 1e-9; v += p.step) a.push(+v.toFixed(4)); return a; };
  const A = range(pa), B = pb ? range(pb) : [null];
  const grid = [];
  for (const b of B) {
    const row = [];
    for (const a of A) {
      const p = { ...base, [pa.k]: a }; if (pb) p[pb.k] = b;
      const ins = backtest(bars, strat, p, { ...opt, to: cut }).metrics;
      const oos = backtest(bars, strat, p, { ...opt, from: cut }).metrics;
      row.push({ a, b, ins, oos, v: ins[metric] });
    }
    grid.push(row);
  }
  return { A, B, grid, cut };
}

// Bugünkü sinyal durumu
export function currentSignal(bars, strat, params, o = {}) {
  const sig = strat.build(bars, params, o); let last = 0, since = null;
  for (let i = 0; i < bars.length; i++) { let s = sig(i); if (s == null) continue; s = Math.max(0, +s); if (s !== last) { last = s; since = bars[i].d; } }
  return { state: last, since };
}
