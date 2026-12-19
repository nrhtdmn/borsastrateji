// Parametre optimizasyonu: ızgara arama, ısı haritası, örneklem içi / dışı karşılaştırma
import { S } from '../store.js';
import { getBars } from '../data.js';
import { allStrategies, getStrategy, defaults } from '../registry.js';
import { optimize, backtest, ppyOf } from '../engine.js';
import { $, esc, pct, num, cls, heat, hint } from '../ui.js';
import { symbolOptions, strategyOptions, METRICS } from './common.js';

export async function render(el, [symArg, stratArg]) {
  const cfg = { sym: symArg || 'THYAO.IS', strat: stratArg && getStrategy(stratArg)?.params.length ? stratArg : 'smaCross', from: (new Date().getFullYear() - 8) + '-01-01', split: 70, metric: 'sharpe' };
  el.innerHTML = `
  <div class="card">
    <p class="m mt0">Bir stratejinin iki parametresini birlikte değiştirip tüm kombinasyonları dener. Veri ikiye bölünür: <b>örneklem içi</b> (parametrelerin seçildiği geçmiş) ve <b>örneklem dışı</b> (hiç görülmemiş sonraki dönem). En iyi parametreler örneklem dışında da iyiyse strateji <b>sağlamdır</b>; çökerse <b>aşırı uyum (overfitting)</b> vardır.</p>
    <div class="row">
      <label class="f">Varlık<select id="sym">${symbolOptions(cfg.sym)}</select></label>
      <label class="f">Strateji<select id="strat">${strategyOptions(cfg.strat)}</select></label>
      <label class="f">Başlangıç<input type="date" id="from" value="${cfg.from}"></label>
      <label class="f">Örneklem içi oranı %<input type="number" id="split" min="40" max="90" value="${cfg.split}" style="width:80px"></label>
      <label class="f">Hedef metrik<select id="metric">${['sharpe', 'total', 'cagr', 'calmar', 'pf', 'mdd'].map(k => `<option value="${k}">${METRICS[k].l}</option>`).join('')}</select></label>
    </div>
    <div class="row mt" id="axes"></div>
    <div class="row mt"><span class="sp"></span><span class="xs m" id="cnt"></span><button class="btn lg" id="run">▶ Optimize et</button></div>
  </div><div id="out"></div>`;

  function drawAxes() {
    const s = getStrategy(cfg.strat);
    if (!s.params.length) { $('#axes', el).innerHTML = '<div class="note warn">Bu stratejinin ayarlanabilir parametresi yok.</div>'; return; }
    const ax = (n, p) => `<div class="card tight" style="margin:0"><b>${n}. parametre</b><div class="row mt"><select data-ax="${n}">${s.params.map(x => `<option value="${x.k}" ${x.k === p?.k ? 'selected' : ''}>${esc(x.label)}</option>`).join('')}${n === 2 ? '<option value="">— yok (tek boyut) —</option>' : ''}</select>
      <label class="f">En az<input type="number" step="any" data-min="${n}" value="${p?.min ?? ''}" style="width:80px"></label><label class="f">En çok<input type="number" step="any" data-max="${n}" value="${p?.max ?? ''}" style="width:80px"></label><label class="f">Adım<input type="number" step="any" data-step="${n}" value="${p ? autoStep(p) : ''}" style="width:80px"></label></div></div>`;
    $('#axes', el).innerHTML = ax(1, s.params[0]) + (s.params[1] ? ax(2, s.params[1]) : '');
    el.querySelectorAll('[data-ax]').forEach(sel => sel.onchange = () => { const p = s.params.find(x => x.k === sel.value), n = sel.dataset.ax; el.querySelector(`[data-min="${n}"]`).value = p?.min ?? ''; el.querySelector(`[data-max="${n}"]`).value = p?.max ?? ''; el.querySelector(`[data-step="${n}"]`).value = p ? autoStep(p) : ''; count(); });
    el.querySelectorAll('#axes input').forEach(i => i.oninput = count);
    count();
  }
  const autoStep = p => { const r = (p.max - p.min) / 10; const st = Math.max(p.step, +(Math.round(r / p.step) * p.step).toFixed(4)); return st; };
  const axis = n => { const sel = el.querySelector(`[data-ax="${n}"]`); if (!sel || !sel.value) return null; return { k: sel.value, min: +el.querySelector(`[data-min="${n}"]`).value, max: +el.querySelector(`[data-max="${n}"]`).value, step: +el.querySelector(`[data-step="${n}"]`).value || 1 }; };
  function count() { const a = axis(1), b = axis(2); const n = x => x ? Math.floor((x.max - x.min) / x.step + 1e-9) + 1 : 1; const t = n(a) * n(b); $('#cnt', el).textContent = `${t} kombinasyon × 2 test`; $('#run', el).disabled = t > 900 || t < 1; if (t > 900) $('#cnt', el).textContent += ' — çok fazla (en çok 900), adımı büyüt'; }

  $('#strat', el).onchange = e => { cfg.strat = e.target.value; drawAxes(); };
  $('#sym', el).onchange = e => cfg.sym = e.target.value;
  $('#run', el).onclick = async () => {
    cfg.from = $('#from', el).value; cfg.split = +$('#split', el).value; cfg.metric = $('#metric', el).value;
    const s = getStrategy(cfg.strat), a = axis(1), b = axis(2), out = $('#out', el);
    if (!a) return;
    out.innerHTML = '<div class="card loading">Hesaplanıyor… (yüzlerce backtest)</div>';
    await new Promise(r => setTimeout(r, 30));
    let bars; try { bars = (await getBars(cfg.sym)).bars; } catch (e) { out.innerHTML = `<div class="card note bad">${esc(e.message)}</div>`; return; }
    const t0 = performance.now();
    const r = optimize(bars, s, defaults(s), a, b, { from: cfg.from, fee: S.settings.fee, slip: S.settings.slip, ppy: ppyOf(cfg.sym) }, cfg.split / 100, cfg.metric);
    const ms = performance.now() - t0;
    const flat = r.grid.flat(), inv = cfg.metric === 'mdd';
    const score = c => inv ? c.ins.mdd : c.v;
    const best = flat.reduce((x, c) => (isFinite(score(c)) && score(c) > score(x) ? c : x), flat[0]);
    const vals = flat.map(c => c.v).filter(isFinite), mean = vals.reduce((x, y) => x + y, 0) / vals.length;
    const def = defaults(s);
    const defCell = { oos: backtest(bars, s, def, { from: r.cut, fee: S.settings.fee, slip: S.settings.slip, ppy: ppyOf(cfg.sym) }).metrics };
    const M = METRICS[cfg.metric], sc = Math.max(...vals.map(v => Math.abs(v - mean))) || 1;
    const oosRank = [...flat].sort((x, y) => (y.oos[cfg.metric] ?? -1e9) - (x.oos[cfg.metric] ?? -1e9)).indexOf(best) + 1;
    const degr = best.oos[cfg.metric] / best.ins[cfg.metric];
    const posShare = flat.filter(c => c.ins.total > 0).length / flat.length;
    const pLabel = k => s.params.find(x => x.k === k)?.label || k;
    const tbl = (key, title) => `<h4>${title}</h4><div class="tbl"><table class="heat"><tr><th>${b ? esc(pLabel(b.k)) + ' \\ ' : ''}${esc(pLabel(a.k))}</th>${r.A.map(x => `<th class="c">${x}</th>`).join('')}</tr>
      ${r.grid.map(row => `<tr><td class="b">${row[0].b ?? ''}</td>${row.map(c => { const v = c[key][cfg.metric]; return `<td style="background:${heat(v - mean, sc)};${c === best ? 'outline:2px solid #fff' : ''}" title="Getiri ${pct(c[key].total)} · Sharpe ${num(c[key].sharpe, 2)} · Düşüş ${pct(c[key].mdd)} · ${c[key].trades} işlem">${M.f(v)}</td>`; }).join('')}</tr>`).join('')}</table></div>`;
    out.innerHTML = `
      <div class="card"><div class="kpis">
        <div class="kpi"><div class="l">En iyi parametreler (örneklem içi)</div><div class="v" style="font-size:17px">${esc(pLabel(a.k))}=${best.a}${b ? `, ${esc(pLabel(b.k))}=${best.b}` : ''}</div><div class="s">${M.l}: ${M.f(best.ins[cfg.metric])}</div></div>
        <div class="kpi"><div class="l">Aynı parametreler örneklem dışında</div><div class="v ${cls(best.oos.total)}">${M.f(best.oos[cfg.metric])}</div><div class="s">Getiri ${pct(best.oos.total)} · ${best.oos.trades} işlem · Al-tut ${pct(best.oos.bhTotal)}</div></div>
        <div class="kpi"><div class="l">Varsayılan parametreler (${esc(Object.values(def).join('/'))}) dışarıda</div><div class="v">${defCell ? M.f(defCell.oos[cfg.metric]) : '—'}</div><div class="s">${defCell ? 'Getiri ' + pct(defCell.oos.total) : 'ızgarada yok'}</div></div>
        <div class="kpi"><div class="l">En iyinin örneklem dışı sırası</div><div class="v">${oosRank} / ${flat.length}</div><div class="s">${num(ms / 1000, 1)} sn · bölünme: ${r.cut}</div></div>
      </div>
      <div class="note ${degr > 0.6 && best.oos.total > 0 ? 'ok' : degr > 0.2 ? 'warn' : 'bad'}">
        ${degr > 0.6 && best.oos.total > 0 ? `✅ <b>Sağlam görünüyor.</b> En iyi parametreler örneklem dışında da performansının önemli kısmını korudu.` : degr > 0.2 ? `⚠️ <b>Kısmi bozulma.</b> Örneklem dışında performans belirgin düştü. Muhtemelen bir miktar aşırı uyum var.` : `❌ <b>Aşırı uyum (overfitting) şüphesi.</b> Geçmişte en iyi görünen parametreler yeni veride çöktü. Bu, "geçmişe göre ayarlanmış" ama geleceği tahmin etmeyen bir stratejinin klasik görüntüsüdür.`}
        Parametre kombinasyonlarının <b>${pct(posShare, 0, false)}</b> kadarı örneklem içinde kârlı. ${posShare > 0.7 ? 'Geniş bir parametre alanının kârlı olması iyi işarettir (strateji ayarlara aşırı duyarlı değil).' : 'Sadece dar bir alanın kârlı olması kırılganlık işaretidir.'}
        <br><b>İpucu:</b> Tek bir parlak hücre yerine, çevresi de iyi olan "plato" bölgelerden parametre seç.</div></div>
      <div class="card">${tbl('ins', `Örneklem içi (${r.cut} öncesi) — ${M.l}`)}<div class="mt"></div>${tbl('oos', `Örneklem dışı (${r.cut} sonrası) — ${M.l}`)}<div class="xs m mt">Beyaz çerçeve: örneklem içinde en iyi hücre. Hücrelerin üstüne gelerek ayrıntıları gör.</div></div>`;
  };
  drawAxes();
}
