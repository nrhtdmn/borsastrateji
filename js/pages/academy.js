// Borsa Akademisi: modüller, dersler, canlı grafik demoları ve testler
import { S, save } from '../store.js';
import { getBars } from '../data.js';
import { MODULES } from '../edu/lessons.js';
import * as I from '../ind.js';
import { $, $$, esc, pct, makeChart, tsData, toast } from '../ui.js';
import { symbolOptions } from './common.js';

const all = () => MODULES.flatMap(m => m.lessons.map(l => ({ ...l, mod: m })));

export async function render(el, [lessonId]) {
  if (!lessonId) return overview(el);
  const list = all(), idx = list.findIndex(l => l.id === lessonId);
  if (idx < 0) return overview(el);
  const L = list[idx], M = L.mod, prev = list[idx - 1], next = list[idx + 1];
  el.innerHTML = `
  <div class="grid" style="grid-template-columns:260px minmax(0,1fr)" id="lay">
    <div><div class="card tight" style="position:sticky;top:70px;max-height:calc(100vh - 90px);overflow:auto">
      <a href="#/akademi" class="sm">← Tüm modüller</a>
      <h4 class="mt">${M.icon} ${esc(M.title)}</h4>
      <div class="les-list">${M.lessons.map(x => `<a href="#/akademi/${x.id}" class="${x.id === L.id ? 'on' : ''}"><span class="ck ${S.edu.done[x.id] ? 'done' : ''}">${S.edu.done[x.id] ? '✓' : ''}</span>${esc(x.title)}</a>`).join('')}</div>
    </div></div>
    <div style="min-width:0">
      <div class="card">
        <div class="row xs m"><span>${M.icon} ${esc(M.title)}</span><span>·</span><span>Ders ${M.lessons.indexOf(M.lessons.find(x => x.id === L.id)) + 1}/${M.lessons.length}</span><span>·</span><span>~${L.min || 6} dk okuma</span></div>
        <h1 class="mt">${esc(L.title)}</h1>
        <div class="lesson">${L.body}</div>
      </div>
      ${L.quiz?.length ? `<div class="card quiz"><h3>📝 Kendini test et</h3><div id="qz"></div><div id="qres"></div></div>` : ''}
      <div class="row mb">
        ${prev ? `<a class="btn ghost" href="#/akademi/${prev.id}">← ${esc(prev.title)}</a>` : ''}
        <span class="sp"></span>
        <button class="btn ${S.edu.done[L.id] ? 'ghost' : 'g'}" id="done">${S.edu.done[L.id] ? '✓ Tamamlandı' : 'Dersi tamamla'}</button>
        ${next ? `<a class="btn" href="#/akademi/${next.id}">${esc(next.title)} →</a>` : ''}
      </div>
    </div>
  </div>`;
  if (innerWidth < 900) { $('#lay', el).style.gridTemplateColumns = '1fr'; $('#lay > div', el).style.display = 'none'; }
  $('#done', el).onclick = () => { S.edu.done[L.id] = Date.now(); save(); toast('Ders tamamlandı ✓', 'ok'); if (next) location.hash = '#/akademi/' + next.id; else location.hash = '#/akademi'; };
  // demolar
  for (const d of $$('[data-demo]', el)) demo(d, d.dataset.demo, d.dataset.sym || 'THYAO.IS');
  // test
  if (L.quiz?.length) {
    const ans = {};
    const order = L.quiz.map(q => { const ix = q.o.map((_, i) => i); if (q.o.length > 2) for (let i = ix.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ix[i], ix[j]] = [ix[j], ix[i]]; } return ix; });
    $('#qz', el).innerHTML = L.quiz.map((q, qi) => `<div class="q"><b>${qi + 1}. ${q.q}</b>${order[qi].map(oi => `<button class="opt" data-q="${qi}" data-o="${oi}">${q.o[oi]}</button>`).join('')}<div class="exp" id="e${qi}"></div></div>`).join('');
    $('#qz', el).onclick = e => {
      const b = e.target.closest('.opt'); if (!b) return;
      const qi = +b.dataset.q, oi = +b.dataset.o; if (ans[qi] != null) return;
      ans[qi] = oi; const q = L.quiz[qi];
      $$(`.opt[data-q="${qi}"]`, el).forEach(x => { const k = +x.dataset.o; if (k === q.a) x.classList.add('right'); else if (k === oi) x.classList.add('wrong'); });
      $('#e' + qi, el).innerHTML = (oi === q.a ? '✅ Doğru! ' : '❌ Yanlış. ') + (q.e || '');
      if (Object.keys(ans).length === L.quiz.length) {
        const sc = L.quiz.filter((q, i) => ans[i] === q.a).length;
        S.edu.quiz[L.id] = Math.max(S.edu.quiz[L.id] || 0, sc / L.quiz.length);
        if (sc / L.quiz.length >= 0.6) S.edu.done[L.id] ||= Date.now();
        save();
        $('#qres', el).innerHTML = `<div class="note ${sc === L.quiz.length ? 'ok' : sc / L.quiz.length >= 0.6 ? '' : 'warn'}">Sonuç: <b>${sc} / ${L.quiz.length}</b>. ${sc / L.quiz.length >= 0.6 ? 'Ders tamamlandı olarak işaretlendi.' : 'Dersi tekrar gözden geçirip yeniden dene.'} <button class="btn ghost sm" id="rq">Tekrar çöz</button></div>`;
        $('#rq', el).onclick = () => render(el, [lessonId]);
      }
    };
  }
}

function overview(el) {
  const tot = all().length, done = all().filter(l => S.edu.done[l.id]).length;
  el.innerHTML = `
  <div class="card"><div class="row"><div style="flex:1;min-width:260px"><h2 class="mt0">Sıfırdan ileri seviyeye borsa eğitimi</h2><p class="m">Modüller sırayla ilerleyecek şekilde tasarlandı. Her ders gerçek piyasa verisiyle çalışan örnekler ve kısa bir test içerir. Öğrendiğini hemen <a href="#/islem">terminalde</a> sanal parayla dene, <a href="#/lab">laboratuvarda</a> test et. Bilmediğin bir terimle karşılaşırsan <a href="#/sozluk">sözlüğe</a> bak.</p></div>
    <div style="min-width:220px"><div class="row"><b>İlerleme</b><span class="sp"></span>${done}/${tot} ders</div><div class="prog mt"><i style="width:${done / tot * 100}%"></i></div></div></div></div>
  <div class="grid gauto">${MODULES.map((m, i) => { const d = m.lessons.filter(l => S.edu.done[l.id]).length; const first = m.lessons.find(l => !S.edu.done[l.id]) || m.lessons[0]; return `<a class="card mod-card" href="#/akademi/${first.id}" style="color:inherit;text-decoration:none"><div class="row"><span class="ico">${m.icon}</span><span class="pill">${m.level}</span><span class="sp"></span><span class="xs m">Modül ${i + 1}</span></div><h3 class="mt">${esc(m.title)}</h3><p class="sm m">${esc(m.desc)}</p><div class="row sm"><div class="prog" style="flex:1"><i style="width:${d / m.lessons.length * 100}%"></i></div><span>${d}/${m.lessons.length}</span></div></a>`; }).join('')}</div>`;
}

// ---- Canlı grafik demoları ----
async function demo(box, type, sym) {
  box.innerHTML = `<div class="card tight" style="margin:0;background:var(--bg2)"><div class="row sm"><b>📈 Canlı örnek</b><span class="m">gerçek veri</span><span class="sp"></span><select class="sm" style="max-width:220px">${symbolOptions(sym)}</select></div><div class="chart" style="height:300px"></div><div class="chart xs" style="height:130px"></div><div class="xs m dleg"></div></div>`;
  const sel = box.querySelector('select'), [c1, c2] = box.querySelectorAll('.chart'), leg = box.querySelector('.dleg');
  const draw = async () => {
    let d; try { d = await getBars(sel.value); } catch { c1.innerHTML = '<div class="empty">Veri alınamadı</div>'; return; }
    const b = d.bars.slice(-500), c = I.closes(b);
    const ch = makeChart(c1, { height: 300 });
    const cs = ch.addCandlestickSeries({ upColor: '#22c55e', downColor: '#ef4444', borderVisible: false, wickUpColor: '#22c55e', wickDownColor: '#ef4444' });
    cs.setData(b.map(x => ({ time: x.t, open: x.o, high: x.h, low: x.l, close: x.c })));
    const ln = (chart, arr, color, w = 1.5, style = 0) => chart.addLineSeries({ color, lineWidth: w, lineStyle: style, priceLineVisible: false, lastValueVisible: false }).setData(tsData(b, arr));
    let sub = null; const S2 = () => (sub ||= makeChart(c2, { height: 130 }));
    c2.style.display = 'none';
    const showSub = () => { c2.style.display = ''; return S2(); };
    const lvl = (s, v, col) => s.createPriceLine({ price: v, color: col || '#64708a', lineWidth: 1, lineStyle: 2, axisLabelVisible: false });
    switch (type) {
      case 'candles': leg.textContent = 'Yeşil mum: kapanış > açılış (yükseliş günü). Kırmızı mum: kapanış < açılış. Fitiller gün içi en yüksek ve en düşük fiyatı gösterir. Yakınlaştırmak için grafiği fareyle kaydır.'; break;
      case 'sma': ln(ch, I.sma(c, 20), '#eab308'); ln(ch, I.sma(c, 50), '#4c7dff'); ln(ch, I.sma(c, 200), '#a855f7', 2); leg.innerHTML = '<span style="color:#eab308">SMA 20</span> · <span style="color:#4c7dff">SMA 50</span> · <span style="color:#a855f7">SMA 200</span>. Fiyat 200 günlüğün üstündeyken genel eğilim yukarı kabul edilir. 50\'nin 200\'ü yukarı kesmesi "altın kesişim"dir.'; break;
      case 'ema': ln(ch, I.sma(c, 30), '#4c7dff'); ln(ch, I.ema(c, 30), '#22c55e'); leg.innerHTML = '<span style="color:#4c7dff">SMA 30</span> ve <span style="color:#22c55e">EMA 30</span>: EMA son fiyatlara daha fazla ağırlık verdiği için dönüşlere daha hızlı tepki verir.'; break;
      case 'rsi': { const s = showSub().addLineSeries({ color: '#a855f7', lineWidth: 1.5, priceLineVisible: false }); s.setData(tsData(b, I.rsi(c))); lvl(s, 70, '#ef4444'); lvl(s, 30, '#22c55e'); leg.textContent = 'Alt panel: RSI(14). 70 üstü aşırı alım, 30 altı aşırı satım bölgesi. Güçlü trendlerde RSI uzun süre bu bölgelerde kalabilir.'; break; }
      case 'macd': { const m = I.macd(c), s = showSub(); s.addHistogramSeries({ priceLineVisible: false, lastValueVisible: false }).setData(tsData(b, m.hist).map(x => ({ ...x, color: x.value >= 0 ? 'rgba(34,197,94,.5)' : 'rgba(239,68,68,.5)' }))); ln(s, m.line, '#4c7dff'); ln(s, m.signal, '#f97316'); leg.innerHTML = 'Alt panel: <span style="color:#4c7dff">MACD çizgisi</span>, <span style="color:#f97316">sinyal çizgisi</span> ve histogram (fark). Histogramın sıfırı geçtiği yerler kesişim noktalarıdır.'; break; }
      case 'bb': { const x = I.bollinger(c); ln(ch, x.upper, '#8b98ab', 1, 2); ln(ch, x.mid, '#eab308', 1); ln(ch, x.lower, '#8b98ab', 1, 2); const s = showSub().addLineSeries({ color: '#06b6d4', lineWidth: 1.5, priceLineVisible: false }); s.setData(tsData(b, x.width.map(v => v * 100))); leg.textContent = 'Bollinger Bantları (20, 2). Alt panel: bant genişliği %. Genişliğin dibe yaptığı "sıkışma" dönemlerinden sonra genellikle sert hareketler gelir.'; break; }
      case 'stoch': { const x = I.stoch(b), s = showSub().addLineSeries({ color: '#4c7dff', lineWidth: 1.5, priceLineVisible: false }); s.setData(tsData(b, x.k)); ln(sub, x.d, '#f97316'); lvl(s, 80, '#ef4444'); lvl(s, 20, '#22c55e'); leg.innerHTML = 'Alt panel: Stokastik <span style="color:#4c7dff">%K</span> ve <span style="color:#f97316">%D</span>. 80 üstü aşırı alım, 20 altı aşırı satım.'; break; }
      case 'atr': { const s = showSub().addLineSeries({ color: '#eab308', lineWidth: 1.5, priceLineVisible: false }); s.setData(tsData(b, I.atr(b).map((v, i) => v / c[i] * 100))); leg.textContent = 'Alt panel: ATR(14) fiyatın yüzdesi olarak. Yükseldiğinde piyasa daha oynak, stoplar daha geniş olmalı.'; break; }
      case 'adx': { const a = I.adx(b), s = showSub().addLineSeries({ color: '#e6ebf2', lineWidth: 2, priceLineVisible: false }); s.setData(tsData(b, a.adx)); ln(sub, a.pdi, '#22c55e', 1); ln(sub, a.mdi, '#ef4444', 1); lvl(s, 25); leg.innerHTML = 'Alt panel: ADX (beyaz) trendin gücü, <span style="color:#22c55e">+DI</span> ve <span style="color:#ef4444">−DI</span> yönü. ADX 25 üstü güçlü trend.'; break; }
      case 'obv': { const s = showSub(); ln(s, I.obv(b), '#06b6d4'); leg.textContent = 'Alt panel: OBV (denge hacmi). Fiyat yükselirken OBV de yükseliyorsa hareket hacimle teyit ediliyor demektir.'; break; }
      case 'volume': { showSub().addHistogramSeries({ priceFormat: { type: 'volume' }, priceLineVisible: false }).setData(b.map((x, i) => ({ time: x.t, value: x.v, color: x.c >= (b[i - 1]?.c ?? x.o) ? 'rgba(34,197,94,.5)' : 'rgba(239,68,68,.5)' }))); leg.textContent = 'Alt panel: günlük işlem hacmi. Kırılımların yüksek hacimle olması daha güvenilir kabul edilir.'; break; }
      case 'ichimoku': { const x = I.ichimoku(b); ln(ch, x.tenkan, '#f97316', 1); ln(ch, x.kijun, '#3b82f6', 1); ln(ch, x.spanA, 'rgba(34,197,94,.8)', 1); ln(ch, x.spanB, 'rgba(239,68,68,.8)', 1); leg.innerHTML = '<span style="color:#f97316">Tenkan</span> · <span style="color:#3b82f6">Kijun</span> · <span style="color:#22c55e">Senkou A</span> · <span style="color:#ef4444">Senkou B</span> (ikisinin arası bulut).'; break; }
      case 'supertrend': { const st = I.supertrend(b); ch.addLineSeries({ color: '#22c55e', lineWidth: 2, priceLineVisible: false, lastValueVisible: false }).setData(tsData(b, st.line.map((v, i) => st.dir[i] > 0 ? v : NaN))); ch.addLineSeries({ color: '#ef4444', lineWidth: 2, priceLineVisible: false, lastValueVisible: false }).setData(tsData(b, st.line.map((v, i) => st.dir[i] < 0 ? v : NaN))); const ps = I.psar(b); ch.addLineSeries({ color: '#eab308', lineVisible: false, pointMarkersVisible: true, priceLineVisible: false, lastValueVisible: false }).setData(tsData(b, ps.sar)); leg.innerHTML = '<span style="color:#22c55e">Supertrend</span> (yeşil: yükseliş, kırmızı: düşüş) ve <span style="color:#eab308">Parabolik SAR</span> noktaları.'; break; }
      case 'donchian': { ln(ch, I.highest(b.map(x => x.h), 20), '#06b6d4', 1); ln(ch, I.lowest(b.map(x => x.l), 20), '#06b6d4', 1); leg.textContent = 'Donchian kanalı (20 gün): son 20 günün en yüksek ve en düşük seviyeleri. Üst bandın kırılması "kırılım" sinyalidir.'; break; }
      case 'sr': { const hh = I.highest(b.map(x => x.h), 60).at(-1), ll = I.lowest(b.map(x => x.l), 60).at(-1); cs.createPriceLine({ price: hh, color: '#ef4444', lineWidth: 1, lineStyle: 2, title: '60g direnç' }); cs.createPriceLine({ price: ll, color: '#22c55e', lineWidth: 1, lineStyle: 2, title: '60g destek' }); leg.textContent = 'Son 60 günün en yüksek (direnç) ve en düşük (destek) seviyeleri. Fiyatların bu bölgelerde nasıl tepki verdiğine dikkat et.'; break; }
      case 'fib': { const w = b.slice(-250), hi = Math.max(...w.map(x => x.h)), lo = Math.min(...w.map(x => x.l)); [0, .236, .382, .5, .618, .786, 1].forEach(f => cs.createPriceLine({ price: hi - (hi - lo) * f, color: '#a855f7', lineWidth: 1, lineStyle: 2, title: (f * 100).toFixed(1) + '%' })); leg.textContent = 'Son 1 yılın en yüksek ve en düşük noktası arasında Fibonacci düzeltme seviyeleri.'; break; }
      case 'drawdown': { let pk = 0; const dd = c.map(v => (pk = Math.max(pk, v), v / pk - 1)); const s = showSub().addAreaSeries({ lineColor: '#ef4444', topColor: 'rgba(239,68,68,.05)', bottomColor: 'rgba(239,68,68,.4)', priceLineVisible: false }); s.setData(tsData(b, dd)); leg.textContent = 'Alt panel: zirveden düşüş (drawdown). Sıfır = yeni zirve. Ne kadar derin ve uzun sürdüğüne dikkat et.'; break; }
    }
    ch.timeScale().fitContent();
    if (sub) { sub.timeScale().fitContent(); ch.timeScale().subscribeVisibleLogicalRangeChange(r => r && sub.timeScale().setVisibleLogicalRange(r)); }
  };
  sel.onchange = draw;
  draw();
}
