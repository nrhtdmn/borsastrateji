// Profiller & Strateji Botları
import { S, save, addProfile, removeProfile, resetProfile, setActive, exportJson, importJson, resetAll } from '../store.js';
import { valuation, fmt, runBot, botCurve, refreshPrices } from '../trading.js';
import { allStrategies, getStrategy, defaults } from '../registry.js';
import { $, $$, esc, pct, num, cls, px, toast, modal, confirmBox, lineChart, dateTime, spark, hint } from '../ui.js';
import { strategyOptions, symbolOptions } from './common.js';

export async function render(el) {
  const draw = () => {
    const man = S.profiles.filter(p => p.type === 'manual'), bots = S.profiles.filter(p => p.type === 'bot');
    const card = p => {
      const v = valuation(p), st = p.bot && getStrategy(p.bot.stratId);
      const curve = p.type === 'bot' ? botCurve(p).map(x => x.v) : Object.entries(p.hist).sort().map(x => x[1]);
      return `<div class="card prof-card" style="--c:${p.color}">
        <div class="row"><span class="dot" style="background:${p.color}"></span><b style="font-size:15px">${esc(p.name)}</b>${p.id === S.activeId ? '<span class="pill g">aktif</span>' : ''}<span class="sp"></span><span class="pill">${p.cur}</span></div>
        ${st ? `<div class="sm m mt">🤖 ${esc(st.name)} · ${esc(p.bot.syms.join(', '))}<br>Başlangıç: ${new Date(p.bot.start).toLocaleDateString('tr-TR')} · Son çalışma: ${p.bot.ran ? dateTime(p.bot.ran) : '—'}${p.bot.err ? `<br><span class="dn">${esc(p.bot.err)}</span>` : ''}</div>` : p.note ? `<div class="sm m mt">${esc(p.note)}</div>` : ''}
        <div class="row mt"><div><div class="mid">${fmt(v.total, p.cur)}</div><div class="${cls(v.ret)} b">${pct(v.ret, 2)}</div></div><span class="sp"></span>${spark(curve, { w: 120, h: 36 })}</div>
        <div class="xs m">Başlangıç ${fmt(p.initial, p.cur)} · ${p.log.length} işlem${p.type === 'bot' ? ` · ${Object.values(p.bot.slots || {}).filter(s => s.q > 0).length}/${p.bot.syms.length} pozisyonda` : ` · ${Object.keys(p.pos).length} pozisyon`}</div>
        <div class="row mt">${p.type === 'manual' && p.id !== S.activeId ? `<button class="btn sm" data-a="act" data-id="${p.id}">Aktif yap</button>` : ''}${p.type === 'bot' ? `<button class="btn ghost sm" data-a="det" data-id="${p.id}">Detay</button><button class="btn ghost sm" data-a="run" data-id="${p.id}">Şimdi çalıştır</button>` : `<a class="btn ghost sm" href="#/portfoy" data-a="act2" data-id="${p.id}">Portföy</a>`}<span class="sp"></span><button class="btn ghost sm" data-a="edit" data-id="${p.id}" title="Düzenle">✏️</button><button class="btn ghost sm" data-a="reset" data-id="${p.id}" title="Sıfırla">↺</button><button class="btn ghost sm" data-a="del" data-id="${p.id}" title="Sil">🗑</button></div>
      </div>`;
    };
    el.innerHTML = `
    <div class="card"><div class="row"><div style="flex:1;min-width:260px"><h3 class="mt0">Profiller nedir?</h3><p class="sm m">Her profil ayrı bir sanal yatırım hesabıdır. <b>Manuel profillerde</b> sen al-sat yaparsın (örn. "Uzun vade", "Agresif", "Sadece BIST"). <b>Strateji botları</b> seçtiğin stratejiyi her gün kapanan gerçek fiyatlara göre otomatik uygular. Hepsini Panel'de yarıştırarak hangi yaklaşımın gerçekten işe yaradığını <b>ileriye dönük</b> görürsün — geçmiş testlerden farklı olarak burada kimse geleceği bilmiyor.</p></div>
      <div class="col"><button class="btn" id="newMan">+ Manuel profil</button><button class="btn" id="newBot">🤖 + Strateji botu</button><button class="btn ghost" id="race">🏁 Strateji yarışı başlat</button></div></div></div>
    <h3>Manuel profiller</h3><div class="grid gauto mb">${man.map(card).join('')}</div>
    <h3>Strateji botları</h3>${bots.length ? `<div class="grid gauto mb">${bots.map(card).join('')}</div>` : '<div class="card empty">Henüz bot yok. "Strateji yarışı başlat" ile birkaç stratejiyi aynı anda yarıştırabilirsin.</div>'}
    <div class="grid g2">
      <div class="card"><h3>⚙️ İşlem maliyetleri</h3><div class="row"><label class="f">Komisyon % ${hint('Aracı kurumun her işlemde aldığı ücret. Türkiye\'de hisse işlemlerinde genelde %0,02–%0,2 arası (BSMV dahil değişir).')}<input type="number" step="0.01" id="fee" value="${S.settings.fee}"></label><label class="f">Kayma (slippage) % ${hint('Emrin beklenen fiyattan biraz kötü gerçekleşmesi. Likit hisselerde düşük, sığ hisselerde yüksektir.')}<input type="number" step="0.01" id="slip" value="${S.settings.slip}"></label><button class="btn ghost" id="saveSet">Kaydet</button></div><div class="xs m mt">Tüm manuel işlemlere, botlara ve varsayılan olarak testlere uygulanır.</div></div>
      <div class="card"><h3>💾 Verilerim</h3><p class="sm m">Tüm profiller, işlemler, stratejiler ve eğitim ilerlemen bu tarayıcıda saklanır. Başka cihaza taşımak veya yedeklemek için dışa aktar.</p><div class="row"><button class="btn ghost" id="exp">⬇ Yedeği indir</button><label class="btn ghost">⬆ Yedek yükle<input type="file" id="imp" accept=".json" hidden></label><button class="btn r" id="wipe">Her şeyi sıfırla</button></div></div>
    </div>`;
  };
  draw();

  el.onclick = async e => {
    const b = e.target.closest('[data-a]'); const id = b?.dataset.id;
    if (e.target.id === 'newMan') return profModal();
    if (e.target.id === 'newBot') return botModal();
    if (e.target.id === 'race') return raceModal();
    if (e.target.id === 'saveSet') { S.settings.fee = +$('#fee', el).value || 0; S.settings.slip = +$('#slip', el).value || 0; save(); return toast('Kaydedildi', 'ok'); }
    if (e.target.id === 'exp') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([exportJson()], { type: 'application/json' })); a.download = `borsastrateji-yedek-${new Date().toISOString().slice(0, 10)}.json`; a.click(); return; }
    if (e.target.id === 'wipe') { if (await confirmBox('<b>Tüm veriler silinecek</b> (profiller, işlemler, stratejiler, ilerleme). Emin misin? Önce yedek almanı öneririm.')) resetAll(); return; }
    if (!b) return;
    const p = S.profiles.find(x => x.id === id);
    if (b.dataset.a === 'act' || b.dataset.a === 'act2') { setActive(id); if (b.dataset.a === 'act') draw(); }
    if (b.dataset.a === 'reset' && await confirmBox(`"${esc(p.name)}" sıfırlansın mı? Tüm işlemler silinir, bakiye başlangıca döner.${p.type === 'bot' ? ' Bot bugünden yeniden başlar.' : ''}`)) { resetProfile(p); if (p.type === 'bot') await runBot(p); draw(); }
    if (b.dataset.a === 'del' && await confirmBox(`"${esc(p.name)}" silinsin mi? Bu geri alınamaz.`)) { removeProfile(id); draw(); }
    if (b.dataset.a === 'edit') profModal(p);
    if (b.dataset.a === 'run') { b.textContent = '…'; await runBot(p); toast('Bot çalıştırıldı', 'ok'); draw(); }
    if (b.dataset.a === 'det') botDetail(p);
  };
  el.onchange = e => { if (e.target.id === 'imp' && e.target.files[0]) e.target.files[0].text().then(t => { try { importJson(t); } catch (er) { toast(esc(er.message), 'err'); } }); };

  function profModal(p) {
    const m = modal(`<h3>${p ? 'Profili düzenle' : 'Yeni manuel profil'}</h3><div class="col">
      <label class="f">Profil adı<input id="n" value="${esc(p?.name || '')}" placeholder="örn. Uzun vadeli BIST, Kripto denemesi, Agresif"></label>
      ${p ? '' : `<div class="row nw"><label class="f" style="flex:1">Başlangıç sermayesi<input id="c" type="number" value="100000"></label><label class="f" style="flex:1">Para birimi<select id="cur"><option value="TRY">TL (₺)</option><option value="USD">Dolar ($)</option><option value="EUR">Euro (€)</option></select></label></div>`}
      <label class="f">Not / yatırım planı<input id="nt" value="${esc(p?.note || '')}" placeholder="örn. Sadece temettü hisseleri, en az 1 yıl tutacağım"></label>
      <label class="f">Renk<input id="col" type="color" value="${p?.color || '#4c7dff'}"></label>
      <div class="row" style="justify-content:flex-end"><button class="btn ghost" data-close>Vazgeç</button><button class="btn" id="ok">${p ? 'Kaydet' : 'Oluştur'}</button></div></div>`);
    $('#ok', m.el).onclick = () => {
      const name = $('#n', m.el).value.trim() || 'Profil';
      if (p) { p.name = name; p.note = $('#nt', m.el).value; p.color = $('#col', m.el).value; save(); }
      else addProfile({ name, cur: $('#cur', m.el).value, initial: +$('#c', m.el).value || 100000, note: $('#nt', m.el).value, color: $('#col', m.el).value });
      m.close(); draw();
    };
  }

  function botModal() {
    const first = allStrategies()[2];
    const m = modal(`<h3>🤖 Yeni strateji botu</h3><p class="sm m">Bot, seçtiğin stratejiyi her gün kapanan muma göre otomatik uygular. Sinyal kapanışta oluşur, ertesi gün açılışta işlem yapılır. Birden fazla sembol seçersen sermaye eşit bölünür ve her sembol ayrı yönetilir.</p><div class="col">
      <label class="f">Strateji<select id="st">${strategyOptions(first.id)}</select></label><div id="pp" class="col"></div>
      <label class="f">Semboller<select id="sy" multiple size="6">${symbolOptions('THYAO.IS')}</select><span class="xs m">Ctrl/Cmd ile birden fazla seç</span></label>
      <div class="row nw"><label class="f" style="flex:1">Sermaye<input id="c" type="number" value="100000"></label><label class="f" style="flex:1">Para birimi<select id="cur"><option>TRY</option><option>USD</option></select></label><label class="f" style="flex:1">Başlangıç<input id="d" type="date" value="${new Date().toISOString().slice(0, 10)}"></label></div>
      <div class="row nw"><label class="f" style="flex:1">Zarar kes %<input id="sl" type="number" value="0"></label><label class="f" style="flex:1">Kâr al %<input id="tp" type="number" value="0"></label><label class="f" style="flex:1">İz süren stop %<input id="tr" type="number" value="0"></label></div>
      <label class="f">Bot adı (boş = otomatik)<input id="n"></label>
      <div class="note sm">Başlangıç tarihi <b>bugün</b> ise gerçek ileriye dönük test olur. Geçmiş bir tarih seçersen bot o günden bugüne kadarki günleri hemen işler (hızlı başlangıç ama bu kısım aslında backtesttir).</div>
      <div class="row" style="justify-content:flex-end"><button class="btn ghost" data-close>Vazgeç</button><button class="btn" id="ok">Botu başlat</button></div></div>`);
    const pp = () => { const s = getStrategy($('#st', m.el).value); $('#pp', m.el).innerHTML = s.params.map(x => `<label class="f">${esc(x.label)}<input type="number" step="${x.step}" data-k="${x.k}" value="${x.def}"></label>`).join(''); };
    $('#st', m.el).onchange = pp; pp();
    $('#ok', m.el).onclick = async () => {
      const s = getStrategy($('#st', m.el).value), syms = [...$('#sy', m.el).selectedOptions].map(o => o.value);
      if (!syms.length) return toast('En az bir sembol seç', 'err');
      const params = { ...defaults(s) }; $$('#pp input', m.el).forEach(i => params[i.dataset.k] = +i.value);
      const p = addProfile({ name: $('#n', m.el).value.trim() || `${s.name} · ${syms.map(x => x.replace('.IS', '')).join(',')}`, cur: $('#cur', m.el).value, initial: +$('#c', m.el).value || 100000, type: 'bot', bot: { stratId: s.id, params, syms, opts: { sl: +$('#sl', m.el).value, tp: +$('#tp', m.el).value, trail: +$('#tr', m.el).value }, start: $('#d', m.el).value } });
      m.close(); toast('Bot başlatıldı', 'ok'); await runBot(p); draw();
    };
  }

  function raceModal() {
    const picks = ['bh', 'smaCross', 'trend200', 'rsiTrend', 'macdCross', 'donchian', 'bbRevert', 'volTarget'];
    const m = modal(`<h3>🏁 Strateji yarışı</h3><p class="sm m">Seçtiğin sembol(ler) için birden çok stratejiyle aynı anda bot oluşturur. Hepsi aynı sermaye ve aynı tarihte başlar; Panel'de kim önde canlı izlersin.</p><div class="col">
      <label class="f">Semboller<select id="sy" multiple size="6">${symbolOptions('XU100.IS')}</select></label>
      <div><b class="sm">Stratejiler</b><div style="columns:2;font-size:13px">${allStrategies().map(s => `<label class="ck" style="display:flex"><input type="checkbox" value="${s.id}" ${picks.includes(s.id) ? 'checked' : ''}> ${esc(s.name)}</label>`).join('')}</div></div>
      <div class="row nw"><label class="f" style="flex:1">Sermaye (her bot)<input id="c" type="number" value="100000"></label><label class="f" style="flex:1">Başlangıç<input id="d" type="date" value="${new Date().toISOString().slice(0, 10)}"></label></div>
      <div class="row" style="justify-content:flex-end"><button class="btn ghost" data-close>Vazgeç</button><button class="btn" id="ok">Yarışı başlat</button></div></div>`);
    $('#ok', m.el).onclick = async () => {
      const syms = [...$('#sy', m.el).selectedOptions].map(o => o.value), ids = $$('input[type=checkbox]:checked', m.el).map(i => i.value);
      if (!syms.length || !ids.length) return toast('Sembol ve strateji seç', 'err');
      const tag = syms.map(x => x.replace('.IS', '')).join(',');
      const made = ids.map(id => { const s = getStrategy(id); return addProfile({ name: `${s.name} · ${tag}`, cur: 'TRY', initial: +$('#c', m.el).value || 100000, type: 'bot', bot: { stratId: id, params: defaults(s), syms, opts: {}, start: $('#d', m.el).value } }); });
      m.close(); toast(`${made.length} bot oluşturuldu, çalıştırılıyor…`);
      for (const p of made) await runBot(p);
      draw(); toast('Yarış başladı! Panel\'den takip et.', 'ok');
    };
  }

  function botDetail(p) {
    const st = getStrategy(p.bot.stratId), curve = botCurve(p);
    const m = modal(`<div class="row"><h3 style="margin:0">${esc(p.name)}</h3><span class="sp"></span><button class="btn ghost sm" data-close>Kapat</button></div>
      <p class="sm m">${esc(st?.name)} · Parametreler: ${esc(JSON.stringify(p.bot.params))} · Zarar kes ${p.bot.opts?.sl || 0}% · Kâr al ${p.bot.opts?.tp || 0}% · İz süren ${p.bot.opts?.trail || 0}%</p>
      <div class="chart s" id="bc"></div>
      <h4 class="mt">Semboller</h4><div class="tbl"><table><tr><th>Sembol</th><th>Durum</th><th>Adet</th><th>Giriş fiyatı</th><th>Son fiyat</th><th>Son işlenen gün</th><th>Bekleyen sinyal</th></tr>${p.bot.syms.map(s => { const sl = p.bot.slots?.[s] || {}; return `<tr><td>${esc(s)}</td><td>${sl.q > 0 ? '<span class="pill g">POZİSYONDA</span>' : '<span class="pill">NAKİT</span>'}</td><td>${num(sl.q || 0, 4)}</td><td>${sl.q > 0 ? px(sl.entry) : '—'}</td><td>${px(sl.lastPx)}</td><td>${sl.lastD || '—'}</td><td>${sl.pending != null ? (sl.pending > 0 ? 'AL (yarın açılışta)' : 'SAT (yarın açılışta)') : '—'}</td></tr>`; }).join('')}</table></div>
      <h4 class="mt">Son işlemler</h4>${p.log.length ? `<div class="tbl h"><table><tr><th>Tarih</th><th>Sembol</th><th>Yön</th><th>Fiyat</th><th>K/Z</th><th class="l">Neden</th></tr>${[...p.log].reverse().slice(0, 100).map(x => `<tr><td>${new Date(x.t).toLocaleDateString('tr-TR')}</td><td>${esc(x.sym)}</td><td class="${x.side === 'buy' ? 'up' : 'dn'}">${x.side === 'buy' ? 'ALIŞ' : 'SATIŞ'}</td><td>${px(x.px)}</td><td class="${cls(x.pnl)}">${x.pnl != null ? fmt(x.pnl, p.cur) + ' (' + pct(x.ret) + ')' : ''}</td><td class="l">${esc(x.reason)}</td></tr>`).join('')}</table></div>` : '<div class="m sm">Henüz işlem yok. Strateji sinyal verdiğinde burada görünecek.</div>'}`, { wide: true });
    if (curve.length > 1) lineChart($('#bc', m.el), [{ color: p.color, data: curve.map(x => ({ time: x.d, value: x.v })) }], { height: 220, area: true });
    else $('#bc', m.el).innerHTML = '<div class="empty sm">Eğri, kapanan her işlem gününden sonra oluşur.</div>';
  }
}
