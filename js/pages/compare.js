// Strateji Karşılaştırma: birden çok strateji × birden çok varlık × piyasa koşulları
import { S } from '../store.js';
import { getBars, allSymbols, symInfo } from '../data.js';
import { allStrategies, defaults } from '../registry.js';
import { backtest, regimes, perRegime, ppyOf, REGIME_LABELS } from '../engine.js';
import { $, $$, esc, pct, num, cls, heat, hint } from '../ui.js';
import { METRICS } from './common.js';

const PRESETS = {
  'BIST büyükleri': ['THYAO.IS', 'ASELS.IS', 'GARAN.IS', 'AKBNK.IS', 'KCHOL.IS', 'EREGL.IS', 'TUPRS.IS', 'BIMAS.IS', 'SISE.IS', 'FROTO.IS'],
  'Endeksler': ['XU100.IS', 'XU030.IS', 'SPY', 'QQQ'],
  'ABD hisseleri': ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'GOOGL', 'META', 'TSLA', 'KO'],
  'Kripto': ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT'],
  'Emtia & döviz': ['GC=F', 'SI=F', 'BZ=F', 'USDTRY=X', 'EURUSD=X'],
  'Karışık': ['XU100.IS', 'THYAO.IS', 'GARAN.IS', 'SPY', 'AAPL', 'GC=F', 'BTCUSDT', 'USDTRY=X'],
};
const saved = JSON.parse(localStorage.getItem('bs-cmp') || '{}');
const cfg = { syms: PRESETS['Karışık'], strats: null, from: (new Date().getFullYear() - 5) + '-01-01', metric: 'sharpe', ...saved };

export async function render(el) {
  const strats = allStrategies();
  cfg.strats ||= strats.filter(s => !s.custom).map(s => s.id);
  let results = null;
  el.innerHTML = `
  <div class="card">
    <p class="m mt0">Burada stratejileri aynı anda birçok varlıkta ve farklı piyasa koşullarında yarıştırırsın. Amaç tek bir "en iyi strateji" bulmak değil: <b>hangi stratejinin hangi koşulda ve hangi varlık türünde işe yaradığını</b> görmek.</p>
    <div class="grid g2">
      <div><h4>Varlıklar <span class="m xs" id="symc"></span></h4>
        <div class="row mb">${Object.keys(PRESETS).map(k => `<button class="btn ghost sm" data-preset="${esc(k)}">${esc(k)}</button>`).join('')}</div>
        <div id="syms" style="max-height:180px;overflow:auto;columns:2;font-size:13px">${allSymbols().map(s => `<label class="ck" style="display:flex"><input type="checkbox" value="${esc(s.s)}" ${cfg.syms.includes(s.s) ? 'checked' : ''}> ${esc(s.s.replace('.IS', ''))} <span class="m xs">${esc(s.n)}</span></label>`).join('')}</div></div>
      <div><h4>Stratejiler <span class="m xs" id="stc"></span></h4>
        <div class="row mb"><button class="btn ghost sm" data-all="1">Tümü</button><button class="btn ghost sm" data-all="0">Hiçbiri</button></div>
        <div id="strats" style="max-height:180px;overflow:auto;columns:2;font-size:13px">${strats.map(s => `<label class="ck" style="display:flex"><input type="checkbox" value="${esc(s.id)}" ${cfg.strats.includes(s.id) ? 'checked' : ''}> ${esc(s.name)}</label>`).join('')}</div></div>
    </div>
    <div class="row mt"><label class="f">Başlangıç<input type="date" id="from" value="${cfg.from}"></label><label class="f">Bitiş<input type="date" id="to" value="${cfg.to || ''}"></label>
      <label class="f">Isı haritası metriği<select id="metric">${['sharpe', 'total', 'cagr', 'mdd', 'calmar', 'winRate', 'pf', 'trades', 'exposure'].map(k => `<option value="${k}" ${cfg.metric === k ? 'selected' : ''}>${METRICS[k].l}</option>`).join('')}</select></label>
      <span class="sp"></span><span class="xs m">Varsayılan parametreler, komisyon %${S.settings.fee}</span><button class="btn lg" id="run">▶ Karşılaştır</button></div>
  </div>
  <div id="out"></div>`;
  const counts = () => { $('#symc', el).textContent = `(${$$('#syms input:checked', el).length} seçili)`; $('#stc', el).textContent = `(${$$('#strats input:checked', el).length} seçili)`; };
  counts();
  el.addEventListener('change', counts);
  el.querySelectorAll('[data-preset]').forEach(b => b.onclick = () => { const set = PRESETS[b.dataset.preset]; $$('#syms input', el).forEach(i => i.checked = set.includes(i.value)); counts(); });
  el.querySelectorAll('[data-all]').forEach(b => b.onclick = () => { $$('#strats input', el).forEach(i => i.checked = b.dataset.all === '1'); counts(); });
  $('#metric', el).onchange = e => { cfg.metric = e.target.value; save(); if (results) draw(); };
  const save = () => localStorage.setItem('bs-cmp', JSON.stringify(cfg));

  $('#run', el).onclick = async () => {
    cfg.syms = $$('#syms input:checked', el).map(i => i.value);
    cfg.strats = $$('#strats input:checked', el).map(i => i.value);
    cfg.from = $('#from', el).value; cfg.to = $('#to', el).value; save();
    if (!cfg.syms.length || !cfg.strats.length) return;
    const out = $('#out', el), total = cfg.syms.length * cfg.strats.length;
    out.innerHTML = `<div class="card"><div class="loading" id="prog">Hazırlanıyor…</div><div class="prog"><i id="bar" style="width:0"></i></div></div>`;
    results = { cells: {}, reg: {}, syms: [], strats: cfg.strats.map(id => strats.find(s => s.id === id)).filter(Boolean) };
    let done = 0;
    for (const sym of cfg.syms) {
      let bars; try { bars = (await getBars(sym)).bars; } catch { done += cfg.strats.length; continue; }
      results.syms.push(sym);
      const reg = regimes(bars, ppyOf(sym));
      for (const s of results.strats) {
        try {
          const r = backtest(bars, s, defaults(s), { from: cfg.from, to: cfg.to, fee: S.settings.fee, slip: S.settings.slip, ppy: ppyOf(sym) });
          results.cells[s.id + '|' + sym] = r.metrics;
          results.reg[s.id + '|' + sym] = perRegime(r, bars, reg);
        } catch (e) { console.warn(s.id, sym, e); }
        done++;
        if (done % 6 === 0) { $('#prog', el).textContent = `${done} / ${total} test (${sym})`; $('#bar', el).style.width = (done / total * 100) + '%'; await new Promise(r => setTimeout(r)); }
      }
    }
    draw();
  };

  function draw() {
    const { cells, reg, syms, strats: ss } = results, mk = cfg.metric, M = METRICS[mk];
    const vals = Object.values(cells).map(m => m[mk]).filter(isFinite);
    const sorted = [...vals].sort((a, b) => a - b), med = sorted[Math.floor(sorted.length / 2)] || 0;
    const scale = Math.max(...vals.map(v => Math.abs(v - (mk === 'trades' || mk === 'exposure' ? med : 0)))) || 1;
    // strateji özetleri
    const sum = ss.map(s => {
      const ms = syms.map(y => cells[s.id + '|' + y]).filter(Boolean);
      const avg = k => ms.reduce((a, m) => a + (isFinite(m[k]) ? m[k] : 0), 0) / (ms.length || 1);
      return { s, n: ms.length, total: avg('total'), cagr: avg('cagr'), sharpe: avg('sharpe'), mdd: avg('mdd'), trades: avg('trades'), winRate: avg('winRate'), beatBH: ms.filter(m => m.total > m.bhTotal).length / (ms.length || 1), beatRisk: ms.filter(m => m.mdd > m.bhMdd).length / (ms.length || 1) };
    }).sort((a, b) => b.sharpe - a.sharpe);
    // rejim ortalamaları
    const regAvg = {};
    for (const s of ss) {
      regAvg[s.id] = {};
      for (const L of REGIME_LABELS) {
        const xs = syms.map(y => reg[s.id + '|' + y]?.[L]).filter(o => o && o.days > 20);
        regAvg[s.id][L] = xs.length ? { sAnn: xs.reduce((a, o) => a + o.sAnn, 0) / xs.length, edge: xs.reduce((a, o) => a + o.edge, 0) / xs.length, n: xs.length } : null;
      }
    }
    const bestIn = L => ss.filter(s => regAvg[s.id][L]).sort((a, b) => regAvg[b.id][L].sAnn - regAvg[a.id][L].sAnn);
    const cats = [...new Set(ss.map(s => s.cat))];
    const catReg = cats.map(c => ({ c, v: Object.fromEntries(REGIME_LABELS.map(L => { const xs = ss.filter(s => s.cat === c && regAvg[s.id][L]).map(s => regAvg[s.id][L].sAnn); return [L, xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null]; })) }));

    $('#out', el).innerHTML = `
    <div class="card"><h3>🏆 Genel sıralama (${syms.length} varlık ortalaması, Sharpe'a göre)</h3>
      <div class="tbl"><table><tr><th>#</th><th>Strateji</th><th>Tür</th><th>Ort. getiri</th><th>Ort. CAGR</th><th>Ort. Sharpe</th><th>Ort. maks. düşüş</th><th>Ort. işlem</th><th>Al-tut'u geçti ${hint('Toplam getiride al-ve-tut\'u geçtiği varlıkların oranı')}</th><th>Daha az düşüş ${hint('Al-ve-tut\'tan daha küçük maksimum düşüş yaşattığı varlıkların oranı')}</th></tr>
      ${sum.map((r, i) => `<tr><td>${i + 1}</td><td><a href="#/rehber/${r.s.id}">${esc(r.s.name)}</a></td><td class="m">${esc(r.s.cat)}</td><td class="${cls(r.total)}">${pct(r.total, 0)}</td><td class="${cls(r.cagr)}">${pct(r.cagr)}</td><td class="b">${num(r.sharpe, 2)}</td><td class="dn">${pct(r.mdd, 0)}</td><td>${num(r.trades, 0)}</td><td style="background:${heat(r.beatBH - 0.5, 0.5)}">${pct(r.beatBH, 0, false)}</td><td style="background:${heat(r.beatRisk - 0.5, 0.5)}">${pct(r.beatRisk, 0, false)}</td></tr>`).join('')}</table></div></div>

    <div class="card"><h3>🌦️ Hangi koşulda hangi strateji? <span class="m sm">(yıllıklandırılmış getiri, varlık ortalaması)</span></h3>
      <p class="sm m">Her strateji, her varlıkta günlerin piyasa koşuluna göre ayrıştırıldı (Boğa/Yatay/Ayı = 200 günlük ortalamaya göre trend; Oynaklık = son 20 günün oynaklığı son 1 yılın ortalamasına göre). Hücre rengi stratejinin o koşulda al-ve-tut'a göre <b>farkını</b> gösterir.</p>
      <div class="tbl"><table class="heat"><tr><th>Strateji</th>${REGIME_LABELS.map(L => `<th class="c">${L}</th>`).join('')}</tr>
      ${ss.map(s => `<tr><td>${esc(s.name)}</td>${REGIME_LABELS.map(L => { const o = regAvg[s.id][L]; return `<td style="background:${heat(o?.edge, 0.4)}" title="Al-tut'a göre fark: ${o ? pct(o.edge) : '—'}">${o ? pct(o.sAnn, 0) : '—'}</td>`; }).join('')}</tr>`).join('')}</table></div>
      <div class="grid g3 mt">${REGIME_LABELS.map(L => { const b = bestIn(L).slice(0, 3); return `<div class="kpi"><div class="l">${L} piyasada en iyi</div>${b.map((s, i) => `<div class="${i ? 'sm m' : 'b'}">${i + 1}. ${esc(s.name)} <span class="${cls(regAvg[s.id][L].sAnn)}">${pct(regAvg[s.id][L].sAnn, 0)}</span></div>`).join('') || '—'}</div>`; }).join('')}</div>
      <h4 class="mt">Strateji türlerine göre</h4>
      <div class="tbl"><table class="heat"><tr><th>Tür</th>${REGIME_LABELS.map(L => `<th class="c">${L}</th>`).join('')}</tr>${catReg.map(r => `<tr><td>${esc(r.c)}</td>${REGIME_LABELS.map(L => `<td style="background:${heat(r.v[L], 0.6)}">${r.v[L] == null ? '—' : pct(r.v[L], 0)}</td>`).join('')}</tr>`).join('')}</table></div>
      <div class="note mt">${insights(catReg, sum)}</div>
    </div>

    <div class="card"><h3>🔥 Isı haritası: ${M.l} ${hint(M.h)}</h3>
      <div class="tbl"><table class="heat"><tr><th>Strateji \\ Varlık</th>${syms.map(y => `<th class="c" title="${esc(symInfo(y).n)}">${esc(y.replace('.IS', '').replace('USDT', ''))}</th>`).join('')}</tr>
      ${ss.map(s => `<tr><td>${esc(s.name)}</td>${syms.map(y => { const m = cells[s.id + '|' + y]; const v = m?.[mk]; const hv = mk === 'mdd' ? v - (m?.bhMdd ?? 0) : mk === 'total' ? v - m?.bhTotal : mk === 'trades' || mk === 'exposure' || mk === 'winRate' ? v - med : v; return `<td style="background:${heat(hv, mk === 'sharpe' || mk === 'calmar' || mk === 'pf' ? 1.5 : scale)}"><a href="#/lab/${encodeURIComponent(y)}/${s.id}" style="color:inherit">${m ? M.f(v) : '—'}</a></td>`; }).join('')}</tr>`).join('')}</table></div>
      <div class="xs m mt">${mk === 'total' || mk === 'mdd' ? 'Renk: al-ve-tut\'a göre fark.' : ''} Hücreye tıklayarak o testi detaylı aç.</div>
    </div>`;
  }
}

function insights(catReg, sum) {
  const t = [];
  const g = (c, L) => catReg.find(r => r.c === c)?.v[L];
  const tr = 'Trend takibi', mr = 'Ortalamaya dönüş';
  if (g(tr, 'Boğa') != null && g(mr, 'Boğa') != null) t.push(`Boğa piyasasında trend stratejileri ortalama <b>${pct(g(tr, 'Boğa'), 0)}</b>, ortalamaya dönüş stratejileri <b>${pct(g(mr, 'Boğa'), 0)}</b> yıllık getiri üretti.`);
  if (g(tr, 'Ayı') != null && g(mr, 'Ayı') != null) t.push(`Ayı piyasasında trend stratejileri <b>${pct(g(tr, 'Ayı'), 0)}</b>, ortalamaya dönüş <b>${pct(g(mr, 'Ayı'), 0)}</b>. ${g(tr, 'Ayı') > g(mr, 'Ayı') ? 'Trend takipçileri düşüşte nakde geçerek korunuyor.' : 'Ortalamaya dönüş stratejileri sert düşüş sonrası tepki yükselişlerini yakalamış.'}`);
  if (g(tr, 'Yatay') != null && g(mr, 'Yatay') != null) t.push(`Yatay piyasada ${g(mr, 'Yatay') > g(tr, 'Yatay') ? 'ortalamaya dönüş stratejileri daha başarılı — beklenen durum: fiyat bir bantta gidip gelirken "ucuzdan al, pahalıdan sat" çalışır.' : 'trend stratejileri bile ortalamaya dönüşten iyi — bu varlıklarda "yatay" dönemler bile yönlü hareketler içeriyor.'}`);
  if (g(tr, 'Yüksek oynaklık') != null) t.push(`Yüksek oynaklık dönemlerinde en iyi tür: <b>${[...catReg].filter(r => r.v['Yüksek oynaklık'] != null).sort((a, b) => b.v['Yüksek oynaklık'] - a.v['Yüksek oynaklık'])[0]?.c}</b>.`);
  const bh = sum.find(r => r.s.id === 'bh');
  if (bh) { const better = sum.filter(r => r.sharpe > bh.sharpe).length; t.push(`Risk-ayarlı getiride (Sharpe) ${sum.length - 1} stratejiden <b>${better}</b> tanesi al-ve-tut'u ortalamada geçti.`); }
  t.push('Unutma: geçmiş performans geleceği garanti etmez. Bir stratejinin farklı dönemlerde ve varlıklarda tutarlı olması, tek bir yerde çok kazandırmasından daha önemlidir.');
  return t.join(' ');
}
