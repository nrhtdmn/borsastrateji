// Teknik göstergeler. Hepsi mum dizisiyle aynı uzunlukta dizi döndürür (ısınma süresinde NaN).
const N = NaN;
export const closes = b => b.map(x => x.c);

export function sma(a, n) {
  const o = new Array(a.length).fill(N), buf = []; let s = 0;
  for (let i = 0; i < a.length; i++) {
    const v = a[i]; if (isNaN(v)) continue;
    buf.push(v); s += v;
    if (buf.length > n) s -= buf.shift();
    if (buf.length === n) o[i] = s / n;
  }
  return o;
}
export function ema(a, n) {
  const o = new Array(a.length).fill(N), k = 2 / (n + 1); let e = N, cnt = 0, s = 0;
  for (let i = 0; i < a.length; i++) {
    const v = a[i]; if (isNaN(v)) continue;
    if (isNaN(e)) { s += v; cnt++; if (cnt === n) { e = s / n; o[i] = e; } continue; }
    e = v * k + e * (1 - k); o[i] = e;
  }
  return o;
}
// Wilder yumuşatması (RSI, ATR, ADX için)
export function rma(a, n) {
  const o = new Array(a.length).fill(N); let e = N, cnt = 0, s = 0;
  for (let i = 0; i < a.length; i++) {
    const v = a[i]; if (isNaN(v)) continue;
    if (isNaN(e)) { s += v; cnt++; if (cnt === n) { e = s / n; o[i] = e; } continue; }
    e = (e * (n - 1) + v) / n; o[i] = e;
  }
  return o;
}
export function wma(a, n) {
  const o = new Array(a.length).fill(N), d = n * (n + 1) / 2;
  for (let i = n - 1; i < a.length; i++) { let s = 0; for (let j = 0; j < n; j++) s += a[i - j] * (n - j); o[i] = s / d; }
  return o;
}
export function stdev(a, n) {
  const o = new Array(a.length).fill(N);
  for (let i = n - 1; i < a.length; i++) {
    let s = 0, s2 = 0; for (let j = i - n + 1; j <= i; j++) { s += a[j]; s2 += a[j] * a[j]; }
    const m = s / n; o[i] = Math.sqrt(Math.max(0, s2 / n - m * m));
  }
  return o;
}
export function rsi(a, n = 14) {
  const g = [N], l = [N];
  for (let i = 1; i < a.length; i++) { const d = a[i] - a[i - 1]; g.push(Math.max(d, 0)); l.push(Math.max(-d, 0)); }
  const ag = rma(g, n), al = rma(l, n);
  return ag.map((x, i) => isNaN(x) ? N : al[i] === 0 ? 100 : 100 - 100 / (1 + x / al[i]));
}
export function macd(a, f = 12, s = 26, sig = 9) {
  const ef = ema(a, f), es = ema(a, s), line = ef.map((x, i) => x - es[i]);
  const signal = ema(line, sig), hist = line.map((x, i) => x - signal[i]);
  return { line, signal, hist };
}
export function bollinger(a, n = 20, k = 2) {
  const mid = sma(a, n), sd = stdev(a, n);
  const upper = mid.map((m, i) => m + k * sd[i]), lower = mid.map((m, i) => m - k * sd[i]);
  const pctB = a.map((c, i) => (c - lower[i]) / (upper[i] - lower[i]));
  const width = mid.map((m, i) => (upper[i] - lower[i]) / m);
  return { mid, upper, lower, pctB, width };
}
export function trueRange(b) { return b.map((x, i) => i === 0 ? x.h - x.l : Math.max(x.h - x.l, Math.abs(x.h - b[i - 1].c), Math.abs(x.l - b[i - 1].c))); }
export function atr(b, n = 14) { return rma(trueRange(b), n); }
export function highest(a, n) { const o = new Array(a.length).fill(N); for (let i = n - 1; i < a.length; i++) { let m = -Infinity; for (let j = i - n + 1; j <= i; j++) m = Math.max(m, a[j]); o[i] = m; } return o; }
export function lowest(a, n) { const o = new Array(a.length).fill(N); for (let i = n - 1; i < a.length; i++) { let m = Infinity; for (let j = i - n + 1; j <= i; j++) m = Math.min(m, a[j]); o[i] = m; } return o; }
export function roc(a, n = 10) { return a.map((x, i) => i < n ? N : (x / a[i - n] - 1) * 100); }
export function stoch(b, k = 14, d = 3, smooth = 3) {
  const hh = highest(b.map(x => x.h), k), ll = lowest(b.map(x => x.l), k);
  const raw = b.map((x, i) => hh[i] === ll[i] ? 50 : (x.c - ll[i]) / (hh[i] - ll[i]) * 100);
  const K = sma(raw, smooth), D = sma(K, d);
  return { k: K, d: D };
}
export function adx(b, n = 14) {
  const pdm = [N], mdm = [N];
  for (let i = 1; i < b.length; i++) {
    const up = b[i].h - b[i - 1].h, dn = b[i - 1].l - b[i].l;
    pdm.push(up > dn && up > 0 ? up : 0); mdm.push(dn > up && dn > 0 ? dn : 0);
  }
  const tr = rma(trueRange(b).map((x, i) => i === 0 ? N : x), n), p = rma(pdm, n), m = rma(mdm, n);
  const pdi = p.map((x, i) => 100 * x / tr[i]), mdi = m.map((x, i) => 100 * x / tr[i]);
  const dx = pdi.map((x, i) => { const s = x + mdi[i]; return s ? 100 * Math.abs(x - mdi[i]) / s : 0; });
  return { adx: rma(dx, n), pdi, mdi };
}
export function obv(b) { let s = 0; return b.map((x, i) => { if (i > 0) s += x.c > b[i - 1].c ? x.v : x.c < b[i - 1].c ? -x.v : 0; return s; }); }
export function cci(b, n = 20) {
  const tp = b.map(x => (x.h + x.l + x.c) / 3), m = sma(tp, n);
  return tp.map((x, i) => { if (isNaN(m[i])) return N; let md = 0; for (let j = i - n + 1; j <= i; j++) md += Math.abs(tp[j] - m[i]); md /= n; return md ? (x - m[i]) / (0.015 * md) : 0; });
}
export function williamsR(b, n = 14) {
  const hh = highest(b.map(x => x.h), n), ll = lowest(b.map(x => x.l), n);
  return b.map((x, i) => hh[i] === ll[i] ? -50 : (hh[i] - x.c) / (hh[i] - ll[i]) * -100);
}
export function mfi(b, n = 14) {
  const tp = b.map(x => (x.h + x.l + x.c) / 3), o = new Array(b.length).fill(N);
  for (let i = n; i < b.length; i++) {
    let pos = 0, neg = 0;
    for (let j = i - n + 1; j <= i; j++) { const f = tp[j] * b[j].v; if (tp[j] > tp[j - 1]) pos += f; else if (tp[j] < tp[j - 1]) neg += f; }
    o[i] = neg === 0 ? 100 : 100 - 100 / (1 + pos / neg);
  }
  return o;
}
export function supertrend(b, n = 10, mult = 3) {
  const a = atr(b, n), dir = new Array(b.length).fill(N), line = new Array(b.length).fill(N);
  let ub = N, lb = N, d = 1;
  for (let i = 0; i < b.length; i++) {
    if (isNaN(a[i])) continue;
    const hl2 = (b[i].h + b[i].l) / 2, bu = hl2 + mult * a[i], bl = hl2 - mult * a[i];
    const pc = i > 0 ? b[i - 1].c : b[i].c;
    ub = isNaN(ub) || bu < ub || pc > ub ? bu : ub;
    lb = isNaN(lb) || bl > lb || pc < lb ? bl : lb;
    if (d === 1 && b[i].c < lb) d = -1; else if (d === -1 && b[i].c > ub) d = 1;
    dir[i] = d; line[i] = d === 1 ? lb : ub;
  }
  return { dir, line };
}
export function psar(b, step = 0.02, max = 0.2) {
  const o = new Array(b.length).fill(N), dir = new Array(b.length).fill(N);
  if (b.length < 2) return { sar: o, dir };
  let up = b[1].c >= b[0].c, sar = up ? b[0].l : b[0].h, ep = up ? b[1].h : b[1].l, af = step;
  for (let i = 1; i < b.length; i++) {
    sar = sar + af * (ep - sar);
    if (up) {
      sar = Math.min(sar, b[i - 1].l, i > 1 ? b[i - 2].l : b[i - 1].l);
      if (b[i].l < sar) { up = false; sar = ep; ep = b[i].l; af = step; }
      else if (b[i].h > ep) { ep = b[i].h; af = Math.min(af + step, max); }
    } else {
      sar = Math.max(sar, b[i - 1].h, i > 1 ? b[i - 2].h : b[i - 1].h);
      if (b[i].h > sar) { up = true; sar = ep; ep = b[i].h; af = step; }
      else if (b[i].l < ep) { ep = b[i].l; af = Math.min(af + step, max); }
    }
    o[i] = sar; dir[i] = up ? 1 : -1;
  }
  return { sar: o, dir };
}
export function keltner(b, n = 20, mult = 2) {
  const mid = ema(closes(b), n), a = atr(b, n);
  return { mid, upper: mid.map((m, i) => m + mult * a[i]), lower: mid.map((m, i) => m - mult * a[i]) };
}
export function zscore(a, n = 20) { const m = sma(a, n), s = stdev(a, n); return a.map((x, i) => s[i] ? (x - m[i]) / s[i] : 0); }
export function ichimoku(b, t = 9, k = 26, s = 52) {
  const H = b.map(x => x.h), L = b.map(x => x.l);
  const mid = (n) => { const hh = highest(H, n), ll = lowest(L, n); return hh.map((x, i) => (x + ll[i]) / 2); };
  const tenkan = mid(t), kijun = mid(k), spanB0 = mid(s);
  const spanA = new Array(b.length).fill(N), spanB = new Array(b.length).fill(N);
  for (let i = k; i < b.length; i++) { spanA[i] = (tenkan[i - k] + kijun[i - k]) / 2; spanB[i] = spanB0[i - k]; }
  return { tenkan, kijun, spanA, spanB };
}
// Gerçekleşen (tarihsel) volatilite, yıllık %
export function hvol(a, n = 20, ppy = 252) {
  const r = a.map((x, i) => i ? Math.log(x / a[i - 1]) : N);
  return stdev(r.map(x => isNaN(x) ? 0 : x), n).map(x => x * Math.sqrt(ppy) * 100);
}
