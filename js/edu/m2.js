// Modül 3-4: Teknik analiz temelleri ve teknik göstergeler
export const M3 = {
  id: 'teknik', icon: '📊', title: 'Grafik Okuma ve Teknik Analiz', level: 'Başlangıç-Orta',
  desc: 'Mum grafikler, trend, destek-direnç, hacim, formasyonlar ve Fibonacci.',
  lessons: [
    {
      id: 't1', title: 'Teknik analiz nedir?', min: 6,
      body: `
<p><b>Teknik analiz</b>, geçmiş fiyat ve hacim hareketlerini inceleyerek gelecekteki fiyat davranışı hakkında olasılık tahmini yapma yöntemidir. Şirketin ne iş yaptığıyla değil, <b>piyasanın nasıl davrandığıyla</b> ilgilenir.</p>
<h2>Üç temel varsayım</h2>
<ol><li><b>Fiyat her şeyi yansıtır:</b> Bilinen tüm bilgiler (haberler, beklentiler, korkular) fiyata zaten yansımıştır.</li>
<li><b>Fiyatlar trendler halinde hareket eder:</b> Başlamış bir trendin devam etme olasılığı, dönme olasılığından yüksektir.</li>
<li><b>Tarih tekerrür eder:</b> İnsan psikolojisi (korku ve açgözlülük) değişmediği için benzer fiyat kalıpları tekrar ortaya çıkar.</li></ol>
<h2>Teknik analiz ve temel analiz</h2>
<table><tr><th></th><th>Teknik analiz</th><th>Temel analiz</th></tr>
<tr><td>Soru</td><td>Ne zaman almalı/satmalı?</td><td>Neyi almalı? Değeri ne?</td></tr>
<tr><td>Veri</td><td>Fiyat, hacim, göstergeler</td><td>Finansal tablolar, ekonomi, sektör</td></tr>
<tr><td>Vade</td><td>Genelde kısa-orta</td><td>Genelde orta-uzun</td></tr></table>
<p>Birçok başarılı yatırımcı ikisini birlikte kullanır: temel analizle <b>ne</b> alacağını, teknik analizle <b>ne zaman</b> alacağını belirler.</p>
<h2>Eleştiriler — dürüst olmak gerekirse</h2>
<ul><li><b>Etkin piyasalar hipotezi</b>, geçmiş fiyatlardan sistematik kazanç elde edilemeyeceğini savunur.</li>
<li>Akademik araştırmalar karışık sonuçlar verir: <b>trend takibi ve momentum</b> gibi bazı yaklaşımların uzun vadede çeşitli piyasalarda çalıştığına dair güçlü kanıtlar vardır; birçok grafik formasyonunun ise istatistiksel gücü zayıftır.</li>
<li>Teknik analiz subjektif olabilir: aynı grafiğe bakan iki kişi farklı şeyler görebilir.</li></ul>
<div class="box tip">Bu laboratuvarın asıl gücü burada: teknik analiz iddialarını <b>kendin test edebilirsin</b>. "RSI 30'un altına inince almak işe yarar mı?" sorusunu inanmak yerine <a href="#/lab">gerçek veride test et</a>.</div>`,
      quiz: [
        { q: 'Teknik analizin temel varsayımlarından biri hangisidir?', o: ['Şirket kârı her şeydir', 'Fiyatlar trendler halinde hareket eder', 'Fiyatlar tamamen rastgeledir', 'Hacim önemsizdir'], a: 1 },
        { q: 'Temel analiz genelde hangi soruya cevap arar?', o: ['Ne zaman almalı?', 'Şirketin gerçek değeri ne?', 'RSI kaç?', 'Bugün mum ne renk?'], a: 1 },
        { q: 'Bir teknik analiz iddiasını doğrulamanın en iyi yolu nedir?', o: ['Sosyal medyada sormak', 'Gerçek veride sistematik olarak test etmek', 'Tek bir grafiğe bakmak', 'Uzman görüşüne güvenmek'], a: 1 },
      ],
    },
    {
      id: 't2', title: 'Mum grafikler ve zaman dilimleri', min: 7,
      body: `
<p>Japon mum grafikleri, bir zaman dilimindeki (örneğin bir gün) dört fiyatı tek bir şekilde gösterir: <b>Açılış, En yüksek, En düşük, Kapanış</b> (OHLC).</p>
<ul><li><b>Gövde:</b> Açılış ile kapanış arası. Kapanış &gt; açılış ise yeşil (yükseliş), kapanış &lt; açılış ise kırmızı (düşüş).</li>
<li><b>Fitil (gölge):</b> Gövdenin üstü en yüksek fiyata, altı en düşük fiyata uzanır.</li></ul>
<div class="demo" data-demo="candles"></div>
<h2>Mumlar ne anlatır?</h2>
<ul><li><b>Uzun yeşil gövde:</b> Alıcılar gün boyu baskın.</li>
<li><b>Uzun üst fitil:</b> Fiyat yükseldi ama satıcılar geri bastırdı (satış baskısı).</li>
<li><b>Uzun alt fitil:</b> Fiyat düştü ama alıcılar toparladı (alım ilgisi).</li>
<li><b>Küçük gövde:</b> Kararsızlık; alıcı ve satıcı dengede.</li></ul>
<h2>Diğer grafik türleri</h2>
<ul><li><b>Çizgi grafik:</b> Sadece kapanışları birleştirir. Genel eğilimi görmek için sade.</li>
<li><b>Çubuk (bar) grafik:</b> Mumla aynı bilgiyi dikey çizgi ve yatay çentiklerle gösterir.</li>
<li><b>Heikin-Ashi, Renko:</b> Gürültüyü azaltan özel türler.</li></ul>
<h2>Zaman dilimleri</h2>
<p>Her mum 1 dakika, 1 saat, 1 gün, 1 hafta veya 1 ay olabilir. Aynı hisse günlük grafikte yükseliş trendinde, saatlik grafikte düşüşte olabilir. Genel kural: <b>büyük zaman dilimi yönü belirler</b>, küçük zaman dilimi giriş zamanlamasını.</p>
<h2>Logaritmik ve doğrusal ölçek</h2>
<p>Uzun dönem grafiklerde logaritmik ölçek kullanılır: 10'dan 20'ye çıkış (%100) ile 100'den 200'e çıkış (%100) aynı yükseklikte görünür. Doğrusal ölçekte ikincisi 10 kat büyük görünür ve yanıltıcı olur.</p>
<div class="box tip">Bu uygulama günlük mumlarla çalışır. Günlük veriler hem öğrenmek hem de çalışan biri için takip etmek açısından idealdir: ekran başında sürekli beklemen gerekmez.</div>`,
      quiz: [
        { q: 'Kırmızı (düşüş) mumda kapanış nerededir?', o: ['Gövdenin üstünde', 'Gövdenin altında', 'Üst fitilin ucunda', 'Alt fitilin ucunda'], a: 1 },
        { q: 'Uzun üst fitil genelde neye işaret eder?', o: ['Alım ilgisi', 'Yükseliş sonrası satış baskısı', 'Hacim düşüklüğü', 'Temettü'], a: 1 },
        { q: 'Uzun dönem grafiklerde hangi ölçek daha doğrudur?', o: ['Doğrusal', 'Logaritmik', 'Fark etmez', 'Yüzde'], a: 1 },
      ],
    },
    {
      id: 't3', title: 'Mum formasyonları', min: 8,
      body: `
<p>Tek veya birkaç mumdan oluşan kalıplar, alıcı-satıcı dengesindeki değişimi gösterebilir. En bilinenleri:</p>
<h2>Tek mum formasyonları</h2>
<table><tr><th>Formasyon</th><th>Görünüm</th><th>Anlamı</th></tr>
<tr><td><b>Doji</b></td><td>Açılış ≈ kapanış, artı işareti gibi</td><td>Kararsızlık. Uzun trend sonrası dönüş habercisi olabilir.</td></tr>
<tr><td><b>Çekiç</b></td><td>Küçük gövde üstte, uzun alt fitil (gövdenin 2+ katı)</td><td>Düşüş sonrası görülürse alıcıların devreye girdiğini gösterir.</td></tr>
<tr><td><b>Asılı adam</b></td><td>Çekiçle aynı şekil, yükseliş sonrası</td><td>Satış baskısı başlıyor olabilir.</td></tr>
<tr><td><b>Ters çekiç / kayan yıldız</b></td><td>Küçük gövde altta, uzun üst fitil</td><td>Düşüş sonrası: potansiyel dönüş. Yükseliş sonrası (kayan yıldız): zayıflama.</td></tr>
<tr><td><b>Marubozu</b></td><td>Fitilsiz uzun gövde</td><td>Tek taraflı güçlü baskı.</td></tr></table>
<h2>Çoklu mum formasyonları</h2>
<ul><li><b>Yutan boğa (bullish engulfing):</b> Kırmızı mumdan sonra gövdesi onu tamamen saran yeşil mum. Düşüş sonrası dönüş sinyali.</li>
<li><b>Yutan ayı:</b> Tersi; yükseliş sonrası.</li>
<li><b>Sabah yıldızı:</b> Uzun kırmızı + küçük gövdeli mum + uzun yeşil. Dip dönüşü.</li>
<li><b>Akşam yıldızı:</b> Tersi; tepe dönüşü.</li>
<li><b>Üç beyaz asker / üç kara karga:</b> Art arda üç güçlü yeşil / kırmızı mum.</li>
<li><b>Harami:</b> Büyük mumun gövdesi içinde kalan küçük mum; momentum kaybı.</li></ul>
<div class="box warn">Mum formasyonları tek başına güvenilir değildir. Araştırmalar çoğunun tek başına istatistiksel avantajının zayıf olduğunu gösterir. Anlamlı olmaları için <b>bağlam</b> gerekir: önemli bir destek/direnç seviyesinde, trendin sonunda ve yüksek hacimle oluşmaları.</div>
<div class="box tip"><b>Alıştırma:</b> <a href="#/islem">Terminalde</a> grafiği 3 aylık görünüme al ve son dönemdeki dojileri ve uzun fitilli mumları bul. Sonrasında fiyat ne yapmış?</div>`,
      quiz: [
        { q: 'Doji mumu neyi ifade eder?', o: ['Güçlü yükseliş', 'Kararsızlık', 'Güçlü düşüş', 'Yüksek hacim'], a: 1 },
        { q: 'Düşüş trendinin sonunda uzun alt fitilli küçük gövdeli mum ne olarak adlandırılır?', o: ['Kayan yıldız', 'Çekiç', 'Asılı adam', 'Marubozu'], a: 1 },
        { q: 'Mum formasyonlarını daha anlamlı yapan nedir?', o: ['Rengi', 'Bağlam: destek/direnç, trend ve hacim', 'Hafta günü', 'Hisse fiyatı'], a: 1 },
      ],
    },
    {
      id: 't4', title: 'Trend, destek ve direnç', min: 9,
      body: `
<h2>Trend</h2>
<ul><li><b>Yükseliş trendi:</b> Yükselen tepeler ve yükselen dipler.</li>
<li><b>Düşüş trendi:</b> Alçalan tepeler ve alçalan dipler.</li>
<li><b>Yatay piyasa:</b> Fiyat belirli bir bant içinde gidip gelir.</li></ul>
<p>Piyasalar zamanın önemli kısmını yatay geçirir. Hangi stratejinin işe yarayacağı büyük ölçüde piyasanın hangi durumda olduğuna bağlıdır: trend stratejileri trendde, ortalamaya dönüş stratejileri yatayda kazanır. Bu laboratuvarın <a href="#/karsilastir">Karşılaştırma</a> sayfası tam olarak bunu ölçer.</p>
<h2>Destek ve direnç</h2>
<p><b>Destek:</b> Fiyatın düşerken durma eğiliminde olduğu, alıcıların yoğunlaştığı seviye. <b>Direnç:</b> Fiyatın yükselirken zorlandığı, satıcıların yoğunlaştığı seviye.</p>
<p>Neden oluşurlar? Çünkü insanlar fiyatları hatırlar. 100 TL'den alıp fiyat 80'e düştüğünde "başa baş gelirse satarım" diyen yatırımcılar 100 TL'yi dirence dönüştürür.</p>
<div class="demo" data-demo="sr"></div>
<h2>Rol değişimi</h2>
<p>Kırılan direnç çoğu zaman desteğe, kırılan destek dirence dönüşür. Fiyat 100'deki direnci aşıp 110'a çıktıktan sonra geri çekildiğinde 100 civarında destek bulabilir.</p>
<h2>Trend çizgileri ve kanallar</h2>
<p>Yükseliş trendinde en az iki dibi birleştiren çizgi trend çizgisidir. Paralel çizgi tepeleri birleştirirse kanal oluşur. Çizgiye ne kadar çok değilmişse o kadar önemlidir; kırılması trendin zayıfladığını gösterebilir.</p>
<h2>Psikolojik seviyeler</h2>
<p>100, 1.000, 10.000 gibi yuvarlak sayılar doğal destek/direnç oluşturur (BIST 100'ün 10.000 puanı gibi).</p>
<div class="box warn"><b>Sahte kırılım:</b> Fiyat direnci kısa süre aşıp hemen geri dönebilir. Kırılımın teyidi için kapanışın seviyenin üstünde olması, hacmin yüksek olması ve birkaç gün kalıcılık aranır.</div>
<div class="box tip">Donchian Kanalı stratejisi "son N günün zirvesinin kırılması" fikrinin sistematik halidir. <a href="#/lab/THYAO.IS/donchian">Laboratuvarda test et.</a></div>`,
      quiz: [
        { q: 'Yükseliş trendinin tanımı hangisidir?', o: ['Alçalan tepeler, alçalan dipler', 'Yükselen tepeler, yükselen dipler', 'Sabit fiyat', 'Yüksek hacim'], a: 1 },
        { q: 'Kırılan bir direnç sonrasında sıklıkla ne olur?', o: ['Yok olur', 'Desteğe dönüşebilir', 'İki katına çıkar', 'Hacim sıfırlanır'], a: 1 },
        { q: 'Kırılımın teyidi için hangisi aranır?', o: ['Düşük hacim', 'Kapanışın seviyenin üstünde olması ve yüksek hacim', 'Doji mumu', 'Haftasonu'], a: 1 },
      ],
    },
    {
      id: 't5', title: 'Hacim: hareketin yakıtı', min: 6,
      body: `
<p><b>Hacim</b>, bir zaman diliminde el değiştiren pay adedi (veya TL tutarı). Fiyat hareketinin <b>ne kadar güçlü</b> olduğunu anlamaya yardım eder.</p>
<h2>Temel kurallar</h2>
<table><tr><th>Fiyat</th><th>Hacim</th><th>Yorum</th></tr>
<tr><td>Yükseliyor</td><td>Artıyor</td><td>Güçlü yükseliş, katılım yüksek.</td></tr>
<tr><td>Yükseliyor</td><td>Azalıyor</td><td>Yükseliş zayıflıyor olabilir.</td></tr>
<tr><td>Düşüyor</td><td>Artıyor</td><td>Güçlü satış baskısı.</td></tr>
<tr><td>Düşüyor</td><td>Azalıyor</td><td>Satış baskısı tükeniyor olabilir.</td></tr></table>
<div class="demo" data-demo="volume"></div>
<h2>Önemli durumlar</h2>
<ul><li><b>Kırılım hacmi:</b> Direnç kırılırken hacim ortalamanın belirgin üstündeyse kırılım daha güvenilirdir.</li>
<li><b>Kapitülasyon:</b> Sert düşüşün sonunda çok yüksek hacimle panik satışı; bazen dibin habercisidir.</li>
<li><b>Hacimsiz yükseliş:</b> Sığ hisselerde az hacimle fiyatın sürüklenmesi manipülasyon işareti olabilir.</li></ul>
<div class="box tip">Strateji Atölyesi'ndeki "Hacimli kırılım" şablonu "Kapanış &gt; 20 günün zirvesi VE Hacim &gt; 20 günlük hacim ortalaması" kuralıdır. Hacim filtresinin sonuçları iyileştirip iyileştirmediğini <a href="#/atolye">kendin test et</a>.</div>`,
      quiz: [
        { q: 'Fiyat yükselirken hacim azalıyorsa ne düşünülebilir?', o: ['Yükseliş güçleniyor', 'Yükseliş zayıflıyor olabilir', 'Kesin düşüş gelecek', 'Hiçbir anlamı yok'], a: 1 },
        { q: 'Kırılım hangi durumda daha güvenilir kabul edilir?', o: ['Düşük hacimle', 'Ortalamanın üstünde hacimle', 'Hacim fark etmez', 'Cuma günü'], a: 1 },
        { q: 'Kapitülasyon nedir?', o: ['Temettü dağıtımı', 'Sert düşüşün sonunda yüksek hacimli panik satışı', 'Halka arz', 'Bedelsiz sermaye artırımı'], a: 1 },
      ],
    },
    {
      id: 't6', title: 'Grafik formasyonları', min: 9,
      body: `
<p>Grafik formasyonları, haftalar veya aylar içinde oluşan büyük fiyat kalıplarıdır. İki türlüdür: <b>dönüş</b> ve <b>devam</b> formasyonları.</p>
<h2>Dönüş formasyonları</h2>
<ul><li><b>Omuz-Baş-Omuz (OBO):</b> Üç tepe; ortadaki en yüksek. Tepelerin arasındaki dipleri birleştiren <b>boyun çizgisinin</b> kırılması düşüş sinyalidir. Hedef: baş ile boyun çizgisi arası mesafe, boyun çizgisinden aşağı ölçülür.</li>
<li><b>Ters OBO:</b> Dipte oluşur, yükseliş sinyali.</li>
<li><b>İkili tepe / ikili dip (M ve W):</b> Fiyat aynı seviyeyi iki kez test edip geçemez.</li>
<li><b>Fincan-kulp:</b> Yuvarlak bir dip ve ardından küçük bir geri çekilme; yükseliş devamı/dönüşü.</li></ul>
<h2>Devam formasyonları</h2>
<ul><li><b>Bayrak ve flama:</b> Sert bir hareketten (direk) sonra kısa, dar bir konsolidasyon. Genelde hareket aynı yönde devam eder.</li>
<li><b>Üçgenler:</b> Simetrik (kararsızlık), yükselen (genelde yukarı kırılım), alçalan (genelde aşağı kırılım).</li>
<li><b>Kama:</b> Daralan eğik kanal. Yükselen kama çoğu zaman düşüşle, alçalan kama yükselişle sonuçlanır.</li>
<li><b>Dikdörtgen:</b> Yatay bant; kırıldığı yöne hareket beklenir.</li></ul>
<h2>Hedef fiyat hesabı</h2>
<div class="box ex">OBO'da baş 150, boyun çizgisi 120. Mesafe 30. Boyun çizgisi kırılırsa teknik hedef 120 − 30 = <b>90</b>. Bayrakta direk 80'den 110'a (30 puan) ise, bayrak 105'ten yukarı kırılırsa hedef 105 + 30 = 135.</div>
<div class="box warn">Formasyonları <b>sonradan</b> görmek kolaydır; oluşurken tanımak zordur ve sık sık başarısız olurlar. Hedefler kesin değil, olasılıksaldır. Her formasyon işleminde formasyonun geçersiz olacağı noktaya <b>zarar kes</b> koy.</div>`,
      quiz: [
        { q: 'OBO formasyonunda sinyal ne zaman oluşur?', o: ['Baş oluştuğunda', 'Boyun çizgisi kırıldığında', 'İlk omuzda', 'Hacim arttığında'], a: 1 },
        { q: 'Bayrak formasyonu genelde ne tür formasyondur?', o: ['Dönüş', 'Devam', 'Hacim', 'Temettü'], a: 1 },
        { q: 'Baş 200, boyun çizgisi 170. Boyun kırılırsa teknik hedef?', o: ['140', '170', '200', '230'], a: 0 },
      ],
    },
    {
      id: 't7', title: 'Fibonacci ve pivot seviyeleri', min: 6,
      body: `
<h2>Fibonacci düzeltmeleri</h2>
<p>Fibonacci dizisinden türetilen oranlar (%23,6, %38,2, %50, %61,8, %78,6), bir hareketin ardından gelen geri çekilmenin nerede durabileceğini tahmin etmek için kullanılır.</p>
<div class="box ex">Hisse 100'den 200'e yükseldi. Geri çekilme seviyeleri: %38,2 → 161,8 · %50 → 150 · %61,8 → 138,2. Yükseliş trendinin sağlıklı devamında geri çekilmenin %38,2–%61,8 arasında durması beklenir.</div>
<div class="demo" data-demo="fib"></div>
<p>Fibonacci uzantıları (%127,2, %161,8) ise hedef fiyat belirlemede kullanılır.</p>
<h2>Pivot noktaları</h2>
<p>Önceki günün (veya haftanın) yüksek, düşük ve kapanışından hesaplanan destek/direnç seviyeleri. Kısa vadeli işlemcilerin sık kullandığı bir yöntemdir.</p>
<div class="formula">Pivot (P) = (Yüksek + Düşük + Kapanış) / 3
R1 = 2P − Düşük      S1 = 2P − Yüksek
R2 = P + (Yüksek − Düşük)   S2 = P − (Yüksek − Düşük)</div>
<div class="box warn">Fibonacci seviyelerinin "sihirli" bir gücü olduğuna dair bilimsel kanıt zayıftır. İşe yaradıklarında bunun önemli bir nedeni, çok sayıda insanın aynı seviyelere bakması (kendini gerçekleştiren kehanet) olabilir. Tek başına değil, diğer destek/direnç bulgularıyla birlikte kullan.</div>`,
      quiz: [
        { q: '100\'den 200\'e yükselen hissede %50 Fibonacci düzeltmesi hangi seviyededir?', o: ['120', '150', '161,8', '180'], a: 1 },
        { q: 'Pivot noktası nasıl hesaplanır?', o: ['(Açılış + Kapanış) / 2', '(Yüksek + Düşük + Kapanış) / 3', 'Yüksek − Düşük', 'Kapanış × 1,618'], a: 1 },
        { q: 'Fibonacci seviyeleri hakkında en doğru ifade hangisidir?', o: ['Kesin dönüş noktalarıdır', 'Diğer bulgularla birlikte kullanılabilecek olasılık bölgeleridir', 'Sadece kriptoda çalışır', 'Hiç kullanılmaz'], a: 1 },
      ],
    },
  ],
};

export const M4 = {
  id: 'gosterge', icon: '📐', title: 'Teknik Göstergeler', level: 'Orta',
  desc: 'Hareketli ortalamalar, RSI, MACD, Bollinger, Stokastik, ATR, ADX, hacim göstergeleri, Ichimoku ve gösterge birleştirme.',
  lessons: [
    {
      id: 'i1', title: 'Hareketli ortalamalar (SMA, EMA)', min: 9,
      body: `
<p>Hareketli ortalama, son N günün ortalama fiyatıdır ve her gün güncellenir. Gürültüyü azaltıp trendi görünür kılar. En temel ve en çok kullanılan göstergedir.</p>
<h2>Türleri</h2>
<ul><li><b>SMA (Basit):</b> Son N kapanışın aritmetik ortalaması. Her gün eşit ağırlık.</li>
<li><b>EMA (Üssel):</b> Son günlere daha fazla ağırlık verir; daha hızlı tepki verir.</li>
<li><b>WMA (Ağırlıklı):</b> Ağırlıklar doğrusal artar.</li></ul>
<div class="formula">SMA(5) = (K1 + K2 + K3 + K4 + K5) / 5
EMA bugün = Kapanış × k + EMA dün × (1 − k),   k = 2 / (N + 1)</div>
<div class="demo" data-demo="sma"></div>
<h2>Popüler periyotlar</h2>
<table><tr><th>Periyot</th><th>Kullanım</th></tr><tr><td>9–21</td><td>Kısa vadeli trend</td></tr><tr><td>50</td><td>Orta vadeli trend (yaklaşık 2,5 ay)</td></tr><tr><td>200</td><td>Uzun vadeli trend; kurumsal yatırımcıların takip ettiği ana çizgi (yaklaşık 1 yıl)</td></tr></table>
<h2>Kullanım şekilleri</h2>
<ol><li><b>Trend yönü:</b> Fiyat ortalamanın üstünde ve ortalama yükseliyorsa trend yukarı.</li>
<li><b>Dinamik destek/direnç:</b> Yükseliş trendinde fiyat 50 günlük ortalamaya geri çekilip oradan sekebilir.</li>
<li><b>Kesişimler:</b> Kısa ortalama uzunu yukarı keserse al (50/200 için <b>Altın Kesişim</b>), aşağı keserse sat (<b>Ölüm Kesişimi</b>).</li></ol>
<div class="demo" data-demo="ema"></div>
<h2>Güçlü ve zayıf yönler</h2>
<p><b>Güçlü:</b> Basit, objektif, uzun trendleri yakalar, büyük düşüşlerden korur. <b>Zayıf:</b> Gecikmeli (lagging) bir göstergedir; dönüşleri geç gösterir. Yatay piyasada sürekli yanlış sinyal verir ("testere").</p>
<div class="box tip"><b>Deney:</b> <a href="#/lab/XU100.IS/smaCross">BIST 100'de SMA kesişimini test et</a>. Ardından aynı stratejiyi <a href="#/lab/BTCUSDT/smaCross">Bitcoin'de</a> dene. Sonra "Piyasa koşulları" sekmesinde hangi koşulda kazandırdığına bak.</div>`,
      quiz: [
        { q: 'EMA\'nın SMA\'dan farkı nedir?', o: ['Hacmi de hesaba katar', 'Son fiyatlara daha fazla ağırlık verir', 'Sadece açılış fiyatlarını kullanır', 'Daha yavaş tepki verir'], a: 1 },
        { q: '50 günlük ortalamanın 200 günlüğü yukarı kesmesine ne denir?', o: ['Ölüm kesişimi', 'Altın kesişim', 'Doji', 'Kırılım'], a: 1 },
        { q: 'Hareketli ortalama stratejileri en çok hangi piyasada zorlanır?', o: ['Güçlü boğa', 'Güçlü ayı', 'Yatay/testere piyasa', 'Hepsinde aynı'], a: 2 },
      ],
    },
    {
      id: 'i2', title: 'RSI (Göreceli Güç Endeksi)', min: 8,
      body: `
<p>J. Welles Wilder'ın 1978'de geliştirdiği RSI, son N gündeki yükselişlerin düşüşlere göre gücünü 0–100 arasında ölçen bir <b>momentum osilatörüdür</b>.</p>
<div class="formula">RS = Ortalama kazanç / Ortalama kayıp (son 14 gün, Wilder yumuşatmasıyla)
RSI = 100 − 100 / (1 + RS)</div>
<div class="demo" data-demo="rsi"></div>
<h2>Yorumlama</h2>
<ul><li><b>RSI &gt; 70:</b> Aşırı alım. Fiyat kısa sürede çok yükseldi; düzeltme gelebilir.</li>
<li><b>RSI &lt; 30:</b> Aşırı satım. Fiyat kısa sürede çok düştü; tepki gelebilir.</li>
<li><b>50 çizgisi:</b> Üstünde momentum pozitif, altında negatif.</li></ul>
<h2>Uyumsuzluk (divergence)</h2>
<p>Fiyat yeni bir zirve yapar ama RSI önceki zirvesini geçemezse <b>negatif uyumsuzluk</b> oluşur: yükseliş gücünü kaybediyor olabilir. Fiyat yeni dip yaparken RSI daha yüksek dip yaparsa <b>pozitif uyumsuzluk</b>.</p>
<h2>Klasik hata</h2>
<div class="box warn">"RSI 75, aşırı alım, satmalıyım" düşüncesi güçlü trendlerde pahalıya patlar. Güçlü yükseliş trendlerinde RSI haftalarca 70 üstünde kalabilir; güçlü düşüşlerde 30 altında kalıp fiyat düşmeye devam edebilir. Bu yüzden RSI, <b>trend filtresi</b> ile birlikte kullanıldığında daha iyi sonuç verir: sadece fiyat 200 günlük ortalamanın üstündeyken RSI aşırı satım sinyallerini al.</div>
<p><b>Farklı periyotlar:</b> RSI(2) gibi çok kısa periyotlar, kısa vadeli geri çekilmeleri yakalamak için kullanılır (Larry Connors). RSI(14) standarttır.</p>
<div class="box tip"><b>Deney:</b> <a href="#/karsilastir">Karşılaştırma</a> sayfasında "RSI Aşırı Satım Dönüşü" ile "RSI + Trend Filtresi" stratejilerini yan yana koy. Trend filtresi ayı piyasalarında ne fark yaratıyor?</div>`,
      quiz: [
        { q: 'RSI hangi aralıkta değer alır?', o: ['−100 ile 100', '0 ile 100', '0 ile 1', 'Sınırsız'], a: 1 },
        { q: 'Fiyat yeni zirve yapıp RSI daha düşük zirve yaparsa buna ne denir?', o: ['Pozitif uyumsuzluk', 'Negatif uyumsuzluk', 'Altın kesişim', 'Kırılım'], a: 1 },
        { q: 'RSI aşırı satım sinyalleri hangi durumda en tehlikelidir?', o: ['Yatay piyasada', 'Güçlü düşüş trendinde', 'Yükseliş trendinde', 'Hiçbir zaman'], a: 1 },
      ],
    },
    {
      id: 'i3', title: 'MACD', min: 7,
      body: `
<p>Gerald Appel'in geliştirdiği <b>MACD (Hareketli Ortalama Yakınsama/Iraksama)</b>, iki EMA arasındaki farkla momentumu ölçer.</p>
<div class="formula">MACD çizgisi = EMA(12) − EMA(26)
Sinyal çizgisi = MACD'nin EMA(9)'u
Histogram = MACD − Sinyal</div>
<div class="demo" data-demo="macd"></div>
<h2>Sinyaller</h2>
<ul><li><b>Sinyal kesişimi:</b> MACD sinyali yukarı keserse al, aşağı keserse sat. En sık sinyal, en çok yanlış sinyal.</li>
<li><b>Sıfır çizgisi kesişimi:</b> MACD sıfırın üstüne çıkarsa (EMA12 &gt; EMA26) trend yukarı. Daha yavaş ama daha güvenilir.</li>
<li><b>Histogram:</b> Çubuklar büyüyorsa momentum artıyor, küçülüyorsa azalıyor. Histogramın küçülmesi kesişimden önce uyarı verir.</li>
<li><b>Uyumsuzluk:</b> RSI'daki gibi fiyat ile MACD arasındaki çelişki.</li></ul>
<div class="box tip">MACD aslında bir EMA kesişim stratejisidir: "MACD sıfırın üstünde" = "EMA(12) &gt; EMA(26)". Laboratuvarda "MACD Sıfır Çizgisi" ile "EMA Kesişimi (12/26)" stratejilerinin <b>aynı</b> sonucu verdiğini görebilirsin. Göstergelerin çoğu fiyatın farklı matematiksel dönüşümleridir!</div>`,
      quiz: [
        { q: 'MACD çizgisi nasıl hesaplanır?', o: ['SMA(50) − SMA(200)', 'EMA(12) − EMA(26)', 'RSI − 50', 'Kapanış − Açılış'], a: 1 },
        { q: 'MACD histogramı neyi gösterir?', o: ['Hacmi', 'MACD ile sinyal çizgisi arasındaki farkı', 'Volatiliteyi', 'Temettüyü'], a: 1 },
        { q: 'MACD\'nin sıfırın üstünde olması neye eşdeğerdir?', o: ['RSI > 50', 'EMA(12) > EMA(26)', 'Fiyat > SMA200', 'Hacim artışı'], a: 1 },
      ],
    },
    {
      id: 'i4', title: 'Bollinger Bantları', min: 7,
      body: `
<p>John Bollinger'ın geliştirdiği bantlar, fiyatın etrafına oynaklığa göre genişleyip daralan bir zarf çizer.</p>
<div class="formula">Orta bant = SMA(20)
Üst bant = SMA(20) + 2 × Standart sapma(20)
Alt bant = SMA(20) − 2 × Standart sapma(20)</div>
<p>İstatistiksel olarak (normal dağılım varsayımıyla) fiyatların yaklaşık %95'inin bantlar içinde kalması beklenir; ancak finansal getiriler normal dağılmadığı için bant dışına çıkışlar daha sık görülür.</p>
<div class="demo" data-demo="bb"></div>
<h2>İki zıt kullanım</h2>
<ul><li><b>Ortalamaya dönüş:</b> Alt banda değen fiyat "ucuz", üst banda değen "pahalı" kabul edilir. Yatay piyasada işe yarar.</li>
<li><b>Kırılım:</b> Üst bandın kırılması güç işaretidir; trend başlıyor olabilir. Trendli piyasada işe yarar. Güçlü trendlerde fiyat bandın kenarında "yürür".</li></ul>
<h2>Sıkışma (squeeze)</h2>
<p>Bantların çok daraldığı dönemler düşük oynaklık demektir ve genellikle ardından sert bir hareket gelir. Yönü bantlar söylemez; kırılım yönü belirler.</p>
<h2>%B göstergesi</h2>
<p>Fiyatın bant içindeki konumunu gösterir: 1 = üst bantta, 0 = alt bantta, 0,5 = ortada.</p>
<div class="box tip"><b>Deney:</b> "Bollinger Dönüşü" ve "Bollinger Kırılımı" tam zıt mantıklardır. Karşılaştırmada hangisinin hangi varlıkta (örn. döviz vs. kripto) daha iyi olduğunu gör. Bu, "her varlığın bir karakteri vardır" dersinin en net örneğidir.</div>`,
      quiz: [
        { q: 'Bollinger bantları neye göre genişler/daralır?', o: ['Hacme', 'Oynaklığa (standart sapma)', 'Zamana', 'Temettüye'], a: 1 },
        { q: 'Bantların çok daralması (sıkışma) neye işaret eder?', o: ['Kesin yükseliş', 'Kesin düşüş', 'Yakında sert bir hareket olabileceğine', 'Hissenin borsadan çıkacağına'], a: 2 },
        { q: 'Alt banda değen fiyatı almak hangi piyasada daha mantıklıdır?', o: ['Güçlü düşüş trendinde', 'Yatay/bantlı piyasada', 'Halka arzda', 'Her zaman'], a: 1 },
      ],
    },
    {
      id: 'i5', title: 'Stokastik, Williams %R ve CCI', min: 6,
      body: `
<h2>Stokastik osilatör</h2>
<p>George Lane'in göstergesi, kapanışın son N gündeki fiyat aralığının neresinde olduğunu ölçer. Fikir: yükseliş trendinde kapanışlar aralığın üst kısmına, düşüşte alt kısmına yakın olur.</p>
<div class="formula">%K = (Kapanış − En düşük(14)) / (En yüksek(14) − En düşük(14)) × 100
%D = %K'nın 3 günlük ortalaması</div>
<div class="demo" data-demo="stoch"></div>
<p>80 üstü aşırı alım, 20 altı aşırı satım. Aşırı satım bölgesinde %K'nın %D'yi yukarı kesmesi alım sinyali kabul edilir. RSI'dan daha hızlı ve daha gürültülüdür.</p>
<h2>Williams %R</h2>
<p>Stokastiğin ters ölçekli halidir (0 ile −100 arası). −20 üstü aşırı alım, −80 altı aşırı satım.</p>
<h2>CCI (Emtia Kanal Endeksi)</h2>
<p>Fiyatın istatistiksel ortalamasından ne kadar saptığını ölçer. Genelde +100 üstü güçlü yükseliş/aşırı alım, −100 altı güçlü düşüş/aşırı satım olarak yorumlanır. Hem ortalamaya dönüş hem trend başlangıcı için kullanılabilir.</p>
<div class="box tip">Bu üç gösterge de "aşırı alım/satım" ailesindendir ve büyük ölçüde benzer bilgi verir. Hepsini aynı anda kullanmak <b>bilgi eklemez</b>, sadece güven hissi verir. Gösterge birleştirme dersinde buna döneceğiz.</div>`,
      quiz: [
        { q: 'Stokastik %K neyi ölçer?', o: ['Hacim değişimini', 'Kapanışın son N günlük aralıktaki konumunu', 'Temettü verimini', 'Trend gücünü'], a: 1 },
        { q: 'Williams %R\'de aşırı satım bölgesi neresidir?', o: ['+80 üstü', '−80 altı', '50 civarı', '0'], a: 1 },
        { q: 'RSI, Stokastik ve CCI\'yı aynı anda kullanmanın sakıncası nedir?', o: ['Yasak', 'Büyük ölçüde aynı bilgiyi tekrar ederler', 'Grafiği yavaşlatır', 'Sakıncası yok, daha çok gösterge daha iyidir'], a: 1 },
      ],
    },
    {
      id: 'i6', title: 'ATR ve volatilite', min: 7,
      body: `
<p><b>ATR (Ortalama Gerçek Aralık)</b>, bir varlığın günlük ortalama ne kadar hareket ettiğini ölçer. Yön göstermez, sadece <b>oynaklığı</b> gösterir.</p>
<div class="formula">Gerçek aralık = max(Yüksek − Düşük, |Yüksek − Önceki kapanış|, |Düşük − Önceki kapanış|)
ATR(14) = Gerçek aralığın 14 günlük Wilder ortalaması</div>
<div class="demo" data-demo="atr"></div>
<h2>ATR ne işe yarar?</h2>
<ul><li><b>Stop mesafesi:</b> Günde ortalama 5 TL oynayan bir hisseye 2 TL uzağa stop koyarsan normal gürültüyle stop olursun. Yaygın yöntem: stop = giriş − 2 × ATR.</li>
<li><b>Pozisyon büyüklüğü:</b> Oynak hisselerde daha küçük, sakin hisselerde daha büyük pozisyon (risk eşitleme).</li>
<li><b>Kırılım teyidi:</b> Normalin çok üstünde aralıklı mumlar önemli olaylara işaret eder.</li></ul>
<h2>Tarihsel volatilite</h2>
<p>Günlük getirilerin standart sapmasının yıllıklandırılmış halidir. Örneğin %30 yıllık oynaklık, kabaca bir yıl içinde fiyatın %±30 aralığında hareket etmesinin "normal" sayılacağını anlatır. BIST hisseleri genelde %30–60, endeksler %20–30, kripto %60–100 aralığında oynaklık gösterir.</p>
<div class="box tip">Laboratuvarda "ATR stop ×" ayarı (örn. 2–3) ile sabit yüzde zarar kes yerine oynaklığa uyarlanan stopu dene. "Volatilite Hedefleme" stratejisi ise oynaklığa göre pozisyon büyüklüğünü ayarlar.</div>`,
      quiz: [
        { q: 'ATR neyi ölçer?', o: ['Trend yönünü', 'Oynaklığı (ortalama günlük hareket)', 'Hacmi', 'Momentumu'], a: 1 },
        { q: 'ATR\'si 4 TL olan hisseye 2×ATR stop kullanırsan, 100 TL girişte stop nerede olur?', o: ['96', '92', '98', '104'], a: 1 },
        { q: 'Oynak hisselerde risk eşitleme mantığıyla pozisyon nasıl olmalıdır?', o: ['Daha büyük', 'Daha küçük', 'Aynı', 'Kaldıraçlı'], a: 1 },
      ],
    },
    {
      id: 'i7', title: 'ADX ve trend gücü', min: 6,
      body: `
<p>Wilder'ın bir başka eseri olan <b>ADX (Ortalama Yön Endeksi)</b>, trendin <b>yönünü değil gücünü</b> ölçer. Yanında yönü gösteren +DI ve −DI çizgileri bulunur.</p>
<div class="demo" data-demo="adx"></div>
<table><tr><th>ADX</th><th>Yorum</th></tr><tr><td>&lt; 20</td><td>Trend yok / zayıf (yatay piyasa)</td></tr><tr><td>20–25</td><td>Trend oluşuyor</td></tr><tr><td>&gt; 25</td><td>Güçlü trend</td></tr><tr><td>&gt; 40</td><td>Çok güçlü trend (aşırı uzamış olabilir)</td></tr></table>
<ul><li><b>+DI &gt; −DI:</b> Yükseliş baskısı baskın.</li><li><b>−DI &gt; +DI:</b> Düşüş baskısı baskın.</li></ul>
<h2>Neden önemli?</h2>
<p>ADX bir "<b>rejim filtresi</b>" olarak kullanılabilir: ADX yüksekken trend stratejileri, düşükken ortalamaya dönüş stratejileri kullanılır. Böylece her stratejiyi en uygun olduğu ortamda çalıştırmaya çalışırsın.</p>
<div class="box tip"><a href="#/atolye">Strateji Atölyesi</a>'nde "MACD + ADX güçlü trend" şablonunu dene: MACD kesişimlerini sadece ADX &gt; 20 iken kabul etmek yanlış sinyalleri azaltıyor mu?</div>`,
      quiz: [
        { q: 'ADX neyi ölçer?', o: ['Trend yönünü', 'Trend gücünü', 'Hacmi', 'Fiyat seviyesini'], a: 1 },
        { q: 'ADX 15 ise piyasa için ne söylenebilir?', o: ['Güçlü trend', 'Trend zayıf / yatay', 'Aşırı alım', 'Aşırı satım'], a: 1 },
        { q: 'Yön bilgisi için hangi çizgilere bakılır?', o: ['%K ve %D', '+DI ve −DI', 'Tenkan ve Kijun', 'Üst ve alt bant'], a: 1 },
      ],
    },
    {
      id: 'i8', title: 'Hacim göstergeleri: OBV, MFI, VWAP', min: 6,
      body: `
<h2>OBV (Denge Hacmi)</h2>
<p>Joe Granville'in göstergesi: fiyat yükselen günlerin hacmini ekler, düşen günlerin hacmini çıkarır. Mutlak değeri değil, <b>eğimi</b> önemlidir.</p>
<div class="demo" data-demo="obv"></div>
<p>Fiyat yatayken OBV yükseliyorsa sessiz bir toplama (akümülasyon) olabilir. Fiyat yeni zirve yaparken OBV yapamıyorsa yükseliş hacimle desteklenmiyor olabilir.</p>
<h2>MFI (Para Akışı Endeksi)</h2>
<p>"Hacim ağırlıklı RSI" olarak düşünülebilir. 0–100 arası; 80 üstü aşırı alım, 20 altı aşırı satım.</p>
<h2>VWAP (Hacim Ağırlıklı Ortalama Fiyat)</h2>
<p>Gün içinde işlem gören tüm payların hacim ağırlıklı ortalama fiyatı. Kurumsal yatırımcılar büyük emirlerini VWAP'a göre değerlendirir: VWAP'ın altında alabilmek "iyi alım" sayılır. Gün içi işlemcilerin önemli referansıdır (bu uygulama günlük veriyle çalıştığı için VWAP gösterilmez).</p>
<div class="box warn">Hacim verileri bazı varlıklarda (döviz, bazı endeksler) güvenilir değildir veya hiç yoktur. Hacim tabanlı göstergeleri bu varlıklarda kullanma.</div>`,
      quiz: [
        { q: 'OBV\'de en önemli olan nedir?', o: ['Mutlak değeri', 'Eğimi / yönü', 'Rengi', 'Başlangıç değeri'], a: 1 },
        { q: 'MFI nasıl tanımlanabilir?', o: ['Hacim ağırlıklı RSI', 'Hareketli ortalama', 'Volatilite ölçüsü', 'Temettü oranı'], a: 0 },
        { q: 'Hacim göstergeleri hangi varlıkta güvenilir olmayabilir?', o: ['Likit hisseler', 'Döviz çiftleri', 'BIST 30 hisseleri', 'ABD hisseleri'], a: 1 },
      ],
    },
    {
      id: 'i9', title: 'Ichimoku, Parabolik SAR, Supertrend', min: 7,
      body: `
<h2>Ichimoku Kinko Hyo</h2>
<p>"Tek bakışta denge grafiği". Japon gazeteci Goichi Hosoda'nın geliştirdiği, trend, destek/direnç ve momentumu tek sistemde birleştiren göstergedir.</p>
<ul><li><b>Tenkan-sen (9):</b> Son 9 günün en yüksek ve en düşüğünün ortası. Kısa vadeli denge.</li>
<li><b>Kijun-sen (26):</b> Son 26 günün ortası. Orta vadeli denge.</li>
<li><b>Senkou A ve B:</b> İleriye taşınan iki çizgi; aralarındaki bölge <b>bulut (kumo)</b>.</li>
<li><b>Chikou:</b> Kapanışın 26 gün geriye taşınmış hali.</li></ul>
<p>Temel kural: Fiyat bulutun üstünde = yükseliş trendi, altında = düşüş, içinde = belirsiz. Kalın bulut güçlü destek/direnç demektir.</p>
<div class="demo" data-demo="ichimoku"></div>
<h2>Parabolik SAR</h2>
<p>Fiyatın altında (yükselişte) veya üstünde (düşüşte) noktalar çizer. Trend ilerledikçe noktalar hızlanarak fiyata yaklaşır. Fiyat noktaları kestiğinde yön değişir. Özellikle <b>iz süren stop</b> olarak kullanılır.</p>
<h2>Supertrend</h2>
<p>ATR tabanlı bir trend çizgisi. Yükselişte fiyatın altında yeşil, düşüşte üstünde kırmızı çizgi olarak görünür. Basit ve görsel olarak net olduğu için popülerdir.</p>
<div class="demo" data-demo="supertrend"></div>
<div class="box tip">Üçü de trend takip göstergesidir: trendde parlar, yatayda zorlanır. Laboratuvarda üçünü aynı hissede karşılaştır ve işlem sayılarına dikkat et.</div>`,
      quiz: [
        { q: 'Ichimoku\'da fiyat bulutun üstündeyse ne anlaşılır?', o: ['Düşüş trendi', 'Yükseliş trendi', 'Belirsizlik', 'Aşırı satım'], a: 1 },
        { q: 'Parabolik SAR en çok ne amaçla kullanılır?', o: ['Değerleme', 'İz süren stop / çıkış noktası', 'Hacim analizi', 'Temettü tahmini'], a: 1 },
        { q: 'Supertrend hangi göstergeye dayanır?', o: ['RSI', 'ATR', 'OBV', 'F/K'], a: 1 },
      ],
    },
    {
      id: 'i10', title: 'Göstergeleri birleştirmek', min: 7,
      body: `
<h2>Öncü ve gecikmeli göstergeler</h2>
<ul><li><b>Gecikmeli (trend) göstergeler:</b> Hareketli ortalamalar, MACD, ADX, Supertrend. Trendi teyit eder ama geç kalır.</li>
<li><b>Öncü (osilatör) göstergeler:</b> RSI, Stokastik, CCI. Dönüşleri önceden sezmeye çalışır ama sık yanılır.</li></ul>
<h2>Aynı bilgiyi tekrar etme tuzağı</h2>
<p>RSI, Stokastik ve CCI'nın hepsi "aşırı satım" diyorsa bu <b>üç bağımsız teyit değil</b>, aynı bilginin üç kez söylenmesidir. Hepsi aynı fiyat verisinden benzer hesaplamalarla türetilir.</p>
<p>İyi bir kombinasyon <b>farklı türden</b> bilgileri birleştirir:</p>
<table><tr><th>Rol</th><th>Örnek gösterge</th></tr><tr><td>Trend yönü / rejim filtresi</td><td>SMA 200, ADX</td></tr><tr><td>Giriş zamanlaması</td><td>RSI, Stokastik, kırılım</td></tr><tr><td>Teyit</td><td>Hacim, OBV</td></tr><tr><td>Risk / çıkış</td><td>ATR stop, Parabolik SAR</td></tr></table>
<div class="box ex"><b>Örnek sistem:</b> (1) Fiyat &gt; SMA200 (sadece yükseliş trendinde işlem), (2) RSI(14) &lt; 35 (geri çekilmede gir), (3) stop = giriş − 2×ATR, (4) RSI &gt; 65 veya stop ile çık. Bu sistemi <a href="#/atolye">Strateji Atölyesi</a>'nde kur ve test et.</div>
<h2>Daha fazla gösterge = daha iyi değil</h2>
<p>Her yeni kural/gösterge, stratejiyi geçmiş veriye daha çok "uydurur" ama gelecekte çalışma olasılığını genelde azaltır (aşırı uyum). Profesyonel sistemler çoğu zaman şaşırtıcı derecede basittir. İyi bir kural: 3–4'ten fazla koşula ihtiyaç duyuyorsan muhtemelen gürültüye uyum sağlıyorsundur.</p>`,
      quiz: [
        { q: 'RSI, Stokastik ve CCI\'nın birlikte aşırı satım göstermesi nedir?', o: ['Üç bağımsız teyit', 'Büyük ölçüde aynı bilginin tekrarı', 'Kesin alım sinyali', 'Hacim sinyali'], a: 1 },
        { q: 'Hangisi iyi bir rol dağılımıdır?', o: ['Üç osilatör', 'Trend filtresi + giriş zamanlaması + risk yönetimi', 'Sadece mum formasyonları', 'Beş farklı hareketli ortalama'], a: 1 },
        { q: 'Stratejiye sürekli yeni koşullar eklemenin riski nedir?', o: ['Hiç risk yok', 'Aşırı uyum (overfitting)', 'Daha az işlem maliyeti', 'Daha az veri gerekir'], a: 1 },
      ],
    },
  ],
};
