// Hazır strateji kütüphanesi.
// build(bars, p) → sig(i): i. günün KAPANIŞINDA verilen karar. Dönüş: 1 = al/uzun, 0 = nakit, -1 = açığa sat, null = değiştirme.
// Kesirli değerler (0.25 gibi) "sermayenin o kadarını yatır" demektir.
import * as I from './ind.js';

const P = (k, label, def, min, max, step = 1) => ({ k, label, def, min, max, step });
const cross = (a, b, i) => a[i - 1] <= b[i - 1] && a[i] > b[i];
const crossDown = (a, b, i) => a[i - 1] >= b[i - 1] && a[i] < b[i];

export const STRATEGIES = [
  {
    id: 'bh', name: 'Al ve Tut', cat: 'Pasif', params: [],
    short: 'İlk gün al, sonuna kadar elde tut. Tüm stratejilerin karşılaştırıldığı temel çizgi (benchmark).',
    logic: 'Hiçbir sinyal kullanılmaz. Test döneminin ilk günü tüm sermayeyle alınır ve son güne kadar tutulur.',
    works: 'Uzun vadede yükselen piyasalarda (özellikle endekslerde) çok güçlüdür. İşlem maliyeti neredeyse sıfırdır. Akademik çalışmalar profesyonel fonların çoğunun uzun vadede al-ve-tut endeks yatırımını geçemediğini gösterir.',
    fails: 'Uzun ve derin ayı piyasalarında hiçbir koruma sağlamaz; %50-80 düşüşleri olduğu gibi yaşatır. Tek hisse için risklidir: şirket batarsa toparlanma olmayabilir.',
    tips: 'Bir strateji al-ve-tut\'u risk (maksimum düşüş) veya risk-ayarlı getiri (Sharpe) bakımından geçemiyorsa, uğraşmaya değmeyebilir.',
    build: () => () => 1,
  },
  {
    id: 'dca', name: 'Düzenli Alım (DCA)', cat: 'Pasif', params: [P('months', 'Kaç ayda yatırılsın', 12, 2, 60)],
    short: 'Sermayeyi tek seferde değil, her ay eşit parçalar halinde yatırır.',
    logic: 'Sermaye "Kaç ayda" parametresi kadar parçaya bölünür. Her ayın ilk işlem gününde bir parça daha yatırılır. Satış yapılmaz.',
    works: 'Zamanlama riskini azaltır: zirvede tüm parayı yatırma talihsizliğini yumuşatır. Düşüşlerde aynı parayla daha çok adet alınır (maliyet ortalaması düşer). Psikolojik olarak en kolay uygulanan yöntemlerdendir.',
    fails: 'Sürekli yükselen piyasada tek seferde yatırmaktan genellikle daha az kazandırır, çünkü paranın bir kısmı uzun süre nakitte bekler.',
    tips: 'Maaşla yatırım yapanlar için doğal yöntemdir. Burada "elde toplu para var, bölerek mi yatırmalı?" sorusunu test edebilirsin.',
    build: (b, p, o) => { const mo = i => { const d = new Date(b[i].t * 1000); return d.getUTCFullYear() * 12 + d.getUTCMonth(); }; const s0 = o?.i0 || 0, m0 = mo(s0); return i => i < s0 ? 0 : Math.min(1, (mo(i) - m0 + 1) / p.months); },
  },
  {
    id: 'smaCross', name: 'Hareketli Ortalama Kesişimi (SMA)', cat: 'Trend takibi', params: [P('fast', 'Hızlı SMA', 50, 5, 100), P('slow', 'Yavaş SMA', 200, 20, 300, 5)],
    short: 'Hızlı ortalama yavaşı yukarı keserse al (Altın Kesişim), aşağı keserse sat (Ölüm Kesişimi).',
    logic: 'Hızlı SMA > Yavaş SMA olduğu sürece pozisyonda kalınır. 50/200 kombinasyonu "Golden Cross / Death Cross" olarak bilinir.',
    works: 'Uzun süren, güçlü trendlerde (boğa veya ayı) mükemmel çalışır: büyük düşüşlerin çoğundan kaçırır ve büyük yükselişlerin büyük kısmını yakalar.',
    fails: 'Yatay/testere piyasada (fiyat bir aşağı bir yukarı) sürekli geç al-geç sat yapar ve küçük zararlar birikir. Ortalamalar geride kaldığı için dönüşleri geç yakalar.',
    tips: 'Kısa periyotlar (10/30) daha çok işlem ve daha çok yanlış sinyal üretir. Uzun periyotlar daha az ama daha geç sinyal üretir.',
    build: (b, p) => { const c = I.closes(b), f = I.sma(c, p.fast), s = I.sma(c, p.slow); return i => isNaN(s[i]) ? null : f[i] > s[i] ? 1 : 0; },
  },
  {
    id: 'emaCross', name: 'Üssel Ortalama Kesişimi (EMA)', cat: 'Trend takibi', params: [P('fast', 'Hızlı EMA', 12, 3, 60), P('slow', 'Yavaş EMA', 26, 10, 200)],
    short: 'SMA kesişiminin daha hızlı tepki veren versiyonu.',
    logic: 'EMA son fiyatlara daha fazla ağırlık verir. Hızlı EMA > yavaş EMA iken uzun pozisyon.',
    works: 'Orta vadeli trendlerde SMA\'dan daha erken girer ve çıkar.',
    fails: 'Daha hızlı tepki = daha çok yanlış sinyal. Yatay piyasada işlem maliyeti ve "testere" zararı artar.',
    tips: 'Kripto gibi hızlı hareket eden piyasalarda sık kullanılır.',
    build: (b, p) => { const c = I.closes(b), f = I.ema(c, p.fast), s = I.ema(c, p.slow); return i => isNaN(s[i]) ? null : f[i] > s[i] ? 1 : 0; },
  },
  {
    id: 'trend200', name: 'Trend Filtresi (Fiyat > SMA)', cat: 'Trend takibi', params: [P('n', 'SMA periyodu', 200, 20, 300, 5)],
    short: 'Fiyat uzun vadeli ortalamanın üstündeyse yatırımda kal, altına inerse nakde geç.',
    logic: 'Kapanış > SMA(n) ise uzun, değilse nakit. Meb Faber\'in ünlü "10 aylık ortalama" yaklaşımının günlük versiyonu.',
    works: 'Uzun ayı piyasalarında (2008, 2022 gibi) büyük düşüşleri keser. Maksimum düşüşü (drawdown) genellikle belirgin şekilde azaltır.',
    fails: 'Fiyat ortalamanın etrafında dolaştığında sık sık al-sat yapar. V şeklindeki hızlı toparlanmalarda geç girer.',
    tips: 'Getiriyi artırmaktan çok riski azaltan bir yöntemdir. Sonuçlarda Sharpe ve maksimum düşüşe bak.',
    build: (b, p) => { const c = I.closes(b), s = I.sma(c, p.n); return i => isNaN(s[i]) ? null : c[i] > s[i] ? 1 : 0; },
  },
  {
    id: 'rsiRevert', name: 'RSI Aşırı Satım Dönüşü', cat: 'Ortalamaya dönüş', params: [P('n', 'RSI periyodu', 14, 2, 30), P('lo', 'Alım eşiği (altı)', 30, 5, 45), P('hi', 'Satış eşiği (üstü)', 70, 50, 95)],
    short: 'RSI aşırı satım bölgesine düşünce al, aşırı alım bölgesine çıkınca sat.',
    logic: 'RSI < alım eşiği → al. RSI > satış eşiği → sat. Arada pozisyon korunur.',
    works: 'Yatay, bir bant içinde gidip gelen piyasalarda ve aşırı tepki verilmiş kısa düşüşlerde iyi çalışır.',
    fails: 'Güçlü düşüş trendinde "düşen bıçağı tutar": RSI günlerce aşırı satımda kalabilir ve fiyat düşmeye devam eder. Güçlü yükselişte erken satar.',
    tips: 'RSI(2) gibi çok kısa periyotlar kısa vadeli geri çekilmeleri yakalamada popülerdir. Trend filtresi eklemek (bkz. RSI + Trend) genelde sonucu iyileştirir.',
    build: (b, p) => { const r = I.rsi(I.closes(b), p.n); return i => isNaN(r[i]) ? null : r[i] < p.lo ? 1 : r[i] > p.hi ? 0 : null; },
  },
  {
    id: 'rsiTrend', name: 'RSI + Trend Filtresi', cat: 'Ortalamaya dönüş', params: [P('n', 'RSI periyodu', 2, 2, 20), P('lo', 'Alım eşiği', 10, 2, 40), P('exit', 'Satış eşiği', 70, 40, 95), P('trend', 'Trend SMA', 200, 50, 300, 10)],
    short: 'Sadece yükselen trendde (fiyat > SMA200) iken gelen geri çekilmelerde alım yapar.',
    logic: 'Kapanış > SMA(trend) VE RSI < alım eşiği → al. RSI > satış eşiği veya fiyat trendin altına inerse → sat. (Larry Connors\'ın RSI(2) yaklaşımına benzer.)',
    works: 'Yükselen piyasadaki kısa süreli düşüşleri "indirim" olarak değerlendirir. Kazanma oranı genellikle yüksektir.',
    fails: 'Trend aniden dönerse ilk zararı yaşar. Az sayıda işlem üretebilir; işlem başına kazanç küçüktür, maliyetlere duyarlıdır.',
    tips: '"Trend dostundur, geri çekilme fırsattır" prensibinin sistematik hali.',
    build: (b, p) => { const c = I.closes(b), r = I.rsi(c, p.n), s = I.sma(c, p.trend); return i => isNaN(s[i]) || isNaN(r[i]) ? null : c[i] < s[i] ? 0 : r[i] < p.lo ? 1 : r[i] > p.exit ? 0 : null; },
  },
  {
    id: 'macdCross', name: 'MACD Sinyal Kesişimi', cat: 'Momentum', params: [P('f', 'Hızlı', 12, 3, 30), P('s', 'Yavaş', 26, 10, 60), P('sig', 'Sinyal', 9, 3, 20)],
    short: 'MACD çizgisi sinyal çizgisini yukarı keserse al, aşağı keserse sat.',
    logic: 'MACD = EMA(12) − EMA(26). Sinyal = MACD\'nin EMA(9)\'u. MACD > sinyal iken uzun.',
    works: 'Momentumun hızlandığı dönemleri yakalar. Trendli piyasalarda orta vadeli dalgaları takip eder.',
    fails: 'Çok sık sinyal üretir; yatay piyasada yanlış sinyaller ve komisyon birikir.',
    tips: 'Histogramın (MACD − sinyal) büyüyüp küçülmesi momentumun gücünü gösterir.',
    build: (b, p) => { const m = I.macd(I.closes(b), p.f, p.s, p.sig); return i => isNaN(m.signal[i]) ? null : m.line[i] > m.signal[i] ? 1 : 0; },
  },
  {
    id: 'macdZero', name: 'MACD Sıfır Çizgisi', cat: 'Trend takibi', params: [P('f', 'Hızlı', 12, 3, 30), P('s', 'Yavaş', 26, 10, 60)],
    short: 'MACD sıfırın üstündeyse (kısa ortalama uzun ortalamanın üstünde) uzun.',
    logic: 'MACD > 0 → uzun. Bu aslında EMA(12)/EMA(26) kesişimiyle aynı şeydir; daha az sinyal üretir.',
    works: 'Orta vadeli trendlerde sade ve sağlam.',
    fails: 'Yatay piyasada testere etkisi.',
    tips: 'Sinyal kesişimine göre daha geç ama daha güvenilir.',
    build: (b, p) => { const m = I.macd(I.closes(b), p.f, p.s, 9); return i => isNaN(m.line[i]) ? null : m.line[i] > 0 ? 1 : 0; },
  },
  {
    id: 'bbRevert', name: 'Bollinger Bandı Dönüşü', cat: 'Ortalamaya dönüş', params: [P('n', 'Periyot', 20, 5, 60), P('k', 'Std. sapma', 2, 1, 3.5, 0.1)],
    short: 'Fiyat alt banda değince/altına inince al, orta banda (ortalamaya) dönünce sat.',
    logic: 'Kapanış < Alt bant → al. Kapanış > Orta bant → sat. "Fiyat ortalamaya döner" varsayımı.',
    works: 'Yatay, bantlı ve düşük volatiliteli piyasalarda.',
    fails: 'Güçlü trendde fiyat bandın dışında "yürüyebilir" ("band walk"). Düşüş trendinde art arda zarar yazar.',
    tips: 'Bant genişliği daraldığında (sıkışma) genelde sert bir hareket yaklaşır — bkz. Bollinger Kırılımı.',
    build: (b, p) => { const c = I.closes(b), bb = I.bollinger(c, p.n, p.k); return i => isNaN(bb.lower[i]) ? null : c[i] < bb.lower[i] ? 1 : c[i] > bb.mid[i] ? 0 : null; },
  },
  {
    id: 'bbBreakout', name: 'Bollinger Kırılımı', cat: 'Kırılım', params: [P('n', 'Periyot', 20, 5, 60), P('k', 'Std. sapma', 2, 1, 3.5, 0.1)],
    short: 'Fiyat üst bandın üstüne çıkınca al (güç işareti), orta bandın altına inince sat.',
    logic: 'Kapanış > Üst bant → al. Kapanış < Orta bant → sat.',
    works: 'Sıkışmadan sonra başlayan güçlü hareketlerde, momentum hisselerinde.',
    fails: 'Sahte kırılımlarda (fiyat bandı aşıp hemen geri döner) zarar yazar.',
    tips: 'Bollinger Dönüşü ile tam ters mantıktır: hangisinin işe yaradığı piyasanın karakterine bağlıdır. Karşılaştırma sayfasında ikisini yan yana dene!',
    build: (b, p) => { const c = I.closes(b), bb = I.bollinger(c, p.n, p.k); return i => isNaN(bb.upper[i]) ? null : c[i] > bb.upper[i] ? 1 : c[i] < bb.mid[i] ? 0 : null; },
  },
  {
    id: 'donchian', name: 'Donchian Kanalı (Kaplumbağa)', cat: 'Kırılım', params: [P('entry', 'Giriş: N günün zirvesi', 55, 5, 120), P('exit', 'Çıkış: M günün dibi', 20, 3, 60)],
    short: 'Son N günün en yükseğini kırınca al, son M günün en düşüğünü kırınca sat.',
    logic: 'Kapanış > önceki N günün en yükseği → al. Kapanış < önceki M günün en düşüğü → sat. 1980\'lerin ünlü "Turtle Traders" sisteminin temeli.',
    works: 'Uzun ve güçlü trendlerde (emtia, kripto, güçlü hisseler) büyük kazançlar sağlar. Kazanma oranı düşük ama kazananlar kaybedenlerden çok büyüktür.',
    fails: 'Yatay piyasada sahte kırılımlarla seri küçük zararlar. Psikolojik olarak zordur: işlemlerin çoğu kaybeder.',
    tips: 'Trend takipçilerinin mottosu: "Zararları kes, kârları koştur."',
    build: (b, p) => { const H = I.highest(b.map(x => x.h), p.entry), L = I.lowest(b.map(x => x.l), p.exit); return i => i < 1 || isNaN(H[i - 1]) || isNaN(L[i - 1]) ? null : b[i].c > H[i - 1] ? 1 : b[i].c < L[i - 1] ? 0 : null; },
  },
  {
    id: 'supertrend', name: 'Supertrend', cat: 'Trend takibi', params: [P('n', 'ATR periyodu', 10, 5, 30), P('m', 'ATR çarpanı', 3, 1, 6, 0.5)],
    short: 'ATR (oynaklık) tabanlı iz süren bir çizgi. Fiyat çizginin üstündeyse uzun.',
    logic: 'Fiyatın altında/üstünde ATR × çarpan kadar mesafede bir destek/direnç çizgisi tutulur. Kırıldığında yön değişir.',
    works: 'Trendli piyasalarda net ve gürültüsüz sinyal verir. Oynaklığa uyum sağlar.',
    fails: 'Yatay piyasada çarpan küçükse çok sık yön değiştirir.',
    tips: 'Çarpanı büyütmek daha az ama daha geç sinyal üretir.',
    build: (b, p) => { const st = I.supertrend(b, p.n, p.m); return i => isNaN(st.dir[i]) ? null : st.dir[i] > 0 ? 1 : 0; },
  },
  {
    id: 'stoch', name: 'Stokastik Kesişim', cat: 'Ortalamaya dönüş', params: [P('k', '%K periyodu', 14, 5, 30), P('lo', 'Aşırı satım', 20, 5, 40), P('hi', 'Aşırı alım', 80, 60, 95)],
    short: 'Aşırı satım bölgesinde %K, %D\'yi yukarı keserse al; aşırı alımda aşağı keserse sat.',
    logic: '%K = kapanışın son N günlük aralıktaki konumu (0-100). %D = %K\'nın ortalaması.',
    works: 'Yatay piyasalarda dönüş noktalarını yakalamak.',
    fails: 'Güçlü trendlerde gösterge uzun süre aşırı bölgelerde kalır.',
    tips: 'RSI ile benzer mantık, daha hızlı tepki verir.',
    build: (b, p) => { const s = I.stoch(b, p.k, 3, 3); return i => isNaN(s.d[i]) || i < 1 ? null : (cross(s.k, s.d, i) && s.k[i] < p.lo + 10) ? 1 : (crossDown(s.k, s.d, i) && s.k[i] > p.hi - 10) ? 0 : null; },
  },
  {
    id: 'momentum', name: 'Zaman Serisi Momentumu', cat: 'Momentum', params: [P('n', 'Geriye bakış (gün)', 126, 10, 252)],
    short: 'Son N günde fiyat yükselmişse yatırımda kal, düşmüşse çık.',
    logic: 'Getiri(N gün) > 0 → uzun, değilse nakit. Akademik literatürde en çok belgelenmiş etkilerden biri (Moskowitz, Ooi, Pedersen 2012).',
    works: 'Orta-uzun vadeli trendlerde. Kriz dönemlerinde nakde geçerek koruma sağlar.',
    fails: 'Ani dönüşlerde ("momentum çöküşü") geç kalır.',
    tips: '126 gün ≈ 6 ay, 252 gün ≈ 1 yıl.',
    build: (b, p) => { const r = I.roc(I.closes(b), p.n); return i => isNaN(r[i]) ? null : r[i] > 0 ? 1 : 0; },
  },
  {
    id: 'adx', name: 'ADX Trend Gücü', cat: 'Trend takibi', params: [P('n', 'Periyot', 14, 5, 30), P('th', 'ADX eşiği', 25, 10, 40)],
    short: 'Sadece güçlü trend varken (ADX > eşik) ve yön yukarıyken (+DI > −DI) pozisyon alır.',
    logic: 'ADX > eşik VE +DI > −DI → al. −DI > +DI → sat.',
    works: 'Trendin GÜCÜNÜ ölçtüğü için yatay piyasada işlem yapmayı engeller.',
    fails: 'ADX gecikmeli bir göstergedir; trend gücü fark edildiğinde hareketin bir kısmı kaçmış olur.',
    tips: 'ADX yön göstermez, sadece güç gösterir. Yön için +DI/−DI kullanılır.',
    build: (b, p) => { const a = I.adx(b, p.n); return i => isNaN(a.adx[i]) ? null : a.mdi[i] > a.pdi[i] ? 0 : (a.adx[i] > p.th && a.pdi[i] > a.mdi[i]) ? 1 : null; },
  },
  {
    id: 'psar', name: 'Parabolik SAR', cat: 'Trend takibi', params: [P('step', 'Hızlanma adımı', 0.02, 0.01, 0.1, 0.01), P('max', 'Maks. hızlanma', 0.2, 0.1, 0.5, 0.05)],
    short: 'Fiyatı noktalarla takip eden bir iz süren stop. Noktalar fiyatın altındaysa uzun.',
    logic: 'Welles Wilder\'ın göstergesi. Trend ilerledikçe stop seviyesi hızlanarak fiyata yaklaşır.',
    works: 'Güçlü trendlerde kârı korumak, çıkış noktası belirlemek.',
    fails: 'Yatay piyasada sürekli ters döner.',
    tips: 'Genelde tek başına değil, çıkış/stop aracı olarak kullanılır.',
    build: (b, p) => { const s = I.psar(b, p.step, p.max); return i => isNaN(s.dir[i]) ? null : s.dir[i] > 0 ? 1 : 0; },
  },
  {
    id: 'keltner', name: 'Keltner Kanalı Kırılımı', cat: 'Kırılım', params: [P('n', 'Periyot', 20, 5, 60), P('m', 'ATR çarpanı', 2, 0.5, 4, 0.25)],
    short: 'Fiyat EMA + ATR×çarpan üst kanalını kırınca al, EMA\'nın altına inince sat.',
    logic: 'Bollinger\'a benzer ama genişlik standart sapma yerine ATR ile ölçülür; daha düzgün bir kanal üretir.',
    works: 'Oynaklığın arttığı, yeni trend başlangıçlarında.',
    fails: 'Sahte kırılımlar.',
    tips: 'Bollinger bantları Keltner kanalının içine girerse "sıkışma" (squeeze) denir.',
    build: (b, p) => { const k = I.keltner(b, p.n, p.m); return i => isNaN(k.upper[i]) ? null : b[i].c > k.upper[i] ? 1 : b[i].c < k.mid[i] ? 0 : null; },
  },
  {
    id: 'zscore', name: 'Z-Skor Ortalamaya Dönüş', cat: 'Ortalamaya dönüş', params: [P('n', 'Periyot', 20, 5, 100), P('z', 'Giriş: z bunun altına inerse', 1.5, 0.5, 3.5, 0.1), P('x', 'Çıkış: z bunun üstüne çıkarsa', 0.5, -1, 2, 0.1)],
    short: 'Fiyat ortalamasından istatistiksel olarak aşırı uzaklaşınca (z < −eşik) al, ortalamaya dönünce sat.',
    logic: 'z = (Fiyat − SMA) / Std. sapma. z < −giriş eşiği → al. z > çıkış eşiği → sat. (Giriş 2, çıkış 0 seçilirse Bollinger Dönüşü ile aynı stratejiye dönüşür.)',
    works: 'Döviz çiftleri, endeksler gibi ortalamaya dönme eğilimi yüksek varlıklarda.',
    fails: 'Kalıcı fiyat kırılmalarında (şirketin yapısı değiştiğinde) büyük zarar.',
    tips: 'İstatistiksel arbitrajın temel taşı.',
    build: (b, p) => { const z = I.zscore(I.closes(b), p.n); return i => i < p.n ? null : z[i] < -p.z ? 1 : z[i] > p.x ? 0 : null; },
  },
  {
    id: 'ichimoku', name: 'Ichimoku Bulutu', cat: 'Trend takibi', params: [P('t', 'Tenkan', 9, 5, 20), P('k', 'Kijun', 26, 10, 60)],
    short: 'Fiyat bulutun üstünde ve Tenkan > Kijun ise uzun, fiyat bulutun altına inerse sat.',
    logic: 'Bulut = Senkou A ile B arası bölge. Fiyat > bulutun üstü VE Tenkan > Kijun → al. Fiyat < bulutun altı → sat.',
    works: 'Trendli piyasalarda çok katmanlı teyit sağlar.',
    fails: 'Karmaşık ve gecikmeli; yatay piyasada belirsiz sinyaller.',
    tips: 'Japon analistlerin geliştirdiği "tek bakışta denge" grafiği.',
    build: (b, p) => { const x = I.ichimoku(b, p.t, p.k, p.k * 2); return i => { if (isNaN(x.spanB[i])) return null; const top = Math.max(x.spanA[i], x.spanB[i]), bot = Math.min(x.spanA[i], x.spanB[i]); return b[i].c > top && x.tenkan[i] > x.kijun[i] ? 1 : b[i].c < bot ? 0 : null; }; },
  },
  {
    id: 'volTarget', name: 'Volatilite Hedefleme', cat: 'Risk yönetimi', params: [P('target', 'Hedef yıllık oynaklık %', 20, 5, 60), P('n', 'Ölçüm periyodu', 20, 10, 60)],
    short: 'Piyasa sakinken daha çok, çalkantılıyken daha az yatırım yapar.',
    logic: 'Yatırım oranı = Hedef oynaklık / Gerçekleşen oynaklık (en fazla %100). Oran ancak %10\'dan fazla değişirse yeniden dengelenir.',
    works: 'Kriz dönemlerinde oynaklık patlar → pozisyon otomatik küçülür. Risk-ayarlı getiriyi (Sharpe) çoğu zaman iyileştirir.',
    fails: 'Ani çöküşlerde oynaklık ölçümü geç kalır. Dipte az yatırımlı olduğundan toparlanmayı kısmen kaçırır.',
    tips: 'Kurumsal fonların (risk paritesi) temel aracıdır.',
    build: (b, p, o) => { const v = I.hvol(I.closes(b), p.n, o?.ppy || 252); let last = -1; return i => { if (isNaN(v[i]) || !v[i]) return null; const w = Math.min(1, p.target / v[i]); if (Math.abs(w - last) < 0.1) return null; last = w; return +w.toFixed(2); }; },
  },
];

export const CATS = [...new Set(STRATEGIES.map(s => s.cat))];
export const defaults = s => Object.fromEntries((s.params || []).map(p => [p.k, p.def]));

// --- Kural tabanlı (kullanıcının oluşturduğu) stratejiler ---
// Gösterge tanımı: { f: 'sma', n: 20 } veya { f: 'num', v: 30 }
export const RULE_INDICATORS = [
  { f: 'close', label: 'Kapanış fiyatı' }, { f: 'open', label: 'Açılış fiyatı' }, { f: 'high', label: 'Gün yükseği' }, { f: 'low', label: 'Gün düşüğü' },
  { f: 'sma', label: 'SMA (basit ort.)', n: 20 }, { f: 'ema', label: 'EMA (üssel ort.)', n: 20 }, { f: 'rsi', label: 'RSI', n: 14 },
  { f: 'macd', label: 'MACD çizgisi' }, { f: 'macdsig', label: 'MACD sinyal' }, { f: 'macdhist', label: 'MACD histogram' },
  { f: 'bbu', label: 'Bollinger üst', n: 20 }, { f: 'bbm', label: 'Bollinger orta', n: 20 }, { f: 'bbl', label: 'Bollinger alt', n: 20 },
  { f: 'stochk', label: 'Stokastik %K', n: 14 }, { f: 'stochd', label: 'Stokastik %D', n: 14 }, { f: 'atr', label: 'ATR', n: 14 },
  { f: 'adx', label: 'ADX', n: 14 }, { f: 'pdi', label: '+DI', n: 14 }, { f: 'mdi', label: '−DI', n: 14 }, { f: 'cci', label: 'CCI', n: 20 },
  { f: 'willr', label: 'Williams %R', n: 14 }, { f: 'mfi', label: 'MFI (para akışı)', n: 14 }, { f: 'roc', label: 'ROC (değişim %)', n: 10 },
  { f: 'hh', label: 'N günün en yükseği (dün)', n: 20 }, { f: 'll', label: 'N günün en düşüğü (dün)', n: 20 },
  { f: 'vol', label: 'Hacim' }, { f: 'volsma', label: 'Hacim ortalaması', n: 20 }, { f: 'hvol', label: 'Tarihsel volatilite %', n: 20 },
  { f: 'num', label: 'Sabit sayı', v: 0 },
];
export const RULE_OPS = [{ k: 'gt', l: '>' }, { k: 'lt', l: '<' }, { k: 'xup', l: 'yukarı keser' }, { k: 'xdn', l: 'aşağı keser' }];

export function seriesFor(b, d, cache = {}) {
  const key = d.f + ':' + (d.n ?? '') + ':' + (d.v ?? '');
  if (cache[key]) return cache[key];
  const c = I.closes(b), n = +d.n || 14;
  let s;
  switch (d.f) {
    case 'close': s = c; break; case 'open': s = b.map(x => x.o); break; case 'high': s = b.map(x => x.h); break; case 'low': s = b.map(x => x.l); break;
    case 'sma': s = I.sma(c, n); break; case 'ema': s = I.ema(c, n); break; case 'rsi': s = I.rsi(c, n); break;
    case 'macd': s = I.macd(c).line; break; case 'macdsig': s = I.macd(c).signal; break; case 'macdhist': s = I.macd(c).hist; break;
    case 'bbu': s = I.bollinger(c, n).upper; break; case 'bbm': s = I.bollinger(c, n).mid; break; case 'bbl': s = I.bollinger(c, n).lower; break;
    case 'stochk': s = I.stoch(b, n).k; break; case 'stochd': s = I.stoch(b, n).d; break; case 'atr': s = I.atr(b, n); break;
    case 'adx': s = I.adx(b, n).adx; break; case 'pdi': s = I.adx(b, n).pdi; break; case 'mdi': s = I.adx(b, n).mdi; break;
    case 'cci': s = I.cci(b, n); break; case 'willr': s = I.williamsR(b, n); break; case 'mfi': s = I.mfi(b, n); break; case 'roc': s = I.roc(c, n); break;
    case 'hh': { const h = I.highest(b.map(x => x.h), n); s = h.map((_, i) => i ? h[i - 1] : NaN); break; }
    case 'll': { const l = I.lowest(b.map(x => x.l), n); s = l.map((_, i) => i ? l[i - 1] : NaN); break; }
    case 'vol': s = b.map(x => x.v); break; case 'volsma': s = I.sma(b.map(x => x.v), n); break; case 'hvol': s = I.hvol(c, n); break;
    case 'num': s = b.map(() => +d.v); break;
    default: s = b.map(() => NaN);
  }
  return cache[key] = s;
}
function evalCond(b, cnd, cache, i) {
  const a = seriesFor(b, cnd.a, cache), z = seriesFor(b, cnd.b, cache);
  if (isNaN(a[i]) || isNaN(z[i])) return false;
  switch (cnd.op) {
    case 'gt': return a[i] > z[i]; case 'lt': return a[i] < z[i];
    case 'xup': return i > 0 && a[i - 1] <= z[i - 1] && a[i] > z[i];
    case 'xdn': return i > 0 && a[i - 1] >= z[i - 1] && a[i] < z[i];
  }
  return false;
}
const group = (b, g, cache, i) => !g?.conds?.length ? false : g.mode === 'or' ? g.conds.some(c => evalCond(b, c, cache, i)) : g.conds.every(c => evalCond(b, c, cache, i));

// Kullanıcı stratejisini standart forma çevir
export function fromCustom(cs) {
  const base = { id: cs.id, name: cs.name, cat: 'Benim stratejilerim', custom: true, params: [], short: cs.desc || 'Kendi oluşturduğun strateji.', logic: cs.desc || '', works: cs.works || '—', fails: cs.fails || '—', tips: '' };
  if (cs.kind === 'code') {
    base.logic = 'JavaScript kodu ile tanımlı strateji.';
    base.build = (b) => {
      const fn = new Function('i', 'b', 'c', 'I', 'state', cs.code);
      const c = I.closes(b), state = {};
      return i => { try { const r = fn(i, b, c, I, state); return r === 'buy' ? 1 : r === 'sell' ? 0 : r === 'short' ? -1 : typeof r === 'number' ? r : null; } catch (e) { if (!state._err) { state._err = 1; console.warn('Strateji kodu hatası:', e); } return null; } };
    };
  } else {
    base.build = (b) => {
      const cache = {};
      return i => group(b, cs.entry, cache, i) ? 1 : group(b, cs.exit, cache, i) ? 0 : null;
    };
    base.rules = cs;
  }
  return base;
}
