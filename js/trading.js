// Sanal alım-satım: piyasa / limit / stop emirleri, zarar-kes / kâr-al, değerleme ve strateji botları (ileriye dönük test).
import { S, save, uid } from './store.js';
import { getBars, symInfo, FX, conv, loadFx } from './data.js';
import { allStrategies } from './registry.js';

const today = () => new Date().toISOString().slice(0, 10);
const dayOf = t => new Date(t * 1000).toISOString().slice(0, 10);
export const lastPrices = {};

export function fee() { return (S.settings.fee || 0) / 100; }
export function slip() { return (S.settings.slip || 0) / 100; }

// Piyasa emri: amount (hesap biriminde) veya qty (adet). price: varlık biriminde (boşsa son fiyat)
export async function marketOrder(p, sym, side, { qty, amount, price, note = '', reason = 'manuel', t } = {}) {
  await loadFx();
  if (price == null) { const d = await getBars(sym); price = d.bars.at(-1).c; }
  const cur = symInfo(sym).cur, fx = conv(1, cur, p.cur);
  if (!(fx > 0)) throw new Error('Kur bilgisi alınamadı');
  const pos = p.pos[sym] || { q: 0, avg: 0, avgPx: 0 };
  const px = price * (side === 'buy' ? 1 + slip() : 1 - slip()), pxAcc = px * fx;
  if (side === 'buy') {
    if (qty == null) qty = (amount ?? p.cash) / (pxAcc * (1 + fee()));
    qty = Math.floor(qty * 1e6) / 1e6;
    const cost = qty * pxAcc, f = cost * fee();
    if (qty <= 0) throw new Error('Miktar sıfır');
    if (cost + f > p.cash + 1e-6) throw new Error(`Yetersiz bakiye. Gerekli: ${fmt(cost + f, p.cur)}, mevcut: ${fmt(p.cash, p.cur)}`);
    pos.avg = (pos.avg * pos.q + cost + f) / (pos.q + qty);
    pos.avgPx = (pos.avgPx * pos.q + px * qty) / (pos.q + qty);
    pos.q += qty; pos.opened ||= Date.now();
    p.cash -= cost + f;
    p.pos[sym] = pos;
    p.log.push({ id: uid(), t: t || Date.now(), sym, side, q: qty, px, pxAcc, fee: f, cur, note, reason });
  } else {
    if (!(pos.q > 0)) throw new Error('Bu varlıkta pozisyonun yok (açığa satış kapalı)');
    if (qty == null) qty = amount != null ? amount / pxAcc : pos.q;
    qty = Math.min(pos.q, qty);
    const gross = qty * pxAcc, f = gross * fee(), pnl = gross - f - pos.avg * qty;
    pos.q -= qty; p.cash += gross - f;
    if (pos.q < 1e-9) { delete p.pos[sym]; p.orders = p.orders.filter(o => !(o.sym === sym && o.side === 'sell' && o.attached)); }
    p.log.push({ id: uid(), t: t || Date.now(), sym, side, q: qty, px, pxAcc, fee: f, cur, pnl, ret: pnl / (pos.avg * qty), note, reason });
  }
  if (p.log.length > 2000) p.log = p.log.slice(-2000);
  save();
  return qty;
}

export function placeOrder(p, o) {
  const ord = { id: uid(), ts: Math.floor(Date.now() / 1000), day: today(), ...o };
  p.orders.push(ord); save(); return ord;
}
export function cancelOrder(p, id) { p.orders = p.orders.filter(o => o.id !== id); save(); }

// Bekleyen emirleri gerçek fiyat hareketine göre kontrol et
export async function processOrders(p) {
  const fills = [];
  for (const o of [...p.orders]) {
    let d; try { d = await getBars(o.sym); } catch { continue; }
    const bars = d.bars.filter(b => b.d > o.day);
    const live = d.bars.at(-1);
    const check = [...bars];
    if (!bars.length || bars.at(-1).d !== live.d) check.push({ o: live.c, h: live.c, l: live.c, c: live.c, t: live.t });
    for (const b of check) {
      let px = null;
      const buy = o.side === 'buy';
      if (o.type === 'limit') { if (buy && b.l <= o.px) px = Math.min(b.o, o.px); if (!buy && b.h >= o.px) px = Math.max(b.o, o.px); }
      else if (o.type === 'stop') { if (buy && b.h >= o.px) px = Math.max(b.o, o.px); if (!buy && b.l <= o.px) px = Math.min(b.o, o.px); }
      if (px != null) {
        try {
          const pos = p.pos[o.sym];
          if (!buy && !(pos?.q > 0)) { p.orders = p.orders.filter(x => x.id !== o.id); break; }
          await marketOrder(p, o.sym, o.side, { qty: buy ? o.qty : Math.min(o.qty || Infinity, pos?.q || 0), amount: o.amount, price: px / (buy ? 1 + slip() : 1 - slip()), note: o.note || '', reason: o.label || (o.type === 'limit' ? 'limit emir' : 'stop emir'), t: b.t * 1000 });
          fills.push(o);
        } catch (e) { o.err = e.message; }
        p.orders = p.orders.filter(x => x.id !== o.id);
        // OCO: zarar-kes tetiklenince kâr-al iptal (ve tersi)
        if (o.oco) p.orders = p.orders.filter(x => x.oco !== o.oco);
        break;
      }
    }
  }
  if (fills.length) save();
  return fills;
}

// Hesap değeri (hesap biriminde)
export function valuation(p) {
  let mv = 0, cost = 0; const rows = [];
  if (p.type === 'bot') {
    for (const [sym, sl] of Object.entries(p.bot?.slots || {})) {
      const px = lastPrices[sym]?.price, cur = symInfo(sym).cur, fx = conv(1, cur, p.cur);
      const v = ((sl.cash || 0) + (sl.q || 0) * (px ?? sl.lastPx ?? 0)) * fx;
      mv += v; rows.push({ sym, q: sl.q, px, value: v, inPos: sl.q > 0, cash: sl.cash * fx });
    }
    const total = mv || p.initial;
    return { total, cash: rows.reduce((a, r) => a + r.cash, 0), mv: total - rows.reduce((a, r) => a + r.cash, 0), rows, ret: total / p.initial - 1 };
  }
  for (const [sym, pos] of Object.entries(p.pos)) {
    const lp = lastPrices[sym], cur = symInfo(sym).cur, fx = conv(1, cur, p.cur);
    const px = lp?.price ?? pos.avgPx, v = pos.q * px * fx;
    mv += v; cost += pos.q * pos.avg;
    rows.push({ sym, q: pos.q, px, cur, avg: pos.avg, avgPx: pos.avgPx, value: v, pnl: v - pos.q * pos.avg, ret: v / (pos.q * pos.avg) - 1, chg: lp?.chg, sl: pos.sl, tp: pos.tp });
  }
  const total = p.cash + mv;
  return { total, cash: p.cash, mv, cost, rows, ret: total / p.initial - 1 };
}

export async function refreshPrices(syms) {
  await Promise.all([...new Set(syms)].map(async s => {
    try { const d = await getBars(s); const b = d.bars, l = b.at(-1), pr = b.at(-2) || l; lastPrices[s] = { price: l.c, prev: pr.c, chg: l.c / pr.c - 1, t: l.t, via: d.via }; } catch { }
  }));
}

export function snapshot(p) {
  const v = valuation(p).total;
  if (isFinite(v) && v > 0) { p.hist[today()] = +v.toFixed(2); }
}

// ---------- Strateji botları: her gün kapanan muma göre otomatik işlem (ileriye dönük / paper trading) ----------
export async function runBot(p) {
  const b = p.bot; if (!b) return;
  const strat = allStrategies().find(s => s.id === b.stratId); if (!strat) { b.err = 'Strateji bulunamadı'; return; }
  await loadFx();
  b.slots ||= {}; b.eq ||= {};
  const per = p.initial / b.syms.length;
  const o = { sl: 0, tp: 0, trail: 0, ...b.opts };
  const f = (o.fee ?? S.settings.fee) / 100, sp = (o.slip ?? S.settings.slip) / 100;
  for (const sym of b.syms) {
    let d; try { d = await getBars(sym); } catch (e) { b.err = sym + ': ' + e.message; continue; }
    const bars = d.bars, cur = symInfo(sym).cur;
    let sl = b.slots[sym];
    const startIdx = bars.findIndex(x => x.d >= b.start);
    if (startIdx < 1) continue;
    const sig = strat.build(bars, b.params, { i0: startIdx, ppy: /USDT$/.test(sym) ? 365 : 252 });
    if (!sl) {
      let last = 0; for (let i = 0; i < startIdx; i++) { const s = sig(i); if (s != null) last = Math.max(0, +s); }
      sl = b.slots[sym] = { cash: conv(per, p.cur, cur), q: 0, lastD: bars[startIdx - 1].d, lastSig: last, pending: last || null, eq: {}, entry: 0, peak: 0 };
    }
    for (let i = startIdx; i < bars.length; i++) {
      const x = bars[i];
      if (x.d <= sl.lastD) continue;
      const complete = i < bars.length - 1 || x.d < today();
      const exec = (target, px0, reason) => {
        const eq = sl.cash + sl.q * px0, want = target * eq / px0, dq = want - sl.q;
        if (Math.abs(dq * px0) < eq * 1e-4) return;
        const px = px0 * (dq > 0 ? 1 + sp : 1 - sp), fe = Math.abs(dq * px) * f;
        let pnl;
        if (dq < 0 && sl.q > 0) pnl = (px - sl.entry) * -dq - fe;
        if (dq > 0) { sl.entry = (sl.entry * sl.q + px * dq) / (sl.q + dq); if (sl.q === 0) sl.peak = x.h; }
        sl.cash -= dq * px + fe; sl.q += dq; if (sl.q < 1e-9) sl.q = 0;
        p.log.push({ id: uid(), t: x.t * 1000, sym, side: dq > 0 ? 'buy' : 'sell', q: Math.abs(dq), px, pxAcc: px * conv(1, cur, p.cur), fee: fe * conv(1, cur, p.cur), cur, pnl: pnl != null ? pnl * conv(1, cur, p.cur) : undefined, ret: pnl != null ? pnl / (sl.entry * -dq) : undefined, reason, bot: true });
      };
      if (sl.pending != null && sl.pendingD !== x.d) { exec(sl.pending, !complete && x.d === b.start && b.start === today() ? x.c : x.o, 'strateji sinyali'); sl.pending = null; sl.pendingD = x.d; }
      if (sl.q > 0) {
        sl.peak = Math.max(sl.peak || 0, x.h);
        let stop = -Infinity, why = '';
        if (o.sl > 0 && sl.entry * (1 - o.sl / 100) > stop) { stop = sl.entry * (1 - o.sl / 100); why = 'zarar kes'; }
        if (o.trail > 0 && sl.peak * (1 - o.trail / 100) > stop) { stop = sl.peak * (1 - o.trail / 100); why = 'iz süren stop'; }
        const tp = o.tp > 0 ? sl.entry * (1 + o.tp / 100) : Infinity;
        if (why && x.l <= stop) exec(0, Math.min(x.o, stop), why);
        else if (x.h >= tp) exec(0, Math.max(x.o, tp), 'kâr al');
      }
      if (!complete) break;
      const s = sig(i);
      if (s != null) { const cs = Math.max(0, Math.min(1, +s)); if (cs !== sl.lastSig) { sl.lastSig = cs; sl.pending = cs; } }
      sl.lastD = x.d; sl.lastPx = x.c;
      sl.eq[x.d] = +(sl.cash + sl.q * x.c).toFixed(4);
    }
    sl.lastPx = bars.at(-1).c;
    // eq kayıtlarını sınırla
    const ks = Object.keys(sl.eq); if (ks.length > 1500) for (const k of ks.slice(0, ks.length - 1500)) delete sl.eq[k];
  }
  b.ran = Date.now();
  save();
}

// Bot özsermaye eğrisi (hesap biriminde, güncel kurla)
export function botCurve(p) {
  const slots = p.bot?.slots || {}, days = new Set();
  for (const s of Object.values(slots)) Object.keys(s.eq || {}).forEach(d => days.add(d));
  const sorted = [...days].sort(), last = {}, out = [];
  for (const d of sorted) {
    let v = 0;
    for (const [sym, s] of Object.entries(slots)) { if (s.eq?.[d] != null) last[sym] = s.eq[d]; v += (last[sym] ?? s.cash ?? 0) * conv(1, symInfo(sym).cur, p.cur); }
    out.push({ d, v });
  }
  return out;
}

export function fmt(v, cur = 'TRY', dec) {
  if (v == null || !isFinite(v)) return '—';
  const d = dec ?? (Math.abs(v) >= 1000 ? 0 : Math.abs(v) >= 1 || v === 0 ? 2 : 4);
  const sym = { TRY: '₺', USD: '$', EUR: '€' }[cur] ?? '';
  return (v < 0 ? '-' : '') + sym + Math.abs(v).toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });
}
export { today, dayOf };
