// Portföy & İşlem Günlüğü: dağılım, performans, kapanan işlem istatistikleri, yatırım günlüğü
import { S, save, active, uid } from '../store.js';
import { symInfo } from '../data.js';
import { valuation, fmt, refreshPrices, botCurve } from '../trading.js';
import { $, esc, pct, num, cls, px, donut, lineChart, dateTime, date, COLORS, toast } from '../ui.js';

export async function render(el) {
  const p = active();
  await refreshPrices(Object.keys(p.pos));
  const v = valuation(p);
  const sells = p.log.filter(x => x.side === 'sell' && x.pnl != null);
  const wins = sells.filter(x => x.pnl > 0), losses = sells.filter(x => x.pnl <= 0);
  const gw = wins.reduce((a, x) => a + x.pnl, 0), gl = -losses.reduce((a, x) => a + x.pnl, 0);
  const buys = p.log.filter(x => x.side === 'buy');
  const noted = p.log.filter(x => x.note).length / (p.log.length || 1);
  const withStop = buys.filter(b => p.log.some(s => s.sym === b.sym && s.reason === 'zarar kes') || p.orders.some(o => o.sym === b.sym && o.label === 'zarar kes')).length / (buys.length || 1);
  const fees = p.log.reduce((a, x) => a + (x.fee || 0), 0);
  // sembol bazında gerçekleşen K/Z
  const bySym = {}; for (const s of sells) { bySym[s.sym] ||= { pnl: 0, n: 0, w: 0 }; bySym[s.sym].pnl += s.pnl; bySym[s.sym].n++; if (s.pnl > 0) bySym[s.sym].w++; }
  const alloc = [...v.rows.map((r, i) => ({ label: r.sym, v: r.value, color: COLORS[i % COLORS.length] })), { label: 'Nakit', v: v.cash, color: '#64708a' }];
  const groups = {}; for (const r of v.rows) { const g = symInfo(r.sym).g; groups[g] = (groups[g] || 0) + r.value; }
  const hist = p.type === 'bot' ? botCurve(p).map(x => [x.d, x.v]) : Object.entries(p.hist).sort();

  el.innerHTML = `
  <div class="kpis">
    <div class="kpi"><div class="l">Toplam değer</div><div class="v">${fmt(v.total, p.cur)}</div><div class="s ${cls(v.ret)}">${pct(v.ret, 2)} başlangıçtan beri</div></div>
    <div class="kpi"><div class="l">Gerçekleşen K/Z</div><div class="v ${cls(gw - gl)}">${fmt(gw - gl, p.cur)}</div><div class="s">${sells.length} satış işlemi</div></div>
    <div class="kpi"><div class="l">Gerçekleşmemiş K/Z</div><div class="v ${cls(v.mv - (v.cost || 0))}">${fmt(v.mv - (v.cost || 0), p.cur)}</div><div class="s">açık pozisyonlarda</div></div>
    <div class="kpi"><div class="l">Kazanma oranı</div><div class="v">${sells.length ? pct(wins.length / sells.length, 0, false) : '—'}</div><div class="s">Kâr faktörü ${gl ? num(gw / gl, 2) : '—'}</div></div>
    <div class="kpi"><div class="l">Ort. kazanç / kayıp</div><div class="v" style="font-size:17px"><span class="up">${wins.length ? pct(wins.reduce((a, x) => a + x.ret, 0) / wins.length) : '—'}</span> / <span class="dn">${losses.length ? pct(losses.reduce((a, x) => a + x.ret, 0) / losses.length) : '—'}</span></div><div class="s">işlem başına</div></div>
    <div class="kpi"><div class="l">Ödenen komisyon</div><div class="v">${fmt(fees, p.cur)}</div><div class="s">${p.log.length} işlem</div></div>
  </div>
  <div class="grid g2">
    <div class="card"><h3>Varlık dağılımı</h3><div class="row" style="align-items:flex-start;gap:20px">${donut(alloc)}<div class="col sm" style="flex:1">${alloc.map(a => `<div class="row nw"><span class="dot" style="background:${a.color}"></span>${esc(a.label)}<span class="sp"></span><b>${pct(a.v / v.total, 1, false)}</b></div>`).join('')}</div></div>
      ${Object.keys(groups).length ? `<hr><div class="sm"><b>Varlık sınıfına göre:</b> ${Object.entries(groups).map(([g, x]) => `${esc(g)} ${pct(x / v.total, 0, false)}`).join(' · ')}</div>` : ''}
      ${v.rows.length === 1 && v.mv / v.total > 0.5 ? '<div class="note warn mt sm">Portföyünün yarısından fazlası tek bir varlıkta. Çeşitlendirme dersini incele: tek varlık riski yüksektir.</div>' : ''}</div>
    <div class="card"><h3>Değer geçmişi</h3><div class="chart s" id="hc"></div></div>
  </div>
  <div class="card"><h3>Açık pozisyonlar</h3>${v.rows.length && p.type !== 'bot' ? `<div class="tbl"><table><tr><th>Sembol</th><th>Adet</th><th>Ort. maliyet</th><th>Son</th><th>Değer</th><th>Ağırlık</th><th>K/Z</th><th>K/Z %</th><th>Stop / hedef</th></tr>${v.rows.map(r => { const o = p.orders.filter(x => x.sym === r.sym && x.side === 'sell'); return `<tr><td><a href="#/islem/${encodeURIComponent(r.sym)}"><b>${esc(r.sym)}</b></a></td><td>${num(r.q, r.q < 10 ? 4 : 0)}</td><td>${px(r.avgPx)}</td><td>${px(r.px)}</td><td>${fmt(r.value, p.cur)}</td><td>${pct(r.value / v.total, 1, false)}</td><td class="${cls(r.pnl)}">${fmt(r.pnl, p.cur)}</td><td class="${cls(r.ret)}">${pct(r.ret)}</td><td>${o.map(x => `<span class="pill ${x.type === 'stop' ? 'r' : 'g'}">${px(x.px)}</span>`).join(' ') || '<span class="m xs">yok</span>'}</td></tr>`; }).join('')}</table></div>` : '<div class="empty">Açık pozisyon yok.</div>'}</div>
  <div class="grid g2">
    <div class="card"><h3>🧠 Davranış analizi</h3>
      <div class="col sm">
        <div class="row"><span>İşlemlerin notlu olma oranı</span><span class="sp"></span><b>${pct(noted, 0, false)}</b></div>
        <div class="row"><span>Alımlarda zarar-kes kullanma oranı</span><span class="sp"></span><b>${pct(withStop, 0, false)}</b></div>
        <div class="row"><span>En büyük kazanç</span><span class="sp"></span><b class="up">${wins.length ? pct(Math.max(...wins.map(x => x.ret))) : '—'}</b></div>
        <div class="row"><span>En büyük kayıp</span><span class="sp"></span><b class="dn">${losses.length ? pct(Math.min(...losses.map(x => x.ret))) : '—'}</b></div>
      </div>
      <div class="note mt sm">${tips({ noted, withStop, wins, losses, sells })}</div></div>
    <div class="card"><h3>Sembol bazında gerçekleşen K/Z</h3>${Object.keys(bySym).length ? `<div class="tbl"><table><tr><th>Sembol</th><th>İşlem</th><th>Kazanan</th><th>K/Z</th></tr>${Object.entries(bySym).sort((a, b) => b[1].pnl - a[1].pnl).map(([s, x]) => `<tr><td>${esc(s)}</td><td>${x.n}</td><td>${x.w}</td><td class="${cls(x.pnl)}">${fmt(x.pnl, p.cur)}</td></tr>`).join('')}</table></div>` : '<div class="empty">Henüz kapanmış işlem yok.</div>'}</div>
  </div>
  <div class="card"><div class="card-h"><h3>📓 Yatırım günlüğü</h3><span class="sp"></span><span class="xs m">Profesyonel yatırımcıların en önemli alışkanlığı: kararlarını ve duygularını yazmak.</span></div>
    <div class="row"><input id="jt" style="flex:1" placeholder="Bugün ne öğrendim? Hangi kararı neden verdim? Nasıl hissettim?"><select id="jm"><option value="">Ruh hali</option><option>😌 Sakin</option><option>😃 Heyecanlı</option><option>😨 Korkmuş</option><option>🤑 Açgözlü</option><option>😤 Sinirli</option><option>🤔 Kararsız</option></select><button class="btn" id="ja">Ekle</button></div>
    <div id="jl" class="mt"></div></div>
  <div class="card"><h3>Tüm işlemler</h3>${p.log.length ? `<div class="tbl h"><table><tr><th>Tarih</th><th>Sembol</th><th>Yön</th><th>Adet</th><th>Fiyat</th><th>Tutar (${p.cur})</th><th>K/Z</th><th class="l">Neden / not</th></tr>${[...p.log].reverse().map(x => `<tr><td>${dateTime(x.t)}</td><td>${esc(x.sym)}</td><td class="${x.side === 'buy' ? 'up' : 'dn'}">${x.side === 'buy' ? 'ALIŞ' : 'SATIŞ'}</td><td>${num(x.q, 4)}</td><td>${px(x.px)} ${x.cur || ''}</td><td>${fmt(x.q * x.pxAcc, p.cur)}</td><td class="${cls(x.pnl)}">${x.pnl != null ? fmt(x.pnl, p.cur) + ' (' + pct(x.ret) + ')' : ''}</td><td class="l">${esc(x.reason && x.reason !== 'manuel' ? x.reason : '')} ${esc(x.note || '')}</td></tr>`).join('')}</table></div>` : '<div class="empty">İşlem yok.</div>'}</div>`;

  if (hist.length > 1) lineChart($('#hc', el), [{ color: p.color, data: hist.map(([d, x]) => ({ time: d, value: x })) }], { height: 240, area: true });
  else $('#hc', el).innerHTML = '<div class="empty sm">Değer geçmişi her gün otomatik kaydedilir. Birkaç gün sonra burada grafik oluşur.</div>';
  const drawJ = () => { $('#jl', el).innerHTML = (p.journal || []).slice().reverse().map(j => `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--b);align-items:flex-start"><span class="m xs" style="width:120px">${dateTime(j.t)}</span><span>${esc(j.mood || '')}</span><span style="flex:1">${esc(j.text)}</span><button class="btn ghost sm" data-jd="${j.id}">✕</button></div>`).join('') || '<div class="m sm">Henüz not yok.</div>'; };
  $('#ja', el).onclick = () => { const t = $('#jt', el).value.trim(); if (!t) return; (p.journal ||= []).push({ id: uid(), t: Date.now(), text: t, mood: $('#jm', el).value }); save(); $('#jt', el).value = ''; drawJ(); toast('Not eklendi', 'ok'); };
  $('#jl', el).onclick = e => { const id = e.target.dataset.jd; if (id) { p.journal = p.journal.filter(j => j.id !== id); save(); drawJ(); } };
  drawJ();
}

function tips({ noted, withStop, wins, losses, sells }) {
  const t = [];
  if (sells.length < 5) return 'Daha fazla işlem yaptıkça burada davranışlarına dair geri bildirim göreceksin.';
  if (noted < 0.5) t.push('İşlemlerinin yarısından azında not var. Her işleme "neden" yazmak, sonradan hangi gerekçelerin işe yaradığını görmeni sağlar.');
  if (withStop < 0.5) t.push('Alımlarının çoğunda zarar-kes yok. Kayıpları sınırlamak, uzun vadede hayatta kalmanın en önemli kuralıdır.');
  const aw = wins.reduce((a, x) => a + x.ret, 0) / (wins.length || 1), al = -losses.reduce((a, x) => a + x.ret, 0) / (losses.length || 1);
  if (al > aw * 1.3) t.push(`Ortalama kaybın (${pct(-al)}) ortalama kazancından (${pct(aw)}) büyük. Bu "kârı erken alıp zararı uzatma" (disposition etkisi) belirtisi olabilir.`);
  if (wins.length / sells.length > 0.6 && al > aw) t.push('Kazanma oranın yüksek ama kayıpların büyük: birkaç büyük kayıp tüm kazançları silebilir.');
  if (!t.length) t.push('Disiplinli görünüyorsun: kayıplarını kontrol altında tutuyor ve kararlarını kaydediyorsun. Devam!');
  return t.join(' ');
}
