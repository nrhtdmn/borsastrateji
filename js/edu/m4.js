// Modül 7-8: Risk ve para yönetimi, yatırım psikolojisi
export const M7 = {
  id: 'risk', icon: '🛡️', title: 'Risk ve Para Yönetimi', level: 'Orta — EN ÖNEMLİ',
  desc: 'Hayatta kalma matematiği, pozisyon büyüklüğü, stop yerleşimi, risk/ödül, beklenti, çeşitlendirme, Kelly ve düşüş yönetimi.',
  lessons: [
    {
      id: 'r1', title: 'Neden çoğu yatırımcı kaybeder?', min: 7,
      body: `
<p>Borsada kalıcı başarının sırrı "doğru hisseyi bulmak" değil, <b>hayatta kalmaktır</b>. En iyi stratejiler bile uzun kayıp serileri yaşar; bu serilerden sağ çıkamazsan stratejinin iyi olması işe yaramaz.</p>
<h2>Tipik kayıp sebepleri</h2>
<ol><li><b>Pozisyon büyüklüğü hatası:</b> Tek işleme sermayenin büyük kısmını koymak.</li>
<li><b>Zarar kesmemek:</b> "Geri gelir" diye beklemek; küçük kayıp büyük kayba dönüşür.</li>
<li><b>Kaldıraç:</b> Hataları büyütmek.</li>
<li><b>Aşırı işlem:</b> Komisyon ve kayma ile sermayeyi eritmek.</li>
<li><b>Plansızlık:</b> Girişte çıkış planı olmamak.</li>
<li><b>Duygusal kararlar:</b> Korkuyla dipte satmak, açgözlülükle tepede almak.</li></ol>
<h2>Kayıp asimetrisini hatırla</h2>
<div class="demo" data-demo="drawdown" data-sym="XU100.IS"></div>
<p>%50 kaybettiysen başa dönmek için %100 kazanman gerekir. Yıllık %15 getiriyle bu yaklaşık 5 yıl sürer. Büyük kayıplar sadece para değil, <b>zaman</b> da kaybettirir.</p>
<h2>Risk of ruin (iflas olasılığı)</h2>
<p>Kazanma oranı %55 olan bir stratejide bile art arda 8–10 kayıp yaşamak beklenebilir bir olaydır. Her işlemde sermayenin %20'sini riske atarsan 5 kayıpta sermayenin yaklaşık üçte ikisi gider. Her işlemde %1 riske atarsan 10 kayıp seni sadece yaklaşık %10 geriletir.</p>
<table><tr><th>İşlem başı risk</th><th>10 kayıp sonrası kalan sermaye</th></tr><tr><td>%1</td><td>%90,4</td></tr><tr><td>%2</td><td>%81,7</td></tr><tr><td>%5</td><td>%59,9</td></tr><tr><td>%10</td><td>%34,9</td></tr><tr><td>%20</td><td>%10,7</td></tr></table>
<div class="box tip">Profesyonel işlemcilerin çoğu tek bir işlemde sermayenin <b>%0,5–2'sinden</b> fazlasını riske atmaz. "Risk" burada pozisyon büyüklüğü değil, <b>stop olursan kaybedeceğin tutardır</b>. Bir sonraki ders tam olarak bunu anlatıyor.</div>`,
      quiz: [
        { q: 'Her işlemde sermayenin %10\'unu riske atan biri 10 kez üst üste kaybederse yaklaşık ne kalır?', o: ['%90', '%65', '%35', '%0'], a: 2 },
        { q: 'Borsada kalıcı başarının en temel şartı nedir?', o: ['En iyi hisseyi bulmak', 'Hayatta kalmak / büyük kayıplardan kaçınmak', 'Kaldıraç kullanmak', 'Her gün işlem yapmak'], a: 1 },
        { q: 'Profesyonellerin tipik işlem başı risk oranı nedir?', o: ['%0,5–2', '%10–20', '%25–50', 'Sermayenin tamamı'], a: 0 },
      ],
    },
    {
      id: 'r2', title: 'Pozisyon büyüklüğü hesaplama', min: 8,
      body: `
<p>"Ne kadar almalıyım?" sorusunun cevabı, "ne kadar kaybetmeyi göze alıyorum?" sorusundan gelir.</p>
<h2>Sabit oranlı risk yöntemi</h2>
<div class="formula">Riske atılacak tutar = Sermaye × Risk oranı
Hisse başı risk = Giriş fiyatı − Stop fiyatı
Alınacak adet = Riske atılacak tutar / Hisse başı risk</div>
<div class="box ex">Sermaye 100.000 TL, risk oranı %1 → en fazla 1.000 TL kaybetmeyi göze alıyorsun. Hisse 50 TL, stop 46 TL (hisse başı risk 4 TL). Adet = 1.000 / 4 = <b>250 adet</b> → pozisyon büyüklüğü 12.500 TL (sermayenin %12,5'i). Stop olursan 1.000 TL (%1) kaybedersin.</div>
<p>Dikkat: pozisyon büyüklüğü %12,5 ama <b>risk %1</b>. Stop ne kadar yakınsa o kadar büyük pozisyon alabilirsin; uzaksa daha küçük.</p>
<h2>ATR tabanlı boyutlandırma</h2>
<p>Stop mesafesini oynaklığa göre belirlersin (örn. 2 × ATR). Böylece oynak hisselerde otomatik olarak daha küçük, sakin hisselerde daha büyük pozisyon alırsın; her işlemin riski eşitlenir. Turtle Traders bu yöntemi kullanırdı.</p>
<h2>Sabit tutar / sabit yüzde</h2>
<p>Basit yöntemler: her işleme sermayenin %10'u gibi. Kolaydır ama oynaklığı dikkate almaz.</p>
<h2>Portföy düzeyinde sınırlar</h2>
<ul><li>Tek hisseye en fazla sermayenin %10–20'si.</li>
<li>Tek sektöre en fazla %25–30.</li>
<li>Toplam açık risk (tüm stoplar tetiklenirse kayıp) en fazla %5–8.</li></ul>
<div class="box tip"><a href="#/araclar">Hesap Araçları</a> sayfasındaki <b>pozisyon büyüklüğü hesaplayıcısı</b> bu formülü uygular. Terminalde her alımdan önce kullanmayı alışkanlık haline getir.</div>`,
      quiz: [
        { q: 'Sermaye 200.000 TL, risk %1, giriş 80 TL, stop 75 TL. Kaç adet alınmalı?', o: ['200', '400', '2.500', '1.000'], a: 1, e: 'Risk tutarı 2.000 TL, hisse başı risk 5 TL → 400 adet.' },
        { q: 'Stop mesafesi büyüdükçe pozisyon büyüklüğü nasıl olmalıdır?', o: ['Büyümeli', 'Küçülmeli', 'Değişmemeli', 'Kaldıraç eklenmeli'], a: 1 },
        { q: '"Risk %1" ne anlama gelir?', o: ['Sermayenin %1\'i kadar hisse almak', 'Stop olunursa sermayenin %1\'ini kaybetmek', 'Yılda %1 kazanmak', 'Komisyon oranı'], a: 1 },
      ],
    },
    {
      id: 'r3', title: 'Zarar kes (stop-loss) stratejileri', min: 7,
      body: `
<p>Zarar kes, yanıldığını kabul ettiğin noktadır. <b>Pozisyona girmeden önce</b> belirlenmelidir.</p>
<h2>Stop türleri</h2>
<table><tr><th>Tür</th><th>Nasıl?</th><th>Artı / eksi</th></tr>
<tr><td><b>Yüzde stop</b></td><td>Girişin %7 altı gibi</td><td>Basit; oynaklığı dikkate almaz</td></tr>
<tr><td><b>Teknik stop</b></td><td>Desteğin, son dibin veya trend çizgisinin biraz altı</td><td>Mantıklı; herkesin aynı yere koyması riski</td></tr>
<tr><td><b>Volatilite (ATR) stop</b></td><td>Giriş − 2~3 × ATR</td><td>Oynaklığa uyumlu</td></tr>
<tr><td><b>İz süren stop</b></td><td>En yüksek fiyattan %X veya k × ATR aşağıda</td><td>Kârı korur, trendde kalmanı sağlar</td></tr>
<tr><td><b>Zaman stopu</b></td><td>X gün içinde beklenen olmazsa çık</td><td>Sermayeyi ölü pozisyonda tutmaz</td></tr>
<tr><td><b>Gösterge stopu</b></td><td>Fiyat SMA50'nin altında kapatırsa çık</td><td>Sistematik</td></tr></table>
<h2>Altın kurallar</h2>
<ul><li>Stopu asla <b>zararı büyütecek yönde</b> taşıma ("biraz daha bekleyeyim").</li>
<li>Stopu normal piyasa gürültüsünün dışına koy; çok sıkı stop sürekli tetiklenir.</li>
<li>Stop mesafesine göre pozisyon büyüklüğünü ayarla (önceki ders).</li></ul>
<div class="box ex"><b>Deney:</b> <a href="#/lab/THYAO.IS/smaCross">Laboratuvarda</a> aynı stratejiyi önce stopsuz, sonra %5, %10 ve 3×ATR stop ile test et. Stop her zaman getiriyi artırmaz ama çoğu zaman maksimum düşüşü azaltır. Çok sıkı stopların trend stratejilerini nasıl bozduğuna dikkat et.</div>`,
      quiz: [
        { q: 'Zarar kes seviyesi ne zaman belirlenmelidir?', o: ['Zarar %20\'yi geçince', 'Pozisyona girmeden önce', 'Hiçbir zaman', 'Gün sonunda'], a: 1 },
        { q: 'Hangisi yapılmaması gereken bir şeydir?', o: ['Stopu kârı koruyacak şekilde yukarı taşımak', 'Stopu zararı büyütecek yönde aşağı taşımak', 'ATR ile stop belirlemek', 'Teknik destek altına stop koymak'], a: 1 },
        { q: 'Çok sıkı stopların sorunu nedir?', o: ['Normal gürültüyle sık tetiklenirler', 'Hiç tetiklenmezler', 'Vergiye tabidir', 'Komisyon almazlar'], a: 0 },
      ],
    },
    {
      id: 'r4', title: 'Risk/ödül oranı ve beklenti', min: 8,
      body: `
<h2>Risk/ödül (R:R) oranı</h2>
<p>Potansiyel kazancın potansiyel kayba oranı. Giriş 100, stop 95 (risk 5), hedef 115 (ödül 15) → R:R = 1:3.</p>
<h2>Kazanma oranı ile ilişkisi</h2>
<p>Başarı için yüksek kazanma oranı şart değildir. Önemli olan ikisinin birleşimidir:</p>
<table><tr><th>R:R</th><th>Başabaş için gereken kazanma oranı</th></tr><tr><td>1:1</td><td>%50</td></tr><tr><td>1:2</td><td>%33</td></tr><tr><td>1:3</td><td>%25</td></tr><tr><td>2:1 (risk büyük)</td><td>%67</td></tr></table>
<h2>Beklenti (expectancy)</h2>
<div class="formula">Beklenti = (Kazanma oranı × Ort. kazanç) − (Kaybetme oranı × Ort. kayıp)</div>
<div class="box ex"><b>Sistem A:</b> %40 kazanır, ort. kazanç %12, ort. kayıp %4 → 0,4×12 − 0,6×4 = <b>+%2,4</b> işlem başı.<br><b>Sistem B:</b> %70 kazanır, ort. kazanç %3, ort. kayıp %8 → 0,7×3 − 0,3×8 = <b>−%0,3</b>. Yüksek kazanma oranına rağmen para kaybettirir!</div>
<p>Trend takip sistemleri genelde düşük kazanma oranı ve yüksek R:R'a sahiptir (az kazanır ama çok kazanır). Ortalamaya dönüş sistemleri yüksek kazanma oranı ve düşük R:R'a sahiptir (sık kazanır ama az kazanır, ara sıra büyük kaybeder).</p>
<h2>Kâr faktörü</h2>
<p>Toplam kazanç / toplam kayıp. 1'in üstü kârlı, 1,5–2 iyi, 2'nin üstü çok iyi (ve aşırı uyuma karşı şüpheyle bakılmalı).</p>
<div class="box tip">Laboratuvar sonuçlarında "Kazanma oranı", "İşlem başı beklenti" ve "Kâr faktörü" bu kavramların ta kendisidir. Donchian (trend) ve RSI dönüş (ortalamaya dönüş) stratejilerinin bu metriklerini karşılaştır.</div>`,
      quiz: [
        { q: '1:3 risk/ödül oranında başabaş için gereken kazanma oranı nedir?', o: ['%50', '%33', '%25', '%75'], a: 2 },
        { q: '%60 kazanan, ort. kazancı %5, ort. kaybı %10 olan sistemin beklentisi nedir?', o: ['+%1', '−%1', '+%3', '0'], a: 1, e: '0,6×5 − 0,4×10 = 3 − 4 = −1' },
        { q: 'Trend takip sistemlerinin tipik özelliği hangisidir?', o: ['Yüksek kazanma oranı, düşük R:R', 'Düşük kazanma oranı, yüksek R:R', 'Hiç kaybetmez', 'Çok sık işlem'], a: 1 },
      ],
    },
    {
      id: 'r5', title: 'Çeşitlendirme ve korelasyon', min: 7,
      body: `
<p>"Bütün yumurtaları aynı sepete koyma." Çeşitlendirme, finansta "bedava öğle yemeğine" en yakın şeydir: beklenen getiriyi çok düşürmeden riski azaltır.</p>
<h2>Korelasyon</h2>
<p>İki varlığın birlikte hareket etme derecesi (−1 ile +1 arası).</p>
<ul><li><b>+1:</b> Tamamen birlikte hareket (çeşitlendirme faydası yok).</li>
<li><b>0:</b> İlişkisiz.</li><li><b>−1:</b> Tam ters (mükemmel koruma).</li></ul>
<p>Aynı sektördeki 5 banka hissesi almak gerçek çeşitlendirme değildir; korelasyonları çok yüksektir. Farklı sektörler, farklı varlık sınıfları (hisse, tahvil, altın, döviz) ve farklı ülkeler daha iyi çeşitlendirme sağlar.</p>
<h2>Sistematik ve sistematik olmayan risk</h2>
<ul><li><b>Şirkete özgü risk:</b> Yönetim skandalı, yangın, dava. Çeşitlendirmeyle büyük ölçüde azaltılabilir (15–30 hisse ile çoğu ortadan kalkar).</li>
<li><b>Piyasa (sistematik) riski:</b> Kriz, faiz şoku, savaş. Hisse çeşitlendirmesiyle yok edilemez; farklı varlık sınıfları veya korunma gerekir.</li></ul>
<div class="box warn">Kriz anlarında korelasyonlar 1'e yaklaşma eğilimindedir: panik anında "her şey birlikte düşer". Çeşitlendirmenin en çok gerektiği anda en az işe yaraması, finansın acı gerçeklerinden biridir. Bu yüzden altın ve nakit gibi farklı davranan varlıklar önemlidir.</div>
<h2>Strateji çeşitlendirmesi</h2>
<p>Sadece varlıkları değil <b>stratejileri</b> de çeşitlendirebilirsin. Trend takibi ve ortalamaya dönüş farklı piyasa koşullarında kazandığı için birlikte kullanıldıklarında toplam getiri eğrisi daha pürüzsüz olabilir. Bunu <a href="#/profiller">strateji botları</a> ile canlı test edebilirsin.</p>`,
      quiz: [
        { q: 'Korelasyonu +1 olan iki varlık birlikte tutulursa çeşitlendirme faydası nedir?', o: ['Maksimum', 'Yok', 'Orta', 'Negatif'], a: 1 },
        { q: 'Hangi risk hisse çeşitlendirmesiyle büyük ölçüde azaltılabilir?', o: ['Piyasa riski', 'Şirkete özgü risk', 'Faiz riski', 'Kur riski'], a: 1 },
        { q: 'Kriz anlarında korelasyonlar genelde ne olur?', o: ['Sıfıra iner', 'Artar (1\'e yaklaşır)', 'Negatif olur', 'Değişmez'], a: 1 },
      ],
    },
    {
      id: 'r6', title: 'Kelly kriteri ve kaldıracın tehlikesi', min: 7,
      body: `
<p>Kelly kriteri, beklentisi pozitif bir oyunda sermayeyi uzun vadede maksimum hızla büyütecek optimal bahis oranını verir.</p>
<div class="formula">Kelly % = W − (1 − W) / R
W: kazanma oranı, R: ort. kazanç / ort. kayıp</div>
<div class="box ex">W = %50, R = 2 → Kelly = 0,5 − 0,5/2 = <b>%25</b>. Teoride her işlemde sermayenin %25'ini riske atmak büyümeyi maksimize eder.</div>
<h2>Neden tam Kelly kullanılmaz?</h2>
<ul><li>Gerçek kazanma oranı ve R bilinmez; backtest değerleri iyimserdir. Yanlış tahminle Kelly'nin üstüne çıkmak felakettir.</li>
<li>Tam Kelly çok sert düşüşler yaşatır (%50+ düşüşler olağandır).</li>
<li>Bu yüzden profesyoneller genelde <b>yarım Kelly</b> veya daha azını kullanır.</li></ul>
<h2>Fazla risk = daha az büyüme</h2>
<p>Şaşırtıcı bir gerçek: optimal noktanın ötesinde risk almak beklenen <b>bileşik</b> büyümeyi düşürür. Kelly'nin iki katı risk alırsan uzun vadeli büyüme sıfıra iner, daha fazlasında sermaye erir. Oynaklık bileşik getiriyi yer ("volatilite vergisi"):</p>
<div class="box ex">Bir yıl +%50, ertesi yıl −%50: aritmetik ortalama %0, ama 100 → 150 → 75. Sonuç <b>−%25</b>. Oynaklık arttıkça aynı ortalama getiri daha düşük bileşik getiriye dönüşür.</div>
<div class="box warn">Kaldıraç, Kelly'nin ötesine geçmenin en hızlı yoludur. Pozitif beklentili bir stratejiyi bile aşırı kaldıraçla iflasa götürebilirsin.</div>`,
      quiz: [
        { q: 'W=%60, R=1 için Kelly oranı nedir?', o: ['%10', '%20', '%40', '%60'], a: 1, e: '0,6 − 0,4/1 = 0,2' },
        { q: 'Profesyoneller neden genelde yarım Kelly kullanır?', o: ['Vergi avantajı', 'Tahmin hatası ve sert düşüşlere karşı güvenlik', 'Yasal zorunluluk', 'Daha çok işlem yapmak için'], a: 1 },
        { q: '+%50 ve ardından −%50 getirinin bileşik sonucu nedir?', o: ['%0', '−%25', '+%25', '−%50'], a: 1 },
      ],
    },
    {
      id: 'r7', title: 'Düşüş (drawdown) yönetimi', min: 6,
      body: `
<p><b>Maksimum düşüş</b>, portföyün zirvesinden en derin dibine kadar yaşadığı kayıptır. Bir stratejinin "acı eşiğini" gösterir.</p>
<h2>Neden önemli?</h2>
<ul><li>Getirisi yüksek ama %60 düşüş yaşatan bir stratejiye gerçek hayatta dayanmak çok zordur; çoğu insan dipte vazgeçer.</li>
<li>Backtestteki maksimum düşüş, gelecekte yaşanacak en kötü düşüş <b>değildir</b>; gelecekte daha kötüsü yaşanabilir. Monte Carlo analizi bu yüzden önemlidir.</li></ul>
<h2>Düşüş yönetimi kuralları</h2>
<ol><li><b>Önceden sınır koy:</b> "Portföy %15 düşerse risk oranımı yarıya indiririm, %25 düşerse işlemi durdurup stratejiyi gözden geçiririm."</li>
<li><b>Risk azaltma:</b> Kayıp serilerinde pozisyon boyutunu küçült, kazanç serilerinde normale dön.</li>
<li><b>Strateji sağlığı:</b> Düşüş, backtestteki maksimum düşüşün belirgin ötesine geçerse piyasa rejimi değişmiş olabilir.</li></ol>
<div class="box tip">Laboratuvar sonuçlarında "Maks. düşüş", "Maks. düşüş süresi" ve Monte Carlo'daki "Kötü senaryo düşüş (%5)" değerlerine bak. Kendine sor: "Bu düşüşü gerçek parayla yaşasam stratejiye sadık kalır mıydım?"</div>`,
      quiz: [
        { q: 'Backtestteki maksimum düşüş için hangisi doğrudur?', o: ['Gelecekteki en kötü düşüştür', 'Gelecekte daha kötüsü yaşanabilir', 'Önemsizdir', 'Her zaman tekrarlanır'], a: 1 },
        { q: 'Kayıp serisinde mantıklı tepki hangisidir?', o: ['Pozisyonu büyütüp kaybı telafi etmek', 'Risk oranını azaltmak', 'Kaldıraç kullanmak', 'Stopları kaldırmak'], a: 1 },
        { q: 'Maksimum düşüş neyi ölçer?', o: ['Zirveden dibe en büyük kaybı', 'Günlük ortalama kaybı', 'Komisyon toplamını', 'İşlem sayısını'], a: 0 },
      ],
    },
  ],
};

export const M8 = {
  id: 'psikoloji', icon: '🧠', title: 'Yatırım Psikolojisi', level: 'Tüm seviyeler',
  desc: 'Davranışsal finans yanılgıları, disiplin ve işlem planı, manipülasyon ve dolandırıcılıklardan korunma.',
  lessons: [
    {
      id: 'p1', title: 'Beynimiz bize nasıl oyun oynar?', min: 9,
      body: `
<p>Daniel Kahneman ve Amos Tversky'nin çalışmaları, insanların finansal kararlarda sistematik hatalar yaptığını gösterdi. Bu hataları tanımak, onlardan korunmanın ilk adımıdır.</p>
<table><tr><th>Yanılgı</th><th>Ne demek?</th><th>Borsadaki hali</th></tr>
<tr><td><b>Kayıptan kaçınma</b></td><td>Kaybın acısı, aynı büyüklükteki kazancın sevincinden yaklaşık 2 kat güçlü hissedilir.</td><td>Zarardaki hisseyi satamamak.</td></tr>
<tr><td><b>Disposition etkisi</b></td><td>Kazananları erken satıp kaybedenleri uzun tutmak.</td><td>"Kârı cebe koyayım" + "zararı realize etmem".</td></tr>
<tr><td><b>FOMO</b></td><td>Fırsatı kaçırma korkusu.</td><td>Çok yükselmiş hisseye tepede atlamak.</td></tr>
<tr><td><b>Aşırı güven</b></td><td>Bilgi ve becerisini abartmak.</td><td>Birkaç başarılı işlemden sonra pozisyonları büyütmek, aşırı işlem.</td></tr>
<tr><td><b>Teyit yanlılığı</b></td><td>Sadece görüşünü destekleyen bilgileri aramak.</td><td>Aldığın hisse hakkında sadece olumlu yorumları okumak.</td></tr>
<tr><td><b>Çapalama</b></td><td>İlk görülen rakama takılmak.</td><td>"Hisse 150'yi gördü, 100 ucuz" demek. Alış fiyatına takılmak.</td></tr>
<tr><td><b>Sürü psikolojisi</b></td><td>Kalabalığı takip etmek.</td><td>Sosyal medyada herkes bir hisseden bahsederken almak.</td></tr>
<tr><td><b>Yakın dönem yanlılığı</b></td><td>Son olayların devam edeceğini sanmak.</td><td>3 ay yükselen piyasanın sonsuza kadar yükseleceğine inanmak.</td></tr>
<tr><td><b>Batık maliyet</b></td><td>Geçmiş harcamaya bakarak karar vermek.</td><td>"Bu kadar zarar ettim, şimdi satarsam boşa gider."</td></tr>
<tr><td><b>Kumarbaz yanılgısı</b></td><td>Bağımsız olaylarda düzen görmek.</td><td>"5 gündür düşüyor, artık kesin yükselir."</td></tr></table>
<h2>Piyasa duygusu döngüsü</h2>
<p>İyimserlik → heyecan → coşku (<b>en yüksek risk noktası</b>) → endişe → inkâr → korku → panik → teslimiyet (<b>en büyük fırsat noktası</b>) → umut → iyimserlik. Warren Buffett'ın sözü: "Başkaları açgözlüyken kork, başkaları korkarken açgözlü ol."</p>
<div class="box tip">Sanal parayla işlem yaparken bile bu duyguları hissedeceksin (daha hafif olarak). Portföy sayfasındaki yatırım günlüğünde her işleme "ruh hali" ekle; birkaç hafta sonra hangi duygularla aldığın kararların daha kötü sonuçlandığını görebilirsin.</div>`,
      quiz: [
        { q: 'Kazananları erken satıp kaybedenleri uzun süre tutma eğilimine ne denir?', o: ['FOMO', 'Disposition etkisi', 'Çapalama', 'Sürü psikolojisi'], a: 1 },
        { q: '"5 gündür düşüyor, artık kesin yükselir" düşüncesi hangi yanılgıdır?', o: ['Kumarbaz yanılgısı', 'Teyit yanlılığı', 'Aşırı güven', 'Batık maliyet'], a: 0 },
        { q: 'Piyasa duygu döngüsünde en yüksek risk genellikle ne zamandır?', o: ['Panik', 'Coşku', 'Umut', 'Teslimiyet'], a: 1 },
      ],
    },
    {
      id: 'p2', title: 'Disiplin, işlem planı ve günlük', min: 7,
      body: `
<p>Başarılı yatırımcıları ayıran şey genelde zekâ değil, <b>disiplindir</b>. Disiplinin aracı ise yazılı bir plandır.</p>
<h2>İşlem planı şablonu</h2>
<ol><li><b>Ne alıyorum ve neden?</b> (Strateji, sinyal, gerekçe)</li>
<li><b>Giriş fiyatı / koşulu</b></li>
<li><b>Zarar kes:</b> Nerede yanıldığımı kabul ederim?</li>
<li><b>Hedef / çıkış koşulu</b></li>
<li><b>Pozisyon büyüklüğü:</b> Risk tutarına göre kaç adet?</li>
<li><b>Planı ne bozar?</b> (Bilanço açıklaması, makro veri...)</li></ol>
<h2>Kişisel yatırım kuralları örneği</h2>
<ul><li>Tek işlemde sermayenin %1'inden fazlasını riske atmam.</li>
<li>Stopsuz pozisyon açmam ve stopu aşağı çekmem.</li>
<li>Haber veya sosyal medya tüyosuyla işlem yapmam.</li>
<li>Günde en fazla 2 yeni işlem açarım.</li>
<li>Portföy %10 düşerse bir hafta yeni işlem açmam.</li></ul>
<h2>Yatırım günlüğü</h2>
<p>Her işlemi gerekçesi, duygusu ve sonucuyla yazmak; hangi hataların tekrarlandığını görmenin tek yoludur. Sonuca değil <b>sürece</b> odaklan: iyi bir karar kötü sonuç verebilir (şans), kötü bir karar iyi sonuç verebilir. Uzun vadede iyi süreç kazandırır.</p>
<div class="box tip">Bu uygulamada terminaldeki "Not" alanı ve Portföy sayfasındaki "Yatırım günlüğü" tam bu amaçla var. Davranış analizi bölümü, notlu işlem oranını ve zarar-kes kullanımını ölçer.</div>`,
      quiz: [
        { q: 'İşlem planında hangisi giriş yapılmadan önce belirlenmelidir?', o: ['Zarar kes seviyesi', 'Sadece hedef', 'Hiçbir şey', 'Vergi miktarı'], a: 0 },
        { q: 'Neden sonuç yerine sürece odaklanılmalı?', o: ['Sonuçlar önemsiz olduğu için', 'Tek tek sonuçlarda şansın payı büyük olduğu için', 'Vergi avantajı için', 'Daha az işlem için'], a: 1 },
        { q: 'Yatırım günlüğünün asıl faydası nedir?', o: ['Vergi beyanı', 'Tekrarlanan hataları ve işe yarayan gerekçeleri görmek', 'Aracı kuruma göstermek', 'Hiç faydası yok'], a: 1 },
      ],
    },
    {
      id: 'p3', title: 'Manipülasyon ve dolandırıcılıktan korunma', min: 7,
      body: `
<h2>Pump &amp; dump (şişir ve boşalt)</h2>
<p>Bir grup, genelde sığ ve küçük bir hisseyi toplar, ardından sosyal medya, Telegram/WhatsApp grupları veya "tüyo" mesajlarıyla küçük yatırımcıyı çeker. Fiyat şişince ellerindeki payları onlara satarlar ve fiyat çöker.</p>
<p><b>İşaretleri:</b> Haber olmadan art arda tavanlar, düşük halka açıklık, "kesin hedef 3 kat" mesajları, acele ettiren söylem, hacmin aniden patlaması.</p>
<h2>Yaygın dolandırıcılık türleri</h2>
<ul><li><b>"Garantili kazanç" vaadi:</b> Finansta garanti yüksek getiri yoktur. Bu vaat tek başına alarm sebebidir.</li>
<li><b>Lisanssız forex/kripto platformları:</b> Yurt dışı kaynaklı, SPK izni olmayan siteler; para çekmek istediğinde bahaneler.</li>
<li><b>Sahte yatırım danışmanları:</b> Ünlü isimlerin veya kurumların adını kullanan sahte hesaplar.</li>
<li><b>Ponzi / saadet zinciri:</b> Eski yatırımcılara yeni yatırımcıların parasıyla "getiri" ödenir; yeni para gelmeyince çöker.</li>
<li><b>"Hesabını ben yöneteyim" teklifleri:</b> Şifre, SMS kodu veya hesap erişimi isteyen kişiler.</li></ul>
<h2>Korunma kuralları</h2>
<ol><li>SPK'nın yetkili kuruluş listesini ve uyarı listelerini kontrol et.</li>
<li>Şifreni, SMS kodlarını asla kimseyle paylaşma.</li>
<li>Seni acele ettiren her teklifi reddet.</li>
<li>"Bu kadar iyiyse neden bana söylüyorlar?" diye sor.</li>
<li>Yatırım tavsiyesi yalnızca lisanslı kuruluşlarca ve sözleşmeyle verilebilir.</li></ol>
<div class="box warn">Bu uygulamadaki hiçbir sinyal, strateji sonucu veya gösterge yatırım tavsiyesi değildir. Amacı öğrenmek ve test etmektir.</div>`,
      quiz: [
        { q: 'Pump & dump genelde hangi hisselerde yapılır?', o: ['Endeksin en büyük şirketleri', 'Sığ, küçük, düşük halka açıklıklı hisseler', 'Devlet tahvilleri', 'Altın'], a: 1 },
        { q: '"Ayda %20 garantili kazanç" vaadi nasıl değerlendirilmelidir?', o: ['Fırsat', 'Güçlü bir dolandırıcılık işareti', 'Normal bir teklif', 'Devlet garantisi'], a: 1 },
        { q: 'Hangisi asla paylaşılmamalıdır?', o: ['Favori hisse', 'Şifre ve SMS doğrulama kodu', 'Okuduğun kitap', 'Strateji fikri'], a: 1 },
      ],
    },
  ],
};
