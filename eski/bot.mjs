import admin from 'firebase-admin';
admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SA))});
const db=admin.firestore(),ref=db.doc('users/'+process.env.OWNER_UID),td=new Date().toISOString().slice(0,10);
const CUR={BTCUSDT:'USD',ETHUSDT:'USD','XU100.IS':'TRY','THYAO.IS':'TRY','ASELS.IS':'TRY','GARAN.IS':'TRY',AAPL:'USD',MSFT:'USD','GC=F':'USD','EURTRY=X':'TRY'};
const ind={sma:(a,n)=>a.slice(-n).reduce((x,y)=>x+y,0)/n,
ema:(a,n)=>{const k=2/(n+1);let e=a[0];for(const v of a)e=v*k+e*(1-k);return e},
rsi:(a,n)=>{let g=0,l=0;for(let i=a.length-n;i<a.length;i++){const d=a[i]-a[i-1];d>0?g+=d:l-=d}return l?100-100/(1+g/l):100}};
const C={};
async function candles(s){if(C[s])return C[s];let r;
if(s.endsWith('USDT')){const j=await(await fetch(`https://data-api.binance.vision/api/v3/klines?symbol=${s}&interval=1d&limit=730`)).json();r=j.map(k=>({t:k[0],h:+k[2],l:+k[3],c:+k[4]}))}
else{const j=await(await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?range=2y&interval=1d`,{headers:{'User-Agent':'Mozilla/5.0'}})).json();const x=j.chart.result[0],q=x.indicators.quote[0];r=x.timestamp.map((t,i)=>({t:t*1000,h:q.high[i],l:q.low[i],c:q.close[i]})).filter(k=>k.c!=null)}
return C[s]=r}
const fx=await(await fetch('https://api.frankfurter.app/latest?from=USD&to=TRY,EUR')).json(),R={TRY:1,USD:fx.rates.TRY,EUR:fx.rates.TRY/fx.rates.EUR};
async function trade(a,sym,side,amt,px){const p=px||(await candles(sym)).at(-1).c,pa=p*R[CUR[sym]]/R[a.cur];if(!(pa>0))return;const pos=a.pos[sym]||(a.pos[sym]={q:0,avg:0});let q;
if(side=='buy'){const sp=Math.min(amt||a.cash,a.cash);if(sp<=0)return;q=sp*.999/pa;pos.avg=(pos.avg*pos.q+q*pa)/(pos.q+q);pos.q+=q;a.cash-=sp}
else{if(!(pos.q>0))return;q=amt?Math.min(pos.q,amt/pa):pos.q;a.cash+=q*pa*.999;pos.q-=q}
(a.log=a.log||[]).push([Date.now(),sym,side,q,pa])}
await db.runTransaction(async tx=>{const d=await tx.get(ref);if(!d.exists){console.log('Belge yok: önce uygulamadan giriş yap');return}
const S=JSON.parse(d.data().json);let ch=0;
// limit / stop emirleri
for(const a of S.acc)for(const o of [...(a.ords||[])]){try{const cs=await candles(o.sym),L=cs.at(-1).c,x=cs.filter(k=>k.t>o.ts).concat({h:L,l:L}),hi=x.some(k=>(k.h??k.c)>=o.px),lo=x.some(k=>(k.l??k.c)<=o.px);
if((o.ty=='limit')==(o.side=='buy')?lo:hi){await trade(a,o.sym,o.side,o.amt,o.px);a.ords=a.ords.filter(z=>z.id!=o.id);ch=1;console.log('emir',a.name,o.sym,o.side)}}catch(e){console.log('emir hata',o.sym,e.message)}}
// günlük strateji (kapanmış mumlar)
for(const a of S.acc){const st=S.str.find(x=>x.id==a.strat);if(!a.auto||!st||!a.syms?.length||a.last==td)continue;
try{const sg={};for(const s of a.syms){const cs=await candles(s);let P=cs.map(k=>k.c);if(new Date(cs.at(-1).t).toISOString().slice(0,10)==td)P=P.slice(0,-1);if(P.length>50)sg[s]=new Function('c','ind',st.code)(P,ind)}
for(const s in sg)if(sg[s]=='sell'&&a.pos[s]?.q>0)await trade(a,s,'sell');
const fl=a.syms.filter(s=>!(a.pos[s]?.q>0)),per=a.cash/(fl.length||1);
for(const s of fl)if(sg[s]=='buy')await trade(a,s,'buy',per);
a.last=td;ch=1;console.log('strateji',a.name,JSON.stringify(sg))}catch(e){console.log('strateji hata',a.name,e.message)}}
if(ch){S.ts=Date.now();for(const a of S.acc)if(a.log)a.log=a.log.slice(-200);tx.set(ref,{json:JSON.stringify(S),ts:S.ts})}});
process.exit(0);
