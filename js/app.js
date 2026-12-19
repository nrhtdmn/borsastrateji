// Uygulama kabuğu: yönlendirme, üst bar, periyodik güncelleme
import { S, save, active, setActive, onChange } from './store.js';
import { loadFx, FX } from './data.js';
import { refreshPrices, processOrders, valuation, snapshot, runBot, fmt, lastPrices } from './trading.js';
import { $, esc, pct, cls, toast, modal } from './ui.js';

const ROUTES = {
  panel: ['Panel', () => import('./pages/dashboard.js')],
  islem: ['Al-Sat Terminali', () => import('./pages/trade.js')],
  portfoy: ['Portföy & İşlem Günlüğü', () => import('./pages/portfolio.js')],
  profiller: ['Profiller & Strateji Botları', () => import('./pages/profiles.js')],
  lab: ['Strateji Testi (Backtest)', () => import('./pages/lab.js')],
  karsilastir: ['Strateji Karşılaştırma', () => import('./pages/compare.js')],
  optimizasyon: ['Parametre Optimizasyonu', () => import('./pages/optimize.js')],
  atolye: ['Strateji Atölyesi', () => import('./pages/builder.js')],
  rehber: ['Strateji Rehberi', () => import('./pages/guide.js')],
  akademi: ['Borsa Akademisi', () => import('./pages/academy.js')],
  sozluk: ['Terimler Sözlüğü', () => import('./pages/glossary.js')],
  araclar: ['Hesap Araçları', () => import('./pages/tools.js')],
};
let cleanup = null, routeId = 0;

async function route() {
  const [name, ...args] = (location.hash.replace(/^#\/?/, '') || 'panel').split('/').map(decodeURIComponent);
  const r = ROUTES[name] || ROUTES.panel;
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#/' + (ROUTES[name] ? name : 'panel')));
  $('#ttl').textContent = r[0];
  document.title = r[0] + ' · Borsa Strateji Laboratuvarı';
  $('#side').classList.remove('open');
  if (cleanup) { try { cleanup(); } catch { } cleanup = null; }
  const my = ++routeId, main = $('#main');
  main.innerHTML = '<div class="loading">Yükleniyor…</div>';
  try {
    const mod = await r[1]();
    if (my !== routeId) return;
    main.innerHTML = '';
    window.scrollTo(0, 0);
    cleanup = await mod.render(main, args) || null;
  } catch (e) {
    console.error(e);
    main.innerHTML = `<div class="card note bad"><b>Sayfa yüklenemedi:</b> ${esc(e.message)}</div>`;
  }
}

function profSelect() {
  const sel = $('#profSel');
  sel.innerHTML = S.profiles.filter(p => p.type === 'manual').map(p => `<option value="${p.id}" ${p.id === S.activeId ? 'selected' : ''}>${esc(p.name)} (${p.cur})</option>`).join('');
  const p = active(), v = valuation(p);
  $('#profVal').innerHTML = `${fmt(v.total, p.cur)} <span class="${cls(v.ret)} sm">${pct(v.ret)}</span>`;
}

async function tape() {
  const syms = S.watch.slice(0, 10);
  $('#tape').innerHTML = syms.map(s => { const q = lastPrices[s]; return q ? `<span>${esc(s.replace('.IS', ''))} <b>${q.price.toLocaleString('tr-TR', { maximumFractionDigits: q.price < 10 ? 4 : 2 })}</b> <span class="${cls(q.chg)}">${pct(q.chg)}</span></span>` : ''; }).join('');
}

// Tüm profillerin emirlerini ve botlarını işle
export async function tick({ quiet = false } = {}) {
  await loadFx();
  const syms = new Set(S.watch);
  for (const p of S.profiles) { Object.keys(p.pos).forEach(s => syms.add(s)); p.orders.forEach(o => syms.add(o.sym)); (p.bot?.syms || []).forEach(s => syms.add(s)); }
  await refreshPrices([...syms]);
  for (const p of S.profiles) {
    if (p.type === 'bot') { try { await runBot(p); } catch (e) { console.warn('bot', p.name, e); } }
    else {
      const fills = await processOrders(p);
      for (const o of fills) if (!quiet || true) toast(`<b>${esc(p.name)}</b>: ${esc(o.label || (o.type === 'limit' ? 'Limit' : 'Stop') + ' emir')} gerçekleşti — ${esc(o.sym)} ${o.side === 'buy' ? 'ALIŞ' : 'SATIŞ'}`, 'ok');
    }
    snapshot(p);
  }
  save();
  tape(); profSelect();
}

$('#profSel').onchange = e => setActive(e.target.value);
$('#menuBtn').onclick = () => $('#side').classList.toggle('open');
onChange(() => profSelect());
window.addEventListener('hashchange', route);

profSelect();
route();
tick().catch(e => console.warn(e));
setInterval(() => { if (document.visibilityState === 'visible') tick({ quiet: true }).catch(() => { }); }, 5 * 60e3);

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });

// ---- PWA: "Uygulamayı yükle" ----
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const installBtns = [$('#installSide'), $('#installTop')];
const showInstall = on => installBtns.forEach(b => b && (b.hidden = !on));
showInstall(!standalone());
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.__installEvt = e; showInstall(true); });
window.addEventListener('appinstalled', () => { window.__installEvt = null; showInstall(false); toast('Uygulama yüklendi 🎉 Artık ana ekranından açabilirsin.', 'ok'); });
async function installApp() {
  const ev = window.__installEvt;
  if (ev) {
    ev.prompt();
    const r = await ev.userChoice.catch(() => null);
    window.__installEvt = null;
    if (r && r.outcome === 'accepted') showInstall(false);
    return;
  }
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const steps = ios
    ? `<ol><li>Safari'de alttaki <b>Paylaş</b> düğmesine (kare ve yukarı ok) dokun.</li><li><b>Ana Ekrana Ekle</b>'yi seç.</li><li>Sağ üstte <b>Ekle</b>'ye dokun.</li></ol><p class="muted">iPhone'da yükleme yalnızca Safari'den yapılabilir.</p>`
    : android
      ? `<ol><li>Chrome'da sağ üstteki <b>⋮</b> menüsünü aç.</li><li><b>Uygulamayı yükle</b> ya da <b>Ana ekrana ekle</b>'yi seç.</li><li><b>Yükle</b>'ye dokun.</li></ol>`
      : `<ol><li>Chrome veya Edge'de adres çubuğunun sağındaki <b>yükle simgesine</b> (⊕ / bilgisayar ve ok) tıkla.</li><li>Ya da menüden (<b>⋮</b> veya <b>…</b>) <b>Uygulamayı yükle / Bu siteyi uygulama olarak yükle</b>'yi seç.</li></ol><p class="muted">Firefox masaüstü yüklemeyi desteklemez; Chrome veya Edge kullan.</p>`;
  modal(`<h3>📲 Uygulamayı yükle</h3><p>Strateji Lab'ı telefonuna veya bilgisayarına uygulama gibi yükleyebilirsin: kendi simgesi olur, tam ekran açılır, internet yokken de son verilerle çalışır.</p>${steps}<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-close>Tamam</button></div>`);
}
installBtns.forEach(b => b && (b.onclick = installApp));
