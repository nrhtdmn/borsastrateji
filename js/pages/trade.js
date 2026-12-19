// Al-Sat Terminali: izleme listesi, mum grafik + göstergeler, emir paneli, pozisyonlar
import { S, save, active } from '../store.js';
import { getBars, symInfo, allSymbols, conv, loadFx, searchYahoo, addCustom } from '../data.js';
import { GROUPS } from '../symbols.js';
import { marketOrder, placeOrder, cancelOrder, valuation, refreshPrices, lastPrices, fmt, fee } from '../trading.js';
import { allStrategies, defaults } from '../registry.js';
import { backtest, currentSignal, ppyOf } from '../engine.js';
import * as I from '../ind.js';
import { $, $$, esc, pct, px, cls, num, toast, makeChart, tsData, date, dateTime, confirmBox, hint } from '../ui.js';
import { tick } from '../app.js';

const OVERLAYS = { sma20: 'SMA 20', sma50: 'SMA 50', sma200: 'SMA 200', ema20: 'EMA 20', bb: 'Bollinger', st: 'Supertrend', ichi: 'Ichimoku', psar: 'P.SAR', dc: 'Donchian 20' };
const PANES = { vol: 'Hacim', rsi: 'RSI', macd: 'MACD', stoch: 'Stokastik', adx: 'ADX' };
const ui = JSON.parse(localStorage.getItem('bs-term') || '{"ov":["sma50","sma200"],"pane":"rsi","vol":true,"range":"1y"}');
const saveUi = () => localStorage.setItem('bs-term', JSON.stringify(ui));

export async function render(el, [symArg]) {
  let sym = symArg || ui.sym || 'THYAO.IS'; ui.sym = sym; saveUi();
  let side = 'buy', otype = 'market', data = null, chart, sub, stratMarks = null;
  el.innerHTML = `
  <div class="term">
    <div class="card tight wl">
      <input id="q" placeholder="Sembol ara (THYAO, AAPL, BTC…)" style="width:100%">
      <div class="row mt sm"><select id="grp" style="flex:1"><option value="watch">⭐ İzleme listem</option>${GROUPS.map(g => `<option>${g}</option>`).join('')}<option value="all">Tümü</option></select></div>
      <div class="wl-list mt" id="wl"></div>
    </div>
    <div style="min-width:0">
      <div class="card tight">
        <div class="row" id="head"></div>
        <div class="row mt sm" style="justify-content:space-between">
          <div class="ind-tg" id="ov">${Object.entries(OVERLAYS).map(([k, v]) => `<button data-k="${k}" class="${ui.ov.includes(k) ? 'on' : ''}">${v}</button>`).join('')}</div>
          <div class="ind-tg" id="rng">${['3m', '6m', '1y', '3y', '5y', 'max'].map(r => `<button data-r="${r}" class="${ui.range === r ? 'on' : ''}">${r.replace('m', 'A').replace('y', 'Y').replace('max', 'Tümü')}</button>`).join('')}</div>
        </div>
        <div id="ch" class="chart mt" style="height:430px"></div>
        <div class="row sm mt"><span class="m">Alt panel:</span><div class="ind-tg" id="pn">${Object.entries(PANES).map(([k, v]) => `<button data-k="${k}" class="${ui.pane === k ? 'on' : ''}">${v}</button>`).join('')}</div>
          <span class="sp"></span><span class="m">Grafikte strateji:</span><select id="stm" class="sm"><option value="">— yok —</option>${allStrategies().map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></div>
        <div id="sub" class="chart xs mt" style="height:150px"></div>
        <div id="stinfo" class="sm mt"></div>
      </div>
      <div class="card tight">
        <div class="tabs" id="btabs"><button data-k="pos" class="on">Pozisyonlar</button><button data-k="ord">Bekleyen emirler</button><button data-k="log">İşlem geçmişi</button><button data-k="sig">Stratejiler ne diyor?</button></div>
        <div id="bt"></div>
      </div>
    </div>
    <div>
      <div class="card tight" id="ticket"></div>
      <div class="card tight sm" id="info"></div>
    </div>
  </div>`;

  // ---------- izleme listesi ----------
  const grp = $('#grp', el); grp.value = ui.grp || 'watch';
  async function drawList() {
    const q = $('#q', el).value.trim().toLowerCase();
    let list = allSymbols();
    if (q) list = list.filter(x => x.s.toLowerCase().includes(q) || x.n.toLowerCase().includes(q));
    else if (grp.value === 'watch') list = S.watch.map(s => symInfo(s));
    else if (grp.value !== 'all') list = list.filter(x => x.g === grp.value);
    const box = $('#wl', el);
    box.innerHTML = list.map(x => { const l = lastPrices[x.s]; return `<div class="wl-item ${x.s === sym ? 'on' : ''}" data-s="${esc(x.s)}"><b>${esc(x.s.replace('.IS', ''))}</b><span class="${cls(l?.chg)}">${l ? px(l.price) : ''}</span><span class="n">${esc(x.n)}</span><span class="xs ${cls(l?.chg)}">${l ? pct(l.chg) : ''}</span></div>`; }).join('') || '<div class="empty sm">Sonuç yok</div>';
    if (q && q.length >= 2) {
      const r = await searchYahoo(q);
      const extra = r.filter(x => !list.some(y => y.s === x.s));
      if (extra.length) box.insertAdjacentHTML('beforeend', `<div class="xs m mt">Yahoo Finance araması:</div>` + extra.map(x => `<div class="wl-item" data-s="${esc(x.s)}" data-new="1" data-n="${esc(x.n)}"><b>${esc(x.s)}</b><span class="xs m">${esc(x.ex || '')}</span><span class="n">${esc(x.n)}</span><span class="xs m">${esc(x.type || '')}</span></div>`).join(''));
    }
    const miss = list.filter(x => !lastPrices[x.s]).slice(0, 30).map(x => x.s);
    if (miss.length) refreshPrices(miss).then(() => { if (miss.some(s => lastPrices[s])) drawListLite(); });
  }
  function drawListLite() { $$('.wl-item', el).forEach(d => { const l = lastPrices[d.dataset.s]; if (!l) return; const sp = d.querySelectorAll('span'); sp[0].textContent = px(l.price); sp[0].className = cls(l.chg); sp[2].textContent = pct(l.chg); sp[2].className = 'xs ' + cls(l.chg); }); }
  $('#q', el).oninput = () => drawList();
  grp.onchange = () => { ui.grp = grp.value; saveUi(); drawList(); };
  $('#wl', el).onclick = e => {
    const it = e.target.closest('.wl-item'); if (!it) return;
    if (it.dataset.new) { const s = it.dataset.s; addCustom({ s, n: it.dataset.n, g: 'Diğer', cur: s.endsWith('.IS') ? 'TRY' : 'USD', src: 'yahoo' }); }
    location.hash = '#/islem/' + encodeURIComponent(it.dataset.s);
  };

  // ---------- grafik ----------
  async function loadChart() {
    $('#head', el).innerHTML = '<div class="loading">Veri yükleniyor…</div>';
    try { data = await getBars(sym); } catch (e) { $('#head', el).innerHTML = `<div class="note bad">Veri alınamadı: ${esc(e.message)}. Sembol doğru mu? Yerel sunucu (node server.mjs) çalışıyor mu?</div>`; return; }
    drawHead(); drawChart(); drawTicket(); drawInfo(); drawBottom();
  }
  function drawHead() {
    const b = data.bars, l = b.at(-1), p = b.at(-2) || l, info = symInfo(sym), chg = l.c / p.c - 1;
    const inW = S.watch.includes(sym);
    const y1 = b.filter(x => x.t > l.t - 365 * 86400);
    $('#head', el).innerHTML = `<div><div class="row"><span class="mid">${esc(sym.replace('.IS', ''))}</span><span class="m">${esc(info.n)}</span><button class="btn ghost sm" id="star" title="İzleme listesine ekle/çıkar">${inW ? '★ Listede' : '☆ Listeye ekle'}</button></div>
      <div class="row"><span class="big">${px(l.c)}</span><span class="m">${data.cur}</span><span class="${cls(chg)} b">${pct(chg, 2)}</span><span class="pill">${esc(data.via)}</span></div></div>
      <div class="sp"></div>
      <div class="sm m" style="text-align:right">Gün: ${px(l.l)} – ${px(l.h)}<br>52 hafta: ${px(Math.min(...y1.map(x => x.l)))} – ${px(Math.max(...y1.map(x => x.h)))}<br>Son veri: ${date(l.t)}</div>`;
    $('#star', el).onclick = () => { if (S.watch.includes(sym)) S.watch = S.watch.filter(s => s !== sym); else S.watch.push(sym); save(); drawHead(); if (grp.value === 'watch') drawList(); };
  }
  function visibleFrom() { const l = data.bars.at(-1).t, d = { '3m': 92, '6m': 183, '1y': 365, '3y': 1095, '5y': 1826 }[ui.range]; return d ? l - d * 86400 : data.bars[0].t; }
  function drawChart() {
    const b = data.bars, c = I.closes(b);
    chart = makeChart($('#ch', el));
    const cs = chart.addCandlestickSeries({ upColor: '#22c55e', downColor: '#ef4444', borderVisible: false, wickUpColor: '#22c55e', wickDownColor: '#ef4444' });
    cs.setData(b.map(x => ({ time: x.t, open: x.o, high: x.h, low: x.l, close: x.c })));
    const line = (arr, color, w = 1.5, style = 0) => chart.addLineSeries({ color, lineWidth: w, lineStyle: style, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }).setData(tsData(b, arr));
    if (ui.ov.includes('sma20')) line(I.sma(c, 20), '#eab308');
    if (ui.ov.includes('sma50')) line(I.sma(c, 50), '#4c7dff');
    if (ui.ov.includes('sma200')) line(I.sma(c, 200), '#a855f7', 2);
    if (ui.ov.includes('ema20')) line(I.ema(c, 20), '#14b8a6');
    if (ui.ov.includes('bb')) { const bb = I.bollinger(c); line(bb.upper, '#8b98ab', 1, 2); line(bb.mid, '#8b98ab', 1); line(bb.lower, '#8b98ab', 1, 2); }
    if (ui.ov.includes('dc')) { line(I.highest(b.map(x => x.h), 20), '#06b6d4', 1, 2); line(I.lowest(b.map(x => x.l), 20), '#06b6d4', 1, 2); }
    if (ui.ov.includes('st')) { const st = I.supertrend(b); chart.addLineSeries({ color: '#22c55e', lineWidth: 2, priceLineVisible: false, lastValueVisible: false }).setData(tsData(b, st.line.map((v, i) => st.dir[i] > 0 ? v : NaN))); chart.addLineSeries({ color: '#ef4444', lineWidth: 2, priceLineVisible: false, lastValueVisible: false }).setData(tsData(b, st.line.map((v, i) => st.dir[i] < 0 ? v : NaN))); }
    if (ui.ov.includes('ichi')) { const x = I.ichimoku(b); line(x.tenkan, '#f97316', 1); line(x.kijun, '#3b82f6', 1); line(x.spanA, 'rgba(34,197,94,.7)', 1); line(x.spanB, 'rgba(239,68,68,.7)', 1); }
    if (ui.ov.includes('psar')) { const s = I.psar(b); chart.addLineSeries({ color: '#eab308', lineWidth: 0, pointMarkersVisible: true, lineVisible: false, priceLineVisible: false, lastValueVisible: false }).setData(tsData(b, s.sar)); }
    // pozisyon maliyeti çizgisi
    const pos = active().pos[sym];
    if (pos) { cs.createPriceLine({ price: pos.avgPx, color: '#4c7dff', lineWidth: 1, lineStyle: 2, title: 'Maliyet' }); }
    for (const o of active().orders.filter(o => o.sym === sym)) cs.createPriceLine({ price: o.px, color: o.side === 'buy' ? '#22c55e' : '#ef4444', lineWidth: 1, lineStyle: 1, title: (o.label || o.type) });
    if (stratMarks) cs.setMarkers(stratMarks);
    chart.timeScale().setVisibleRange({ from: visibleFrom(), to: b.at(-1).t + 86400 * 3 });
    drawSub();
    chart.timeScale().subscribeVisibleLogicalRangeChange(r => { if (r && sub) sub.timeScale().setVisibleLogicalRange(r); });
  }
  function drawSub() {
    const b = data.bars, c = I.closes(b), box = $('#sub', el);
    sub = makeChart(box, { height: 150 });
    const ln = (arr, color, w = 1.5) => sub.addLineSeries({ color, lineWidth: w, priceLineVisible: false, lastValueVisible: true }).setData(tsData(b, arr));
    const lvl = (ser, v, col = '#64708a') => ser.createPriceLine({ price: v, color: col, lineWidth: 1, lineStyle: 2, axisLabelVisible: false });
    if (ui.pane === 'vol') { sub.addHistogramSeries({ priceFormat: { type: 'volume' }, priceLineVisible: false }).setData(b.map((x, i) => ({ time: x.t, value: x.v, color: x.c >= (b[i - 1]?.c ?? x.o) ? 'rgba(34,197,94,.5)' : 'rgba(239,68,68,.5)' }))); ln(I.sma(b.map(x => x.v), 20), '#eab308', 1); }
    if (ui.pane === 'rsi') { const s = sub.addLineSeries({ color: '#a855f7', lineWidth: 1.5, priceLineVisible: false }); s.setData(tsData(b, I.rsi(c))); lvl(s, 70, '#ef4444'); lvl(s, 30, '#22c55e'); lvl(s, 50); }
    if (ui.pane === 'macd') { const m = I.macd(c); sub.addHistogramSeries({ priceLineVisible: false, lastValueVisible: false }).setData(tsData(b, m.hist).map(x => ({ ...x, color: x.value >= 0 ? 'rgba(34,197,94,.5)' : 'rgba(239,68,68,.5)' }))); ln(m.line, '#4c7dff'); ln(m.signal, '#f97316'); }
    if (ui.pane === 'stoch') { const s = I.stoch(b); const k = sub.addLineSeries({ color: '#4c7dff', lineWidth: 1.5, priceLineVisible: false }); k.setData(tsData(b, s.k)); ln(s.d, '#f97316'); lvl(k, 80, '#ef4444'); lvl(k, 20, '#22c55e'); }
    if (ui.pane === 'adx') { const a = I.adx(b); const s = sub.addLineSeries({ color: '#e6ebf2', lineWidth: 2, priceLineVisible: false }); s.setData(tsData(b, a.adx)); ln(a.pdi, '#22c55e', 1); ln(a.mdi, '#ef4444', 1); lvl(s, 25); }
    const r = chart?.timeScale().getVisibleLogicalRange(); if (r) sub.timeScale().setVisibleLogicalRange(r);
  }
  $('#ov', el).onclick = e => { const k = e.target.dataset.k; if (!k) return; ui.ov = ui.ov.includes(k) ? ui.ov.filter(x => x !== k) : [...ui.ov, k]; e.target.classList.toggle('on'); saveUi(); drawChart(); };
  $('#pn', el).onclick = e => { const k = e.target.dataset.k; if (!k) return; ui.pane = k; $$('#pn button', el).forEach(x => x.classList.toggle('on', x === e.target)); saveUi(); drawSub(); };
  $('#rng', el).onclick = e => { const r = e.target.dataset.r; if (!r) return; ui.range = r; $$('#rng button', el).forEach(x => x.classList.toggle('on', x === e.target)); saveUi(); chart.timeScale().setVisibleRange({ from: visibleFrom(), to: data.bars.at(-1).t + 86400 * 3 }); };
  $('#stm', el).onchange = e => {
    const st = allStrategies().find(s => s.id === e.target.value);
    if (!st) { stratMarks = null; $('#stinfo', el).innerHTML = ''; drawChart(); return; }
    const from = new Date(visibleFrom() * 1000).toISOString().slice(0, 10);
    const r = backtest(data.bars, st, defaults(st), { from, fee: S.settings.fee, slip: S.settings.slip, ppy: ppyOf(sym) });
    stratMarks = r.markers;
    const m = r.metrics;
    $('#stinfo', el).innerHTML = `<div class="note"><b>${esc(st.name)}</b> (varsayılan ayarlar, görünen dönem): Getiri <b class="${cls(m.total)}">${pct(m.total)}</b> · Al-tut <span class="${cls(m.bhTotal)}">${pct(m.bhTotal)}</span> · ${m.trades} işlem · Kazanma %${num(m.winRate * 100, 0)} · Maks. düşüş <span class="dn">${pct(m.mdd)}</span> — <a href="#/lab/${encodeURIComponent(sym)}/${st.id}">Detaylı test et →</a></div>`;
    drawChart();
  };

  // ---------- emir paneli ----------
  function drawTicket() {
    const p = active(), b = data.bars, last = b.at(-1).c, info = symInfo(sym), fx = conv(1, info.cur, p.cur), pos = p.pos[sym];
    $('#ticket', el).innerHTML = `
      <div class="row"><span class="dot" style="background:${p.color}"></span><b>${esc(p.name)}</b><span class="sp"></span><span class="m sm">Nakit</span><b>${fmt(p.cash, p.cur)}</b></div>
      <div class="seg mt" style="display:flex"><button class="buy ${side === 'buy' ? 'on' : ''}" data-side="buy" style="flex:1">AL</button><button class="sell ${side === 'sell' ? 'on' : ''}" data-side="sell" style="flex:1">SAT</button></div>
      <div class="col mt">
        <label class="f">Emir tipi ${hint('Piyasa: hemen son fiyattan. Limit: belirlediğin fiyattan veya daha iyisinden. Stop: fiyat belirlediğin seviyeye ulaşınca tetiklenir (kırılım alımı veya zarar kes).')}<select id="otype"><option value="market">Piyasa emri (hemen)</option><option value="limit">Limit emir</option><option value="stop">Stop emir</option></select></label>
        <label class="f" id="pxw" hidden>Emir fiyatı (${info.cur})<input id="opx" type="number" step="any" value="${+last.toPrecision(6)}"></label>
        <div class="row nw"><label class="f" style="flex:1">Adet<input id="qty" type="number" step="any" min="0" placeholder="0"></label><label class="f" style="flex:1">Tutar (${p.cur})<input id="amt" type="number" step="any" min="0" placeholder="0"></label></div>
        <div class="row nw">${[.1, .25, .5, 1].map(f => `<button class="btn ghost sm" data-f="${f}" style="flex:1">%${f * 100}</button>`).join('')}</div>
        <details id="risk" ${side === 'buy' ? '' : 'hidden'}><summary>Zarar kes / Kâr al ekle</summary>
          <div class="row nw"><label class="f" style="flex:1">Zarar kes %<input id="slp" type="number" step="0.5" min="0" placeholder="örn. 7"></label><label class="f" style="flex:1">Kâr al %<input id="tpp" type="number" step="0.5" min="0" placeholder="örn. 20"></label></div>
          <div class="xs m mt">Alımdan sonra otomatik satış emirleri olarak eklenir. Biri gerçekleşince diğeri iptal olur (OCO).</div></details>
        <label class="f">Not (neden bu işlemi yapıyorum?)<input id="note" placeholder="örn. 200 günlük ortalamanın üstüne çıktı"></label>
        <div id="sum" class="sm m"></div>
        <button class="btn lg ${side === 'buy' ? 'g' : 'r'}" id="send">${side === 'buy' ? 'ALIŞ' : 'SATIŞ'} emrini gönder</button>
      </div>
      ${pos ? `<hr><div class="sm"><div class="row"><span class="m">Pozisyonun</span><span class="sp"></span><b>${num(pos.q, pos.q < 10 ? 4 : 0)} adet</b></div><div class="row"><span class="m">Ort. maliyet</span><span class="sp"></span>${px(pos.avgPx)} ${info.cur}</div><div class="row"><span class="m">Kâr/Zarar</span><span class="sp"></span><b class="${cls(pos.q * last * fx - pos.q * pos.avg)}">${fmt(pos.q * last * fx - pos.q * pos.avg, p.cur)} (${pct(last * fx / pos.avg - 1)})</b></div></div>` : ''}
      <div class="xs m2 mt">Komisyon %${S.settings.fee}, kayma %${S.settings.slip}. Fiyatlar ${esc(data.via)}.</div>`;
    const t = $('#ticket', el);
    $('#otype', t).value = otype; $('#pxw', t).hidden = otype === 'market';
    const priceNow = () => otype === 'market' ? last : +$('#opx', t).value || last;
    const upd = (from) => {
      const pa = priceNow() * fx;
      if (from === 'q') $('#amt', t).value = +($('#qty', t).value * pa).toFixed(2) || '';
      if (from === 'a') $('#qty', t).value = +($('#amt', t).value / pa).toFixed(info.cur === 'TRY' && sym.endsWith('.IS') ? 0 : 6) || '';
      const q = +$('#qty', t).value, gross = q * pa;
      $('#sum', t).innerHTML = q ? `Tahmini: ${fmt(gross, p.cur)} + komisyon ${fmt(gross * fee(), p.cur)}${fx !== 1 ? ` · Kur: 1 ${info.cur} = ${num(fx, 4)} ${p.cur}` : ''}` : '';
    };
    t.onclick = e => {
      const sd = e.target.dataset.side; if (sd) { side = sd; drawTicket(); return; }
      const f = e.target.dataset.f; if (f) {
        if (side === 'buy') { $('#amt', t).value = Math.floor(p.cash * f / (1 + fee()) * 100) / 100; upd('a'); }
        else if (pos) { $('#qty', t).value = +(pos.q * f).toFixed(6); upd('q'); }
      }
    };
    $('#otype', t).onchange = e => { otype = e.target.value; $('#pxw', t).hidden = otype === 'market'; upd('a'); };
    $('#qty', t).oninput = () => upd('q'); $('#amt', t).oninput = () => upd('a'); $('#opx', t).oninput = () => upd('a');
    $('#send', t).onclick = async () => {
      const q = +$('#qty', t).value, note = $('#note', t).value.trim();
      if (!(q > 0)) return toast('Adet veya tutar gir', 'err');
      try {
        if (otype === 'market') {
          const filled = await marketOrder(p, sym, side, { qty: q, note });
          toast(`${side === 'buy' ? 'Alındı' : 'Satıldı'}: ${num(filled, 4)} ${esc(sym)} @ ${px(last)}`, 'ok');
          if (side === 'buy') {
            const slp = +$('#slp', t).value, tpp = +$('#tpp', t).value, oco = (slp && tpp) ? Math.random().toString(36).slice(2) : null;
            const pp = p.pos[sym]?.avgPx || last;
            if (slp > 0) placeOrder(p, { sym, side: 'sell', type: 'stop', px: +(pp * (1 - slp / 100)).toPrecision(6), qty: filled, label: 'zarar kes', attached: true, oco });
            if (tpp > 0) placeOrder(p, { sym, side: 'sell', type: 'limit', px: +(pp * (1 + tpp / 100)).toPrecision(6), qty: filled, label: 'kâr al', attached: true, oco });
          }
        } else {
          const opx = +$('#opx', t).value;
          if (!(opx > 0)) return toast('Emir fiyatı gir', 'err');
          if (side === 'sell' && !(pos?.q > 0)) return toast('Satılacak pozisyon yok', 'err');
          if (side === 'buy' && q * opx * fx * (1 + fee()) > p.cash) return toast('Yetersiz bakiye', 'err');
          // mantık kontrolü
          if (otype === 'limit' && side === 'buy' && opx > last) toast('Not: Alış limiti güncel fiyatın üstünde — hemen gerçekleşebilir.');
          if (otype === 'stop' && side === 'sell' && opx > last) toast('Not: Satış stopu güncel fiyatın üstünde — hemen tetiklenebilir.');
          placeOrder(p, { sym, side, type: otype, px: opx, qty: q, note });
          toast(`${otype === 'limit' ? 'Limit' : 'Stop'} emir kaydedildi`, 'ok');
          await tick({ quiet: true });
        }
        drawTicket(); drawBottom(); drawChart();
      } catch (e) { toast(esc(e.message), 'err'); }
    };
  }

  function drawInfo() {
    const b = data.bars, c = I.closes(b), i = b.length - 1;
    const r = I.rsi(c)[i], s50 = I.sma(c, 50)[i], s200 = I.sma(c, 200)[i], m = I.macd(c), a = I.atr(b)[i], ad = I.adx(b).adx[i], hv = I.hvol(c, 20, ppyOf(sym))[i];
    const ch = n => b.length > n ? c[i] / c[i - n] - 1 : NaN;
    const row = (k, v, h) => `<div class="row" style="padding:3px 0;border-bottom:1px solid var(--b)"><span class="m">${k}</span>${h ? hint(h) : ''}<span class="sp"></span>${v}</div>`;
    $('#info', el).innerHTML = `<h4>Teknik özet</h4>
      ${row('RSI (14)', `<b class="${r > 70 ? 'dn' : r < 30 ? 'up' : ''}">${num(r, 1)}</b> ${r > 70 ? '<span class="pill r">aşırı alım</span>' : r < 30 ? '<span class="pill g">aşırı satım</span>' : ''}`, '70 üstü aşırı alım, 30 altı aşırı satım kabul edilir.')}
      ${row('Fiyat / SMA50', `<span class="${cls(c[i] - s50)}">${c[i] > s50 ? 'üstünde' : 'altında'} (${pct(c[i] / s50 - 1)})</span>`)}
      ${row('Fiyat / SMA200', `<span class="${cls(c[i] - s200)}">${isNaN(s200) ? '—' : c[i] > s200 ? 'üstünde' : 'altında'} (${pct(c[i] / s200 - 1)})</span>`, 'Uzun vadeli trendin en yaygın ölçüsü.')}
      ${row('MACD', `<span class="${cls(m.hist[i])}">${m.hist[i] > 0 ? 'pozitif momentum' : 'negatif momentum'}</span>`)}
      ${row('ADX', `${num(ad, 0)} ${ad > 25 ? '<span class="pill a">güçlü trend</span>' : '<span class="pill">zayıf/yatay</span>'}`, '25 üstü güçlü trend, 20 altı trendsiz piyasa.')}
      ${row('ATR (14)', `${px(a)} (${pct(a / c[i], 1, false)})`, 'Ortalama günlük fiyat aralığı. Stop mesafesi belirlemede kullanılır.')}
      ${row('Volatilite (yıllık)', `${num(hv, 0)}%`)}
      ${row('1 hafta / 1 ay', `<span class="${cls(ch(5))}">${pct(ch(5))}</span> / <span class="${cls(ch(21))}">${pct(ch(21))}</span>`)}
      ${row('3 ay / 1 yıl', `<span class="${cls(ch(63))}">${pct(ch(63))}</span> / <span class="${cls(ch(252))}">${pct(ch(252))}</span>`)}
      <div class="xs m2 mt">Bu özet öğrenme amaçlıdır, al/sat tavsiyesi değildir.</div>`;
  }

  // ---------- alt sekmeler ----------
  let btab = 'pos';
  $('#btabs', el).onclick = e => { const k = e.target.dataset.k; if (!k) return; btab = k; $$('#btabs button', el).forEach(x => x.classList.toggle('on', x === e.target)); drawBottom(); };
  function drawBottom() {
    const p = active(), box = $('#bt', el);
    if (btab === 'pos') {
      const v = valuation(p);
      box.innerHTML = v.rows.length ? `<div class="tbl"><table><tr><th>Sembol</th><th>Adet</th><th>Ort. maliyet</th><th>Son fiyat</th><th>Günlük</th><th>Değer (${p.cur})</th><th>K/Z</th><th>K/Z %</th><th></th></tr>
        ${v.rows.map(r => `<tr class="click" data-s="${esc(r.sym)}"><td><b>${esc(r.sym)}</b></td><td>${num(r.q, r.q < 10 ? 4 : 0)}</td><td>${px(r.avgPx)}</td><td>${px(r.px)}</td><td class="${cls(r.chg)}">${pct(r.chg)}</td><td>${fmt(r.value, p.cur)}</td><td class="${cls(r.pnl)}">${fmt(r.pnl, p.cur)}</td><td class="${cls(r.ret)}">${pct(r.ret)}</td><td><button class="btn r sm" data-close="${esc(r.sym)}">Kapat</button></td></tr>`).join('')}</table></div>` : '<div class="empty">Açık pozisyon yok. Sağdaki panelden ilk alımını yap!</div>';
    } else if (btab === 'ord') {
      box.innerHTML = p.orders.length ? `<div class="tbl"><table><tr><th>Sembol</th><th>Yön</th><th>Tip</th><th>Fiyat</th><th>Adet</th><th>Tarih</th><th></th></tr>
        ${p.orders.map(o => `<tr><td><b>${esc(o.sym)}</b></td><td class="${o.side === 'buy' ? 'up' : 'dn'}">${o.side === 'buy' ? 'ALIŞ' : 'SATIŞ'}</td><td>${esc(o.label || o.type)}</td><td>${px(o.px)}</td><td>${num(o.qty, 4)}</td><td>${dateTime(o.ts)}</td><td><button class="btn ghost sm" data-cancel="${o.id}">İptal</button></td></tr>`).join('')}</table></div>` : '<div class="empty">Bekleyen emir yok.</div>';
    } else if (btab === 'log') {
      const L = [...p.log].reverse().slice(0, 200);
      box.innerHTML = L.length ? `<div class="tbl h"><table><tr><th>Tarih</th><th>Sembol</th><th>Yön</th><th>Adet</th><th>Fiyat</th><th>Komisyon</th><th>K/Z</th><th class="l">Neden / Not</th></tr>
        ${L.map(x => `<tr><td>${dateTime(x.t)}</td><td>${esc(x.sym)}</td><td class="${x.side === 'buy' ? 'up' : 'dn'}">${x.side === 'buy' ? 'ALIŞ' : 'SATIŞ'}</td><td>${num(x.q, 4)}</td><td>${px(x.px)}</td><td>${fmt(x.fee, p.cur)}</td><td class="${cls(x.pnl)}">${x.pnl != null ? fmt(x.pnl, p.cur) + ' (' + pct(x.ret) + ')' : ''}</td><td class="l">${esc(x.reason !== 'manuel' ? x.reason : '')} ${esc(x.note || '')}</td></tr>`).join('')}</table></div>` : '<div class="empty">Henüz işlem yok.</div>';
    } else if (btab === 'sig') {
      const rows = allStrategies().map(st => { try { const s = currentSignal(data.bars, st, defaults(st), { ppy: ppyOf(sym) }); return { st, ...s }; } catch { return null; } }).filter(Boolean);
      const longs = rows.filter(r => r.state > 0).length;
      box.innerHTML = `<div class="note mb">${rows.length} stratejinin <b>${longs}</b> tanesi şu an "pozisyonda kal" diyor, <b>${rows.length - longs}</b> tanesi "nakitte bekle". Bu bir tavsiye değil; stratejilerin varsayılan ayarlarla son kapanışa göre durumudur. Hangisinin bu varlıkta tarihsel olarak işe yaradığını <a href="#/karsilastir">Karşılaştırma</a> sayfasında görebilirsin.</div>
        <div class="tbl"><table><tr><th>Strateji</th><th>Tür</th><th>Durum</th><th>Ne zamandan beri</th><th></th></tr>${rows.map(r => `<tr><td>${esc(r.st.name)}</td><td class="m">${esc(r.st.cat)}</td><td>${r.state > 0 ? `<span class="pill g">POZİSYONDA${r.state < 1 ? ' %' + Math.round(r.state * 100) : ''}</span>` : '<span class="pill">NAKİT</span>'}</td><td>${r.since ? new Date(r.since).toLocaleDateString('tr-TR') : '—'}</td><td><a href="#/lab/${encodeURIComponent(sym)}/${r.st.id}">Test et</a></td></tr>`).join('')}</table></div>`;
    }
    box.onclick = async e => {
      const s = e.target.dataset.close, c = e.target.dataset.cancel;
      if (s) { e.stopPropagation(); if (await confirmBox(`${esc(s)} pozisyonunun tamamı piyasa fiyatından satılsın mı?`)) { try { await marketOrder(p, s, 'sell', { note: 'pozisyon kapatıldı' }); toast('Pozisyon kapatıldı', 'ok'); drawBottom(); drawTicket(); } catch (er) { toast(esc(er.message), 'err'); } } return; }
      if (c) { cancelOrder(p, c); drawBottom(); drawChart(); return; }
      const tr = e.target.closest('tr[data-s]'); if (tr) location.hash = '#/islem/' + encodeURIComponent(tr.dataset.s);
    };
  }

  await loadFx();
  drawList();
  await loadChart();
}
