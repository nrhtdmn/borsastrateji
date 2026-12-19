// Panel: tüm profillerin özeti, liderlik tablosu, izleme listesi, öğrenme ilerlemesi
import { S, active, setActive } from '../store.js';
import { symInfo } from '../data.js';
import { valuation, lastPrices, fmt, botCurve, refreshPrices } from '../trading.js';
import { getStrategy } from '../registry.js';
import { MODULES } from '../edu/lessons.js';
import { $, esc, pct, cls, px, spark, lineChart, COLORS } from '../ui.js';

export async function render(el) {
  const draw = () => {
    const rows = S.profiles.map(p => ({ p, v: valuation(p) })).sort((a, b) => b.v.ret - a.v.ret);
    const ap = active(), av = valuation(ap);
    const totalLessons = MODULES.reduce((a, m) => a + m.lessons.length, 0), done = Object.keys(S.edu.done).length;
    const curve = p => p.type === 'bot' ? botCurve(p).map(x => x.v) : Object.entries(p.hist).sort().map(x => x[1]);
    const nextLesson = MODULES.flatMap(m => m.lessons.map(l => ({ m, l }))).find(x => !S.edu.done[x.l.id]);
    el.innerHTML = `
    <div class="grid g4 mb">
      <div class="kpi"><div class="l">Aktif profil</div><div class="v" style="font-size:18px"><span class="dot" style="background:${ap.color}"></span> ${esc(ap.name)}</div><div class="s">${ap.type === 'bot' ? 'Strateji botu' : 'Manuel işlem'}</div></div>
      <div class="kpi"><div class="l">Toplam değer</div><div class="v">${fmt(av.total, ap.cur)}</div><div class="s">Başlangıç ${fmt(ap.initial, ap.cur)}</div></div>
      <div class="kpi"><div class="l">Toplam kâr / zarar</div><div class="v ${cls(av.ret)}">${pct(av.ret, 2)}</div><div class="s ${cls(av.total - ap.initial)}">${fmt(av.total - ap.initial, ap.cur)}</div></div>
      <div class="kpi"><div class="l">Nakit / Yatırımda</div><div class="v" style="font-size:18px">${pct(av.cash / av.total, 0, false)} / ${pct(av.mv / av.total, 0, false)}</div><div class="s">${Object.keys(ap.pos).length} pozisyon · ${ap.orders.length} bekleyen emir</div></div>
    </div>
    <div class="grid" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)" id="g1">
      <div class="card"><div class="card-h"><h3>🏁 Profil yarışı</h3><span class="sp"></span><a class="btn ghost sm" href="#/profiller">+ Profil / bot ekle</a></div>
        <div class="chart s" id="race" style="height:230px"></div>
        <div class="mt">${rows.map((r, i) => `<div class="leader"><div class="rk">${i + 1}</div><div><div class="row nw"><span class="dot" style="background:${r.p.color}"></span><b>${esc(r.p.name)}</b>${r.p.type === 'bot' ? `<span class="pill a">🤖 ${esc(getStrategy(r.p.bot?.stratId)?.name || 'bot')}</span>` : '<span class="pill">manuel</span>'}</div><div class="xs m">${fmt(r.v.total, r.p.cur)} · ${new Date(r.p.created).toLocaleDateString('tr-TR')} başladı</div></div><div class="row nw"><span class="sparks">${spark(curve(r.p), { w: 90, h: 28 })}</span><b class="${cls(r.v.ret)}" style="min-width:64px;text-align:right">${pct(r.v.ret)}</b>${r.p.type === 'manual' && r.p.id !== S.activeId ? `<button class="btn ghost sm" data-act="${r.p.id}">Seç</button>` : ''}</div></div>`).join('')}</div>
      </div>
      <div>
        <div class="card"><div class="card-h"><h3>👀 İzleme listesi</h3><span class="sp"></span><a class="sm" href="#/islem">Terminale git →</a></div>
          <div class="tbl"><table>${S.watch.map(s => { const q = lastPrices[s]; return `<tr class="click" data-s="${esc(s)}"><td><b>${esc(s.replace('.IS', ''))}</b><div class="xs m">${esc(symInfo(s).n)}</div></td><td>${q ? px(q.price) : '…'}</td><td class="${cls(q?.chg)}">${q ? pct(q.chg, 2) : ''}</td></tr>`; }).join('')}</table></div></div>
        <div class="card"><h3>🎓 Öğrenme yolculuğun</h3><div class="row"><div class="prog" style="flex:1"><i style="width:${done / totalLessons * 100}%"></i></div><b>${done}/${totalLessons}</b></div>
          ${nextLesson ? `<p class="mt sm">Sıradaki ders: <a href="#/akademi/${nextLesson.l.id}"><b>${esc(nextLesson.l.title)}</b></a> <span class="m">(${esc(nextLesson.m.title)})</span></p>` : '<p class="mt up">Tüm dersleri tamamladın! 🎉</p>'}
          <a class="btn sm" href="#/akademi">Akademiye git</a></div>
      </div>
    </div>
    <div class="card"><h3>🧭 Nereden başlamalıyım?</h3>
      <div class="grid g4">
        <a class="kpi" href="#/akademi" style="color:inherit"><div class="mid">1. Öğren</div><div class="sm m">Borsa Akademisi'nde sıfırdan başla: hisse nedir, emir türleri, grafik okuma, göstergeler, risk yönetimi.</div></a>
        <a class="kpi" href="#/islem" style="color:inherit"><div class="mid">2. Dene</div><div class="sm m">Sanal parayla gerçek fiyatlardan al-sat yap. Her işleme "neden" notu yaz.</div></a>
        <a class="kpi" href="#/karsilastir" style="color:inherit"><div class="mid">3. Test et</div><div class="sm m">Stratejileri geçmiş veride yarıştır. Hangi koşulda hangisi işe yarıyor gör.</div></a>
        <a class="kpi" href="#/profiller" style="color:inherit"><div class="mid">4. Yarıştır</div><div class="sm m">Farklı stratejilerle botlar kur, kendi manuel profilinle gerçek zamanlı yarıştır.</div></a>
      </div></div>`;
    if (innerWidth < 900) $('#g1', el).style.gridTemplateColumns = '1fr';
    const series = S.profiles.map((p, i) => {
      const pts = p.type === 'bot' ? botCurve(p).map(x => ({ d: x.d, v: x.v })) : Object.entries(p.hist).sort().map(([d, v]) => ({ d, v }));
      return { name: p.name, color: p.color || COLORS[i % COLORS.length], data: pts.map(x => ({ time: x.d, value: x.v / p.initial - 1 })) };
    }).filter(s => s.data.length > 0);
    if (series.some(s => s.data.length > 1)) lineChart($('#race', el), series, { percent: true, height: 230 });
    else $('#race', el).innerHTML = '<div class="empty sm">Profil değer geçmişi günler geçtikçe burada çizilecek. Botlar başlangıç tarihinden itibaren eğri oluşturur.</div>';
    el.onclick = e => {
      const a = e.target.dataset.act; if (a) { setActive(a); draw(); return; }
      const tr = e.target.closest('tr[data-s]'); if (tr) location.hash = '#/islem/' + encodeURIComponent(tr.dataset.s);
    };
  };
  draw();
  await refreshPrices(S.watch);
  draw();
}
