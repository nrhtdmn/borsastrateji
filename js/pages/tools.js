// Hesap Araçları: pozisyon büyüklüğü, risk/ödül, bileşik getiri, reel getiri, ortalama maliyet, kayıp-telafi, Kelly
import { $, $$, num, pct } from '../ui.js';

const TOOLS = [
  {
    id: 'pos', t: '📏 Pozisyon büyüklüğü', d: 'Stop olursan sermayenin belirlediğin yüzdesinden fazlasını kaybetmeyecek şekilde kaç adet alman gerektiğini hesaplar.',
    f: [['cap', 'Sermaye', 100000], ['risk', 'İşlem başı risk %', 1], ['entry', 'Giriş fiyatı', 50], ['stop', 'Stop fiyatı', 46]],
    calc: v => { const R = v.cap * v.risk / 100, per = Math.abs(v.entry - v.stop), q = Math.floor(R / per), pos = q * v.entry; return per ? `Riske atılan tutar: <b>${num(R, 0)}</b><br>Hisse başı risk: <b>${num(per)}</b> (${pct(per / v.entry, 1, false)})<br>Alınacak adet: <b class="big">${num(q, 0)}</b><br>Pozisyon büyüklüğü: <b>${num(pos, 0)}</b> (sermayenin ${pct(pos / v.cap, 1, false)})${pos > v.cap ? '<div class="note warn mt">Pozisyon sermayeni aşıyor: stop çok yakın. Stopu uzaklaştır veya riski azalt.</div>' : ''}` : 'Giriş ve stop farklı olmalı.'; },
  },
  {
    id: 'rr', t: '⚖️ Risk / ödül ve başabaş', d: 'Hedef ve stop seviyelerine göre risk/ödül oranını ve başabaş için gereken kazanma oranını gösterir.',
    f: [['entry', 'Giriş', 100], ['stop', 'Stop', 95], ['target', 'Hedef', 115], ['win', 'Tahmini kazanma oranı %', 45]],
    calc: v => { const r = Math.abs(v.entry - v.stop), w = Math.abs(v.target - v.entry), rr = w / r, be = 1 / (1 + rr), ex = v.win / 100 * w - (1 - v.win / 100) * r; return `Risk/ödül: <b>1 : ${num(rr, 2)}</b><br>Başabaş kazanma oranı: <b>${pct(be, 1, false)}</b><br>İşlem başı beklenti: <b class="${ex >= 0 ? 'up' : 'dn'}">${num(ex)} (${pct(ex / v.entry, 2)})</b><div class="note ${v.win / 100 > be ? 'ok' : 'bad'} mt">${v.win / 100 > be ? 'Tahmini kazanma oranın başabaşın üstünde: pozitif beklenti.' : 'Bu kazanma oranıyla uzun vadede kaybedersin.'}</div>`; },
  },
  {
    id: 'cmp', t: '📈 Bileşik getiri', d: 'Düzenli katkı ve yıllık getiriyle birikimin zaman içinde nasıl büyüdüğünü gösterir.',
    f: [['p', 'Başlangıç tutarı', 10000], ['m', 'Aylık katkı', 1000], ['r', 'Yıllık getiri %', 15], ['y', 'Yıl', 20]],
    calc: v => { let b = v.p, inv = v.p; const mr = (1 + v.r / 100) ** (1 / 12) - 1, rows = []; for (let k = 1; k <= v.y * 12; k++) { b = b * (1 + mr) + v.m; inv += v.m; if (k % 12 === 0 && (k / 12 <= 5 || k / 12 % 5 === 0)) rows.push(`<tr><td>${k / 12}. yıl</td><td>${num(inv, 0)}</td><td><b>${num(b, 0)}</b></td><td class="up">${num(b - inv, 0)}</td></tr>`); } return `Son değer: <b class="big">${num(b, 0)}</b><br>Yatırılan: ${num(inv, 0)} · Kazanç: <span class="up">${num(b - inv, 0)}</span><div class="tbl mt"><table><tr><th>Yıl</th><th>Yatırılan</th><th>Değer</th><th>Kazanç</th></tr>${rows.join('')}</table></div>`; },
  },
  {
    id: 'real', t: '🔥 Reel getiri (enflasyon ve kur)', d: 'Nominal getirinin enflasyona ve dolara göre gerçekte ne ifade ettiğini hesaplar.',
    f: [['n', 'Nominal getiri (TL) %', 50], ['inf', 'Enflasyon %', 45], ['fx', 'USD/TRY değişimi %', 30]],
    calc: v => { const real = (1 + v.n / 100) / (1 + v.inf / 100) - 1, usd = (1 + v.n / 100) / (1 + v.fx / 100) - 1; return `Reel (enflasyona göre) getiri: <b class="${real >= 0 ? 'up' : 'dn'} big">${pct(real)}</b><br>Dolar bazında getiri: <b class="${usd >= 0 ? 'up' : 'dn'}">${pct(usd)}</b><div class="note mt sm">Formül: (1 + nominal) / (1 + enflasyon) − 1. Basit çıkarma (${v.n} − ${v.inf} = ${v.n - v.inf}) yüksek oranlarda yanıltıcıdır.</div>`; },
  },
  {
    id: 'avg', t: '🧮 Ortalama maliyet', d: 'Farklı fiyatlardan yapılan alımların ortalama maliyetini ve başabaş fiyatını hesaplar.',
    f: [['q1', '1. alım adedi', 100], ['p1', '1. alım fiyatı', 50], ['q2', '2. alım adedi', 100], ['p2', '2. alım fiyatı', 40], ['q3', '3. alım adedi', 0], ['p3', '3. alım fiyatı', 0], ['fee', 'Komisyon %', 0.1]],
    calc: v => { const q = v.q1 + v.q2 + v.q3, c = v.q1 * v.p1 + v.q2 * v.p2 + v.q3 * v.p3, cf = c * (1 + v.fee / 100); return q ? `Toplam adet: <b>${num(q, 0)}</b><br>Toplam maliyet: <b>${num(cf)}</b><br>Ortalama maliyet: <b class="big">${num(cf / q)}</b><br>Satış komisyonu dahil başabaş: <b>${num(cf / q / (1 - v.fee / 100))}</b><div class="note warn mt sm">"Maliyet düşürmek" için düşen hisseye ekleme yapmak riski artırır. Ancak önceden planlanmışsa (DCA) mantıklıdır.</div>` : ''; },
  },
  {
    id: 'loss', t: '📉 Kayıp telafisi', d: 'Bir kayıptan sonra başa dönmek için gereken getiriyi ve süreyi gösterir.',
    f: [['l', 'Kayıp %', 30], ['r', 'Beklenen yıllık getiri %', 15]],
    calc: v => { const need = 1 / (1 - v.l / 100) - 1, yrs = Math.log(1 + need) / Math.log(1 + v.r / 100); return v.l < 100 ? `Başa dönmek için gereken getiri: <b class="big">${pct(need, 1)}</b><br>Yıllık %${v.r} ile süre: <b>${num(yrs, 1)} yıl</b>` : 'Sermaye tamamen kaybedildi.'; },
  },
  {
    id: 'kelly', t: '🎲 Kelly kriteri', d: 'Kazanma oranı ve ortalama kazanç/kayıp oranına göre teorik optimal risk oranı.',
    f: [['w', 'Kazanma oranı %', 45], ['aw', 'Ort. kazanç %', 9], ['al', 'Ort. kayıp %', 4]],
    calc: v => { const W = v.w / 100, R = v.aw / v.al, k = W - (1 - W) / R; return `Kelly oranı: <b class="big">${pct(k, 1, false)}</b><br>Yarım Kelly (önerilen üst sınır): <b>${pct(k / 2, 1, false)}</b><div class="note ${k > 0 ? '' : 'bad'} mt sm">${k > 0 ? 'Kelly teorik bir üst sınırdır; gerçek kazanma oranın belirsiz olduğu için çoğu profesyonel bunun çok altında (%0,5–2) risk alır.' : 'Negatif Kelly: bu sistem uzun vadede kaybettirir, hiç işlem yapmamak daha iyidir.'}</div>`; },
  },
  {
    id: 'fee', t: '💸 İşlem maliyeti etkisi', d: 'İşlem sıklığının yıllık maliyete etkisini gösterir.',
    f: [['c', 'Komisyon (tek yön) %', 0.1], ['s', 'Kayma (tek yön) %', 0.05], ['n', 'Yıllık al-sat sayısı', 50]],
    calc: v => { const per = 2 * (v.c + v.s) / 100, yr = 1 - (1 - per) ** v.n; return `Bir al-sat döngüsünün maliyeti: <b>${pct(per, 2, false)}</b><br>Yıllık toplam maliyet: <b class="dn big">${pct(yr, 1, false)}</b><div class="note mt sm">Stratejinin sadece maliyetleri karşılamak için her yıl bu kadar kazanması gerekir.</div>`; },
  },
];

export async function render(el) {
  el.innerHTML = `<div class="grid g2">${TOOLS.map(t => `<div class="card" data-tool="${t.id}"><h3>${t.t}</h3><p class="sm m">${t.d}</p><div class="row">${t.f.map(([k, l, d]) => `<label class="f" style="flex:1;min-width:110px">${l}<input type="number" step="any" data-k="${k}" value="${d}"></label>`).join('')}</div><div class="out mt"></div></div>`).join('')}</div>`;
  for (const t of TOOLS) {
    const box = el.querySelector(`[data-tool="${t.id}"]`);
    const run = () => { const v = {}; $$('input', box).forEach(i => v[i.dataset.k] = +i.value || 0); box.querySelector('.out').innerHTML = t.calc(v); };
    box.addEventListener('input', run); run();
  }
}
