// Modül 1-2: Borsaya giriş, emirler ve işlem mekaniği
export const M1 = {
  id: 'giris', icon: '🌱', title: 'Borsaya Giriş', level: 'Başlangıç',
  desc: 'Borsa nedir, hisse senedi ne demek, Borsa İstanbul nasıl işler, endeksler, yatırım araçları ve getiri-risk-enflasyon ilişkisi.',
  lessons: [
    {
      id: 'b1', title: 'Borsa nedir, neden vardır?', min: 7,
      body: `
<p>Borsa, alıcıların ve satıcıların <b>belirli kurallar altında</b>, güvenli ve şeffaf biçimde bir araya geldiği organize bir pazardır. Sebze halinde domates alınıp satılır; borsada ise şirket payları (hisse senetleri), tahviller, emtialar ve türev ürünler alınıp satılır.</p>
<h2>Borsa neden var?</h2>
<p>Bir şirket büyümek istediğinde paraya ihtiyaç duyar. Bunun iki temel yolu vardır:</p>
<ul><li><b>Borçlanmak:</b> Bankadan kredi almak veya tahvil çıkarmak. Faiz ödenir, borç geri ödenir.</li>
<li><b>Ortak almak:</b> Şirketin bir kısmını yatırımcılara satmak. Buna <b>halka arz</b> denir. Para geri ödenmez ama yeni ortaklar şirketin kârına ve geleceğine ortak olur.</li></ul>
<p>Borsa bu ikinci yolu mümkün kılar. Aynı zamanda yatırımcıların aldıkları payları <b>istedikleri zaman başkasına satabilmesini</b> (likidite) sağlar. Bir fabrikanın %0,001'ini tek başına satmaya çalıştığını düşün; borsa olmasa bu neredeyse imkânsız olurdu.</p>
<h2>Birincil ve ikincil piyasa</h2>
<ul><li><b>Birincil piyasa:</b> Şirketin hisselerini ilk kez sattığı yer (halka arz). Para doğrudan şirkete gider.</li>
<li><b>İkincil piyasa:</b> Daha sonra yatırımcıların hisseleri kendi aralarında alıp sattığı yer. Her gün borsada gördüğün işlemlerin neredeyse tamamı budur; para şirkete değil, hisseyi satan yatırımcıya gider.</li></ul>
<h2>Fiyat nasıl oluşur?</h2>
<p>Fiyatı kimse "belirlemez". Fiyat, o anda <b>en yüksek fiyattan almak isteyen</b> ile <b>en düşük fiyattan satmak isteyen</b> kişilerin buluştuğu noktadır. Alıcılar daha istekliyse fiyat yükselir, satıcılar daha istekliyse düşer. Yani fiyat; şirket hakkındaki haberlerin, beklentilerin, korkuların ve umutların anlık bir özetidir.</p>
<div class="box ex">Bir hisse için 100 TL'den 10.000 adet almak isteyen var ama 100 TL'den satmak isteyen sadece 2.000 adet var. Kalan alıcılar fiyatı yükseltmek zorundadır: 100,10 – 100,20 – 100,30 TL'den satıcı arar. Fiyat bu şekilde yükselir.</div>
<h2>Yatırımcı nasıl kazanır?</h2>
<ol><li><b>Fiyat artışı (sermaye kazancı):</b> 100 TL'ye aldığın hisseyi 130 TL'ye satarsan %30 kazanırsın.</li>
<li><b>Temettü (kâr payı):</b> Şirket kâr ettiğinde bir kısmını ortaklarına nakit olarak dağıtabilir.</li></ol>
<p>Tabii ki ters yön de mümkündür: fiyat düşerse kaybedersin, şirket batarsa yatırımının tamamını kaybedebilirsin.</p>
<div class="box warn">Borsa bir kumarhane değildir ama bilgisiz ve plansız işlem yapmak onu kumara çevirir. Bu uygulamanın amacı, gerçek para riske atmadan önce piyasanın nasıl çalıştığını ve hangi yaklaşımların neden işe yaradığını öğrenmendir.</div>
<h2>Borsanın oyuncuları</h2>
<ul><li><b>Bireysel yatırımcılar:</b> Senin gibi kendi hesabından işlem yapan kişiler.</li>
<li><b>Kurumsal yatırımcılar:</b> Yatırım fonları, emeklilik fonları, sigorta şirketleri, bankalar. Çok büyük paraları yönetirler.</li>
<li><b>Yabancı yatırımcılar:</b> Türkiye'de BIST'teki halka açık payların önemli bir kısmını tarihsel olarak yabancılar tutmuştur; giriş-çıkışları fiyatları güçlü etkiler.</li>
<li><b>Piyasa yapıcılar:</b> Sürekli alış ve satış fiyatı vererek likidite sağlayan kurumlar.</li>
<li><b>Düzenleyiciler:</b> Türkiye'de <b>SPK</b> (Sermaye Piyasası Kurulu) kuralları koyar ve denetler.</li></ul>`,
      quiz: [
        { q: 'Halka arzda yatırımcının ödediği para nereye gider?', o: ['Borsa İstanbul\'a', 'Şirkete (ve satış yapan ortaklara)', 'SPK\'ya', 'Aracı kuruma'], a: 1, e: 'Halka arz birincil piyasadır: para şirkete (sermaye artırımıysa) veya paylarını satan mevcut ortaklara gider.' },
        { q: 'Her gün borsada yapılan işlemlerin büyük çoğunluğu hangi piyasada gerçekleşir?', o: ['Birincil piyasa', 'İkincil piyasa', 'Kara borsa', 'Vadeli piyasa'], a: 1, e: 'Yatırımcılar hisseleri kendi aralarında ikincil piyasada alıp satar.' },
        { q: 'Bir hissenin fiyatını kim belirler?', o: ['Şirketin yönetimi', 'SPK', 'Alıcı ve satıcıların arz-talep dengesi', 'Merkez Bankası'], a: 2, e: 'Fiyat, alıcıların ve satıcıların buluştuğu noktada oluşur.' },
      ],
    },
    {
      id: 'b2', title: 'Hisse senedi: bir şirkete ortak olmak', min: 7,
      body: `
<p><b>Hisse senedi (pay)</b>, bir anonim şirketin sermayesinin küçük bir parçasını temsil eden menkul kıymettir. Bir hisse aldığında o şirketin <b>kısmi ortağı</b> olursun.</p>
<h2>Temel kavramlar</h2>
<table><tr><th>Kavram</th><th>Anlamı</th></tr>
<tr><td><b>Ödenmiş sermaye / pay adedi</b></td><td>Şirketin toplam kaç payı olduğu. Türkiye'de pay başına nominal değer genelde 1 TL'dir; bu yüzden 1 milyar TL sermayeli şirketin 1 milyar payı vardır.</td></tr>
<tr><td><b>Piyasa değeri</b></td><td>Pay fiyatı × toplam pay adedi. Piyasanın şirkete biçtiği toplam değer.</td></tr>
<tr><td><b>Halka açıklık oranı (fiili dolaşım)</b></td><td>Payların ne kadarının borsada serbestçe işlem gördüğü. Düşük halka açıklık = fiyat daha kolay oynar.</td></tr>
<tr><td><b>Nominal değer</b></td><td>Payın kâğıt üstündeki değeri (genelde 1 TL). Piyasa fiyatıyla ilgisi yoktur.</td></tr></table>
<div class="box ex">Bir şirketin 1,38 milyar payı var ve pay fiyatı 300 TL. Piyasa değeri = 1,38 milyar × 300 = 414 milyar TL. Payların %50'si halka açıksa borsada dolaşan kısmın değeri 207 milyar TL'dir.</div>
<h2>Pay sahibinin hakları</h2>
<ul><li><b>Kâr payı (temettü) hakkı:</b> Genel kurul kâr dağıtımına karar verirse payın oranında pay alırsın.</li>
<li><b>Oy hakkı:</b> Genel kurulda oy kullanabilirsin (bazı pay grupları imtiyazlıdır).</li>
<li><b>Bedelsiz pay alma hakkı:</b> Şirket iç kaynaklardan sermaye artırırsa ücretsiz pay alırsın.</li>
<li><b>Rüçhan (yeni pay alma) hakkı:</b> Bedelli sermaye artırımında yeni payları öncelikli alma hakkı.</li>
<li><b>Tasfiye payı:</b> Şirket kapanırsa, tüm borçlar ödendikten sonra kalan varlıktan pay alma hakkı (genelde çok az ya da hiç kalmaz).</li></ul>
<h2>Pay grupları ve imtiyaz</h2>
<p>Bazı şirketlerde A, B, C gibi pay grupları vardır. Örneğin A grubu paylar yönetim kuruluna aday gösterme imtiyazı taşıyabilir. Borsada işlem gören paylar genelde imtiyazsız gruptur. Kodlarda bazen bu görülür: <code>ISCTR</code> (İş Bankası C grubu) gibi.</p>
<h2>Hisse fiyatı neden değişir?</h2>
<p>Uzun vadede hisse fiyatlarını şirketin <b>kâr etme kapasitesi</b> belirler. Kısa vadede ise beklentiler, haberler, faiz ve kur hareketleri, genel piyasa havası ve yatırımcı psikolojisi etkilidir. Ünlü yatırımcı Benjamin Graham bunu şöyle özetler: piyasa kısa vadede bir <i>oylama makinesi</i>, uzun vadede bir <i>tartı makinesidir</i>.</p>
<div class="box tip">"Hisse fiyatı ucuz" demek için fiyatın düşük olmasına değil, <b>şirketin değerine göre</b> düşük olmasına bakılır. 5 TL'lik bir hisse 500 TL'lik bir hisseden daha pahalı olabilir. Bunu Temel Analiz modülünde (F/K, PD/DD) öğreneceksin.</div>`,
      quiz: [
        { q: 'Piyasa değeri nasıl hesaplanır?', o: ['Nominal değer × pay adedi', 'Pay fiyatı × toplam pay adedi', 'Net kâr × 10', 'Özsermaye − borç'], a: 1 },
        { q: 'Halka açıklık oranı düşük bir hisse için hangisi genellikle doğrudur?', o: ['Fiyatı daha az oynaktır', 'Fiyatı görece kolay manipüle edilebilir / sert oynar', 'Temettü ödemez', 'Endekse giremez'], a: 1, e: 'Az pay dolaşımda olduğunda küçük alım-satımlar bile fiyatı sert hareket ettirebilir.' },
        { q: '10 TL\'lik bir hisse 200 TL\'lik bir hisseden kesinlikle daha ucuzdur.', o: ['Doğru', 'Yanlış'], a: 1, e: 'Ucuzluk şirketin değerine (kâr, özsermaye) göre ölçülür, pay fiyatına göre değil.' },
      ],
    },
    {
      id: 'b3', title: 'Borsa İstanbul nasıl işler?', min: 9,
      body: `
<p><b>Borsa İstanbul (BIST)</b> Türkiye'nin tek borsasıdır. Pay piyasası, borçlanma araçları piyasası, Vadeli İşlem ve Opsiyon Piyasası (VİOP) ve kıymetli madenler piyasası gibi pazarları vardır.</p>
<h2>Kurumlar ve roller</h2>
<ul><li><b>SPK:</b> Kuralları koyar, denetler, gerektiğinde hisselere tedbir uygular.</li>
<li><b>Aracı kurum:</b> Senin emirlerini borsaya ileten, hesabını tutan kurum. Borsada doğrudan değil, aracı kurum veya banka üzerinden işlem yapılır.</li>
<li><b>Takasbank:</b> Alım-satım sonrası para ve menkul kıymet transferini (takas) güvence altına alır.</li>
<li><b>MKK (Merkezi Kayıt Kuruluşu):</b> Payların kimde olduğunu elektronik olarak kaydeder. e-YATIRIMCI ekranından kendi varlıklarını görebilirsin.</li>
<li><b>KAP (Kamuyu Aydınlatma Platformu):</b> Şirketlerin finansal tablolarını ve önemli gelişmeleri duyurmak zorunda olduğu resmi platform.</li></ul>
<h2>İşlem saatleri (pay piyasası)</h2>
<p>Yaklaşık olarak: sabah <b>açılış seansı</b> (emirler toplanır ve tek bir açılış fiyatı belirlenir), ardından <b>sürekli işlem</b> (10:00–18:00 civarı) ve günün sonunda <b>kapanış seansı</b> (kapanış fiyatının belirlendiği kısa bir müzayede). Kesin saatler zaman zaman değişebildiği için Borsa İstanbul'un sitesinden kontrol etmek en doğrusudur.</p>
<h2>Fiyat adımı ve marjlar</h2>
<ul><li><b>Fiyat adımı:</b> Fiyatın değişebileceği en küçük birim. Fiyat seviyesine göre değişir (örn. düşük fiyatlı paylarda 0,01 TL, yüksek fiyatlılarda daha büyük).</li>
<li><b>Taban / tavan:</b> Pay piyasasında çoğu hisse için bir günde önceki kapanışa göre yaklaşık <b>±%10</b> hareket sınırı vardır. Tavan = %10 yükseliş sınırı, taban = %10 düşüş sınırı.</li>
<li><b>Devre kesici ve volatilite tedbirleri:</b> Fiyat aşırı hızlı hareket ettiğinde işlemler geçici olarak durdurulabilir veya hisseye brüt takas, kredili işlem yasağı gibi tedbirler gelebilir.</li></ul>
<h2>Takas: T+2</h2>
<p>Bugün (T günü) hisse aldığında para hesabından hemen bloke edilir ama hisse ve para el değişimi <b>2 iş günü sonra</b> (T+2) tamamlanır. Hisse satıp T+2'den önce parayı çekmek istersen genelde çekemezsin (ama aynı parayla başka hisse alabilirsin).</p>
<h2>Pazarlar</h2>
<p>BIST'te paylar büyüklük ve likiditeye göre <b>Yıldız Pazar</b>, <b>Ana Pazar</b>, <b>Alt Pazar</b> gibi pazarlarda işlem görür. Ayrıca sorunlu veya özel durumdaki şirketler <b>Yakın İzleme Pazarı</b>'na alınabilir. Hisse kodları 5 harftir (THYAO, ASELS, GARAN...).</p>
<h2>Bu uygulamada fiyatlar</h2>
<p>BIST fiyatları Yahoo Finance'ten yaklaşık 15 dakika gecikmeli gelir ve kodlar <code>.IS</code> uzantısıyla gösterilir (THYAO.IS). Sanal işlemlerin en son fiyattan gerçekleşir; gerçek hayatta derinlik ve fiyat adımı nedeniyle küçük farklar oluşur (uygulamada bunu "kayma" ile modelliyoruz).</p>
<div class="box tip">Gerçek hesap açacaksan aracı kurumun SPK lisanslı olduğundan emin ol. "Yüksek kazanç garantili" sosyal medya hesaplarına ve lisanssız yurt dışı platformlara asla para gönderme.</div>`,
      quiz: [
        { q: 'BIST\'te bugün aldığın hissenin takası ne zaman tamamlanır?', o: ['Hemen', 'T+1', 'T+2', '1 hafta sonra'], a: 2 },
        { q: 'Şirketlerin finansal tablolarını ve özel durum açıklamalarını yayınladığı resmi platform hangisidir?', o: ['MKK', 'KAP', 'Takasbank', 'TCMB'], a: 1 },
        { q: 'Pay piyasasında çoğu hisse için günlük fiyat hareket sınırı yaklaşık ne kadardır?', o: ['±%5', '±%10', '±%20', 'Sınır yoktur'], a: 1 },
      ],
    },
    {
      id: 'b4', title: 'Endeksler: piyasanın nabzı', min: 6,
      body: `
<p><b>Endeks</b>, belirli bir hisse grubunun toplam fiyat performansını tek bir sayıyla gösteren göstergedir. "Borsa bugün %2 yükseldi" denildiğinde genelde <b>BIST 100</b> endeksi kastedilir.</p>
<h2>Önemli endeksler</h2>
<table><tr><th>Endeks</th><th>İçerik</th></tr>
<tr><td><b>BIST 100 (XU100)</b></td><td>Piyasa değeri ve likiditeye göre seçilen en büyük 100 şirket. Türk borsasının ana göstergesi.</td></tr>
<tr><td><b>BIST 30 (XU030)</b></td><td>En büyük ve en likit 30 şirket. VİOP endeks kontratlarının dayanağı.</td></tr>
<tr><td><b>Sektör endeksleri</b></td><td>XBANK (bankalar), XUSIN (sınai), XHOLD (holdingler), XGIDA (gıda) vb.</td></tr>
<tr><td><b>S&amp;P 500</b></td><td>ABD'nin en büyük 500 şirketi. Dünyanın en çok takip edilen endeksi.</td></tr>
<tr><td><b>Nasdaq 100</b></td><td>ABD Nasdaq borsasındaki en büyük 100 teknoloji ağırlıklı şirket.</td></tr></table>
<h2>Endeks nasıl hesaplanır?</h2>
<p>BIST endeksleri <b>piyasa değeri ağırlıklıdır</b> ve sadece <b>halka açık kısım</b> dikkate alınır. Yani halka açık piyasa değeri büyük olan şirketler endeksi daha çok etkiler. Bir bankanın %5 yükselmesi, küçük bir şirketin %5 yükselmesinden endekse çok daha fazla yansır. Ayrıca tek bir şirketin ağırlığına üst sınır konur.</p>
<h2>Endeks neden önemli?</h2>
<ul><li><b>Kıyaslama (benchmark):</b> Kendi performansını ölçmenin en dürüst yolu endeksle karşılaştırmaktır. Bir yılda %40 kazandın ama endeks %60 yükseldiyse aslında piyasanın gerisinde kaldın.</li>
<li><b>Piyasa yönü:</b> Hisselerin çoğu genel piyasa yönünde hareket eder. Endeks düşerken iyi hisse bulmak zordur.</li>
<li><b>Endeks fonları:</b> Endeksi birebir takip eden fon ve borsa yatırım fonları (BYF/ETF) ile tek işlemle tüm piyasaya yatırım yapılabilir.</li></ul>
<div class="demo" data-demo="sma" data-sym="XU100.IS"></div>
<div class="box warn"><b>TL bazlı endeks yanılgısı:</b> Yüksek enflasyon dönemlerinde BIST 100 TL bazında rekor üstüne rekor kırabilir ama dolar bazında yerinde sayabilir. Getiriyi değerlendirirken enflasyonu ve kuru da hesaba kat (sonraki derslerde).</div>`,
      quiz: [
        { q: 'BIST endekslerinde büyük şirketlerin endekse etkisi neden daha fazladır?', o: ['Fiyatları yüksek olduğu için', 'Halka açık piyasa değeri ağırlıklı hesaplandığı için', 'Daha çok temettü verdikleri için', 'Devlet şirketi oldukları için'], a: 1 },
        { q: 'Portföyün bir yılda %40 kazandı, BIST 100 aynı dönemde %60 yükseldi. Hangisi doğru?', o: ['Piyasayı geçtin', 'Piyasanın gerisinde kaldın', 'Karşılaştırma anlamsız', 'Endeks hesaplama hatası var'], a: 1 },
        { q: 'BIST 30 neyi içerir?', o: ['En eski 30 şirketi', 'En büyük ve en likit 30 şirketi', 'Rastgele 30 şirketi', 'Sadece bankaları'], a: 1 },
      ],
    },
    {
      id: 'b5', title: 'Yatırım araçları haritası', min: 8,
      body: `
<p>Borsa sadece hisse senedinden ibaret değildir. Her aracın risk, getiri, likidite ve vergi özellikleri farklıdır. Akılda tutulacak temel kural: <b>beklenen getiri arttıkça risk de artar.</b> Risksiz yüksek getiri yoktur.</p>
<table><tr><th>Araç</th><th>Nedir?</th><th>Risk</th></tr>
<tr><td><b>Mevduat</b></td><td>Bankaya faizle para yatırmak. Belirli tutara kadar TMSF güvencesi vardır.</td><td>Düşük (enflasyon riski var)</td></tr>
<tr><td><b>Devlet tahvili / hazine bonosu</b></td><td>Devlete borç vermek. Sabit veya değişken faiz.</td><td>Düşük-orta (faiz riski)</td></tr>
<tr><td><b>Özel sektör tahvili</b></td><td>Şirkete borç vermek. Daha yüksek faiz, şirket iflas riski.</td><td>Orta</td></tr>
<tr><td><b>Eurobond</b></td><td>Döviz cinsinden tahvil. Kur ve kredi riski taşır.</td><td>Orta</td></tr>
<tr><td><b>Hisse senedi</b></td><td>Şirkete ortaklık. Uzun vadede en yüksek getiri potansiyeli.</td><td>Yüksek</td></tr>
<tr><td><b>Yatırım fonu</b></td><td>Profesyonelce yönetilen karma portföy. Para piyasası fonundan hisse fonuna kadar çeşitlidir.</td><td>Fonun türüne göre</td></tr>
<tr><td><b>BYF / ETF</b></td><td>Borsada hisse gibi işlem gören, genelde bir endeksi veya emtiayı takip eden fon.</td><td>Dayanağa göre</td></tr>
<tr><td><b>GYO</b></td><td>Gayrimenkul yatırım ortaklığı: borsada gayrimenkule ortak olmak.</td><td>Orta-yüksek</td></tr>
<tr><td><b>Altın / gümüş</b></td><td>Fiziki, banka hesabı, fon veya vadeli olarak. Güvenli liman kabul edilir ama oynaktır.</td><td>Orta</td></tr>
<tr><td><b>Döviz</b></td><td>Türkiye'de TL'nin değer kaybına karşı yaygın korunma aracı.</td><td>Orta</td></tr>
<tr><td><b>Vadeli işlem / opsiyon</b></td><td>Kaldıraçlı türev ürünler. Küçük teminatla büyük pozisyon.</td><td>Çok yüksek</td></tr>
<tr><td><b>Kripto para</b></td><td>Merkezi olmayan dijital varlıklar. Aşırı oynak, düzenleme riski.</td><td>Çok yüksek</td></tr></table>
<h2>Risk-getiri merdiveni</h2>
<p>Tarihsel olarak uzun vadede: hisse senetleri &gt; tahviller &gt; mevduat/nakit sıralamasıyla getiri sağlamıştır; ama hisse senetleri kısa vadede %30-50 düşüşler de yaşatmıştır. Hangi aracın uygun olduğu; <b>yatırım süren</b>, <b>riske dayanma gücün</b> ve <b>hedeflerin</b> ile ilgilidir.</p>
<div class="box ex">6 ay sonra ev peşinatı için kullanacağın parayı hisseye yatırmak risklidir: o 6 ayda piyasa %30 düşebilir. 20 yıl sonrası için birikim yapıyorsan ise kısa vadeli dalgalanmalar daha az önemlidir.</div>
<h2>Likidite</h2>
<p>Likidite, bir varlığı <b>değer kaybetmeden hızla nakde çevirebilme</b> kolaylığıdır. Büyük hisseler, döviz ve altın likittir; gayrimenkul ve küçük şirket hisseleri daha az likittir.</p>
<div class="box tip">Bu uygulamada hisse, endeks, emtia, döviz ve kriptoyu aynı profillerde deneyebilirsin. Farklı varlık sınıflarında aynı stratejinin nasıl farklı sonuç verdiğini görmek için <a href="#/karsilastir">Karşılaştırma</a> sayfasını kullan.</div>`,
      quiz: [
        { q: 'Hangisi genellikle en yüksek risk taşır?', o: ['Mevduat', 'Devlet tahvili', 'Kaldıraçlı vadeli işlem', 'Para piyasası fonu'], a: 2 },
        { q: '6 ay sonra kullanacağın para için en mantıklı tercih hangisidir?', o: ['Küçük bir şirketin hissesi', 'Kripto para', 'Düşük riskli, likit bir araç (mevduat, para piyasası fonu vb.)', 'Opsiyon'], a: 2 },
        { q: 'BYF (ETF) nedir?', o: ['Bir banka ürünü', 'Borsada işlem gören, genelde bir endeksi takip eden fon', 'Bir tahvil türü', 'Kripto para'], a: 1 },
      ],
    },
    {
      id: 'b6', title: 'Getiri, bileşik faiz ve enflasyon', min: 8,
      body: `
<h2>Getiri nasıl hesaplanır?</h2>
<div class="formula">Getiri % = (Satış fiyatı − Alış fiyatı + Temettüler) / Alış fiyatı × 100</div>
<div class="box ex">100 TL'ye aldın, 3 TL temettü aldın, 120 TL'ye sattın: (120 − 100 + 3) / 100 = <b>%23</b>.</div>
<h2>Bileşik getiri: sekizinci harika</h2>
<p>Kazancını tekrar yatırdığında, kazancın da kazanmaya başlar. Yıllık %20 getiriyle 100.000 TL:</p>
<table><tr><th>Yıl</th><th>Basit (kazanç çekilirse)</th><th>Bileşik (kazanç yeniden yatırılırsa)</th></tr>
<tr><td>1</td><td>120.000</td><td>120.000</td></tr><tr><td>5</td><td>200.000</td><td>248.832</td></tr><tr><td>10</td><td>300.000</td><td>619.174</td></tr><tr><td>20</td><td>500.000</td><td>3.833.760</td></tr></table>
<div class="formula">Gelecek değer = Bugünkü değer × (1 + r)^n</div>
<p><b>72 kuralı:</b> Paranın kaç yılda ikiye katlanacağını kabaca bulmak için 72'yi yıllık getiri yüzdesine böl. %8 → 9 yıl, %12 → 6 yıl.</p>
<h2>CAGR: yıllık bileşik büyüme</h2>
<p>Bir yatırım 5 yılda %150 kazandırdıysa yıllık ortalama %30 değildir! Doğrusu:</p>
<div class="formula">CAGR = (Son değer / İlk değer)^(1 / yıl) − 1 = (2,5)^(1/5) − 1 ≈ %20,1</div>
<h2>Kayıp ve telafi asimetrisi</h2>
<p>Bu tablo yatırımdaki en önemli tablolardan biridir:</p>
<table><tr><th>Kayıp</th><th>Başa dönmek için gereken kazanç</th></tr><tr><td>%10</td><td>%11</td></tr><tr><td>%20</td><td>%25</td></tr><tr><td>%33</td><td>%50</td></tr><tr><td>%50</td><td>%100</td></tr><tr><td>%75</td><td>%300</td></tr><tr><td>%90</td><td>%900</td></tr></table>
<p>Büyük kayıplardan kaçınmak, büyük kazançlar peşinde koşmaktan daha önemlidir. Risk yönetimi modülünde bunu derinlemesine işleyeceğiz.</p>
<h2>Nominal ve reel getiri</h2>
<p>Enflasyon paranın satın alma gücünü eritir. Gerçek kazancın <b>reel getiridir</b>:</p>
<div class="formula">Reel getiri = (1 + nominal getiri) / (1 + enflasyon) − 1</div>
<div class="box ex">Bir yılda hissen %50 kazandırdı ama enflasyon %60 oldu: (1,50 / 1,60) − 1 = <b>−%6,25</b>. TL olarak para artmış görünse de aslında satın alma gücün azaldı.</div>
<h2>Türkiye için kritik: dolar bazlı düşünme</h2>
<p>TL'nin değer kaybettiği dönemlerde BIST TL bazında çok yükselip dolar bazında az yükselebilir. Getirini değerlendirirken üç soru sor:</p>
<ol><li>TL bazında ne kazandım?</li><li>Enflasyona göre (reel) ne kazandım?</li><li>Dolar/altın bazında ne kazandım?</li></ol>
<p>Bu uygulamada profillerini <b>USD</b> para biriminde de açabilirsin. Bir BIST hissesini USD profilinden aldığında kur değişimi de kâr/zarara yansır. Ayrıca <a href="#/araclar">Hesap Araçları</a>'nda reel getiri hesaplayıcısı var.</p>`,
      quiz: [
        { q: '%50 kaybeden bir portföyün başa dönmesi için ne kadar kazanması gerekir?', o: ['%50', '%75', '%100', '%150'], a: 2, e: '100 → 50 olduysa, 50\'nin 100 olması için %100 artması gerekir.' },
        { q: 'Nominal getiri %40, enflasyon %50 ise reel getiri yaklaşık nedir?', o: ['+%10', '−%6,7', '−%10', '0'], a: 1, e: '1,40 / 1,50 − 1 ≈ −%6,7' },
        { q: '72 kuralına göre yıllık %9 getiriyle para kaç yılda ikiye katlanır?', o: ['4', '6', '8', '12'], a: 2 },
      ],
    },
  ],
};

export const M2 = {
  id: 'emir', icon: '🧾', title: 'Emirler ve İşlem Mekaniği', level: 'Başlangıç',
  desc: 'Alış-satış fiyatı, derinlik, emir türleri, uzun-kısa pozisyon, kaldıraç ve işlem maliyetleri.',
  lessons: [
    {
      id: 'e1', title: 'Alış-satış fiyatı, derinlik ve likidite', min: 6,
      body: `
<p>Ekranda bir hissenin tek bir fiyatı görünür ama aslında her an <b>iki fiyat</b> vardır:</p>
<ul><li><b>Alış (bid):</b> Alıcıların ödemeye hazır olduğu en yüksek fiyat. Hemen satmak istersen bu fiyattan satarsın.</li>
<li><b>Satış (ask/offer):</b> Satıcıların kabul ettiği en düşük fiyat. Hemen almak istersen bu fiyattan alırsın.</li></ul>
<p>Aradaki farka <b>spread (makas)</b> denir. Spread, hemen işlem yapmanın gizli maliyetidir.</p>
<h2>Derinlik (emir defteri)</h2>
<table><tr><th>Alış adedi</th><th>Alış fiyatı</th><th>Satış fiyatı</th><th>Satış adedi</th></tr>
<tr><td>12.500</td><td>99,95</td><td>100,00</td><td>8.000</td></tr>
<tr><td>30.200</td><td>99,90</td><td>100,05</td><td>15.400</td></tr>
<tr><td>18.000</td><td>99,85</td><td>100,10</td><td>22.100</td></tr></table>
<p>Bu tabloda 10.000 adet hemen almak istersen 8.000'ini 100,00'dan, kalan 2.000'ini 100,05'ten alırsın. Ortalama fiyatın beklediğinden biraz yüksek olur; buna <b>kayma (slippage)</b> denir.</p>
<h2>Likidite neden önemli?</h2>
<ul><li>Likit hisselerde spread dardır, büyük emirler fiyatı az etkiler.</li>
<li>Sığ (az işlem gören) hisselerde spread geniştir; satmak istediğinde alıcı bulamayabilir veya çok düşük fiyata satmak zorunda kalabilirsin.</li>
<li>Manipülasyon genelde sığ hisselerde yapılır.</li></ul>
<div class="box tip">Günlük işlem hacmi (TL olarak) yüksek olan hisseler yeni başlayanlar için daha güvenlidir. Bu uygulamadaki kayma ayarı (varsayılan %0,05) likit hisseler için gerçekçidir; sığ hisseler için bu oran çok daha yüksek olabilir.</div>`,
      quiz: [
        { q: 'Hemen almak istediğinde hangi fiyattan alırsın?', o: ['Alış (bid)', 'Satış (ask)', 'Kapanış', 'Açılış'], a: 1 },
        { q: 'Spread nedir?', o: ['Günlük fiyat değişimi', 'Alış ve satış fiyatı arasındaki fark', 'Komisyon oranı', 'Temettü verimi'], a: 1 },
        { q: 'Kayma (slippage) hangi durumda artar?', o: ['Likit hisselerde küçük emirlerde', 'Sığ hisselerde büyük piyasa emirlerinde', 'Limit emirlerde', 'Hafta sonu'], a: 1 },
      ],
    },
    {
      id: 'e2', title: 'Emir türleri', min: 9,
      body: `
<h2>Piyasa emri</h2>
<p>"Ne fiyat olursa olsun, <b>hemen</b> al/sat." Gerçekleşme garantisi yüksektir, fiyat garantisi yoktur. Hızlı hareket eden veya sığ hisselerde beklenmedik fiyattan gerçekleşebilir.</p>
<h2>Limit emir</h2>
<p>"<b>Bu fiyattan veya daha iyisinden</b> al/sat." Fiyat garantisi vardır, gerçekleşme garantisi yoktur.</p>
<div class="box ex">Hisse 105 TL. "100 TL'den alış limiti" verirsen, fiyat 100'e inerse alırsın; inmezse emir bekler. "110 TL'den satış limiti" ile fiyat 110'a çıkınca satarsın.</div>
<h2>Stop emir</h2>
<p>"Fiyat <b>bu seviyeye ulaşınca</b> piyasa emrine dönüş." İki ana kullanımı vardır:</p>
<ul><li><b>Zarar kes (stop-loss):</b> 100'den aldığın hisse için 92'ye satış stopu koyarsın. Fiyat 92'ye inerse otomatik satılır ve kaybın sınırlanır.</li>
<li><b>Kırılım alımı (buy stop):</b> Hisse 120'deki direnci aşarsa almak istiyorsan 121'e alış stopu koyarsın.</li></ul>
<div class="box warn">Stop emir tetiklendiğinde piyasa emrine dönüşür. Fiyat gece boyunca kötü bir haberle 92'nin çok altında (örn. 85) açılırsa emrin 85 civarından gerçekleşir. Buna <b>boşluk (gap) riski</b> denir. Bu uygulama bunu gerçekçi şekilde modeller: boşlukla açılışta stop açılış fiyatından dolar.</div>
<h2>Stop-limit emir</h2>
<p>Stop seviyesine gelince <b>limit emrine</b> dönüşür. Fiyat kontrolü sağlar ama sert düşüşte hiç gerçekleşmeme riski vardır.</p>
<h2>İz süren stop (trailing stop)</h2>
<p>Stop seviyesi fiyat yükseldikçe yukarı taşınır, düşünce sabit kalır. Örneğin %10 iz süren stop: hisse 100 → 150'ye çıkarsa stop 135'e yükselir. Kârı korurken trendin devam etmesine izin verir.</p>
<h2>OCO (One Cancels the Other)</h2>
<p>Birbirine bağlı iki emir: biri gerçekleşince diğeri iptal olur. Tipik kullanım: hem <b>zarar kes</b> (92'de stop) hem <b>kâr al</b> (120'de limit) emri. Bu uygulamada alım yaparken "Zarar kes / Kâr al ekle" seçeneği tam olarak budur.</p>
<h2>Süre koşulları</h2>
<ul><li><b>Günlük:</b> Gün sonunda gerçekleşmeyen kısım iptal olur.</li>
<li><b>İptale kadar geçerli (İKG/GTC):</b> Sen iptal edene kadar (veya belirli bir tarihe kadar) bekler.</li>
<li><b>Kalanı iptal et (KİE) / Gerçekleşmezse iptal et (GİE):</b> Emrin hemen gerçekleşebilen kısmı işlenir, gerisi iptal olur / tamamı hemen gerçekleşmezse hiç işlenmez.</li></ul>
<p>Bu uygulamadaki limit ve stop emirler "iptale kadar geçerli" çalışır ve her güncellemede gerçek gün içi en yüksek/en düşük fiyatlara göre kontrol edilir.</p>
<div class="box tip"><b>Alıştırma:</b> <a href="#/islem">Terminalde</a> bir hisseyi al ve %7 zarar kes, %20 kâr al ekle. Bekleyen emirler sekmesinde iki emrin birbirine bağlı (OCO) olduğunu gör.</div>`,
      quiz: [
        { q: '100 TL\'lik hisseyi 95\'ten almak istiyorsun. Hangi emri verirsin?', o: ['Piyasa emri', '95\'ten alış limit emri', '95\'ten alış stop emri', 'Satış emri'], a: 1 },
        { q: 'Zarar kes (stop-loss) emri hangi tür emirdir?', o: ['Satış limit', 'Satış stop', 'Alış limit', 'Alış stop'], a: 1 },
        { q: 'Hisse 120 TL\'deki direnci kırarsa almak istiyorsun. Hangisi uygun?', o: ['121\'e alış stop', '119\'a alış limit', '121\'e satış stop', 'Piyasa emri hemen'], a: 0 },
      ],
    },
    {
      id: 'e3', title: 'Uzun, kısa pozisyon ve kaldıraç', min: 8,
      body: `
<h2>Uzun pozisyon (long)</h2>
<p>Bir varlığı satın alıp yükselmesini beklemektir. Maksimum kayıp yatırdığın paradır (fiyat sıfıra düşerse), kazanç teorik olarak sınırsızdır.</p>
<h2>Kısa pozisyon / açığa satış (short)</h2>
<p>Sahip olmadığın bir varlığı <b>ödünç alıp satmak</b>, fiyat düşünce daha ucuza geri alıp iade etmektir. Düşüşten kazanmayı sağlar.</p>
<div class="box ex">100 TL'den 1.000 adet açığa sattın (+100.000 TL nakit). Fiyat 80'e düştü, 80.000 TL'ye geri alıp iade ettin: <b>20.000 TL kâr</b>. Fiyat 130'a çıksaydı 130.000 TL'ye geri almak zorunda kalır, <b>30.000 TL zarar</b> ederdin.</div>
<p>Açığa satışta <b>kayıp teorik olarak sınırsızdır</b> (fiyat sonsuza kadar yükselebilir). Ayrıca ödünç alma maliyeti vardır ve düzenleyiciler zaman zaman açığa satışı kısıtlayabilir. Türkiye'de bireysel yatırımcı için açığa satış kurallara tabidir ve sınırlıdır; vadeli işlemler (VİOP) ile kısa pozisyon almak daha yaygındır.</p>
<p>Bu uygulamada manuel işlemlerde açığa satış kapalıdır; <a href="#/lab">Strateji Testi</a>'nde "açığa satışa izin ver" seçeneğiyle etkisini görebilirsin.</p>
<h2>Kaldıraç</h2>
<p>Kaldıraç, sahip olduğun paradan daha büyük bir pozisyon açmaktır. 1:5 kaldıraçla 10.000 TL teminatla 50.000 TL'lik pozisyon açarsın.</p>
<table><tr><th>Fiyat hareketi</th><th>Kaldıraçsız</th><th>1:5 kaldıraç</th><th>1:10 kaldıraç</th></tr>
<tr><td>+%10</td><td>+%10</td><td>+%50</td><td>+%100</td></tr>
<tr><td>−%10</td><td>−%10</td><td>−%50</td><td>−%100 (sıfırlandın)</td></tr>
<tr><td>−%20</td><td>−%20</td><td>−%100</td><td>borçlu kalabilirsin</td></tr></table>
<h2>Kredili işlem ve marjin çağrısı</h2>
<p>Aracı kurumdan kredi alarak hisse almak bir kaldıraç türüdür. Hisseler düşüp teminatın belirli bir seviyenin altına inerse kurum <b>marjin çağrısı (teminat tamamlama çağrısı)</b> yapar: ya ek para yatırırsın ya da pozisyonların zorla satılır — genellikle en kötü anda.</p>
<div class="box warn">İstatistikler, kaldıraçlı ürünlerde (forex, CFD, kripto vadeli) bireysel yatırımcıların büyük çoğunluğunun para kaybettiğini gösterir. Kaldıraç bir beceri değil, bir büyüteçtir: hatalarını da büyütür. Önce kaldıraçsız, sanal parayla tutarlı sonuç almayı öğren.</div>`,
      quiz: [
        { q: 'Açığa satışta teorik maksimum kayıp nedir?', o: ['Yatırılan tutar', 'Tutarın iki katı', 'Sınırsız', 'Sıfır'], a: 2 },
        { q: '1:10 kaldıraçla fiyat %10 düşerse teminatına ne olur?', o: ['%10 kaybeder', '%50 kaybeder', 'Tamamen silinir', 'Değişmez'], a: 2 },
        { q: 'Marjin çağrısı ne zaman gelir?', o: ['Kâr ettiğinde', 'Teminat değeri gerekli seviyenin altına düştüğünde', 'Temettü dağıtıldığında', 'Her ay sonunda'], a: 1 },
      ],
    },
    {
      id: 'e4', title: 'İşlem maliyetleri ve vergiler', min: 6,
      body: `
<p>Küçük görünen maliyetler, sık işlem yapan biri için kazancın tamamını yiyebilir.</p>
<h2>Maliyet kalemleri</h2>
<ul><li><b>Komisyon:</b> Aracı kurumun her işlemde aldığı ücret (örn. işlem tutarının on binde 2'si ile binde 2'si arası, kuruma göre değişir). Üzerine BSMV ve borsa payı gibi küçük kesintiler eklenebilir.</li>
<li><b>Spread ve kayma:</b> Alış-satış farkı ve büyük emirlerde fiyatın aleyhine kayması.</li>
<li><b>Döviz çevirme maliyeti:</b> Yurt dışı hisse alırken TL'yi dövize çevirirken kur makası.</li>
<li><b>Saklama ve platform ücretleri:</b> Bazı kurumlarda aylık ücretler, veri paketi ücretleri.</li></ul>
<h2>Sık işlemin gizli maliyeti</h2>
<div class="box ex">Her işlemde toplam %0,2 maliyet (komisyon + kayma) olsun. Yılda 100 kez al-sat yaparsan (200 işlem): 200 × %0,2 = sermayenin yaklaşık <b>%40'ı</b> sadece maliyete gider. Yılda 4 kez al-sat yaparsan bu oran %1,6'dır.</div>
<p>Bu nedenle <a href="#/lab">Strateji Testi</a>'nde maliyetleri sıfır bırakmak büyük bir hatadır: kâğıt üstünde harika görünen birçok kısa vadeli strateji maliyetler eklenince zarar ettirir. Testlerde "Toplam maliyet" satırına mutlaka bak.</p>
<h2>Vergiler (genel bilgi)</h2>
<ul><li>Türkiye'de Borsa İstanbul'da işlem gören hisse senetlerinin alım-satım kazancında bireysel yatırımcılar için stopaj oranı uzun süredir %0 olarak uygulanmaktadır.</li>
<li>Temettü ödemelerinde stopaj kesintisi yapılır.</li>
<li>Yurt dışı borsalardaki kazançlar ve bazı fon/türev ürün kazançları farklı kurallara tabidir ve beyan gerekebilir.</li></ul>
<div class="box warn">Vergi oranları ve kuralları sık değişir. Gerçek yatırım kararlarında güncel mevzuatı Gelir İdaresi Başkanlığı, aracı kurumun veya bir mali müşavirden teyit et.</div>`,
      quiz: [
        { q: 'İşlem başına %0,2 maliyetle yılda 200 işlem yapmanın toplam maliyeti yaklaşık nedir?', o: ['%2', '%4', '%20', '%40'], a: 3 },
        { q: 'Backtest yaparken komisyon ve kaymayı sıfır almak neden yanlıştır?', o: ['Testi yavaşlatır', 'Özellikle sık işlem yapan stratejileri olduğundan iyi gösterir', 'Hiçbir etkisi olmaz', 'Grafikleri bozar'], a: 1 },
        { q: 'Vergi oranları hakkında doğru tutum hangisidir?', o: ['Hiç değişmez', 'Güncel mevzuattan teyit edilmelidir', 'Sadece kripto için geçerlidir', 'Sanal işlemlerde de ödenir'], a: 1 },
      ],
    },
  ],
};
