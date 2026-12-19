// Uygulama durumu: profiller (sanal hesaplar), emirler, geçmiş, kullanıcı stratejileri, eğitim ilerlemesi.
// Tarayıcının localStorage'ında saklanır. Dışa/içe aktarma ile yedeklenebilir.
const KEY = 'borsastrateji-v2';
const listeners = new Set();
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#14b8a6', '#ec4899', '#84cc16', '#f97316', '#06b6d4'];

function fresh() {
  const p = newProfile({ name: 'Ana Hesap', cur: 'TRY', initial: 100000 });
  return { v: 2, profiles: [p], activeId: p.id, customStrats: [], watch: ['XU100.IS', 'THYAO.IS', 'ASELS.IS', 'GARAN.IS', 'USDTRY=X', 'GC=F', 'BTCUSDT', 'AAPL'], edu: { done: {}, quiz: {} }, settings: { fee: 0.1, slip: 0.05 }, created: Date.now() };
}
export function newProfile({ name, cur = 'TRY', initial = 100000, type = 'manual', bot = null, color, note = '' }) {
  return { id: uid(), name, cur, initial: +initial, cash: +initial, type, pos: {}, orders: [], log: [], hist: {}, journal: [], created: Date.now(), color: color || COLORS[Math.floor(Math.random() * COLORS.length)], note, bot };
}

export let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch { }
if (!S || S.v !== 2) S = fresh();
S.settings ||= { fee: 0.1, slip: 0.05 }; S.edu ||= { done: {}, quiz: {} }; S.customStrats ||= []; S.watch ||= [];

let saveTimer;
export function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { alert('Kayıt başarısız (depolama dolu olabilir): ' + e.message); }
  }, 150);
  listeners.forEach(f => f());
}
export const onChange = f => (listeners.add(f), () => listeners.delete(f));
export const active = () => S.profiles.find(p => p.id === S.activeId) || S.profiles[0];
export const profile = id => S.profiles.find(p => p.id === id);
export function setActive(id) { S.activeId = id; save(); }
export function addProfile(o) { const p = newProfile(o); S.profiles.push(p); if (p.type === 'manual') S.activeId = p.id; save(); return p; }
export function removeProfile(id) { S.profiles = S.profiles.filter(p => p.id !== id); if (!S.profiles.length) S.profiles.push(newProfile({ name: 'Ana Hesap' })); if (!profile(S.activeId)) S.activeId = S.profiles[0].id; save(); }
export function resetProfile(p) { Object.assign(p, { cash: p.initial, pos: {}, orders: [], log: [], hist: {}, journal: [] }); if (p.bot) { p.bot.slots = {}; p.bot.start = new Date().toISOString().slice(0, 10); p.bot.eq = {}; } save(); }
export function exportJson() { return JSON.stringify(S, null, 1); }
export function importJson(t) { const j = JSON.parse(t); if (j.v !== 2 || !Array.isArray(j.profiles)) throw new Error('Geçersiz yedek dosyası'); S = j; localStorage.setItem(KEY, t); location.reload(); }
export function resetAll() { localStorage.removeItem(KEY); location.reload(); }
