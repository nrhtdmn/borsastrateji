// Strateji Atölyesi: kod yazmadan kural tabanlı strateji veya JavaScript ile gelişmiş strateji oluştur
import { S, save, uid } from '../store.js';
import { getBars } from '../data.js';
import { RULE_INDICATORS, RULE_OPS, fromCustom } from '../strategies.js';
import { backtest, ppyOf } from '../engine.js';
import { $, $$, esc, pct, num, cls, toast, confirmBox, lineChart } from '../ui.js';
import { symbolOptions } from './common.js';

const EX_CODE = `// i: gün indeksi, b: mumlar [{o,h,l,c,v,d}], c: kapanış dizisi
// I: gösterge kütüphanesi (I.sma, I.ema, I.rsi, I.macd, I.bollinger, I.atr, I.adx ...)
// state: günler arası bilgi saklamak için boş nesne
// Dönüş: 'buy' (al), 'sell' (sat), 'short' (açığa sat) veya null (bekle). 0..1 arası sayı = sermaye oranı.
if (!state.rsi) { state.rsi = I.rsi(c, 14); state.sma = I.sma(c, 200); }
if (i < 200) return null;
const trendUp = c[i] > state.sma[i];
if (trendUp && state.rsi[i] < 35) return 'buy';
if (state.rsi[i] > 65 || !trendUp) return 'sell';
return null;`;

const TEMPLATES = {
  'Altın kesişim + RSI teyidi': { entry: { mode: 'and', conds: [{ a: { f: 'sma', n: 50 }, op: 'xup', b: { f: 'sma', n: 200 } }, { a: { f: 'rsi', n: 14 }, op: 'gt', b: { f: 'num', v: 50 } }] }, exit: { mode: 'or', conds: [{ a: { f: 'sma', n: 50 }, op: 'xdn', b: { f: 'sma', n: 200 } }] } },
  'Hacimli kırılım': { entry: { mode: 'and', conds: [{ a: { f: 'close' }, op: 'gt', b: { f: 'hh', n: 20 } }, { a: { f: 'vol' }, op: 'gt', b: { f: 'volsma', n: 20 } }] }, exit: { mode: 'or', conds: [{ a: { f: 'close' }, op: 'lt', b: { f: 'll', n: 10 } }] } },
  'Trendde RSI geri çekilmesi': { entry: { mode: 'and', conds: [{ a: { f: 'close' }, op: 'gt', b: { f: 'sma', n: 200 } }, { a: { f: 'rsi', n: 14 }, op: 'lt', b: { f: 'num', v: 35 } }] }, exit: { mode: 'or', conds: [{ a: { f: 'rsi', n: 14 }, op: 'gt', b: { f: 'num', v: 65 } }, { a: { f: 'close' }, op: 'lt', b: { f: 'sma', n: 200 } }] } },
  'MACD + ADX güçlü trend': { entry: { mode: 'and', conds: [{ a: { f: 'macd' }, op: 'xup', b: { f: 'macdsig' } }, { a: { f: 'adx', n: 14 }, op: 'gt', b: { f: 'num', v: 20 } }] }, exit: { mode: 'or', conds: [{ a: { f: 'macd' }, op: 'xdn', b: { f: 'macdsig' } }] } },
  'Bollinger sıkışma kırılımı': { entry: { mode: 'and', conds: [{ a: { f: 'close' }, op: 'xup', b: { f: 'bbu', n: 20 } }, { a: { f: 'adx', n: 14 }, op: 'lt', b: { f: 'num', v: 25 } }] }, exit: { mode: 'or', conds: [{ a: { f: 'close' }, op: 'lt', b: { f: 'bbm', n: 20 } }] } },
};

export async function render(el, [editId]) {
  let cur = editId ? structuredClone(S.customStrats.find(x => x.id === editId)) : null;
  cur ||= { id: null, name: 'Yeni stratejim', desc: '', kind: 'rules', entry: { mode: 'and', conds: [{ a: { f: 'close' }, op: 'gt', b: { f: 'sma', n: 50 } }] }, exit: { mode: 'or', conds: [{ a: { f: 'close' }, op: 'lt', b: { f: 'sma', n: 50 } }] }, code: EX_CODE };
  let testSym = 'THYAO.IS';
  el.innerHTML = `
  <div class="grid" style="grid-template-columns:minmax(0,1fr) 300px" id="lay">
    <div>
      <div class="card">
        <div class="row"><input id="nm" style="flex:1;font-size:16px;font-weight:600" value="${esc(cur.name)}"><div class="seg"><button data-kind="rules">Kural oluşturucu</button><button data-kind="code">JavaScript kodu</button></div></div>
        <input id="ds" class="mt" style="width:100%" placeholder="Kısa açıklama: bu strateji neye dayanıyor?" value="${esc(cur.desc)}">
        <div id="ed" class="mt"></div>
        <div class="row mt"><button class="btn" id="save">💾 Kaydet</button>${cur.id ? '<button class="btn ghost" id="dup">Kopyasını oluştur</button>' : ''}<span class="sp"></span><select id="tsym" style="max-width:240px">${symbolOptions(testSym)}</select><button class="btn ghost" id="test">⚡ Hızlı test (5 yıl)</button></div>
      </div>
      <div id="tres"></div>
    </div>
    <div>
      <div class="card"><h3>Kayıtlı stratejilerim</h3><div id="list"></div><a class="btn ghost sm mt" href="#/atolye">+ Yeni strateji</a></div>
      <div class="card sm"><h3>Nasıl çalışır?</h3>
        <p><b>Giriş koşulları</b> sağlandığında (kapanışta) strateji <b>AL</b> der, ertesi gün açılışta alınır.</p>
        <p><b>Çıkış koşulları</b> sağlandığında <b>SAT</b> der. İkisi de sağlanmazsa mevcut durum korunur.</p>
        <p><b>VE</b>: tüm koşullar aynı anda doğru olmalı. <b>VEYA</b>: biri yeterli.</p>
        <p><b>yukarı keser</b>: dün A ≤ B iken bugün A > B. Tek günlük olaydır.</p>
        <p>Kaydettiğin stratejiler Test, Karşılaştırma, Optimizasyon ve Bot sayfalarında "Benim stratejilerim" grubunda görünür.</p></div>
    </div>
  </div>`;
  if (innerWidth < 900) $('#lay', el).style.gridTemplateColumns = '1fr';

  const indOpts = sel => RULE_INDICATORS.map(x => `<option value="${x.f}" ${x.f === sel ? 'selected' : ''}>${esc(x.label)}</option>`).join('');
  const needsN = f => RULE_INDICATORS.find(x => x.f === f)?.n != null;
  const condRow = (c, gi, ci) => `<div class="rule" data-g="${gi}" data-c="${ci}">
      <select data-p="a.f">${indOpts(c.a.f)}</select><input data-p="a.n" type="number" value="${c.a.n ?? ''}" ${needsN(c.a.f) ? '' : 'style="visibility:hidden"'} placeholder="periyot">
      <select data-p="op">${RULE_OPS.map(o => `<option value="${o.k}" ${o.k === c.op ? 'selected' : ''}>${o.l}</option>`).join('')}</select>
      <select data-p="b.f">${indOpts(c.b.f)}</select><input data-p="${c.b.f === 'num' ? 'b.v' : 'b.n'}" type="number" step="any" value="${c.b.f === 'num' ? c.b.v ?? 0 : c.b.n ?? ''}" ${needsN(c.b.f) || c.b.f === 'num' ? '' : 'style="visibility:hidden"'}>
      <button class="btn ghost sm" data-del>✕</button></div>`;
  const group = (g, gi, title) => `<div class="card tight" style="margin:0 0 12px;background:var(--bg2)"><div class="row mb"><b>${title}</b><span class="m sm">— şunlar</span><select data-mode="${gi}"><option value="and" ${g.mode === 'and' ? 'selected' : ''}>HEPSİ (VE)</option><option value="or" ${g.mode === 'or' ? 'selected' : ''}>BİRİ (VEYA)</option></select><span class="m sm">sağlanırsa</span></div>
      ${g.conds.map((c, ci) => condRow(c, gi, ci)).join('')}<button class="btn ghost sm" data-add="${gi}">+ Koşul ekle</button></div>`;

  function drawEd() {
    $$('[data-kind]', el).forEach(b => b.classList.toggle('on', b.dataset.kind === cur.kind));
    const ed = $('#ed', el);
    if (cur.kind === 'code') {
      ed.innerHTML = `<textarea id="code" spellcheck="false" style="min-height:300px">${esc(cur.code || EX_CODE)}</textarea><div class="xs m">Fonksiyon gövdesi her gün için çağrılır. Sadece bugüne kadarki veriyi kullan (b[i+1] gibi gelecek veriye bakmak "hile" olur ve sonuçları geçersiz kılar).</div>`;
      $('#code', ed).oninput = e => cur.code = e.target.value;
      return;
    }
    ed.innerHTML = `<div class="row mb sm"><span class="m">Şablondan başla:</span>${Object.keys(TEMPLATES).map(k => `<button class="btn ghost sm" data-tpl="${esc(k)}">${esc(k)}</button>`).join('')}</div>` + group(cur.entry, 'entry', '🟢 GİRİŞ (AL)') + group(cur.exit, 'exit', '🔴 ÇIKIŞ (SAT)');
    ed.onchange = ed.oninput = e => {
      const r = e.target.closest('.rule');
      if (e.target.dataset.mode) { cur[e.target.dataset.mode].mode = e.target.value; return; }
      if (!r) return;
      const c = cur[r.dataset.g].conds[r.dataset.c], [side, key] = e.target.dataset.p.split('.');
      if (!key) c[side] = e.target.value;
      else { c[side][key] = e.target.type === 'number' ? +e.target.value : e.target.value; if (key === 'f') { const def = RULE_INDICATORS.find(x => x.f === e.target.value); c[side] = { f: def.f, ...(def.n != null ? { n: def.n } : {}), ...(def.v != null ? { v: def.v } : {}) }; if (e.type === 'change') drawEd(); } }
    };
    ed.onclick = e => {
      const r = e.target.closest('.rule');
      if (e.target.dataset.del != null && r) { cur[r.dataset.g].conds.splice(+r.dataset.c, 1); drawEd(); }
      if (e.target.dataset.add) { cur[e.target.dataset.add].conds.push({ a: { f: 'rsi', n: 14 }, op: 'lt', b: { f: 'num', v: 30 } }); drawEd(); }
      if (e.target.dataset.tpl) { const t = structuredClone(TEMPLATES[e.target.dataset.tpl]); cur.entry = t.entry; cur.exit = t.exit; if (cur.name === 'Yeni stratejim') { cur.name = e.target.dataset.tpl; $('#nm', el).value = cur.name; } drawEd(); }
    };
  }
  function drawList() {
    $('#list', el).innerHTML = S.customStrats.length ? S.customStrats.map(x => `<div class="row" style="padding:6px 0;border-bottom:1px solid var(--b)"><a href="#/atolye/${x.id}" class="${x.id === cur.id ? 'b' : ''}" style="flex:1">${esc(x.name)}</a><span class="pill">${x.kind === 'code' ? 'kod' : 'kural'}</span><a href="#/lab/${encodeURIComponent(testSym)}/${x.id}" title="Detaylı test">🧪</a><button class="btn ghost sm" data-rm="${x.id}">🗑</button></div>`).join('') : '<div class="m sm">Henüz kaydedilmiş strateji yok.</div>';
    $('#list', el).onclick = async e => { const id = e.target.dataset.rm; if (id && await confirmBox('Strateji silinsin mi?')) { S.customStrats = S.customStrats.filter(x => x.id !== id); save(); if (cur.id === id) location.hash = '#/atolye'; else drawList(); } };
  }
  $$('[data-kind]', el).forEach(b => b.onclick = () => { cur.kind = b.dataset.kind; drawEd(); });
  $('#nm', el).oninput = e => cur.name = e.target.value;
  $('#ds', el).oninput = e => cur.desc = e.target.value;
  $('#tsym', el).onchange = e => testSym = e.target.value;
  $('#save', el).onclick = () => {
    if (cur.kind === 'code') { try { new Function('i', 'b', 'c', 'I', 'state', cur.code); } catch (e) { return toast('Kod hatası: ' + esc(e.message), 'err'); } }
    if (!cur.id) { cur.id = 'u_' + uid(); S.customStrats.push(structuredClone(cur)); }
    else S.customStrats = S.customStrats.map(x => x.id === cur.id ? structuredClone(cur) : x);
    save(); toast('Strateji kaydedildi', 'ok'); history.replaceState(null, '', '#/atolye/' + cur.id); drawList();
  };
  const dup = $('#dup', el); if (dup) dup.onclick = () => { cur = { ...structuredClone(cur), id: null, name: cur.name + ' (kopya)' }; $('#nm', el).value = cur.name; toast('Kopya oluşturuldu — kaydetmeyi unutma'); };
  $('#test', el).onclick = async () => {
    const box = $('#tres', el); box.innerHTML = '<div class="card loading">Test ediliyor…</div>';
    try {
      const st = fromCustom({ ...cur, id: cur.id || 'tmp' });
      const bars = (await getBars(testSym)).bars;
      const r = backtest(bars, st, {}, { from: (new Date().getFullYear() - 5) + '-01-01', fee: S.settings.fee, slip: S.settings.slip, ppy: ppyOf(testSym) });
      const m = r.metrics;
      box.innerHTML = `<div class="card"><div class="kpis sm"><div class="kpi"><div class="l">Getiri</div><div class="v ${cls(m.total)}">${pct(m.total)}</div><div class="s">Al-tut ${pct(m.bhTotal)}</div></div><div class="kpi"><div class="l">Maks. düşüş</div><div class="v dn">${pct(m.mdd)}</div><div class="s">Al-tut ${pct(m.bhMdd)}</div></div><div class="kpi"><div class="l">Sharpe</div><div class="v">${num(m.sharpe, 2)}</div></div><div class="kpi"><div class="l">İşlem</div><div class="v">${m.trades}</div><div class="s">Kazanma ${pct(m.winRate, 0, false)}</div></div></div><div class="chart s" id="tc"></div>${m.trades === 0 ? '<div class="note warn mt">Hiç işlem oluşmadı — koşullar hiç aynı anda sağlanmamış olabilir. "yukarı keser" gibi tek günlük koşulları VE ile birleştirirken dikkat et.</div>' : ''}</div>`;
      lineChart($('#tc', box), [{ color: '#8b98ab', data: r.bh.map(p => ({ time: p.t, value: p.v })), dash: true, width: 1 }, { color: '#4c7dff', data: r.equity.map(p => ({ time: p.t, value: p.v })) }], { height: 240 });
    } catch (e) { box.innerHTML = `<div class="card note bad">Hata: ${esc(e.message)}</div>`; }
  };
  drawEd(); drawList();
}
