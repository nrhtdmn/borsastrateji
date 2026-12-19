// Modül 5-6: Temel analiz ve makroekonomi
export const M5 = {
  id: 'temel', icon: '🏢', title: 'Temel Analiz', level: 'Orta',
  desc: 'Finansal tablolar, değerleme çarpanları, kârlılık, borçluluk, temettü ve sermaye artırımları, değerleme yöntemleri.',
  lessons: [
    {
      id: 'f1', title: 'Finansal tabloları okumak', min: 10,
      body: `
<p>Temel analiz, bir şirketin <b>gerçek (içsel) değerini</b> bulmaya çalışır. Hammaddesi şirketin finansal tablolarıdır. Türkiye'de halka açık şirketler tablolarını 3 ayda bir <b>KAP</b>'ta yayınlar.</p>
<h2>1. Bilanço: Şirketin bir andaki fotoğrafı</h2>
<div class="formula">VARLIKLAR = BORÇLAR (YÜKÜMLÜLÜKLER) + ÖZKAYNAKLAR</div>
<ul><li><b>Dönen varlıklar:</b> Nakit, alacaklar, stoklar (1 yıl içinde nakde dönecekler).</li>
<li><b>Duran varlıklar:</b> Fabrika, makine, arsa, iştirakler.</li>
<li><b>Kısa / uzun vadeli borçlar:</b> Banka kredileri, tedarikçi borçları, tahviller.</li>
<li><b>Özkaynaklar:</b> Ortakların şirketteki payı = varlıklar − borçlar. "Defter değeri" de denir.</li></ul>
<h2>2. Gelir tablosu: Bir dönemin filmi</h2>
<table><tr><td>Hasılat (satışlar)</td><td></td></tr><tr><td>− Satışların maliyeti</td><td></td></tr><tr><td><b>= Brüt kâr</b></td><td>Ürünü satmaktan kalan</td></tr><tr><td>− Faaliyet giderleri (pazarlama, genel yönetim, Ar-Ge)</td><td></td></tr><tr><td><b>= Esas faaliyet kârı (FVÖK)</b></td><td>Ana işten kazanç</td></tr><tr><td>+ Amortisman</td><td></td></tr><tr><td><b>= FAVÖK (EBITDA)</b></td><td>Nakit yaratma gücüne yakın bir ölçü</td></tr><tr><td>± Finansman gelir/giderleri (faiz, kur farkı)</td><td></td></tr><tr><td>− Vergi</td><td></td></tr><tr><td><b>= Net kâr</b></td><td>Ortaklara kalan</td></tr></table>
<h2>3. Nakit akış tablosu: Paranın gerçek hareketi</h2>
<ul><li><b>İşletme faaliyetleri:</b> Ana işten gelen nakit. Sürekli negatifse alarm işaretidir.</li>
<li><b>Yatırım faaliyetleri:</b> Fabrika, makine alımları (genelde negatif).</li>
<li><b>Finansman faaliyetleri:</b> Kredi alma/ödeme, temettü, sermaye artırımı.</li></ul>
<p><b>Serbest nakit akışı (SNA)</b> = İşletme nakit akışı − Yatırım harcamaları. Şirketin gerçekten "cebine giren" paradır ve değerlemede en önemli kalemdir.</p>
<div class="box warn"><b>Kâr ≠ nakit.</b> Bir şirket kâğıt üstünde kâr gösterip (örneğin vadeli satışlar, değerleme kazançları) nakit yaratamayabilir. Net kârı yüksek ama işletme nakit akışı sürekli negatif olan şirketlere dikkat.</div>
<h2>Türkiye'ye özel: enflasyon muhasebesi</h2>
<p>Türkiye'de yüksek enflasyon nedeniyle şirketler 2023 yıl sonu tablolarından itibaren <b>TMS 29 (enflasyon muhasebesi)</b> uygulamaya başladı. Bu, geçmiş dönemlerle karşılaştırmayı zorlaştırır ve "parasal kazanç/kayıp" gibi yeni kalemler ortaya çıkarır. Yıllık büyümeleri değerlendirirken enflasyon düzeltmesi yapılıp yapılmadığına dikkat et.</p>`,
      quiz: [
        { q: 'Bilanço eşitliği hangisidir?', o: ['Varlıklar = Borçlar + Özkaynaklar', 'Gelir = Gider + Kâr', 'Nakit = Kâr', 'Varlıklar = Satışlar'], a: 0 },
        { q: 'FAVÖK neyin kısaltmasıdır?', o: ['Faiz, amortisman ve vergi öncesi kâr', 'Finansal varlık ölçüsü', 'Fiyat ağırlıklı ortalama kâr', 'Faaliyet vergisi'], a: 0 },
        { q: 'Net kârı yüksek ama işletme nakit akışı sürekli negatif olan şirket için hangisi doğrudur?', o: ['Mükemmel şirkettir', 'Dikkat edilmesi gereken bir uyarı işaretidir', 'Temettü vermek zorundadır', 'Endekse girer'], a: 1 },
      ],
    },
    {
      id: 'f2', title: 'Değerleme çarpanları: F/K, PD/DD, FD/FAVÖK', min: 9,
      body: `
<p>Çarpanlar, bir şirketin <b>ucuz mu pahalı mı</b> olduğunu hızlıca anlamak için kullanılır. Tek başına değil, <b>sektör ortalaması, şirketin kendi geçmişi ve büyüme beklentisiyle</b> birlikte yorumlanır.</p>
<h2>F/K (Fiyat / Kazanç)</h2>
<div class="formula">F/K = Piyasa değeri / Yıllık net kâr  (= Pay fiyatı / Hisse başına kâr)</div>
<p>"Şirketin bugünkü kârıyla kendini kaç yılda geri ödeyeceği." F/K 8 ise, kâr sabit kalırsa 8 yılda yatırım kârla karşılanır. Düşük F/K ucuzluk, yüksek F/K yüksek büyüme beklentisi (veya pahalılık) işaretidir.</p>
<div class="box warn">Zarar eden şirketin F/K'sı anlamsızdır. Ayrıca tek seferlik kârlar (arsa satışı, değerleme kazancı) F/K'yı yapay olarak düşürebilir. Kârın <b>tekrarlanabilir</b> olup olmadığına bak.</div>
<h2>PD/DD (Piyasa Değeri / Defter Değeri)</h2>
<div class="formula">PD/DD = Piyasa değeri / Özkaynaklar</div>
<p>1'in altındaysa şirket defterdeki değerinin altında işlem görüyor demektir. Bankalar ve holdingler için sık kullanılır. Teknoloji şirketlerinde (varlıkları maddi olmayan) düşük anlam taşır.</p>
<h2>FD/FAVÖK (Firma Değeri / FAVÖK)</h2>
<div class="formula">Firma Değeri (FD) = Piyasa değeri + Net borç
Net borç = Toplam finansal borç − Nakit</div>
<p>Borç yapısı farklı şirketleri karşılaştırmak için F/K'dan daha adildir; çünkü şirketi satın alan biri borcunu da üstlenir. Bankalarda kullanılmaz.</p>
<h2>Diğer çarpanlar</h2>
<ul><li><b>F/S (Fiyat / Satışlar):</b> Henüz kâr etmeyen büyüyen şirketlerde.</li>
<li><b>PEG = F/K / Büyüme oranı (%):</b> Büyümeyi hesaba katar. PEG &lt; 1 büyümeye göre ucuz kabul edilir.</li>
<li><b>Temettü verimi = Hisse başına temettü / Fiyat.</b></li></ul>
<div class="box ex">A şirketi: Piyasa değeri 50 milyar, net kâr 10 milyar → F/K = 5. B şirketi: Piyasa değeri 50 milyar, net kâr 2 milyar → F/K = 25. A ucuz görünür; ama B'nin kârı her yıl %50 büyüyorsa ve A'nınki daralıyorsa tablo tersine dönebilir. Çarpan bir başlangıç noktasıdır, son söz değildir.</div>
<div class="box tip"><b>Değer tuzağı:</b> Çok düşük çarpanlar bazen haklı bir nedene dayanır: sektör çöküyor, şirket borç batağında veya yönetim güvenilmez. "Ucuz" ile "değerli" aynı şey değildir.</div>`,
      quiz: [
        { q: 'Piyasa değeri 40 milyar, net kâr 5 milyar olan şirketin F/K\'sı kaçtır?', o: ['5', '8', '20', '45'], a: 1 },
        { q: 'Firma değeri nasıl hesaplanır?', o: ['Piyasa değeri + Net borç', 'Özkaynak + Kâr', 'Satışlar × 2', 'Nakit − Borç'], a: 0 },
        { q: 'PD/DD hangi sektörlerde daha sık kullanılır?', o: ['Yazılım', 'Bankacılık ve holdingler', 'Biyoteknoloji', 'Kripto'], a: 1 },
      ],
    },
    {
      id: 'f3', title: 'Kârlılık ve verimlilik: marjlar, ROE, ROIC', min: 7,
      body: `
<h2>Marjlar</h2>
<table><tr><th>Marj</th><th>Formül</th><th>Ne anlatır?</th></tr>
<tr><td>Brüt kâr marjı</td><td>Brüt kâr / Satışlar</td><td>Ürünün fiyatlama gücü</td></tr>
<tr><td>FAVÖK marjı</td><td>FAVÖK / Satışlar</td><td>Operasyonel verimlilik</td></tr>
<tr><td>Net kâr marjı</td><td>Net kâr / Satışlar</td><td>Her 100 TL satıştan ortaklara kalan</td></tr></table>
<p>Marjların sektör ortalamasından yüksek ve istikrarlı olması, şirketin rekabet avantajı ("hendek" - moat) olduğuna işaret edebilir.</p>
<h2>Özkaynak kârlılığı (ROE)</h2>
<div class="formula">ROE = Net kâr / Ortalama özkaynaklar</div>
<p>Ortakların koyduğu her 100 TL'nin yılda kaç TL kâr ürettiği. Warren Buffett'ın favori ölçülerinden biridir. Ancak yüksek borçla da ROE şişirilebilir; bu yüzden borçlulukla birlikte değerlendirilmelidir.</p>
<h2>DuPont analizi</h2>
<div class="formula">ROE = Net kâr marjı × Varlık devir hızı × Kaldıraç
   = (Net kâr / Satışlar) × (Satışlar / Varlıklar) × (Varlıklar / Özkaynak)</div>
<p>ROE'nin nereden geldiğini gösterir: yüksek marjdan mı (lüks markalar), hızlı devirden mi (perakende) yoksa borçtan mı?</p>
<h2>ROA ve ROIC</h2>
<ul><li><b>ROA = Net kâr / Toplam varlıklar:</b> Varlıkların ne kadar verimli kullanıldığı.</li>
<li><b>ROIC = Vergi sonrası faaliyet kârı / Yatırılan sermaye:</b> Şirketin işine yatırılan her liranın getirisi. ROIC, şirketin sermaye maliyetinin (WACC) üstündeyse şirket büyüdükçe değer yaratır.</li></ul>
<div class="box warn">Yüksek enflasyon ortamında nominal kârlılık oranları yanıltıcı olabilir. %50 ROE, %60 enflasyonda reel olarak negatif olabilir.</div>`,
      quiz: [
        { q: 'ROE neyi ölçer?', o: ['Borç seviyesini', 'Özkaynakların kârlılığını', 'Hisse fiyatını', 'Satış büyümesini'], a: 1 },
        { q: 'DuPont analizine göre ROE hangi üç bileşenden oluşur?', o: ['F/K, PD/DD, temettü', 'Net kâr marjı, varlık devir hızı, kaldıraç', 'Satış, maliyet, vergi', 'Faiz, kur, enflasyon'], a: 1 },
        { q: 'ROIC, sermaye maliyetinin altındaysa şirket büyüdükçe ne olur?', o: ['Değer yaratır', 'Değer yok eder', 'Etkisi olmaz', 'Temettü artar'], a: 1 },
      ],
    },
    {
      id: 'f4', title: 'Borçluluk, likidite ve kur riski', min: 7,
      body: `
<h2>Borçluluk oranları</h2>
<ul><li><b>Net borç / FAVÖK:</b> Şirket mevcut FAVÖK'üyle borcunu kaç yılda ödeyebilir? Genelde 3'ün altı rahat, 4–5 üstü riskli kabul edilir (sektöre göre değişir).</li>
<li><b>Borç / Özkaynak:</b> Ortakların parasına göre ne kadar borç kullanılıyor?</li>
<li><b>Faiz karşılama oranı = FVÖK / Faiz gideri:</b> Faaliyet kârı faizleri kaç kez karşılıyor? 2'nin altı tehlikeli.</li></ul>
<h2>Likidite oranları</h2>
<ul><li><b>Cari oran = Dönen varlıklar / Kısa vadeli borçlar:</b> 1'in üstü kısa vadeli borçların karşılanabildiğini gösterir.</li>
<li><b>Asit-test oranı = (Dönen varlıklar − Stoklar) / KV borçlar:</b> Stoklar hemen satılamayabileceği için daha sıkı bir ölçü.</li></ul>
<h2>Türkiye'ye özel: döviz pozisyonu</h2>
<p>Birçok Türk şirketi döviz cinsinden borçlanır. TL değer kaybettiğinde:</p>
<ul><li><b>Net döviz açık pozisyonu</b> olan şirket (döviz borcu &gt; döviz varlığı/geliri) kur farkı zararı yazar.</li>
<li><b>İhracatçı</b> veya döviz geliri yüksek şirketler kur artışından faydalanabilir.</li></ul>
<p>Şirketlerin dipnotlarında "yabancı para pozisyonu" tablosu bulunur. Kur şoklarında şirketlerin bu tabloya göre çok farklı tepki vermesi şaşırtıcı değildir.</p>
<div class="box ex">İki havayolu düşün: Biri gelirlerinin %70'ini dolar/euro ile elde ediyor, diğeri ağırlıkla TL gelirli ama uçak kiraları dolar. Kur sert yükseldiğinde ilki görece korunur, ikincisi zorlanır.</div>`,
      quiz: [
        { q: 'Net borç/FAVÖK oranı 6 olan bir şirket için ne söylenebilir?', o: ['Borçsuzdur', 'Yüksek borçluluk riski taşır', 'Çok kârlıdır', 'Temettü verimi yüksektir'], a: 1 },
        { q: 'Asit-test oranı cari orandan neyi çıkarır?', o: ['Nakdi', 'Stokları', 'Alacakları', 'Borçları'], a: 1 },
        { q: 'TL değer kaybettiğinde net döviz açık pozisyonu olan şirket ne yaşar?', o: ['Kur farkı kazancı', 'Kur farkı zararı', 'Etkilenmez', 'Temettü artışı'], a: 1 },
      ],
    },
    {
      id: 'f5', title: 'Temettü, sermaye artırımları ve geri alımlar', min: 8,
      body: `
<h2>Temettü (kâr payı)</h2>
<p>Şirketin kârının bir kısmını nakit olarak ortaklarına dağıtmasıdır. Genel kurul kararıyla belirlenir.</p>
<ul><li><b>Temettü verimi:</b> Hisse başına temettü / Pay fiyatı.</li>
<li><b>Dağıtım oranı (payout):</b> Dağıtılan temettü / Net kâr.</li>
<li><b>Hak kullanım günü:</b> Temettü ödendiği gün pay fiyatı açılışta yaklaşık temettü tutarı kadar düşük başlar (fiyat düzeltmesi). Yani temettü "bedava para" değildir; değer hisseden nakde aktarılır.</li></ul>
<h2>Bedelsiz sermaye artırımı</h2>
<p>Şirket iç kaynaklarını (geçmiş kârlar, yeniden değerleme fonları) sermayeye ekler ve ortaklara ücretsiz yeni pay dağıtır. %100 bedelsizde her 1 paya 1 yeni pay verilir ve fiyat yaklaşık yarıya bölünür. <b>Şirketin toplam değeri değişmez</b>; pastanın daha çok dilime bölünmesidir. Türkiye'de bedelsiz haberleri spekülatif yükselişlere yol açabilir.</p>
<h2>Bedelli sermaye artırımı</h2>
<p>Şirket yeni pay çıkarıp ortaklarından (rüçhan hakkıyla) para toplar. Mevcut ortaklar hakkını kullanmazsa payları sulanır (dilution). Paranın nerede kullanılacağı (borç ödemek mi, büyüme yatırımı mı) kritiktir.</p>
<h2>Hisse geri alımı</h2>
<p>Şirket kendi paylarını borsadan satın alır. Dolaşımdaki pay azalır, hisse başına kâr artar. Yönetim hissenin ucuz olduğunu düşündüğünde yapılır ve genelde olumlu algılanır.</p>
<h2>Bölünme ve düzeltilmiş fiyatlar</h2>
<p>Grafiklerde bedelsiz ve temettü sonrası fiyat düşüşleri "çöküş" gibi görünmesin diye geçmiş fiyatlar <b>düzeltilir</b>. Bu uygulamadaki veriler Yahoo Finance'in bölünmelere göre düzeltilmiş fiyatlarıdır.</p>
<div class="box tip">Temettü stratejisi, düzenli ve büyüyen temettü ödeyen şirketlere yatırım yaparak hem gelir hem uzun vadeli büyüme hedefler. Temettünün <b>sürdürülebilirliği</b> (kâr ve nakit akışıyla karşılanıp karşılanmadığı) verimin yüksekliğinden daha önemlidir.</div>`,
      quiz: [
        { q: 'Temettü hak kullanım gününde pay fiyatına ne olur?', o: ['Temettü kadar yükselir', 'Yaklaşık temettü tutarı kadar düşük açılır', 'Değişmez', 'İşleme kapanır'], a: 1 },
        { q: '%100 bedelsiz sermaye artırımı şirketin toplam değerini nasıl etkiler?', o: ['İkiye katlar', 'Yarıya indirir', 'Doğrudan değiştirmez', 'Sıfırlar'], a: 2 },
        { q: 'Hisse geri alımı hisse başına kârı nasıl etkiler?', o: ['Azaltır', 'Artırır', 'Etkilemez', 'Sıfırlar'], a: 1 },
      ],
    },
    {
      id: 'f6', title: 'Değerleme yöntemleri: DCF ve karşılaştırma', min: 9,
      body: `
<h2>1. İndirgenmiş nakit akışı (DCF)</h2>
<p>"Bir şirketin değeri, gelecekte üreteceği tüm serbest nakit akışlarının bugünkü değerinin toplamıdır." Bugünkü 100 TL, 1 yıl sonraki 100 TL'den değerlidir; bu yüzden gelecekteki nakitler bir <b>iskonto oranıyla</b> bugüne çekilir.</p>
<div class="formula">Bugünkü değer = SNA1/(1+r)^1 + SNA2/(1+r)^2 + ... + Uç değer/(1+r)^n
Uç değer = SNA(n+1) / (r − g)      (g: sonsuz büyüme oranı)</div>
<div class="box ex">Şirket 5 yıl boyunca yılda 100 milyon SNA üretecek, sonra yıllık %3 büyüyecek; iskonto oranı %12. 5 yılın bugünkü değeri ≈ 360 milyon. Uç değer = 103 / (0,12 − 0,03) ≈ 1.144 milyon; bugüne çekilince ≈ 649 milyon. Toplam firma değeri ≈ 1.009 milyon. Net borç düşülünce özkaynak değeri, pay adedine bölünce hisse başı değer bulunur.</div>
<p>DCF teorik olarak en doğru yöntemdir ama varsayımlara aşırı duyarlıdır: iskonto oranını %12 yerine %10 almak değeri %30 artırabilir. "Çöp girerse çöp çıkar."</p>
<h2>2. Benzer şirket (çarpan) karşılaştırması</h2>
<p>Aynı sektördeki şirketlerin F/K, FD/FAVÖK gibi çarpanlarının ortalaması alınır ve incelenen şirkete uygulanır. Basit ve piyasa gerçekliğine yakındır ama tüm sektör pahalıysa yanıltır.</p>
<h2>3. Net aktif değer (NAD)</h2>
<p>Holdingler için: iştiraklerin piyasa değerleri toplanır, holding borcu düşülür. Holdingler genelde NAD'larına göre <b>iskontolu</b> işlem görür; bu iskontonun tarihsel ortalamaya göre durumu fırsat/pahalılık göstergesi olarak kullanılır.</p>
<h2>Güvenlik marjı</h2>
<p>Benjamin Graham'ın kavramı: hesapladığın değerin belirgin şekilde altında (örn. %30 aşağısında) almak. Hesaplarında hata yaparsan bile seni korur.</p>
<div class="box warn">Hiçbir değerleme yöntemi kesin sonuç vermez. Değerleme bir "aralık" ve olasılık meselesidir. Ayrıca bir hisse uzun süre "ucuz" kalabilir; piyasanın değeri fark etmesi yıllar sürebilir.</div>`,
      quiz: [
        { q: 'DCF yönteminde gelecekteki nakit akışları neden iskonto edilir?', o: ['Vergi nedeniyle', 'Paranın zaman değeri ve risk nedeniyle', 'Enflasyon olmadığı için', 'Yasal zorunluluk'], a: 1 },
        { q: 'DCF\'nin en büyük zayıflığı nedir?', o: ['Hesaplaması imkânsızdır', 'Varsayımlara aşırı duyarlıdır', 'Sadece bankalarda çalışır', 'Geçmiş fiyatları kullanır'], a: 1 },
        { q: 'Güvenlik marjı nedir?', o: ['Stop-loss seviyesi', 'Hesaplanan değerin belirgin altında alım yapmak', 'Teminat oranı', 'Spread'], a: 1 },
      ],
    },
    {
      id: 'f7', title: 'KAP, bilanço dönemleri ve beklentiler', min: 6,
      body: `
<h2>KAP'ı okumak</h2>
<p><b>kap.org.tr</b> şirketlerin resmi duyuru platformudur. Takip edilmesi gerekenler:</p>
<ul><li><b>Finansal raporlar:</b> 3, 6, 9 ve 12 aylık tablolar.</li>
<li><b>Özel durum açıklamaları:</b> Yeni sözleşmeler, yatırımlar, davalar, ortaklık değişiklikleri.</li>
<li><b>Pay alım-satım bildirimleri:</b> Yöneticilerin ve büyük ortakların işlemleri (içeriden alım güven işareti olabilir).</li>
<li><b>Genel kurul ve temettü kararları, sermaye artırımları.</b></li></ul>
<h2>Bilanço sezonu</h2>
<p>Türkiye'de çeyreklik tablolar dönem sonundan belirli süreler içinde yayınlanır (yıllık tablolar için süre daha uzundur). Bu dönemlerde fiyatlarda sert hareketler görülebilir.</p>
<h2>Beklenti mi, gerçekleşme mi?</h2>
<p>Piyasa geleceği fiyatlar. Bir şirket kârını %50 artırsa bile analistler %80 bekliyorsa hisse düşebilir. Tersine, zarar açıklayan bir şirket beklenenden az zarar ederse yükselebilir. "<b>Söylentide al, haberde sat</b>" sözü bunu anlatır.</p>
<div class="box ex">Bir hissenin rekor bilanço açıkladığı gün %5 düştüğünü görürsen şaşırma: muhtemelen beklentiler daha da yüksekti veya iyi haber zaten aylar önce fiyatlanmıştı.</div>
<div class="box tip">Analist hedef fiyatları ve "al" tavsiyeleri bilgi kaynağıdır ama kesin değildir. Araştırmalar analist tahminlerinin sistematik olarak iyimser olma eğiliminde olduğunu gösterir.</div>`,
      quiz: [
        { q: 'Türkiye\'de şirketlerin resmi duyuru platformu hangisidir?', o: ['SPK.gov.tr', 'KAP', 'TCMB', 'MKK'], a: 1 },
        { q: 'Kârı %50 artan şirketin hissesi neden düşebilir?', o: ['Kâr artışı kötüdür', 'Piyasa daha yüksek artış bekliyordu', 'Hissesi bölündü', 'Bu imkânsızdır'], a: 1 },
        { q: '"Söylentide al, haberde sat" neyi anlatır?', o: ['Haberleri takip etmemeyi', 'Beklentilerin önceden fiyatlandığını', 'Sadece söylentiye güvenmeyi', 'Gün içi işlem yapmayı'], a: 1 },
      ],
    },
  ],
};

export const M6 = {
  id: 'makro', icon: '🌍', title: 'Makroekonomi ve Piyasalar', level: 'Orta',
  desc: 'Faiz, enflasyon, kur, ekonomik döngüler, sektör rotasyonu ve küresel etkiler.',
  lessons: [
    {
      id: 'mc1', title: 'Faiz ve borsa ilişkisi', min: 7,
      body: `
<p>Faiz, paranın fiyatıdır ve borsanın en güçlü itici güçlerinden biridir. Merkez bankaları (Türkiye'de <b>TCMB</b>, ABD'de <b>Fed</b>) politika faizini belirleyerek ekonomiyi yönlendirir.</p>
<h2>Faiz artışı borsayı neden baskılar?</h2>
<ol><li><b>Alternatif getiri:</b> Mevduat %45 veriyorsa riskli hisseye yatırım yapmak için daha yüksek getiri beklenir.</li>
<li><b>İskonto etkisi:</b> DCF'de iskonto oranı yükselir → gelecekteki kârların bugünkü değeri düşer. Özellikle kârı uzak gelecekte olan büyüme şirketleri etkilenir.</li>
<li><b>Finansman maliyeti:</b> Borçlu şirketlerin faiz gideri artar, kârları düşer.</li>
<li><b>Ekonomik yavaşlama:</b> Yüksek faiz tüketimi ve yatırımı azaltır.</li></ol>
<p>Faiz indirimi döngüleri genelde borsa için olumlu algılanır — ancak indirim ekonominin kötüye gittiği için yapılıyorsa durum farklıdır.</p>
<h2>Sektörlere etkisi</h2>
<ul><li><b>Bankalar:</b> Faiz değişimlerine en duyarlı sektördür; net faiz marjı ve kredi büyümesi etkilenir.</li>
<li><b>Gayrimenkul ve otomotiv:</b> Kredili satışlar faiz artışıyla düşer.</li>
<li><b>Teknoloji/büyüme şirketleri:</b> İskonto etkisi nedeniyle faiz artışına hassastır.</li></ul>
<div class="box tip">"Fed'le kavga etme" sözü, para politikasının yönüne karşı pozisyon almanın riskli olduğunu anlatır. Faiz kararları ve enflasyon verilerinin açıklandığı günler piyasalarda yüksek oynaklık yaratabilir.</div>`,
      quiz: [
        { q: 'Faiz artışı DCF değerlemesini nasıl etkiler?', o: ['Değeri artırır', 'İskonto oranı yükselir, değer düşer', 'Etkilemez', 'Sadece bankaları etkiler'], a: 1 },
        { q: 'Faiz değişimlerine en duyarlı sektörlerden biri hangisidir?', o: ['Bankacılık', 'Gıda perakende', 'Telekom', 'Hiçbiri'], a: 0 },
        { q: 'Türkiye\'de politika faizini kim belirler?', o: ['SPK', 'TCMB', 'Borsa İstanbul', 'Hazine'], a: 1 },
      ],
    },
    {
      id: 'mc2', title: 'Enflasyon, kur ve dolar bazlı düşünme', min: 8,
      body: `
<p>Türkiye gibi yüksek enflasyon yaşayan ülkelerde yatırım yaparken TL bazlı rakamlar kolayca yanıltır.</p>
<h2>Enflasyon ve hisseler</h2>
<p>Hisseler gerçek varlıkları (fabrika, marka, stok) temsil ettiği için uzun vadede enflasyona karşı kısmi koruma sağlayabilir: şirketler fiyatlarını artırdıkça nominal kârları da artar. Bu yüzden yüksek enflasyon dönemlerinde yerli yatırımcı borsaya yönelebilir ve BIST TL bazında rekorlar kırabilir.</p>
<p>Ancak her şirket fiyat artışını müşteriye yansıtamaz. <b>Fiyatlama gücü</b> yüksek şirketler (güçlü marka, tekel benzeri yapı) enflasyonda kazançlı çıkar; maliyetleri artan ama fiyat artıramayan şirketlerin marjı erir.</p>
<h2>Kur etkisi</h2>
<ul><li><b>İhracatçılar ve döviz gelirliler:</b> TL değer kaybettiğinde TL bazlı gelirleri artar.</li>
<li><b>İthalatçılar ve döviz borçlular:</b> Maliyetleri ve borçları artar.</li>
<li><b>Yabancı yatırımcı:</b> Dolar bazında getiriye bakar. TL hızla değer kaybediyorsa BIST TL bazında yükselse bile yabancı zarar edebilir ve satış yapabilir.</li></ul>
<h2>Uygulama: TL, USD ve altın bazında karşılaştır</h2>
<div class="box ex">Bir yıl içinde BIST 100 %40 yükseldi, USD/TRY %35 yükseldi. Dolar bazında getiri: 1,40 / 1,35 − 1 ≈ <b>%3,7</b>. TL bazındaki %40'ın büyük kısmı kur etkisidir.</div>
<p>Bu uygulamada iki deney yapabilirsin:</p>
<ol><li>Biri TRY, biri USD bazlı iki profil aç ve aynı BIST hisselerini al. Kur hareketlerinin getirine etkisini gör.</li>
<li><a href="#/lab/USDTRY=X/bh">USD/TRY'yi al-tut olarak test et</a> ve aynı dönemde <a href="#/lab/XU100.IS/bh">BIST 100</a> ile karşılaştır.</li></ol>`,
      quiz: [
        { q: 'BIST 100 %40, USD/TRY %35 yükseldiyse dolar bazında getiri yaklaşık nedir?', o: ['%75', '%40', '%3,7', '−%5'], a: 2 },
        { q: 'Enflasyonda hangi şirketler daha avantajlıdır?', o: ['Fiyatlama gücü yüksek şirketler', 'Maliyetleri artıp fiyat artıramayanlar', 'Döviz borcu yüksek olanlar', 'Hepsi eşit'], a: 0 },
        { q: 'TL değer kaybettiğinde genellikle kim avantajlı olur?', o: ['İthalatçılar', 'Döviz borçlular', 'İhracatçılar', 'Kimse'], a: 2 },
      ],
    },
    {
      id: 'mc3', title: 'Ekonomik döngüler ve sektör rotasyonu', min: 7,
      body: `
<p>Ekonomiler genişleme ve daralma dönemlerinden geçer. Farklı sektörler döngünün farklı aşamalarında öne çıkar.</p>
<table><tr><th>Aşama</th><th>Özellik</th><th>Öne çıkabilen sektörler</th></tr>
<tr><td>Erken toparlanma</td><td>Faizler düşük, ekonomi canlanıyor</td><td>Bankalar, tüketici ürünleri, gayrimenkul, otomotiv</td></tr>
<tr><td>Genişleme</td><td>Güçlü büyüme, artan yatırım</td><td>Teknoloji, sanayi, inşaat</td></tr>
<tr><td>Geç döngü</td><td>Enflasyon ve faiz artıyor</td><td>Enerji, emtia, madencilik</td></tr>
<tr><td>Daralma / resesyon</td><td>Büyüme negatif, işsizlik artıyor</td><td>Defansifler: gıda, ilaç, elektrik, telekom</td></tr></table>
<h2>Döngüsel ve defansif hisseler</h2>
<ul><li><b>Döngüsel:</b> Kârları ekonomiyle birlikte büyük dalgalanır (otomotiv, demir-çelik, havacılık, inşaat).</li>
<li><b>Defansif:</b> Ekonomi ne olursa olsun talep görür (gıda, temel tüketim, ilaç, kamu hizmetleri).</li></ul>
<h2>Beta</h2>
<p>Bir hissenin piyasaya (endekse) göre duyarlılığıdır. Beta 1,5 ise piyasa %10 yükseldiğinde hisse ortalamada %15 yükselir (ve düştüğünde %15 düşer). Defansifler genelde düşük, döngüseller yüksek betalıdır.</p>
<div class="box warn">Döngüyü gerçek zamanlı tespit etmek zordur; borsa genelde ekonomiden 6–9 ay önce hareket eder. Ekonomi kötü haberlerle doluyken borsa dipten dönüyor olabilir.</div>`,
      quiz: [
        { q: 'Resesyonda genellikle hangi sektörler görece iyi performans gösterir?', o: ['Otomotiv', 'İnşaat', 'Gıda ve temel tüketim', 'Havacılık'], a: 2 },
        { q: 'Beta 1,5 olan bir hisse piyasa %10 düşerse ortalamada ne olur?', o: ['%10 düşer', '%15 düşer', '%5 düşer', 'Yükselir'], a: 1 },
        { q: 'Borsa ekonomiye göre genelde ne zaman hareket eder?', o: ['Aynı anda', 'Önce', 'Sonra', 'Hiç ilişkisi yok'], a: 1 },
      ],
    },
    {
      id: 'mc4', title: 'Küresel etkiler ve risk iştahı', min: 6,
      body: `
<p>Türkiye bir gelişmekte olan piyasadır ve küresel sermaye akımlarından güçlü etkilenir.</p>
<h2>Önemli küresel göstergeler</h2>
<ul><li><b>Fed faiz kararları ve ABD tahvil faizleri:</b> ABD faizleri yükseldiğinde gelişmekte olan piyasalardan para çıkışı olabilir.</li>
<li><b>Dolar endeksi (DXY):</b> Güçlü dolar genelde gelişmekte olan piyasalar ve emtialar için baskı yaratır.</li>
<li><b>VIX (korku endeksi):</b> S&amp;P 500 opsiyonlarından hesaplanan beklenen oynaklık. Yükseldiğinde küresel risk iştahı azalır.</li>
<li><b>CDS (kredi temerrüt takası):</b> Ülkenin borcunu ödememe riskinin fiyatı. Türkiye CDS'i düştüğünde genelde yabancı ilgisi artar.</li>
<li><b>Petrol fiyatları:</b> Türkiye enerji ithalatçısıdır; petrol artışı cari açığı ve enflasyonu kötüleştirir.</li></ul>
<h2>Risk iştahı (risk-on / risk-off)</h2>
<p><b>Risk-on:</b> Yatırımcılar iyimser; hisseler, gelişmekte olan piyasalar ve kripto yükselir. <b>Risk-off:</b> Korku hâkim; altın, dolar, ABD tahvilleri gibi güvenli limanlara kaçış olur.</p>
<h2>Yabancı payı</h2>
<p>BIST'te halka açık payların yabancı yatırımcıların elinde bulunan oranı takip edilen bir göstergedir. Yabancıların uzun süreli net satışları veya alımları piyasa trendini etkileyebilir.</p>
<div class="box tip"><a href="#/karsilastir">Karşılaştırma</a> sayfasında "Karışık" sepetle (BIST, ABD, altın, dolar, kripto) stratejileri test et. Hangi varlıkların aynı anda düştüğünü (korelasyon) görmek, çeşitlendirmenin önemini anlamana yardım eder.</div>`,
      quiz: [
        { q: 'VIX neyi ölçer?', o: ['Petrol fiyatını', 'ABD hisse piyasasının beklenen oynaklığını', 'Türkiye CDS\'ini', 'Dolar endeksini'], a: 1 },
        { q: 'Risk-off döneminde genellikle hangisi talep görür?', o: ['Gelişmekte olan piyasa hisseleri', 'Kripto paralar', 'Altın ve güvenli limanlar', 'Küçük şirket hisseleri'], a: 2 },
        { q: 'Türkiye CDS primindeki düşüş genelde nasıl yorumlanır?', o: ['Ülke riski azalıyor', 'Ülke riski artıyor', 'Enflasyon artıyor', 'Faiz artıyor'], a: 0 },
      ],
    },
  ],
};
