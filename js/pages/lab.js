// Strateji Testi (Backtest) sayfası
import { S, save, addProfile } from '../store.js';
import { getBars, symInfo } from '../data.js';
import { allStrategies, getStrategy, defaults } from '../registry.js';
import { backtest, drawdown, regimes, perRegime, monteCarlo, ppyOf, REGIME_LABELS } from '../engine.js';
import { $, $$, esc, pct, num, cls, px, toast, makeChart, lineChart, date, histogram, heat, hint, modal } from '../ui.js';
import { symbolOptions, strategyOptions, kpi, METRICS, quickRanges } from './common.js';

const st0 = JSON.parse(localStorage.getItem('bs-lab') || '{}');
const cfg = { sym: 'THYAO.IS', strat: 'smaCross', params: {}, from: (new Date().getFullYear() - 5) + '-01-01', to: '', capital: 100000, size: 100, sl: 0, tp: 0, trail: 0, atrStop: 0, allowShort: false, ...st0 };

export async function render(el, [symArg, stratArg]) {
  if (symArg) cfg.sym = symArg;
  if (stratArg && getStrategy(stratArg)) { if (cfg.strat !== stratArg) cfg.params = {}; cfg.strat = stratArg; }
  let tab = 'eq', res = null, bars = null;
  el.innerHTML = `
  <div class="grid" style="grid-template-columns:minmax(260px,320px) minmax(0,1fr)" id="lay">
    <div>
      <div class="card">
        <h3>Test ayarları</h3>
        <div class="col">
          <label class="f">Varlık<select id="sym">${symbolOptions(cfg.sym)}</select></label>
          <label class="f">Strateji<select id="strat">${strategyOptions(cfg.strat)}</select></label>
          <div id="params" class="col"></div>
          <div class="row nw"><label class="f" style="flex:1">Başlangıç<input type="date" id="from" value="${cfg.from}"></label><label class="f" style="flex:1">Bitiş<input type="date" id="to" value="${cfg.to}"></label></div>
          <div class="row" id="qr">${quickRanges()}</div>
          <details><summary>Sermaye ve maliyetler</summary><div class="col">
            <label class="f">Başlangıç sermayesi<input type="number" id="capital" value="${cfg.capital}"></label>
            <label class="f">Pozisyon büyüklüğü (% sermaye) ${hint('Her sinyalde sermayenin yüzde kaçı kullanılsın. 100 = tamamı.')}<input type="number" id="size" min="1" max="100" value="${cfg.size}"></label>
            <div class="row nw"><label class="f" style="flex:1">Komisyon %<input type="number" step="0.01" id="fee" value="${S.settings.fee}"></label><label class="f" style="flex:1">Kayma % ${hint('Slippage: emrin beklenen fiyattan biraz kötü gerçekleşmesi.')}<input type="number" step="0.01" id="slip" value="${S.settings.slip}"></label></div>
          </div></details>
          <details ${cfg.sl || cfg.tp || cfg.trail || cfg.atrStop ? 'open' : ''}><summary>Risk yönetimi</summary><div class="col">
            <div class="row nw"><label class="f" style="flex:1">Zarar kes %<input type="number" step="0.5" min="0" id="sl" value="${cfg.sl}"></label><label class="f" style="flex:1">Kâr al %<input type="number" step="0.5" min="0" id="tp" value="${cfg.tp}"></label></div>
            <div class="row nw"><label class="f" style="flex:1">İz süren stop % ${hint('Trailing stop: pozisyon açıldıktan sonraki en yüksek fiyattan bu kadar düşerse sat.')}<input type="number" step="0.5" min="0" id="trail" value="${cfg.trail}"></label><label class="f" style="flex:1">ATR stop × ${hint('Giriş fiyatının ATR(14) × bu çarpan kadar altına stop koyar. Oynaklığa göre uyarlanır.')}<input type="number" step="0.5" min="0" id="atrStop" value="${cfg.atrStop}"></label></div>
            <div class="xs m">0 = kapalı. Stop ile çıkıldıktan sonra strateji yeni bir giriş sinyali verene kadar beklenir.</div>
          </div></details>
          <label class="ck"><input type="checkbox" id="allowShort" ${cfg.allowShort ? 'checked' : ''}> Açığa satışa izin ver ${hint('Strateji "sat" dediğinde sadece nakde geçmek yerine düşüşten kazanmak için açığa satış (short) yapar. -1 sinyali veren stratejiler ve kendi kodların için geçerlidir; çoğu hazır strateji sadece 1/0 üretir.')}</label>
          <button class="btn lg" id="run">▶ Testi çalıştır</button>
        </div>
      </div>
      <div class="card sm" id="explain"></div>
    </div>
    <div style="min-width:0">
      <div id="out"><div class="card empty">Ayarları seç ve testi çalıştır.</div></div>
    </div>
  </div>`;
  if (innerWidth < 900) $('#lay', el).style.gridTemplateColumns = '1fr';

  function drawParams() {
    const s = getStrategy(cfg.strat); if (!s) return;
    const p = { ...defaults(s), ...cfg.params }; cfg.params = p;
    $('#params', el).innerHTML = s.params.map(x => `<label class="f">${esc(x.label)} <span class="row nw"><input type="range" data-k="${x.k}" min="${x.min}" max="${x.max}" step="${x.step}" value="${p[x.k]}" style="flex:1"><input type="number" data-n="${x.k}" min="${x.min}" max="${x.max}" step="${x.step}" value="${p[x.k]}" style="width:76px"></span></label>`).join('') + (s.params.length ? `<button class="btn ghost sm" id="defp">Varsayılana dön</button>` : '');
    $$('#params input', el).forEach(i => i.oninput = () => { const k = i.dataset.k || i.dataset.n; cfg.params[k] = +i.value; $$(`#params [data-k="${k}"],#params [data-n="${k}"]`, el).forEach(o => { if (o !== i) o.value = i.value; }); schedule(); });
    const d = $('#defp', el); if (d) d.onclick = () => { cfg.params = {}; drawParams(); schedule(); };
    $('#explain', el).innerHTML = `<h3>${esc(s.name)} <span class="pill">${esc(s.cat)}</span></h3><p>${esc(s.short)}</p><p><b>Mantık:</b> ${esc(s.logic)}</p><p><b class="up">Ne zaman işe yarar:</b> ${esc(s.works)}</p><p><b class="dn">Ne zaman başarısız olur:</b> ${esc(s.fails)}</p>${s.tips ? `<p><b>İpucu:</b> ${esc(s.tips)}</p>` : ''}<a href="#/rehber/${s.id}">Strateji rehberinde aç →</a>`;
  }
  let timer; const schedule = () => { clearTimeout(timer); timer = setTimeout(run, 350); };
  const read = () => {
    for (const k of ['from', 'to']) cfg[k] = $('#' + k, el).value;
    for (const k of ['capital', 'size', 'sl', 'tp', 'trail', 'atrStop']) cfg[k] = +$('#' + k, el).value || 0;
    cfg.allowShort = $('#allowShort', el).checked;
    S.settings.fee = +$('#fee', el).value || 0; S.settings.slip = +$('#slip', el).value || 0; save();
    localStorage.setItem('bs-lab', JSON.stringify(cfg));
  };
  $('#sym', el).onchange = e => { cfg.sym = e.target.value; bars = null; history.replaceState(null, '', `#/lab/${encodeURIComponent(cfg.sym)}/${cfg.strat}`); run(); };
  $('#strat', el).onchange = e => { cfg.strat = e.target.value; cfg.params = {}; drawParams(); history.replaceState(null, '', `#/lab/${encodeURIComponent(cfg.sym)}/${cfg.strat}`); run(); };
  $('#qr', el).onclick = e => { if (e.target.dataset.from == null) return; $('#from', el).value = e.target.dataset.from; $('#to', el).value = ''; run(); };
  $('#run', el).onclick = run;
  $$('#lay input:not(#params input), #lay select:not(#sym):not(#strat)', el).forEach(i => i.addEventListener('change', schedule));

  async function run() {
    read();
    const out = $('#out', el);
    if (!bars || bars.sym !== cfg.sym) {
      out.innerHTML = '<div class="card loading">Gerçek fiyat verisi yükleniyor…</div>';
      try { const d = await getBars(cfg.sym); bars = d.bars; bars.sym = cfg.sym; bars.via = d.via; bars.cur = d.cur; } catch (e) { out.innerHTML = `<div class="card note bad">Veri alınamadı: ${esc(e.message)}</div>`; return; }
    }
    const s = getStrategy(cfg.strat);
    const t0 = performance.now();
    try { res = backtest(bars, s, cfg.params, { ...cfg, fee: S.settings.fee, slip: S.settings.slip, ppy: ppyOf(cfg.sym) }); }
    catch (e) { out.innerHTML = `<div class="card note bad">Strateji hatası: ${esc(e.message)}</div>`; return; }
    res.ms = performance.now() - t0;
    draw();
  }

  function verdict(m) {
    const notes = [];
    if (m.trades === 0 && !['bh', 'dca', 'volTarget'].includes(cfg.strat)) notes.push(['warn', 'Bu dönemde hiç işlem kapanmadı. Parametreleri veya dönemi değiştir.']);
    if (m.total > m.bhTotal && m.mdd > m.bhMdd) notes.push(['ok', `Strateji hem al-ve-tut'tan <b>daha çok kazandırdı</b> (${pct(m.total)} vs ${pct(m.bhTotal)}) hem de <b>daha az düşüş</b> yaşattı (${pct(m.mdd)} vs ${pct(m.bhMdd)}). Bu dönem için güçlü bir sonuç — ama başka dönem ve varlıklarda da test et.`]);
    else if (m.total > m.bhTotal) notes.push(['ok', `Strateji al-ve-tut'tan daha çok kazandırdı (${pct(m.total)} vs ${pct(m.bhTotal)}) ancak düşüşü daha derin (${pct(m.mdd)} vs ${pct(m.bhMdd)}).`]);
    else if (m.mdd > m.bhMdd + 0.05) notes.push(['', `Strateji al-ve-tut'tan daha az kazandırdı (${pct(m.total)} vs ${pct(m.bhTotal)}) ama riski belirgin şekilde azalttı (maks. düşüş ${pct(m.mdd)} vs ${pct(m.bhMdd)}). Bu bir <b>risk azaltma</b> stratejisi gibi çalışıyor.`]);
    else notes.push(['bad', `Strateji bu dönemde al-ve-tut'u geçemedi (${pct(m.total)} vs ${pct(m.bhTotal)}) ve riski de anlamlı şekilde azaltmadı.`]);
    if (m.trades > 0 && m.trades < 10) notes.push(['warn', `Sadece ${m.trades} işlem var. Bu kadar az örnekle sonuç istatistiksel olarak güvenilir değildir; şans payı yüksek.`]);
    if (m.fees > Math.abs(m.end - m.start) * 0.3 && m.fees > 0) notes.push(['warn', `Komisyon + kayma maliyeti toplamı ${num(m.fees, 0)} — kazancın önemli kısmını yiyor. Daha az işlem yapan ayarları dene.`]);
    if (m.sharpe > 1.5) notes.push(['ok', `Sharpe ${num(m.sharpe, 2)}: risk-ayarlı getiri çok iyi. (Aşırı optimize edilmiş olabilir mi? Optimizasyon sayfasında örneklem dışı test yap.)`]);
    return notes.map(([c, t]) => `<div class="note ${c} mb">${t}</div>`).join('');
  }

  function draw() {
    const m = res.metrics, s = getStrategy(cfg.strat), out = $('#out', el);
    const last = res.nextSignal != null ? res.nextSignal : null;
    out.innerHTML = `
      <div class="card tight"><div class="row"><b>${esc(cfg.sym)}</b><span class="m">${esc(symInfo(cfg.sym).n)}</span><span class="m">·</span><b>${esc(s.name)}</b><span class="pill">${date(res.equity[0].t)} – ${date(res.equity.at(-1).t)} (${num(m.years, 1)} yıl)</span><span class="pill">${esc(bars.via)}</span><span class="sp"></span>
      <button class="btn ghost sm" id="mkbot">🤖 Bu stratejiyle bot başlat</button><a class="btn ghost sm" href="#/optimizasyon/${encodeURIComponent(cfg.sym)}/${cfg.strat}">🎛️ Optimize et</a></div>
      ${last != null ? `<div class="note mt sm">📣 Son kapanışta yeni sinyal: <b>${last > 0 ? 'AL' : last < 0 ? 'AÇIĞA SAT' : 'SAT / NAKDE GEÇ'}</b> — bir sonraki açılışta uygulanacaktı.</div>` : `<div class="xs m mt">Strateji şu an: <b>${res.curTarget > 0 || res.open ? 'pozisyonda' : 'nakitte'}</b>. Hesaplama ${num(res.ms, 0)} ms.</div>`}</div>
      <div class="kpis">
        ${kpi('total', m.total, `Al-tut: <span class="${cls(m.bhTotal)}">${pct(m.bhTotal)}</span>`)}
        ${kpi('cagr', m.cagr, `Al-tut: ${pct(m.bhCagr)}`)}
        ${kpi('mdd', m.mdd, `Al-tut: ${pct(m.bhMdd)}`)}
        ${kpi('sharpe', m.sharpe, `Sortino: ${num(m.sortino, 2)}`)}
        ${kpi('trades', m.trades, `Ort. ${num(m.avgBars, 0)} gün`)}
        ${kpi('winRate', m.winRate, `Kâr faktörü: ${num(m.pf, 2)}`)}
        ${kpi('expectancy', m.expectancy, `En iyi ${pct(m.best, 0)} / en kötü ${pct(m.worst, 0)}`)}
        ${kpi('exposure', m.exposure, `Calmar: ${num(m.calmar, 2)}`)}
      </div>
      ${verdict(m)}
      <div class="card">
        <div class="tabs" id="tabs">${[['eq', 'Özsermaye eğrisi'], ['px', 'Fiyat & işlemler'], ['tr', 'İşlem listesi'], ['rg', 'Piyasa koşulları'], ['yr', 'Yıllık / aylık'], ['mc', 'Monte Carlo'], ['all', 'Tüm metrikler']].map(([k, l]) => `<button data-k="${k}" class="${tab === k ? 'on' : ''}">${l}</button>`).join('')}</div>
        <div id="tb"></div>
      </div>`;
    $('#tabs', out).onclick = e => { if (!e.target.dataset.k) return; tab = e.target.dataset.k; $$('#tabs button', out).forEach(b => b.classList.toggle('on', b === e.target)); drawTab(); };
    $('#mkbot', out).onclick = makeBot;
    drawTab();
  }

  function drawTab() {
    const box = $('#tb', el), m = res.metrics;
    if (tab === 'eq') {
      box.innerHTML = `<div class="chart" id="c1" style="height:340px"></div><h4 class="mt">Düşüş (drawdown) — zirveden ne kadar aşağıda?</h4><div class="chart s" id="c2" style="height:170px"></div>
        <div class="xs m mt">Mavi: strateji, gri kesikli: al-ve-tut. Aynı başlangıç sermayesiyle.</div>`;
      const c = lineChart($('#c1', box), [{ name: 'Al-tut', color: '#8b98ab', data: res.bh.map(p => ({ time: p.t, value: p.v })), dash: true, width: 1 }, { name: 'Strateji', color: '#4c7dff', data: res.equity.map(p => ({ time: p.t, value: p.v })) }]);
      const d = lineChart($('#c2', box), [{ name: 'Al-tut', color: '#8b98ab', data: drawdown(res.bh).map(p => ({ time: p.t, value: p.v })), width: 1 }, { name: 'Strateji', color: '#ef4444', data: drawdown(res.equity).map(p => ({ time: p.t, value: p.v })) }], { percent: true, area: false });
      c.timeScale().subscribeVisibleLogicalRangeChange(r => r && d.timeScale().setVisibleLogicalRange(r));
    } else if (tab === 'px') {
      box.innerHTML = `<div class="chart" id="c1" style="height:440px"></div><div class="xs m mt">Yeşil ok: alış · Kırmızı ok: sinyal ile satış · Sarı ok: stop / kâr al ile çıkış.</div>`;
      const c = makeChart($('#c1', box));
      const sl = bars.slice(Math.max(0, res.i0 - 50), res.i1 + 1);
      const cs = c.addCandlestickSeries({ upColor: '#22c55e', downColor: '#ef4444', borderVisible: false, wickUpColor: '#22c55e', wickDownColor: '#ef4444' });
      cs.setData(sl.map(x => ({ time: x.t, open: x.o, high: x.h, low: x.l, close: x.c })));
      cs.setMarkers(res.markers);
      c.timeScale().fitContent();
    } else if (tab === 'tr') {
      const T = [...res.trades].reverse();
      box.innerHTML = T.length ? `<div class="tbl h"><table><tr><th>#</th><th>Yön</th><th>Giriş</th><th>Giriş fiyatı</th><th>Çıkış</th><th>Çıkış fiyatı</th><th>Gün</th><th>Getiri</th><th>K/Z</th><th class="l">Çıkış nedeni</th></tr>
        ${T.map((t, k) => `<tr><td>${T.length - k}</td><td>${t.side}</td><td>${date(t.entryT)}</td><td>${px(t.entry)}</td><td>${date(t.exitT)}</td><td>${px(t.exit)}</td><td>${t.bars}</td><td class="${cls(t.ret)} b">${pct(t.ret)}</td><td class="${cls(t.pnl)}">${num(t.pnl, 0)}</td><td class="l">${esc(t.reason)}</td></tr>`).join('')}</table></div>
        ${res.open ? `<div class="note mt sm">Açık pozisyon: ${date(res.open.entryT)} tarihinde ${px(res.open.entry)} fiyatından girildi, şu an ${pct(res.open.exit / res.open.entry - 1)}.</div>` : ''}` : '<div class="empty">Kapanmış işlem yok.</div>';
    } else if (tab === 'rg') {
      const reg = regimes(bars, ppyOf(cfg.sym)), pr = perRegime(res, bars, reg);
      const best = REGIME_LABELS.filter(L => pr[L].days > 20).sort((a, b) => pr[b].edge - pr[a].edge);
      box.innerHTML = `<p class="sm m">Her gün, piyasa durumuna göre etiketlendi. <b>Trend:</b> Fiyat 200 günlük ortalamanın üstünde ve ortalama yükseliyorsa <b>Boğa</b>, altında ve ortalama düşüyorsa <b>Ayı</b>, diğer durumlarda <b>Yatay</b>. <b>Oynaklık:</b> Son 20 günlük oynaklık, son 1 yılın ortalamasından yüksekse <b>Yüksek</b>. Aşağıdaki getiriler o koşuldaki günlerin yıllıklandırılmış getirisidir.</p>
        <div class="tbl"><table><tr><th>Piyasa koşulu</th><th>Gün sayısı</th><th>Strateji (yıllık)</th><th>Al-tut (yıllık)</th><th>Fark</th><th>Piyasada kalma</th><th>Pozitif gün</th></tr>
        ${REGIME_LABELS.map(L => { const o = pr[L]; return `<tr><td><b>${L}</b></td><td>${o.days}</td><td class="${cls(o.sAnn)}">${o.days ? pct(o.sAnn) : '—'}</td><td class="${cls(o.bAnn)}">${o.days ? pct(o.bAnn) : '—'}</td><td style="background:${heat(o.edge, 0.5)}" class="b">${o.days ? pct(o.edge) : '—'}</td><td>${o.days ? pct(o.inMkt / o.days, 0, false) : '—'}</td><td>${o.days ? pct(o.up / o.days, 0, false) : '—'}</td></tr>`; }).join('')}</table></div>
        ${best.length ? `<div class="note mt"><b>Yorum:</b> Bu strateji bu varlıkta en çok <b>${best[0]}</b> koşulunda al-ve-tut'a göre avantaj sağladı (${pct(pr[best[0]].edge)}), en zayıf olduğu koşul ise <b>${best.at(-1)}</b> (${pct(pr[best.at(-1)].edge)}). ${pr['Ayı'].days > 20 && pr['Ayı'].edge > 0.1 ? 'Ayı piyasasında koruma sağlaması trend/risk stratejilerinin tipik özelliğidir.' : ''} ${pr['Yatay'].days > 20 && pr['Yatay'].edge < -0.1 ? 'Yatay piyasada zayıf kalması "testere" etkisine işaret eder.' : ''}</div>` : ''}
        <div class="xs m mt">Tüm stratejilerin koşullara göre karşılaştırması için <a href="#/karsilastir">Karşılaştırma</a> sayfasına bak.</div>`;
    } else if (tab === 'yr') {
      const yrs = {}, mon = {};
      const add = (o, k, a, b2) => { o[k] ||= { s0: a, b0: b2 }; o[k].s1 = a; o[k].b1 = b2; };
      res.equity.forEach((p, k) => { const y = p.d.slice(0, 4), mm = p.d.slice(0, 7); const prevS = k ? res.equity[k - 1].v : p.v, prevB = k ? res.bh[k - 1].v : res.bh[k].v; if (!yrs[y]) yrs[y] = { s0: prevS, b0: prevB }; yrs[y].s1 = p.v; yrs[y].b1 = res.bh[k].v; if (!mon[mm]) mon[mm] = { s0: prevS }; mon[mm].s1 = p.v; });
      const Y = Object.keys(yrs);
      const months = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
      box.innerHTML = `<div class="tbl"><table><tr><th>Yıl</th><th>Strateji</th><th>Al-tut</th><th>Fark</th></tr>${Y.map(y => { const s = yrs[y].s1 / yrs[y].s0 - 1, b = yrs[y].b1 / yrs[y].b0 - 1; return `<tr><td>${y}</td><td class="${cls(s)} b">${pct(s)}</td><td class="${cls(b)}">${pct(b)}</td><td style="background:${heat(s - b, 0.5)}">${pct(s - b)}</td></tr>`; }).join('')}</table></div>
        <h4 class="mt">Aylık getiri ısı haritası (strateji)</h4><div class="tbl"><table class="heat"><tr><th>Yıl</th>${months.map(x => `<th class="c">${x}</th>`).join('')}</tr>${Y.map(y => `<tr><td>${y}</td>${months.map((_, i) => { const k = `${y}-${String(i + 1).padStart(2, '0')}`, o = mon[k]; const v = o ? o.s1 / o.s0 - 1 : null; return `<td style="background:${heat(v, 0.15)}">${v == null ? '' : pct(v, 1, false)}</td>`; }).join('')}</tr>`).join('')}</table></div>`;
    } else if (tab === 'mc') {
      const mc = monteCarlo(res.trades);
      box.innerHTML = !mc ? '<div class="empty">Monte Carlo için en az 5 işlem gerekli.</div>' : `<p class="sm m">Stratejinin ${mc.n} işlemi 1000 kez <b>rastgele sırayla (yerine koyarak)</b> yeniden dizildi. Amaç: "Aynı strateji, farklı şansla ne sonuç verebilirdi?" Gerçek sonuç tek bir olasılıktır; dağılım riskin gerçek boyutunu gösterir.</p>
        <div class="kpis sm"><div class="kpi"><div class="l">Kötü senaryo (%5)</div><div class="v ${cls(mc.p5)}">${pct(mc.p5)}</div></div><div class="kpi"><div class="l">Ortanca (%50)</div><div class="v ${cls(mc.p50)}">${pct(mc.p50)}</div></div><div class="kpi"><div class="l">İyi senaryo (%95)</div><div class="v ${cls(mc.p95)}">${pct(mc.p95)}</div></div><div class="kpi"><div class="l">Zarar etme olasılığı</div><div class="v">${pct(mc.lossProb, 0, false)}</div></div><div class="kpi"><div class="l">Tipik maks. düşüş</div><div class="v dn">${pct(mc.dd50)}</div></div><div class="kpi"><div class="l">Kötü senaryo düşüş (%5)</div><div class="v dn">${pct(mc.dd5)}</div></div></div>
        <h4>Toplam getiri dağılımı</h4>${histogram(mc.finals)}`;
    } else if (tab === 'all') {
      box.innerHTML = `<div class="tbl"><table>${Object.entries(METRICS).map(([k, d]) => `<tr><td>${d.l} ${hint(d.h)}</td><td class="b">${d.f(m[k])}</td></tr>`).join('')}<tr><td>Maks. düşüş süresi</td><td>${m.ddDur} gün</td></tr><tr><td>Art arda en çok kayıp</td><td>${m.maxLoseStreak} işlem</td></tr><tr><td>Ort. kazanan işlem</td><td class="up">${pct(m.avgWin)}</td></tr><tr><td>Ort. kaybeden işlem</td><td class="dn">${pct(m.avgLoss)}</td></tr><tr><td>Toplam maliyet (komisyon+kayma)</td><td>${num(m.fees, 0)}</td></tr><tr><td>Son sermaye</td><td>${num(m.end, 0)}</td></tr></table></div>`;
    }
  }

  function makeBot() {
    const s = getStrategy(cfg.strat);
    const m = modal(`<h3>🤖 Strateji botu oluştur</h3><p class="sm m">Bot, <b>bugünden itibaren</b> her gün kapanan gerçek fiyatlara göre bu stratejiyi otomatik uygular (ileriye dönük test / paper trading). Uygulamayı her açtığında kaçırılan günleri sırayla işler. Geçmiş testin gelecekte de işe yarayıp yaramadığını böyle görürsün.</p>
      <div class="col"><label class="f">Bot adı<input id="bn" value="${esc(s.name)} · ${esc(cfg.sym.replace('.IS', ''))}"></label>
      <label class="f">Semboller (virgülle, sermaye eşit bölünür)<input id="bs" value="${esc(cfg.sym)}"></label>
      <div class="row nw"><label class="f" style="flex:1">Sermaye<input id="bc" type="number" value="100000"></label><label class="f" style="flex:1">Para birimi<select id="bcur"><option>TRY</option><option>USD</option></select></label></div>
      <label class="f">Başlangıç tarihi ${hint('Bugün = gerçek ileriye dönük test. Geçmiş bir tarih seçersen bot o günden itibaren işlemleri simüle eder (hızlı başlangıç).')}<input id="bd" type="date" value="${new Date().toISOString().slice(0, 10)}"></label>
      <div class="xs m">Parametreler: ${esc(JSON.stringify(cfg.params))} · Zarar kes ${cfg.sl}% · Kâr al ${cfg.tp}% · İz süren ${cfg.trail}%</div>
      <div class="row" style="justify-content:flex-end"><button class="btn ghost" data-close>Vazgeç</button><button class="btn" id="ok">Botu başlat</button></div></div>`);
    $('#ok', m.el).onclick = async () => {
      const syms = $('#bs', m.el).value.split(',').map(x => x.trim()).filter(Boolean);
      const p = addProfile({ name: $('#bn', m.el).value, cur: $('#bcur', m.el).value, initial: +$('#bc', m.el).value || 100000, type: 'bot', bot: { stratId: cfg.strat, params: { ...cfg.params }, syms, opts: { sl: cfg.sl, tp: cfg.tp, trail: cfg.trail }, start: $('#bd', m.el).value } });
      m.close(); toast('Bot oluşturuldu: ' + esc(p.name), 'ok');
      const { runBot } = await import('../trading.js'); await runBot(p);
      location.hash = '#/profiller';
    };
  }

  drawParams();
  run();
}
