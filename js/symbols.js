// Sembol listesi. src: 'yahoo' (varsayılan) veya 'binance'. cur: varlığın fiyat birimi.
// Bu dosya hem tarayıcıda hem de scripts/fetch-data.mjs içinde kullanılır (saf JS).
const B = (s, n) => ({ s: s + '.IS', n, g: 'BIST Hisse', cur: 'TRY' });
export const SYMBOLS = [
  { s: 'XU100.IS', n: 'BIST 100 Endeksi', g: 'BIST Endeks', cur: 'TRY' },
  { s: 'XU030.IS', n: 'BIST 30 Endeksi', g: 'BIST Endeks', cur: 'TRY' },
  { s: 'XBANK.IS', n: 'BIST Banka Endeksi', g: 'BIST Endeks', cur: 'TRY' },
  { s: 'XUSIN.IS', n: 'BIST Sınai Endeksi', g: 'BIST Endeks', cur: 'TRY' },
  B('THYAO', 'Türk Hava Yolları'), B('ASELS', 'Aselsan'), B('GARAN', 'Garanti BBVA'), B('AKBNK', 'Akbank'),
  B('ISCTR', 'İş Bankası (C)'), B('YKBNK', 'Yapı Kredi'), B('KCHOL', 'Koç Holding'), B('SAHOL', 'Sabancı Holding'),
  B('EREGL', 'Ereğli Demir Çelik'), B('TUPRS', 'Tüpraş'), B('BIMAS', 'BİM Mağazalar'), B('SISE', 'Şişecam'),
  B('FROTO', 'Ford Otosan'), B('TOASO', 'Tofaş'), B('PGSUS', 'Pegasus'), B('TCELL', 'Turkcell'),
  B('TTKOM', 'Türk Telekom'), B('KRDMD', 'Kardemir (D)'), B('PETKM', 'Petkim'), B('SASA', 'SASA Polyester'),
  B('ENKAI', 'Enka İnşaat'), B('ASTOR', 'Astor Enerji'), B('MGROS', 'Migros'), B('ARCLK', 'Arçelik'),
  B('TAVHL', 'TAV Havalimanları'), B('EKGYO', 'Emlak Konut GYO'), B('AEFES', 'Anadolu Efes'), B('ULKER', 'Ülker'),
  { s: 'AAPL', n: 'Apple', g: 'ABD Hisse', cur: 'USD' }, { s: 'MSFT', n: 'Microsoft', g: 'ABD Hisse', cur: 'USD' },
  { s: 'NVDA', n: 'NVIDIA', g: 'ABD Hisse', cur: 'USD' }, { s: 'AMZN', n: 'Amazon', g: 'ABD Hisse', cur: 'USD' },
  { s: 'GOOGL', n: 'Alphabet (Google)', g: 'ABD Hisse', cur: 'USD' }, { s: 'META', n: 'Meta Platforms', g: 'ABD Hisse', cur: 'USD' },
  { s: 'TSLA', n: 'Tesla', g: 'ABD Hisse', cur: 'USD' }, { s: 'KO', n: 'Coca-Cola', g: 'ABD Hisse', cur: 'USD' },
  { s: 'SPY', n: 'S&P 500 ETF', g: 'ABD Endeks/ETF', cur: 'USD' }, { s: 'QQQ', n: 'Nasdaq 100 ETF', g: 'ABD Endeks/ETF', cur: 'USD' },
  { s: 'GLD', n: 'Altın ETF (GLD)', g: 'ABD Endeks/ETF', cur: 'USD' },
  { s: 'GC=F', n: 'Altın (ons, vadeli)', g: 'Emtia', cur: 'USD' }, { s: 'SI=F', n: 'Gümüş (vadeli)', g: 'Emtia', cur: 'USD' },
  { s: 'BZ=F', n: 'Brent Petrol (vadeli)', g: 'Emtia', cur: 'USD' },
  { s: 'USDTRY=X', n: 'Dolar / TL', g: 'Döviz', cur: 'TRY' }, { s: 'EURTRY=X', n: 'Euro / TL', g: 'Döviz', cur: 'TRY' },
  { s: 'EURUSD=X', n: 'Euro / Dolar', g: 'Döviz', cur: 'USD' },
  { s: 'BTCUSDT', n: 'Bitcoin', g: 'Kripto', cur: 'USD', src: 'binance' }, { s: 'ETHUSDT', n: 'Ethereum', g: 'Kripto', cur: 'USD', src: 'binance' },
  { s: 'SOLUSDT', n: 'Solana', g: 'Kripto', cur: 'USD', src: 'binance' }, { s: 'BNBUSDT', n: 'BNB', g: 'Kripto', cur: 'USD', src: 'binance' },
  { s: 'XRPUSDT', n: 'XRP', g: 'Kripto', cur: 'USD', src: 'binance' },
];
export const GROUPS = [...new Set(SYMBOLS.map(x => x.g))];
export const fileName = s => s.replace(/[^\w]/g, '_');
