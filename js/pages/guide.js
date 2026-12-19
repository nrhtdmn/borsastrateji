// Strateji Rehberi: her stratejinin ayrıntılı açıklaması, canlı sinyal grafiği ve çoklu varlık karnesi
import { S } from '../store.js';
import { getBars } from '../data.js';
import { allStrategies, getStrategy, defaults } from '../registry.js';
import { CATS } from '../strategies.js';
import { backtest, ppyOf } from '../engine.js';
import { $, esc, pct, num, cls, makeChart, heat } from '../ui.js';
import { symbolOptions } from './common.js';

const CAT_INFO = {
  'Pasif': 'Piyasayı zamanlamaya çalışmaz. Düşük maliyetli, uzun vadeli ve psikolojik olarak en kolay yaklaşımlar.',
  'Trend takibi': 'Başlamış bir trendin devam edeceğini varsayar. Düşük kazanma oranı, büyük kazançlar; ayı piyasalarında koruma, yatay piyasada testere zararı.',
  'Ortalamaya dönüş': 'Aşırı hareketlerin düzeltileceğini varsayar. Yüksek kazanma oranı, küçük kazançlar; güçlü trendlerde ara sıra büyük kayıplar.',
  'Momentum': 'Güç gösteren varlığın güç göstermeye devam edeceğini varsayar. Trend takibinin yakın akrabasıdır.',
  'Kırılım': 'Önemli seviyelerin aşılmasıyla hareketin hızlanacağını varsayar. Sahte kırılımlar en büyük düşmanıdır.',
  'Risk yönetimi': 'Ne zaman alınacağından çok ne kadar yatırım yapılacağına odaklanır.',
  'Benim stratejilerim': 'Strateji Atölyesi\'nde oluşturduğun stratejiler.',
};
const SAMPLE = ['XU100.IS', 'THYAO.IS', 'GARAN.IS', 'SPY', 'AAPL', 'GC=F', 'BTCUSDT', 'USDTRY=X'];

export async function render(el, [id]) {
  const s = id && getStrategy(id);
  if (!s) return list(el);
  el.innerHTML = `
  <div class="row mb"><a href="#/rehber" class="sm">← Tüm stratejiler</a><span class="sp"></span><a class="btn" href="#/lab/THYAO.IS/${s.id}">🧪 Test et</a><a class="btn ghost" href="#/optimizasyon/THYAO.IS/${s.id}">🎛️ Optimize et</a></div>
  <div class="grid g2">
    <div class="card"><div class="row"><h2 class="mt0" style="margin:0">${esc(s.name)}</h2><span class="pill a">${esc(s.cat)}</span></div>
      <p class="mt" style="font-size:15px">${esc(s.short)}</p>
      <h4>Nasıl çalışır?</h4><p>${esc(s.logic)}</p>
      <h4 class="up">✓ Ne zaman işe yarar?</h4><p>${esc(s.works)}</p>
      <h4 class="dn">✗ Ne zaman başarısız olur?</h4><p>${esc(s.fails)}</p>
      ${s.tips ? `<h4>💡 İpucu</h4><p>${esc(s.tips)}</p>` : ''}
      ${s.params.length ? `<h4>Parametreler (varsayılan)</h4><ul>${s.params.map(p => `<li>${esc(p.label)}: <b>${p.def}</b> <span class="m xs">(${p.min}–${p.max})</span></li>`).join('')}</ul>` : ''}
    </div>
    <div>
      <div class="card"><div class="row"><h3 style="margin:0">Sinyaller gerçek grafikte</h3><span class="sp"></span><select id="sym" style="max-width:220px">${symbolOptions('THYAO.IS')}</select></div><div class="chart mt" id="ch" style="height:320px"></div><div id="mini" class="sm mt"></div></div>
    </div>
  </div>
  <div class="card"><h3>📋 Karne: farklı varlıklarda son 5 yıl (varsayılan ayarlar)</h3><div id="rep"><div class="loading">Test ediliyor…</div></div></div>`;
  const drawChart = async () => {
    const sym = $('#sym', el).value;
    let d; try { d = await getBars(sym); } catch { return; }
    const from = (new Date().getFullYear() - 2) + '-01-01';
    const r = backtest(d.bars, s, defaults(s), { from, fee: S.settings.fee, slip: S.settings.slip, ppy: ppyOf(sym) });
    const c = makeChart($('#ch', el), { height: 320 });
    const cs = c.addCandlestickSeries({ upColor: '#22c55e', downColor: '#ef4444', borderVisible: false, wickUpColor: '#22c55e', wickDownColor: '#ef4444' });
    cs.setData(d.bars.slice(r.i0).map(x => ({ time: x.t, open: x.o, high: x.h, low: x.l, close: x.c })));
    cs.setMarkers(r.markers); c.timeScale().fitContent();
    const m = r.metrics;
    $('#mini', el).innerHTML = `Son 2 yıl: <b class="${cls(m.total)}">${pct(m.total)}</b> (al-tut ${pct(m.bhTotal)}) · ${m.trades} işlem · kazanma ${pct(m.winRate, 0, false)} · maks. düşüş <span class="dn">${pct(m.mdd)}</span>`;
  };
  $('#sym', el).onchange = drawChart;
  drawChart();
  const from = (new Date().getFullYear() - 5) + '-01-01', rows = [];
  for (const sym of SAMPLE) {
    try { const d = await getBars(sym); const r = backtest(d.bars, s, defaults(s), { from, fee: S.settings.fee, slip: S.settings.slip, ppy: ppyOf(sym) }); rows.push({ sym, m: r.metrics }); } catch { }
  }
  $('#rep', el).innerHTML = `<div class="tbl"><table><tr><th>Varlık</th><th>Getiri</th><th>Al-tut</th><th>Fark</th><th>Maks. düşüş</th><th>Al-tut düşüş</th><th>Sharpe</th><th>İşlem</th><th>Kazanma</th></tr>${rows.map(({ sym, m }) => `<tr class="click" onclick="location.hash='#/lab/${encodeURIComponent(sym)}/${s.id}'"><td><b>${esc(sym)}</b></td><td class="${cls(m.total)}">${pct(m.total, 0)}</td><td class="${cls(m.bhTotal)}">${pct(m.bhTotal, 0)}</td><td style="background:${heat(m.total - m.bhTotal, 1)}">${pct(m.total - m.bhTotal, 0)}</td><td class="dn">${pct(m.mdd, 0)}</td><td class="m">${pct(m.bhMdd, 0)}</td><td>${num(m.sharpe, 2)}</td><td>${m.trades}</td><td>${pct(m.winRate, 0, false)}</td></tr>`).join('')}</table></div>
    <div class="xs m mt">Satıra tıklayarak o varlıktaki ayrıntılı testi aç. Sonuçlar geçmişe aittir; geleceği garanti etmez.</div>`;
}

function list(el) {
  const all = allStrategies();
  el.innerHTML = `<div class="card"><p class="m mt0">Her strateji piyasadaki belirli bir eğilimden faydalanmaya çalışır. Hiçbiri her zaman kazanmaz; önemli olan <b>hangi koşulda neden işe yaradığını</b> anlamak. Bir stratejiye tıklayarak ayrıntılı açıklamasını, gerçek grafikteki sinyallerini ve farklı varlıklardaki karnesini gör.</p></div>
  ${[...new Set([...CATS, ...all.map(s => s.cat)])].map(c => { const ss = all.filter(s => s.cat === c); if (!ss.length) return ''; return `<h3 class="mt">${esc(c)}</h3><p class="sm m">${esc(CAT_INFO[c] || '')}</p><div class="grid gauto mb">${ss.map(s => `<a class="card mod-card" href="#/rehber/${s.id}" style="color:inherit;text-decoration:none;margin:0"><b>${esc(s.name)}</b><p class="sm m mt">${esc(s.short)}</p></a>`).join('')}</div>`; }).join('')}`;
}
