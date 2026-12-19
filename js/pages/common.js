// Sayfalar arası ortak bileşenler
import { allSymbols } from '../data.js';
import { allStrategies } from '../registry.js';
import { esc, pct, num, cls, hint } from '../ui.js';

export function symbolOptions(sel) {
  const g = {}; for (const s of allSymbols()) (g[s.g] ||= []).push(s);
  return Object.entries(g).map(([k, v]) => `<optgroup label="${esc(k)}">${v.map(s => `<option value="${esc(s.s)}" ${s.s === sel ? 'selected' : ''}>${esc(s.s.replace('.IS', ''))} — ${esc(s.n)}</option>`).join('')}</optgroup>`).join('');
}
export function strategyOptions(sel) {
  const g = {}; for (const s of allStrategies()) (g[s.cat] ||= []).push(s);
  return Object.entries(g).map(([k, v]) => `<optgroup label="${esc(k)}">${v.map(s => `<option value="${esc(s.id)}" ${s.id === sel ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</optgroup>`).join('');
}
export const METRICS = {
  total: { l: 'Toplam getiri', f: v => pct(v, 1), h: 'Dönem başından sonuna sermayenin yüzde değişimi.' },
  cagr: { l: 'Yıllık getiri (CAGR)', f: v => pct(v, 1), h: 'Bileşik yıllık büyüme oranı: her yıl ortalama yüzde kaç büyüdü.' },
  sharpe: { l: 'Sharpe oranı', f: v => num(v, 2), h: 'Risk başına getiri. Getiri ortalaması / oynaklık (yıllık). 1 üstü iyi, 2 üstü çok iyi kabul edilir. (Risksiz faiz 0 varsayıldı.)' },
  sortino: { l: 'Sortino oranı', f: v => num(v, 2), h: 'Sharpe gibi ama sadece aşağı yönlü oynaklığı ceza sayar.' },
  mdd: { l: 'Maks. düşüş', f: v => pct(v, 1), h: 'Zirveden dibe en büyük kayıp. "En kötü anda ne kadar eridi?" sorusunun cevabı.', inv: true },
  calmar: { l: 'Calmar oranı', f: v => num(v, 2), h: 'Yıllık getiri / maksimum düşüş. Düşüşe göre getiri.' },
  vol: { l: 'Oynaklık (yıllık)', f: v => pct(v, 1, false), h: 'Günlük getirilerin standart sapmasının yıllıklandırılmış hali. Riskin ölçüsü.', inv: true },
  winRate: { l: 'Kazanma oranı', f: v => pct(v, 0, false), h: 'Kârla kapanan işlemlerin oranı.' },
  pf: { l: 'Kâr faktörü', f: v => num(v, 2), h: 'Toplam kazanç / toplam kayıp. 1 üstü kârlı sistem, 1.5+ iyi.' },
  trades: { l: 'İşlem sayısı', f: v => num(v, 0), h: 'Tamamlanan al-sat döngüsü sayısı.' },
  expectancy: { l: 'İşlem başı beklenti', f: v => pct(v, 2), h: 'Ortalama bir işlemin getirisi.' },
  exposure: { l: 'Piyasada kalma', f: v => pct(v, 0, false), h: 'Günlerin yüzde kaçında pozisyondaydı.' },
  avgBars: { l: 'Ort. tutma süresi', f: v => num(v, 0) + ' gün', h: 'Bir işlemin ortalama kaç işlem günü sürdüğü.' },
  bhTotal: { l: 'Al-tut getirisi', f: v => pct(v, 1), h: 'Aynı dönemde sadece alıp tutsaydın.' },
};
export function kpi(key, v, extra = '') {
  const m = METRICS[key];
  const c = key === 'mdd' ? 'dn' : ['total', 'cagr', 'expectancy', 'bhTotal'].includes(key) ? cls(v) : '';
  return `<div class="kpi"><div class="l">${m.l} ${hint(m.h)}</div><div class="v ${c}">${m.f(v)}</div>${extra ? `<div class="s">${extra}</div>` : ''}</div>`;
}
export function quickRanges(cur) {
  const y = new Date().getFullYear();
  return [['1Y', y - 1], ['3Y', y - 3], ['5Y', y - 5], ['Tümü', 2000]].map(([l, yy]) => `<button class="btn ghost sm" data-from="${yy === 2000 ? '' : `${yy}-${String(new Date().getMonth() + 1).padStart(2, '0')}-01`}">${l}</button>`).join('');
}
