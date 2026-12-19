// Arayüz yardımcıları: kaçış, biçimlendirme, bildirim, modal, grafik sarmalayıcıları
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const pct = (v, d = 1, sign = true) => v == null || !isFinite(v) ? '—' : (sign && v > 0 ? '+' : '') + (v * 100).toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%';
export const num = (v, d = 2) => v == null || !isFinite(v) ? (v === Infinity ? '∞' : '—') : v.toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });
export const cls = v => v > 0 ? 'up' : v < 0 ? 'dn' : '';
export const px = (v) => v == null || !isFinite(v) ? '—' : v.toLocaleString('tr-TR', { minimumFractionDigits: v >= 1000 ? 2 : v >= 1 ? 2 : 4, maximumFractionDigits: v >= 1000 ? 2 : v >= 1 ? 2 : 6 });
export const date = t => new Date(t > 1e11 ? t : t * 1000).toLocaleDateString('tr-TR');
export const dateTime = t => new Date(t > 1e11 ? t : t * 1000).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' });

export function toast(msg, type = '') {
  let box = $('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.append(box); }
  const t = document.createElement('div'); t.className = 'toast ' + type; t.innerHTML = msg; box.append(t);
  setTimeout(() => t.remove(), 4500);
}
export function modal(html, { wide = false } = {}) {
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal ${wide ? 'wide' : ''}">${html}</div>`;
  const close = () => bg.remove();
  bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('[data-close]')) close(); });
  document.body.append(bg);
  return { el: bg.firstChild, close };
}
export function confirmBox(msg) {
  return new Promise(res => {
    const m = modal(`<p>${msg}</p><div class="row" style="justify-content:flex-end"><button class="btn ghost" data-no>Vazgeç</button><button class="btn r" data-yes>Evet</button></div>`);
    m.el.querySelector('[data-no]').onclick = () => { m.close(); res(false); };
    m.el.querySelector('[data-yes]').onclick = () => { m.close(); res(true); };
  });
}
export const hint = text => `<span class="hint" title="${esc(text)}">?</span>`;

// ---- Lightweight Charts sarmalayıcıları ----
const LC = () => window.LightweightCharts;
const base = (el, h) => ({
  width: el.clientWidth, height: h || el.clientHeight || 400,
  layout: { background: { color: 'transparent' }, textColor: '#8b98ab', fontFamily: 'system-ui' },
  grid: { vertLines: { color: 'rgba(36,48,66,.5)' }, horzLines: { color: 'rgba(36,48,66,.5)' } },
  rightPriceScale: { borderColor: '#243042' }, timeScale: { borderColor: '#243042', timeVisible: false },
  crosshair: { mode: 0 }, localization: { locale: 'tr-TR', priceFormatter: p => px(p) },
});
const charts = new WeakMap();
export function makeChart(el, opts = {}) {
  el.innerHTML = '';
  const c = LC().createChart(el, { ...base(el, opts.height), ...opts });
  const ro = new ResizeObserver(() => c.applyOptions({ width: el.clientWidth }));
  ro.observe(el);
  charts.set(el, { c, ro });
  return c;
}
export const tsData = (bars, arr) => bars.map((b, i) => ({ time: b.t, value: arr[i] })).filter(x => x.value != null && isFinite(x.value));
export const COLORS = ['#4c7dff', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#14b8a6', '#ec4899', '#84cc16', '#f97316', '#06b6d4', '#eab308', '#8b5cf6'];

// Basit çizgi grafiği (birden çok seri) — series: [{name, color, data:[{time,value}]}]
export function lineChart(el, series, { height, percent = false, area = false } = {}) {
  const c = makeChart(el, { height, localization: { locale: 'tr-TR', priceFormatter: percent ? (v => (v * 100).toFixed(1) + '%') : (v => px(v)) } });
  for (const s of series) {
    const ser = area ? c.addAreaSeries({ lineColor: s.color, topColor: s.color + '55', bottomColor: s.color + '05', lineWidth: 2, priceLineVisible: false })
      : c.addLineSeries({ color: s.color, lineWidth: s.width || 2, priceLineVisible: false, lineStyle: s.dash ? 2 : 0, title: s.name || '' });
    ser.setData(s.data);
  }
  c.timeScale().fitContent();
  return c;
}

// SVG mini çizgi
export function spark(vals, { w = 120, h = 32, color } = {}) {
  const v = vals.filter(x => isFinite(x)); if (v.length < 2) return '';
  const mn = Math.min(...v), mx = Math.max(...v), r = mx - mn || 1;
  const pts = v.map((x, i) => `${(i / (v.length - 1) * w).toFixed(1)},${(h - (x - mn) / r * (h - 2) - 1).toFixed(1)}`).join(' ');
  const col = color || (v.at(-1) >= v[0] ? '#22c55e' : '#ef4444');
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline fill="none" stroke="${col}" stroke-width="1.6" points="${pts}"/></svg>`;
}
// SVG halka grafik
export function donut(items, { size = 160 } = {}) {
  const tot = items.reduce((a, x) => a + x.v, 0) || 1, r = size / 2 - 12, C = 2 * Math.PI * r; let off = 0;
  const arcs = items.map((x, i) => { const len = x.v / tot * C; const s = `<circle r="${r}" cx="${size / 2}" cy="${size / 2}" fill="none" stroke="${x.color || COLORS[i % COLORS.length]}" stroke-width="18" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 ${size / 2} ${size / 2})"><title>${esc(x.label)}: ${pct(x.v / tot, 1, false)}</title></circle>`; off += len; return s; }).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${arcs}</svg>`;
}
// Isı haritası rengi (-1..1 arası normalize)
export function heat(v, scale = 1) {
  if (v == null || !isFinite(v)) return 'transparent';
  const x = Math.max(-1, Math.min(1, v / scale));
  return x >= 0 ? `rgba(34,197,94,${0.12 + x * 0.6})` : `rgba(239,68,68,${0.12 + -x * 0.6})`;
}
// Histogram (SVG)
export function histogram(vals, { w = 520, h = 160, bins = 30, fmtX = v => pct(v, 0) } = {}) {
  const mn = Math.min(...vals), mx = Math.max(...vals), bw = (mx - mn) / bins || 1, cnt = new Array(bins).fill(0);
  for (const v of vals) cnt[Math.min(bins - 1, Math.floor((v - mn) / bw))]++;
  const cm = Math.max(...cnt), W = w / bins;
  const bars = cnt.map((c, i) => { const x0 = mn + i * bw, bh = c / cm * (h - 20); return `<rect x="${i * W + 1}" y="${h - 16 - bh}" width="${W - 2}" height="${bh}" fill="${x0 + bw / 2 >= 0 ? '#22c55e' : '#ef4444'}" opacity=".75"><title>${fmtX(x0)} … ${fmtX(x0 + bw)}: ${c}</title></rect>`; }).join('');
  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:${w}px">${bars}<text x="0" y="${h - 2}" fill="#8b98ab" font-size="10">${fmtX(mn)}</text><text x="${w}" y="${h - 2}" fill="#8b98ab" font-size="10" text-anchor="end">${fmtX(mx)}</text></svg>`;
}
