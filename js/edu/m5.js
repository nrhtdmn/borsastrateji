// Modül 9-11: Stratejiler, backtest ve strateji geliştirme, türev ürünler ve ileri konular
export const M9 = {
  id: 'strateji', icon: '♟️', title: 'Yatırım ve İşlem Stratejileri', level: 'Orta-İleri',
  desc: 'Strateji türleri, zaman dilimleri, trend takibi, ortalamaya dönüş, piyasa rejimleri, faktör yatırımı ve portföy stratejileri.',
  lessons: [
    {
      id: 's1', title: 'Strateji türleri haritası', min: 8,
      body: `
<p>Her strateji piyasada var olduğu düşünülen bir <b>eğilimi (avantajı)</b> sömürmeye çalışır. Avantajın kaynağını bilmek, stratejinin ne zaman çalışıp ne zaman çalışmayacağını anlamanı sağlar.</p>
<table><tr><th>Tür</th><th>Temel fikir</th><th>Avantajın kaynağı</th><th>Örnek</th></tr>
<tr><td><b>Trend takibi</b></td><td>Yükselen yükselmeye devam eder</td><td>Yatırımcıların bilgiye yavaş tepki vermesi, sürü davranışı</td><td>SMA kesişimi, Supertrend</td></tr>
<tr><td><b>Momentum</b></td><td>Son dönemde en çok kazananlar kazanmaya devam eder</td><td>Benzer davranışsal etkiler</td><td>6-12 aylık getiri sıralaması</td></tr>
<tr><td><b>Ortalamaya dönüş</b></td><td>Aşırı hareketler düzeltilir</td><td>Aşırı tepki, likidite ihtiyacı olan satıcılar</td><td>RSI dönüşü, Bollinger dönüşü</td></tr>
<tr><td><b>Kırılım</b></td><td>Önemli seviyeler aşılınca hareket hızlanır</td><td>Stop emirleri, yeni katılımcılar</td><td>Donchian, Keltner</td></tr>
<tr><td><b>Değer</b></td><td>Ucuz şirketler zamanla değerine ulaşır</td><td>Kötü haberlere aşırı tepki, sabırsızlık</td><td>Düşük F/K, PD/DD</td></tr>
<tr><td><b>Temettü / gelir</b></td><td>Düzenli nakit akışı</td><td>Olgun, kârlı şirketler</td><td>Temettü verimi stratejileri</td></tr>
<tr><td><b>Pasif</b></td><td>Piyasayı yenmeye çalışma, piyasanın kendisini al</td><td>Düşük maliyet, uzun vadeli ekonomik büyüme</td><td>Al-tut, endeks fonu, DCA</td></tr></table>
<h2>Önemli içgörü: zıt stratejiler</h2>
<p>Trend takibi ve ortalamaya dönüş birbirinin tam tersidir. Biri "yükselen daha da yükselir" der, diğeri "çok yükselen düşer". İkisi de doğrudur — <b>farklı zaman dilimlerinde ve farklı piyasa koşullarında</b>. Akademik literatürde kabaca: çok kısa vadede (günler-haftalar) ortalamaya dönüş, orta vadede (3-12 ay) momentum, çok uzun vadede (3-5 yıl) yine ortalamaya dönüş eğilimleri gözlemlenmiştir.</p>
<div class="box tip">Tüm hazır stratejilerin ayrıntılı açıklaması <a href="#/rehber">Strateji Rehberi</a>'nde. Hangi türün hangi koşulda öne çıktığını <a href="#/karsilastir">Karşılaştırma</a>'daki "Strateji türlerine göre" tablosunda görebilirsin.</div>`,
      quiz: [
        { q: 'Trend takibi ile ortalamaya dönüş arasındaki ilişki nedir?', o: ['Aynı stratejidir', 'Birbirinin zıttıdır ve farklı koşullarda çalışır', 'İkisi de hiç çalışmaz', 'Sadece kriptoda geçerlidir'], a: 1 },
        { q: 'Değer yatırımının avantajı genelde neye dayanır?', o: ['Yüksek frekanslı işlem', 'Kötü haberlere aşırı tepki ve sabırsızlık', 'Kaldıraç', 'Teknik göstergeler'], a: 1 },
        { q: 'Orta vadede (3-12 ay) hangi etki akademik olarak daha çok gözlemlenmiştir?', o: ['Momentum', 'Ortalamaya dönüş', 'Hiçbiri', 'Rastgele yürüyüş'], a: 0 },
      ],
    },
    {
      id: 's2', title: 'Zaman dilimleri ve işlem tarzları', min: 6,
      body: `
<table><tr><th>Tarz</th><th>Tutma süresi</th><th>Özellikler</th></tr>
<tr><td><b>Scalping</b></td><td>Saniye-dakika</td><td>Çok sayıda küçük kazanç. Maliyet ve teknoloji kritik. Bireysel için çok zor.</td></tr>
<tr><td><b>Gün içi (day trading)</b></td><td>Gün içinde kapanır</td><td>Gece riski yok ama tam zamanlı dikkat gerekir. Araştırmalar bireysel gün içi işlemcilerin büyük çoğunluğunun uzun vadede kaybettiğini gösterir.</td></tr>
<tr><td><b>Swing</b></td><td>Günler-haftalar</td><td>Kısa-orta vadeli dalgaları yakalar. Çalışan biri için uygun.</td></tr>
<tr><td><b>Pozisyon</b></td><td>Haftalar-aylar</td><td>Büyük trendleri hedefler. Daha az işlem, daha az maliyet.</td></tr>
<tr><td><b>Uzun vadeli yatırım</b></td><td>Yıllar</td><td>Temel analiz ağırlıklı. Bileşik getiriden en çok faydalanır.</td></tr></table>
<h2>Hangi tarz sana uygun?</h2>
<ul><li><b>Zamanın:</b> Gün içinde ekrana bakamıyorsan gün içi işlem sana göre değil.</li>
<li><b>Kişiliğin:</b> Sabırsızsan uzun vade zor gelebilir; kolay stres oluyorsan kısa vade yıpratır.</li>
<li><b>Sermayen ve maliyetlerin:</b> Küçük sermayede sık işlemin komisyonu oransal olarak daha ağırdır.</li></ul>
<p>Kısa vadede fiyat hareketlerinin büyük kısmı <b>gürültüdür</b>; vade uzadıkça şirketin temelleri ve ekonomik eğilimler daha belirleyici olur.</p>
<div class="box tip">Bu laboratuvar günlük verilerle çalışır; swing, pozisyon ve uzun vadeli tarzlar için idealdir. Laboratuvardaki "Ort. tutma süresi" metriği stratejinin hangi tarza girdiğini gösterir.</div>`,
      quiz: [
        { q: 'Çalışan ve gün içinde ekrana bakamayan biri için hangi tarz daha uygundur?', o: ['Scalping', 'Gün içi', 'Swing veya pozisyon', 'Hiçbiri'], a: 2 },
        { q: 'Kısa vadeli fiyat hareketleri için hangisi doğrudur?', o: ['Tamamen temellere bağlıdır', 'Büyük kısmı gürültüdür', 'Hiç hareket olmaz', 'Her zaman tahmin edilebilir'], a: 1 },
        { q: 'Küçük sermayede sık işlem yapmanın dezavantajı nedir?', o: ['Maliyetlerin oransal ağırlığı', 'Vergi muafiyeti', 'Daha az risk', 'Avantajı yok'], a: 0 },
      ],
    },
    {
      id: 's3', title: 'Trend takibi derinlemesine', min: 8,
      body: `
<p>Trend takibi, onlarca yıldır farklı piyasalarda (hisse, emtia, döviz, tahvil) çalıştığı belgelenmiş en eski sistematik yaklaşımlardan biridir. Büyük "CTA" fonlarının temel stratejisidir.</p>
<h2>Karakteristik özellikleri</h2>
<ul><li><b>Düşük kazanma oranı (%30-45)</b>, ama kazanan işlemler kaybedenlerden çok büyük.</li>
<li>Getirilerin büyük kısmı birkaç büyük trendden gelir. Bu trendleri kaçırmamak için her sinyali almak gerekir.</li>
<li><b>Kriz alfası:</b> Uzun ayı piyasalarında nakde veya kısa pozisyona geçerek korur (2008 gibi).</li>
<li>Yatay piyasalarda uzun süren küçük kayıp serileri ("testere") — psikolojik olarak en zor kısım.</li></ul>
<h2>Bileşenler</h2>
<ol><li><b>Trend tanımı:</b> Fiyat &gt; SMA200, SMA50 &gt; SMA200, N günlük zirve kırılımı, pozitif momentum...</li>
<li><b>Giriş:</b> Trend başladığında veya geri çekilmede.</li>
<li><b>Çıkış:</b> Trend bittiğinde veya iz süren stop ile. "Kârları koştur."</li>
<li><b>Pozisyon büyüklüğü:</b> Volatiliteye göre (ATR).</li></ol>
<div class="box ex"><b>Turtle Traders (1983):</b> Richard Dennis, trading'in öğretilebileceğini kanıtlamak için bir grup acemiyi 2 haftada eğitti. Kurallar basitti: 20 veya 55 günlük zirve kırılınca al, 10 veya 20 günlük dip kırılınca çık, pozisyonu ATR'ye göre boyutlandır. Grubun önemli bir kısmı sonraki yıllarda ciddi kazançlar elde etti. Laboratuvardaki "Donchian Kanalı" bu sistemin basitleştirilmiş halidir.</div>
<div class="box tip"><b>Deney:</b> <a href="#/karsilastir">Karşılaştırma</a>'da "Kripto" ve "Emtia &amp; döviz" sepetlerinde trend stratejilerini, "Endeksler" sepetiyle karşılaştır. Trendin güçlü olduğu varlıklarda performansın nasıl değiştiğini gör.</div>`,
      quiz: [
        { q: 'Trend takip sistemlerinin tipik kazanma oranı nedir?', o: ['%30-45', '%70-90', '%95+', '%0-5'], a: 0 },
        { q: 'Trend takibinin en zor dönemi hangisidir?', o: ['Güçlü boğa', 'Güçlü ayı', 'Yatay/testere piyasa', 'Bilanço sezonu'], a: 2 },
        { q: 'Turtle Traders sisteminin giriş kuralı neydi?', o: ['RSI 30 altı', 'N günlük zirvenin kırılması', 'F/K 10 altı', 'Altın kesişim'], a: 1 },
      ],
    },
    {
      id: 's4', title: 'Ortalamaya dönüş derinlemesine', min: 7,
      body: `
<p>Ortalamaya dönüş, fiyatların aşırı uzaklaştıktan sonra "normal" seviyelerine dönme eğilimini sömürür.</p>
<h2>Karakteristik özellikleri</h2>
<ul><li><b>Yüksek kazanma oranı (%60-75)</b>, ama kazançlar küçük.</li>
<li>Ara sıra gelen büyük kayıplar (trend başladığında "düşen bıçağı tutmak") tüm kazançları silebilir.</li>
<li>Kısa tutma süreleri (genelde birkaç gün).</li>
<li>İşlem maliyetlerine çok duyarlı.</li></ul>
<h2>Nerede daha iyi çalışır?</h2>
<ul><li>Endeksler ve büyük, likit hisseler (tek şirket riskinin dağıldığı yerler).</li>
<li>Yatay, bantlı piyasalar.</li>
<li>Kısa vadeli aşırı tepkiler (panik satışları).</li></ul>
<h2>Riskini azaltmak</h2>
<ul><li><b>Trend filtresi:</b> Sadece uzun vadeli yükseliş trendindeki geri çekilmelerde al (RSI + Trend stratejisi).</li>
<li><b>Zaman stopu:</b> Birkaç gün içinde dönüş olmazsa çık.</li>
<li><b>Felaket stopu:</b> Geniş ama mutlaka bir zarar kes.</li></ul>
<div class="box warn">Tek hisselerde ortalamaya dönüş tehlikelidir: bir şirket gerçekten kötüye gidiyorsa "ortalama" kalıcı olarak aşağı kayar. %50 düşen hisse "ucuzladı" değil, belki de haklı olarak değer kaybetti.</div>`,
      quiz: [
        { q: 'Ortalamaya dönüş stratejilerinin tipik riski nedir?', o: ['Çok düşük kazanma oranı', 'Ara sıra gelen büyük kayıplar', 'Hiç işlem yapmamak', 'Yüksek vergi'], a: 1 },
        { q: 'Ortalamaya dönüş riskini azaltmanın bir yolu nedir?', o: ['Kaldıraç kullanmak', 'Trend filtresi eklemek', 'Stopları kaldırmak', 'Sığ hisseler seçmek'], a: 1 },
        { q: 'Ortalamaya dönüş genelde nerede daha iyi çalışır?', o: ['Güçlü trendli kripto', 'Endeksler ve likit büyük hisseler', 'Penny stocklar', 'Halka arzlar'], a: 1 },
      ],
    },
    {
      id: 's5', title: 'Piyasa rejimleri: hangi strateji ne zaman?', min: 8,
      body: `
<p>Hiçbir strateji her zaman çalışmaz. Piyasalar farklı "rejimlerden" geçer ve her rejimin kazananı farklıdır. Bu, bu laboratuvarın en önemli dersidir.</p>
<h2>Rejimleri tanımlamak</h2>
<table><tr><th>Rejim</th><th>Basit tanım</th><th>Genelde öne çıkan</th></tr>
<tr><td><b>Boğa</b></td><td>Fiyat &gt; SMA200 ve SMA200 yükseliyor</td><td>Al-tut, trend takibi, momentum</td></tr>
<tr><td><b>Ayı</b></td><td>Fiyat &lt; SMA200 ve SMA200 düşüyor</td><td>Trend filtreleri (nakde geçen), kısa pozisyon</td></tr>
<tr><td><b>Yatay</b></td><td>Diğer durumlar</td><td>Ortalamaya dönüş</td></tr>
<tr><td><b>Yüksek oynaklık</b></td><td>Son 20 gün oynaklığı &gt; 1 yıllık ortalama</td><td>Küçük pozisyonlar, volatilite hedefleme</td></tr>
<tr><td><b>Düşük oynaklık</b></td><td>Tersi</td><td>Trend devamı, kırılım beklentisi</td></tr></table>
<h2>Ayı piyasası paradoksu</h2>
<p>Laboratuvar sonuçlarında şunu görebilirsin: "Ayı" etiketli günlerde al-tut bazen şaşırtıcı derecede yüksek getiri gösterir. Bunun nedeni, en sert yükseliş günlerinin çoğunun ayı piyasalarındaki tepki rallilerinde ve dipten dönüşlerde yaşanmasıdır. Ayrıca rejim tanımı (SMA200) gecikmelidir: dipten dönüşün ilk haftaları hâlâ "ayı" olarak etiketlenir.</p>
<h2>Rejim değişimi en büyük risktir</h2>
<p>10 yıllık boğa piyasasında test edilen bir strateji, ilk ayı piyasasında çökebilir. Bu yüzden bir stratejiyi mutlaka <b>farklı rejimleri içeren</b> uzun dönemlerde test et.</p>
<div class="box tip"><b>Ana deney:</b> <a href="#/karsilastir">Karşılaştırma</a> sayfasında tüm stratejileri seç ve "Karışık" sepette çalıştır. "Hangi koşulda hangi strateji?" tablosunu incele. Sonra aynı testi sadece "BIST büyükleri" ile tekrarla. Sonuçların varlık sınıfına göre nasıl değiştiğini not et.</div>`,
      quiz: [
        { q: 'Yatay piyasada genelde hangi strateji türü öne çıkar?', o: ['Trend takibi', 'Ortalamaya dönüş', 'Kırılım', 'Momentum'], a: 1 },
        { q: 'Bir stratejiyi test ederken neden farklı rejimleri içeren uzun dönem seçilmelidir?', o: ['Daha çok işlem için', 'Rejim değişimine dayanıklılığı görmek için', 'Grafik daha güzel olsun diye', 'Gerek yoktur'], a: 1 },
        { q: 'SMA200 tabanlı rejim tanımının zayıflığı nedir?', o: ['Çok hızlıdır', 'Gecikmelidir', 'Hacmi kullanır', 'Sadece kriptoda çalışır'], a: 1 },
      ],
    },
    {
      id: 's6', title: 'Faktör yatırımı', min: 7,
      body: `
<p>Akademik finans, uzun vadede piyasa ortalamasının üstünde getiri sağladığı gözlemlenen bazı hisse özelliklerini ("faktörleri") tanımlamıştır (Fama-French ve devamı çalışmalar).</p>
<table><tr><th>Faktör</th><th>Tanım</th><th>Olası açıklama</th></tr>
<tr><td><b>Piyasa (beta)</b></td><td>Hisse piyasasında olmak</td><td>Risk primi</td></tr>
<tr><td><b>Değer</b></td><td>Düşük F/K, PD/DD'li hisseler</td><td>Risk primi veya aşırı kötümserlik</td></tr>
<tr><td><b>Büyüklük</b></td><td>Küçük şirketler</td><td>Likidite ve risk primi (etkisi tartışmalı)</td></tr>
<tr><td><b>Momentum</b></td><td>Son 12 ayda en çok kazananlar</td><td>Yatırımcıların yavaş tepkisi</td></tr>
<tr><td><b>Kalite</b></td><td>Yüksek kârlılık, düşük borç, istikrarlı kazanç</td><td>Piyasanın kaliteyi yeterince fiyatlamaması</td></tr>
<tr><td><b>Düşük volatilite</b></td><td>Az oynak hisseler</td><td>Yatırımcıların "piyango hisselerine" fazla ödemesi</td></tr></table>
<h2>Dikkat edilmesi gerekenler</h2>
<ul><li>Faktörler <b>uzun süreler boyunca</b> (bazen 10 yıl) piyasanın gerisinde kalabilir. Değer faktörü 2010'larda uzun süre zayıf kaldı.</li>
<li>Herkes bildikten sonra etkiler zayıflayabilir.</li>
<li>Faktörleri birleştirmek (örn. değer + momentum) tek başına kullanmaktan daha istikrarlı olabilir; çünkü biri zayıfken diğeri güçlü olma eğilimindedir.</li></ul>
<div class="box tip">Bu laboratuvardaki "Zaman Serisi Momentumu" ve "Volatilite Hedefleme" stratejileri, momentum ve düşük volatilite fikirlerinin tek varlık üzerinde uygulanmış halleridir.</div>`,
      quiz: [
        { q: 'Değer faktörü hangi hisseleri tercih eder?', o: ['Yüksek F/K', 'Düşük F/K ve PD/DD', 'En çok yükselenler', 'En oynaklar'], a: 1 },
        { q: 'Faktör yatırımının riski nedir?', o: ['Faktörler uzun süre piyasanın gerisinde kalabilir', 'Hiç riski yoktur', 'Yasal değildir', 'Sadece tahvillerde çalışır'], a: 0 },
        { q: 'Düşük volatilite anomalisinin olası açıklaması nedir?', o: ['Yatırımcıların "piyango" hisselerine fazla ödemesi', 'Düşük komisyon', 'Devlet desteği', 'Yüksek temettü zorunluluğu'], a: 0 },
      ],
    },
    {
      id: 's7', title: 'Portföy stratejileri ve yeniden dengeleme', min: 7,
      body: `
<h2>Varlık dağılımı (asset allocation)</h2>
<p>Araştırmalar, portföy getirisindeki dalgalanmanın büyük bölümünün hangi hisseyi seçtiğinden çok <b>varlık sınıfları arasındaki dağılımdan</b> kaynaklandığını gösterir.</p>
<ul><li><b>60/40:</b> %60 hisse, %40 tahvil. Klasik dengeli portföy.</li>
<li><b>All Weather (Ray Dalio):</b> Hisse, uzun ve orta vadeli tahvil, altın ve emtia; her ekonomik ortamda dengeli olmayı hedefler.</li>
<li><b>Kalıcı portföy (Harry Browne):</b> %25 hisse, %25 uzun tahvil, %25 altın, %25 nakit.</li>
<li><b>Çekirdek-uydu:</b> Portföyün büyük kısmı (çekirdek) düşük maliyetli endeks fonlarında, küçük kısmı (uydu) aktif fikirlerde.</li></ul>
<h2>Yeniden dengeleme</h2>
<p>Zamanla yükselen varlığın ağırlığı artar. Belirli aralıklarla (yılda bir) veya ağırlık hedeften çok saptığında (±%5) başlangıç oranlarına dönülür. Bu, sistematik olarak "pahalıyı satıp ucuzu almak" anlamına gelir ve riski kontrol altında tutar.</p>
<div class="box ex">Hedef %60 hisse / %40 altın. Bir yılda hisseler çok yükseldi: %75 / %25. Yeniden dengeleme: hisselerin bir kısmını satıp altın alarak %60/%40'a dön.</div>
<h2>Türkiye bağlamında</h2>
<p>TL bazlı yatırımcı için portföyde döviz/altın gibi TL dışı varlıklar kur şoklarına karşı önemli bir dengeleyicidir. Farklı ağırlıklarla birden fazla manuel profil açarak (örn. "%100 BIST", "%50 BIST + %50 altın") hangisinin daha istikrarlı büyüdüğünü canlı olarak izleyebilirsin.</p>`,
      quiz: [
        { q: 'Yeniden dengeleme sistematik olarak ne yapmak anlamına gelir?', o: ['Ucuzu satıp pahalıyı almak', 'Pahalılaşanı satıp ucuzlayanı almak', 'Her şeyi satmak', 'Kaldıraç eklemek'], a: 1 },
        { q: 'Çekirdek-uydu yaklaşımında çekirdek genelde nedir?', o: ['Kaldıraçlı türevler', 'Düşük maliyetli endeks fonları', 'Kripto', 'Tek bir hisse'], a: 1 },
        { q: 'Portföy dalgalanmasını en çok ne belirler?', o: ['Hisse seçimi', 'Varlık sınıfları arasındaki dağılım', 'İşlem saati', 'Aracı kurum'], a: 1 },
      ],
    },
  ],
};

export const M10 = {
  id: 'backtest', icon: '🧪', title: 'Backtest ve Strateji Geliştirme', level: 'İleri',
  desc: 'Backtest sonuçlarını doğru okumak, yaygın tuzaklar, sağlam strateji geliştirme süreci ve bu laboratuvarla uygulamalı egzersizler.',
  lessons: [
    {
      id: 'k1', title: 'Backtest nedir, sonuçlar nasıl okunur?', min: 9,
      body: `
<p><b>Backtest (geriye dönük test)</b>, bir stratejinin kurallarını geçmiş verilere uygulayıp "bu kuralları geçmişte uygulasaydım ne olurdu?" sorusunu cevaplamaktır.</p>
<h2>Bu laboratuvarda backtest nasıl çalışır?</h2>
<ul><li>Strateji her günün <b>kapanışında</b> karar verir.</li>
<li>İşlem <b>ertesi günün açılışında</b> yapılır (geleceği görme hatası yok).</li>
<li>Her işleme komisyon ve kayma eklenir.</li>
<li>Zarar kes / kâr al gün içi en yüksek / en düşük fiyata göre kontrol edilir; boşluklu açılışta açılış fiyatından dolar.</li></ul>
<h2>Metrikler</h2>
<table><tr><th>Metrik</th><th>Soru</th><th>Yorum</th></tr>
<tr><td>Toplam getiri / CAGR</td><td>Ne kadar kazandırdı?</td><td>Al-tut ile karşılaştır.</td></tr>
<tr><td>Maksimum düşüş</td><td>En kötü anda ne kadar eridi?</td><td>Dayanabilir miydin?</td></tr>
<tr><td>Sharpe</td><td>Risk başına getiri</td><td>&gt;1 iyi, &gt;2 çok iyi (şüphelen)</td></tr>
<tr><td>Sortino</td><td>Aşağı yönlü risk başına getiri</td><td>Sharpe'tan yüksekse yukarı yönlü oynaklık fazla</td></tr>
<tr><td>Calmar</td><td>Düşüş başına getiri</td><td>&gt;0,5 kabul edilebilir</td></tr>
<tr><td>Kazanma oranı, kâr faktörü</td><td>Ne sıklıkla ve ne kadar kazanıyor?</td><td>Beklenti dersini hatırla</td></tr>
<tr><td>İşlem sayısı</td><td>Sonuç istatistiksel olarak anlamlı mı?</td><td>&lt;30 işlem → şans payı yüksek</td></tr>
<tr><td>Piyasada kalma</td><td>Zamanın ne kadarında pozisyondaydı?</td><td>Düşük maruziyetle benzer getiri = verimli</td></tr></table>
<h2>Risk-ayarlı düşün</h2>
<div class="box ex">Strateji A: %200 getiri, %65 maks. düşüş. Strateji B: %120 getiri, %20 maks. düşüş. B, kaldıraçla veya daha büyük pozisyonla A'nın getirisine ulaşabilir ve yine de daha az düşüş yaşatabilir. Ayrıca B'ye gerçek hayatta sadık kalmak çok daha kolaydır.</div>
<div class="box tip">Laboratuvarın otomatik yorum kutuları, sonuçları al-tut ile karşılaştırır ve düşük işlem sayısı, yüksek maliyet gibi uyarıları gösterir. "Piyasa koşulları" sekmesi ise stratejinin hangi rejimde kazandığını ayrıştırır.</div>`,
      quiz: [
        { q: 'Bu laboratuvarda sinyal ne zaman oluşur, işlem ne zaman yapılır?', o: ['Açılışta sinyal, kapanışta işlem', 'Kapanışta sinyal, ertesi gün açılışta işlem', 'Aynı anda', 'Haftalık'], a: 1 },
        { q: 'Sadece 8 işlemlik bir backtest sonucu için ne söylenebilir?', o: ['Kesin güvenilirdir', 'Şans payı yüksektir', 'Sharpe hesaplanamaz', 'Mükemmeldir'], a: 1 },
        { q: 'Hangisi risk-ayarlı bir metriktir?', o: ['Toplam getiri', 'Sharpe oranı', 'İşlem sayısı', 'Son sermaye'], a: 1 },
      ],
    },
    {
      id: 'k2', title: 'Backtest tuzakları', min: 9,
      body: `
<p>Kâğıt üstünde mükemmel görünen stratejilerin çoğu gerçek hayatta başarısız olur. Sebepleri:</p>
<h2>1. Aşırı uyum (overfitting)</h2>
<p>Parametreleri ve kuralları geçmiş veriye o kadar iyi ayarlarsın ki strateji geçmişin <b>gürültüsünü</b> ezberler. Gelecekte gürültü farklı olacağı için çöker.</p>
<p><b>Belirtiler:</b> Çok fazla kural, çok spesifik parametreler (SMA 47 ve 183 gibi), parametreler biraz değişince sonucun çökmesi, olağanüstü Sharpe.</p>
<h2>2. Geleceği görme (look-ahead bias)</h2>
<p>Karar anında bilinmeyen bir bilgiyi kullanmak. Örneğin bugünün kapanış fiyatıyla sinyal üretip yine bugünün kapanışından işlem yapmak; veya bilançoyu açıklanma tarihinden önce kullanmak.</p>
<h2>3. Hayatta kalma yanlılığı (survivorship bias)</h2>
<p>Sadece bugün hâlâ işlem gören şirketleri test etmek. Batan, borsadan çıkan şirketler veride yoktur; bu da sonuçları iyimser gösterir. Bu uygulamadaki hisse listesi de bugünün büyük şirketlerinden oluşur — bunu akılda tut!</p>
<h2>4. Veri madenciliği (data snooping)</h2>
<p>100 farklı strateji test edersen bazıları tamamen şans eseri harika görünür. "En iyisini" seçmek, şansı seçmek olabilir.</p>
<h2>5. Maliyetleri ve likiditeyi yok saymak</h2>
<p>Komisyonsuz, kaymasız testler özellikle kısa vadeli stratejileri olduğundan çok iyi gösterir. Sığ hisselerde büyük pozisyonların gerçekte o fiyattan alınamayacağı unutulur.</p>
<h2>6. Rejim değişimi</h2>
<p>Strateji sadece bir piyasa rejiminde test edildiyse, rejim değişince çalışmayabilir.</p>
<div class="box tip"><b>Deney:</b> <a href="#/optimizasyon">Optimizasyon</a> sayfasında bir stratejinin parametrelerini optimize et. Örneklem içi en iyi parametrelerin örneklem dışında nasıl performans gösterdiğine bak. Genellikle bozulma göreceksin — aşırı uyumun canlı gösterimi.</div>`,
      quiz: [
        { q: 'Bugünün kapanışıyla sinyal üretip bugünün kapanışından işlem yapmak hangi hatadır?', o: ['Survivorship bias', 'Look-ahead bias', 'Overfitting', 'Data snooping'], a: 1 },
        { q: 'Sadece bugün işlem gören şirketleri test etmek hangi yanlılığa yol açar?', o: ['Hayatta kalma yanlılığı', 'Çapalama', 'Kayıptan kaçınma', 'Look-ahead'], a: 0 },
        { q: 'Parametreler biraz değişince sonuçların çökmesi neyin belirtisidir?', o: ['Sağlam strateji', 'Aşırı uyum', 'Yüksek likidite', 'Düşük maliyet'], a: 1 },
      ],
    },
    {
      id: 'k3', title: 'Sağlam strateji geliştirme süreci', min: 8,
      body: `
<ol>
<li><b>Hipotez:</b> Neden çalışmalı? Avantajın kaynağı ne? ("Yatırımcılar kötü haberlere aşırı tepki veriyor, kısa vadeli düşüşler toparlanıyor.") Mantıklı bir hikâyesi olmayan kalıplar genelde tesadüftür.</li>
<li><b>Basit kurallar:</b> Hipotezi en basit kurallarla ifade et. Az parametre.</li>
<li><b>Geniş test:</b> Farklı varlıklarda, farklı dönemlerde, farklı rejimlerde. Sadece bir hissede çalışan strateji şüphelidir.</li>
<li><b>Parametre sağlamlığı:</b> Komşu parametreler de iyi sonuç vermeli (optimizasyon ısı haritasında "plato" arayın, tek bir parlak hücre değil).</li>
<li><b>Örneklem dışı test:</b> Verinin bir kısmını hiç dokunmadan sakla, en sonda test et.</li>
<li><b>Gerçekçi maliyetler:</b> Komisyon, kayma ve gerekirse daha kötü senaryolar.</li>
<li><b>Monte Carlo:</b> İşlem sırasının şansa bağlı etkisini gör; kötü senaryoya hazırlıklı ol.</li>
<li><b>İleriye dönük test (paper trading):</b> Gerçek zamanlı, sanal parayla aylarca çalıştır.</li>
<li><b>Küçük gerçek sermaye:</b> Sonuçlar tutarlıysa küçük miktarla başla.</li>
</ol>
<h2>Walk-forward analizi</h2>
<p>Daha ileri bir yöntem: Veriyi pencerelere böl. Her pencerede geçmiş kısımda optimize et, sonraki kısımda test et, pencereyi kaydır. Böylece strateji sürekli "görmediği" veride sınanır.</p>
<div class="box tip">Bu laboratuvar sürecin tüm adımlarını destekler: Atölye (2), Karşılaştırma (3), Optimizasyon (4-5), Test ayarları (6), Monte Carlo (7) ve Strateji Botları (8).</div>`,
      quiz: [
        { q: 'Strateji geliştirmede ilk adım ne olmalıdır?', o: ['Parametre optimizasyonu', 'Mantıklı bir hipotez', 'Gerçek parayla başlamak', 'Kaldıraç belirlemek'], a: 1 },
        { q: 'Optimizasyon ısı haritasında ne aranmalıdır?', o: ['Tek bir parlak hücre', 'Geniş bir iyi sonuç bölgesi (plato)', 'En kötü hücre', 'Rastgele hücre'], a: 1 },
        { q: 'Paper trading hangi adımdır?', o: ['Hipotezden önce', 'Backtest sonrası, gerçek paradan önce', 'Gerçek paradan sonra', 'Gereksiz'], a: 1 },
      ],
    },
    {
      id: 'k4', title: 'Uygulamalı egzersizler: laboratuvar rehberi', min: 10,
      body: `
<p>Bu derste öğrendiklerini laboratuvarda uygulayacağın adım adım egzersizler var. Her birini yap ve sonuçları yatırım günlüğüne not et.</p>
<h2>Egzersiz 1: Al-tut'u yenmek ne kadar zor?</h2>
<ol><li><a href="#/karsilastir">Karşılaştırma</a>'da "Endeksler" sepetini ve tüm stratejileri seç, son 5 yılı test et.</li>
<li>Genel sıralamada kaç strateji toplam getiride al-tut'u geçti? Kaçı Sharpe'ta geçti?</li>
<li><b>Ders:</b> Getiriyi yenmek zordur; ama riski azaltmak çoğu zaman mümkündür.</li></ol>
<h2>Egzersiz 2: Aynı strateji, farklı varlıklar</h2>
<ol><li><a href="#/lab/XU100.IS/donchian">Donchian kanalını BIST 100'de</a> test et, sonra BTCUSDT ve GC=F (altın) ile tekrarla.</li>
<li>Hangisinde en iyi çalıştı? Neden? (İpucu: trendin gücü ve sürekliliği)</li></ol>
<h2>Egzersiz 3: Rejim analizi</h2>
<ol><li>"RSI Aşırı Satım Dönüşü" ve "Trend Filtresi" stratejilerini THYAO'da 10 yıllık dönemde test et.</li>
<li>Her birinin "Piyasa koşulları" sekmesine bak. Hangisi ayı piyasasında koruyor, hangisi yatayda kazandırıyor?</li></ol>
<h2>Egzersiz 4: Aşırı uyumu yakalamak</h2>
<ol><li><a href="#/optimizasyon">Optimizasyon</a>'da SMA kesişimini bir hissede optimize et.</li>
<li>En iyi parametreler örneklem dışında ne oldu? Varsayılan 50/200 ile karşılaştır.</li></ol>
<h2>Egzersiz 5: Stop'un etkisi</h2>
<ol><li>Bir trend stratejisini %0, %5, %10 zarar kes ve %15 iz süren stop ile test et.</li>
<li>Getiri, maks. düşüş ve işlem sayısındaki değişimi tablo halinde not et.</li></ol>
<h2>Egzersiz 6: Kendi stratejin</h2>
<ol><li><a href="#/atolye">Atölye</a>'de bir hipotezle kendi kural tabanlı stratejini kur.</li>
<li>En az 5 farklı varlıkta test et. Sonra kaydet ve Karşılaştırma'da hazır stratejilerle yarıştır.</li></ol>
<h2>Egzersiz 7: Canlı yarış</h2>
<ol><li><a href="#/profiller">Profiller</a>'de "Strateji yarışı başlat" ile 5-6 stratejiyi aynı sembollerde bugünden başlat.</li>
<li>Kendi manuel profilinle de aynı sembollerde işlem yap.</li>
<li>Birkaç hafta/ay sonra Panel'deki yarışı incele. Backtest beklentilerinle ileriye dönük sonuçlar uyuşuyor mu?</li></ol>`,
      quiz: [
        { q: 'Bir stratejinin farklı varlıklarda farklı sonuç vermesinin ana nedeni nedir?', o: ['Veri hatası', 'Varlıkların karakteri (trend gücü, oynaklık) farklıdır', 'Komisyon farkı', 'Rastlantı'], a: 1 },
        { q: 'İleriye dönük testin (canlı bot) backtestten farkı nedir?', o: ['Fark yoktur', 'Gelecek bilinmediği için aşırı uyum yapılamaz', 'Daha hızlıdır', 'Komisyon yoktur'], a: 1 },
        { q: 'Al-tut\'u yenmek konusunda hangisi daha gerçekçidir?', o: ['Getiride kolayca yenilir', 'Getiriyi yenmek zor, riski azaltmak daha mümkündür', 'Hiçbir şekilde yenilemez', 'Sadece kaldıraçla yenilir'], a: 1 },
      ],
    },
  ],
};

export const M11 = {
  id: 'ileri', icon: '🧩', title: 'Türev Ürünler ve İleri Konular', level: 'İleri',
  desc: 'Vadeli işlemler, opsiyonlar, varant ve sertifikalar, BYF\'ler ve kripto paraların özellikleri.',
  lessons: [
    {
      id: 'd1', title: 'Vadeli işlemler (VİOP)', min: 8,
      body: `
<p><b>Vadeli işlem sözleşmesi</b>, bir varlığı ileri bir tarihte bugünden belirlenen fiyattan alma veya satma yükümlülüğüdür. Türkiye'de Borsa İstanbul <b>VİOP</b> (Vadeli İşlem ve Opsiyon Piyasası) üzerinde işlem görür.</p>
<h2>Temel kavramlar</h2>
<ul><li><b>Dayanak varlık:</b> BIST 30 endeksi, hisseler, USD/TRY, altın vb.</li>
<li><b>Vade:</b> Sözleşmenin sona erdiği tarih.</li>
<li><b>Kontrat büyüklüğü:</b> Bir sözleşmenin temsil ettiği miktar.</li>
<li><b>Teminat:</b> Pozisyon açmak için yatırılan, sözleşme değerinin küçük bir yüzdesi. Kaldıracın kaynağıdır.</li>
<li><b>Günlük uzlaşma (mark-to-market):</b> Kâr/zarar her gün hesaba yansıtılır. Teminat sürdürme seviyesinin altına inerse teminat tamamlama çağrısı gelir.</li></ul>
<h2>Kullanım amaçları</h2>
<ul><li><b>Korunma (hedge):</b> Hisse portföyü olan biri endeks vadelisinde kısa pozisyonla düşüş riskini azaltabilir. İhracatçı, döviz vadelisiyle kur riskini sabitleyebilir.</li>
<li><b>Spekülasyon:</b> Kaldıraçla yön tahmini.</li>
<li><b>Arbitraj:</b> Spot ve vadeli fiyat arasındaki dengesizliklerden faydalanmak.</li></ul>
<h2>Baz ve vade yapısı</h2>
<p>Vadeli fiyat genelde spot fiyattan farklıdır (fark: baz). Türkiye'de yüksek faiz nedeniyle vadeli fiyatlar genelde spotun üstündedir (faiz farkı fiyata yansır). Vade yaklaştıkça vadeli fiyat spota yakınsar.</p>
<div class="box warn">Vadeli işlemlerde kayıp yatırılan teminatı aşabilir. Kaldıraç, risk yönetimi modülünde öğrendiğin tüm kuralları daha da kritik hale getirir.</div>`,
      quiz: [
        { q: 'Vadeli işlemlerde kaldıracın kaynağı nedir?', o: ['Temettü', 'Sözleşme değerinin küçük bir kısmı kadar teminat yatırılması', 'Kredi kartı', 'Halka arz'], a: 1 },
        { q: 'Hisse portföyü olan biri düşüşe karşı korunmak için ne yapabilir?', o: ['Endeks vadelisinde uzun pozisyon', 'Endeks vadelisinde kısa pozisyon', 'Daha çok hisse almak', 'Hiçbir şey'], a: 1 },
        { q: 'Vade yaklaştıkça vadeli fiyat ne olur?', o: ['Spot fiyata yakınsar', 'Sıfıra gider', 'İki katına çıkar', 'Değişmez'], a: 0 },
      ],
    },
    {
      id: 'd2', title: 'Opsiyonlara giriş', min: 9,
      body: `
<p><b>Opsiyon</b>, bir varlığı belirli bir fiyattan (kullanım fiyatı) belirli bir tarihe kadar alma veya satma <b>hakkıdır, yükümlülük değil</b>. Bu hak için <b>prim</b> ödenir.</p>
<table><tr><th></th><th>Alım opsiyonu (Call)</th><th>Satım opsiyonu (Put)</th></tr>
<tr><td>Alan (uzun)</td><td>Alma hakkı. Yükseliş bekler. Kayıp = prim ile sınırlı.</td><td>Satma hakkı. Düşüş bekler / korunur. Kayıp = prim.</td></tr>
<tr><td>Satan (yazan)</td><td>Satma yükümlülüğü. Primi alır, kayıp teorik olarak sınırsız.</td><td>Alma yükümlülüğü. Primi alır, büyük kayıp riski.</td></tr></table>
<div class="box ex">Hisse 100 TL. Kullanım fiyatı 110, prim 3 TL olan call aldın. Vadede hisse 125 olursa: kazanç 125 − 110 − 3 = <b>12 TL</b> (3 TL'lik yatırıma göre %400). Hisse 105'te kalırsa opsiyon değersiz biter, kayıp <b>3 TL</b> (%100).</div>
<h2>Opsiyon fiyatını etkileyenler</h2>
<ul><li><b>İçsel değer:</b> Hemen kullanılsa ne kazandırır.</li>
<li><b>Zaman değeri:</b> Vadeye kalan süre. Vade yaklaştıkça erir (theta).</li>
<li><b>Oynaklık:</b> Beklenen oynaklık arttıkça opsiyonlar pahalılaşır (vega).</li>
<li><b>Dayanak fiyat ve faiz.</b></li></ul>
<h2>Temel stratejiler</h2>
<ul><li><b>Koruyucu put:</b> Hisseye sahipken put almak; sigorta gibi.</li>
<li><b>Kapalı call (covered call):</b> Hisseye sahipken call satmak; ek gelir, yukarı potansiyel sınırlanır.</li>
<li><b>Spread'ler:</b> Farklı kullanım fiyatlı opsiyonları birlikte alıp satarak risk ve maliyeti sınırlamak.</li></ul>
<div class="box warn">Opsiyon alıcılarının çoğu, zaman değeri erimesi nedeniyle para kaybeder. Opsiyon satıcıları sık sık küçük kazanır ama nadir büyük kayıplara açıktır. Opsiyonlar karmaşıktır; ileri seviye bilgi gerektirir.</div>`,
      quiz: [
        { q: 'Call opsiyonu alan kişinin maksimum kaybı nedir?', o: ['Sınırsız', 'Ödenen prim', 'Hisse fiyatı', 'Kullanım fiyatı'], a: 1 },
        { q: 'Beklenen oynaklık arttığında opsiyon primleri genelde ne olur?', o: ['Düşer', 'Artar', 'Değişmez', 'Sıfırlanır'], a: 1 },
        { q: 'Koruyucu put stratejisi neye benzer?', o: ['Kaldıraç', 'Sigorta', 'Temettü', 'Bedelsiz'], a: 1 },
      ],
    },
    {
      id: 'd3', title: 'Varant, BYF ve kripto paralar', min: 8,
      body: `
<h2>Varantlar ve sertifikalar</h2>
<p><b>Varant</b>, aracı kurumların ihraç ettiği ve borsada işlem gören opsiyon benzeri kaldıraçlı ürünlerdir. <b>Sertifikalar</b> ise bir dayanağın performansını (bazen kaldıraçla veya ters yönde) takip eder. Getiri potansiyeli kadar risk de yüksektir ve ihraççı riski taşırlar.</p>
<h2>Borsa yatırım fonları (BYF / ETF)</h2>
<ul><li>Bir endeksi, emtiayı (altın, gümüş) veya sepeti takip eder; hisse gibi gün içinde alınıp satılır.</li>
<li>Düşük maliyetle çeşitlendirme sağlar. Dünyada pasif yatırımın ana aracıdır.</li>
<li><b>Kaldıraçlı ve ters ETF'ler</b> günlük getiriyi hedefler; uzun vadede "volatilite erimesi" nedeniyle dayanaktan çok farklı sonuç verebilir. Uzun süreli tutmaya uygun değildir.</li></ul>
<h2>Kripto paralar</h2>
<ul><li><b>Bitcoin:</b> Arzı 21 milyonla sınırlı, merkezi olmayan dijital para. "Dijital altın" tezi.</li>
<li><b>Ethereum:</b> Akıllı sözleşme platformu; birçok uygulama ve token bu ağ üzerinde çalışır.</li>
<li><b>Stabil coinler:</b> Dolara sabitlenmeyi hedefleyen tokenlar (yine de riskleri vardır).</li></ul>
<h2>Kriptonun özellikleri ve riskleri</h2>
<ul><li>7/24 işlem görür, çok yüksek oynaklık (%60-100 yıllık), %70-80'lik düşüşler tarihsel olarak tekrarlandı.</li>
<li>Nakit akışı üretmez; temel analiz zordur. Fiyatı büyük ölçüde benimsenme ve duyarlılıkla oluşur.</li>
<li>Borsa iflasları, hack'ler, dolandırıcılık projeleri ve düzenleme riskleri.</li>
<li>Trend takip stratejileri kriptoda tarihsel olarak görece iyi sonuç vermiştir çünkü trendler güçlü ve uzun olmuştur — ama bu gelecekte de böyle olacağı anlamına gelmez.</li></ul>
<div class="box tip"><a href="#/karsilastir">Karşılaştırma</a>'da "Kripto" sepetiyle "BIST büyükleri" sepetini aynı stratejilerle test et. Maks. düşüş ve oynaklık farklarına dikkat et. Kripto verileri Binance'ten gelir (BTCUSDT gibi kodlar).</div>
<h2>Tebrikler! 🎉</h2>
<p>Akademinin sonuna geldin. Şimdi en önemli kısım başlıyor: öğrendiklerini sanal parayla uygulamak, stratejileri test etmek, hatalarını günlüğüne yazmak ve sabırla tekrar etmek. Unutma: borsa bir sprint değil, maratondur.</p>`,
      quiz: [
        { q: 'Kaldıraçlı ETF\'ler neden uzun süre tutmaya uygun değildir?', o: ['Temettü vermezler', 'Günlük getiriyi hedefledikleri için volatilite erimesi yaşarlar', 'Borsada işlem görmezler', 'Vergi yüksektir'], a: 1 },
        { q: 'Bitcoin\'in maksimum arzı ne kadardır?', o: ['1 milyon', '21 milyon', '100 milyon', 'Sınırsız'], a: 1 },
        { q: 'Kripto paraların temel analizi neden zordur?', o: ['Fiyatları yoktur', 'Nakit akışı üretmezler', 'Hacimleri yoktur', 'Yasaklıdırlar'], a: 1 },
      ],
    },
  ],
};
