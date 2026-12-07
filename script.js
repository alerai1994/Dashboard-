/* Vertex Global v2 — accessible interactive market terminal. No fabricated quotes. */
(function () {
'use strict';
const $=s=>document.querySelector(s);
const $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const sym=n=>'<svg class="icon" aria-hidden="true"><use href="#ic-'+n+'"></use></svg>';
const ESC_MAP={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
const esc=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>ESC_MAP[c]);
const num=x=>typeof x==='number'&&Number.isFinite(x);
const PREC={maximumFractionDigits:2,minimumFractionDigits:2};
const STORE='vertex-global-v2-';
const load=(key,fallback)=>{try{const v=localStorage.getItem(STORE+key);return v===null?fallback:JSON.parse(v)}catch(e){return fallback}};
const save=(key,value)=>{try{localStorage.setItem(STORE+key,JSON.stringify(value))}catch(e){}};

// Remove obsolete browser-only passkey settings.
try{localStorage.removeItem(STORE+'biometricAccess')}catch(_e){}
let vertexAppStarted=false;

const VERTEX_APP_ICONS=Object.freeze({
 original:{label:'Vertex',description:'Logo ufficiale'},
 minimal:{label:'Minimal',description:'Bianco e blu'},
 aurora:{label:'Aurora',description:'Viola e turchese'},
 pulse:{label:'Pulse',description:'Blu e neon'}
});
const incomingVertexIcon=new URLSearchParams(location.search).get('vertexIcon');
let selectedVertexIcon=Object.hasOwn(VERTEX_APP_ICONS,incomingVertexIcon)?incomingVertexIcon:load('appIcon','original');
if(!Object.hasOwn(VERTEX_APP_ICONS,selectedVertexIcon))selectedVertexIcon='original';
if(Object.hasOwn(VERTEX_APP_ICONS,incomingVertexIcon))save('appIcon',incomingVertexIcon);
function vertexIconPath(name){return 'icons/vertex-'+selectedVertexIcon+'-'+name+'.png'}
function updateVertexAppIcon(){
 const favicon=document.querySelector('link[rel="icon"]');
 const apple=document.querySelector('link[rel="apple-touch-icon"]');
 const manifest=document.querySelector('link[rel="manifest"]');
 if(favicon)favicon.href=vertexIconPath('192');
 if(apple)apple.href=vertexIconPath('192');
 if(manifest)manifest.href='manifest-vertex-'+selectedVertexIcon+'.webmanifest?v=20261103-device-widgets';
}
function vertexInstallLink(){
 const url=new URL(location.href);
 url.searchParams.set('vertexIcon',selectedVertexIcon);
 url.hash='';
 return url.href;
}
function setVertexAppIcon(id){
 if(!Object.hasOwn(VERTEX_APP_ICONS,id))return;
 selectedVertexIcon=id;
 save('appIcon',id);
 if(new URLSearchParams(location.search).has('vertexIcon')){
  const url=new URL(location.href);
  url.searchParams.set('vertexIcon',id);
  history.replaceState(history.state,'',url.pathname+url.search+url.hash);
 }
 updateVertexAppIcon();
 if(state.page==='settings')render();
 toast('Logo '+VERTEX_APP_ICONS[id].label+' selezionato per Vertex.');
}

const ASSETS=[
{id:'sp500',name:'S&P 500',short:'S&P 500',group:'markets',symbol:'^GSPC',country:'USA',where:'New York · USA'},
{id:'nasdaq',name:'NASDAQ Composite',short:'NASDAQ',group:'markets',symbol:'^IXIC',country:'USA',where:'New York · USA'},
{id:'tsx',name:'S&P/TSX Composite',short:'S&P/TSX',group:'markets',symbol:'^GSPTSE',country:'Canada',where:'Toronto · Canada'},
{id:'ibov',name:'Ibovespa',short:'Ibovespa',group:'markets',symbol:'^BVSP',country:'Brasile',where:'San Paolo · Brasile'},
{id:'ftse',name:'FTSE 100',short:'FTSE 100',group:'markets',symbol:'^FTSE',country:'Regno Unito',where:'Londra · Regno Unito'},
{id:'dax',name:'DAX',short:'DAX',group:'markets',symbol:'^GDAXI',country:'Germania',where:'Francoforte · Germania'},
{id:'cac',name:'CAC 40',short:'CAC 40',group:'markets',symbol:'^FCHI',country:'Francia',where:'Parigi · Francia'},
{id:'jse',name:'FTSE/JSE All Share',short:'JSE All Share',group:'markets',symbol:'^J203.JO',country:'Sudafrica',where:'Johannesburg · Sudafrica'},
{id:'tadawul',name:'Tadawul All Share',short:'Tadawul',group:'markets',symbol:'^TASI.SR',country:'Arabia Saudita',where:'Riyadh · Arabia Saudita'},
{id:'nikkei',name:'Nikkei 225',short:'NIKKEI 225',group:'markets',symbol:'^N225',country:'Giappone',where:'Tokyo · Giappone'},
{id:'hsi',name:'Hang Seng',short:'Hang Seng',group:'markets',symbol:'^HSI',country:'Hong Kong',where:'Hong Kong'},
{id:'nifty',name:'Nifty 50',short:'Nifty 50',group:'markets',symbol:'^NSEI',country:'India',where:'Mumbai · India'},
{id:'kospi',name:'KOSPI',short:'KOSPI',group:'markets',symbol:'^KS11',country:'Corea del Sud',where:'Seul · Corea del Sud'},
{id:'asx',name:'S&P/ASX 200',short:'ASX 200',group:'markets',symbol:'^AXJO',country:'Australia',where:'Sydney · Australia'},
{id:'ndx',name:'Nasdaq-100',short:'NASDAQ 100',group:'markets',symbol:'^NDX',country:'USA',sector:'tech',where:'Borsa USA'},
{id:'sox',name:'PHLX Semiconductor Index',short:'SOX · Chip',group:'markets',symbol:'^SOX',country:'USA',sector:'tech',where:'Borsa USA'},
{id:'xlk',name:'Technology Select Sector SPDR (ETF)',short:'XLK · Tech',group:'markets',symbol:'XLK',country:'USA',sector:'tech',where:'Borsa USA'},
{id:'qqq',name:'Invesco QQQ (ETF)',short:'QQQ · Nasdaq',group:'markets',symbol:'QQQ',country:'USA',sector:'tech',where:'Borsa USA'},
{id:'smh',name:'VanEck Semiconductor (ETF)',short:'SMH · Chip',group:'markets',symbol:'SMH',country:'USA',sector:'tech',where:'Borsa USA'},
{id:'nvda',name:'NVIDIA',short:'NVIDIA',group:'bigtech',symbol:'NVDA',country:'USA',sector:'bigtech',where:'Mercato azionario'},
{id:'msft',name:'Microsoft',short:'Microsoft',group:'bigtech',symbol:'MSFT',country:'USA',sector:'bigtech',where:'Mercato azionario'},
{id:'aapl',name:'Apple',short:'Apple',group:'bigtech',symbol:'AAPL',country:'USA',sector:'bigtech',where:'Mercato azionario'},
{id:'googl',name:'Alphabet (Google)',short:'Alphabet (Google)',group:'bigtech',symbol:'GOOGL',country:'USA',sector:'bigtech',where:'Mercato azionario'},
{id:'amzn',name:'Amazon',short:'Amazon',group:'bigtech',symbol:'AMZN',country:'USA',sector:'bigtech',where:'Mercato azionario'},
{id:'meta',name:'Meta Platforms',short:'Meta Platforms',group:'bigtech',symbol:'META',country:'USA',sector:'bigtech',where:'Mercato azionario'},
{id:'tsla',name:'Tesla',short:'Tesla',group:'bigtech',symbol:'TSLA',country:'USA',sector:'bigtech',where:'Mercato azionario'},
{id:'avgo',name:'Broadcom',short:'Broadcom',group:'bigtech',symbol:'AVGO',country:'USA',sector:'bigtech',where:'Mercato azionario'},
{id:'amd',name:'AMD',short:'AMD',group:'bigtech',symbol:'AMD',country:'USA',sector:'bigtech',where:'Mercato azionario'},
{id:'orcl',name:'Oracle',short:'Oracle',group:'bigtech',symbol:'ORCL',country:'USA',sector:'bigtech',where:'Mercato azionario'},
{id:'tsm',name:'TSMC',short:'TSMC',group:'bigtech',symbol:'TSM',country:'Taiwan',sector:'bigtech',where:'Mercato azionario'},
{id:'asml',name:'ASML',short:'ASML',group:'bigtech',symbol:'ASML',country:'Paesi Bassi',sector:'bigtech',where:'Mercato azionario'},
{id:'gold',name:'Gold',short:'Oro',group:'commodities',symbol:'GC=F',icon:'🟡',currency:'USD'},
{id:'brent',name:'Brent Crude',short:'Brent Crude',group:'commodities',symbol:'BZ=F',icon:'💧',currency:'USD'},
{id:'wti',name:'WTI Crude',short:'WTI Crude',group:'commodities',symbol:'CL=F',icon:'💧',currency:'USD'},
{id:'silver',name:'Silver',short:'Argento',group:'commodities',symbol:'SI=F',icon:'🥈',currency:'USD'},
{id:'naturalgas',name:'Natural Gas',short:'Natural Gas',group:'commodities',symbol:'NG=F',icon:'🔥',currency:'USD'},
{id:'copper',name:'Copper',short:'Rame',group:'commodities',symbol:'HG=F',icon:'🟠',currency:'USD'},
{id:'eurusd',name:'EUR / USD',short:'EUR / USD',group:'forex',symbol:'EURUSD=X',icon:'🇪🇺',currency:'RATIO'},
{id:'gbpusd',name:'GBP / USD',short:'GBP / USD',group:'forex',symbol:'GBPUSD=X',icon:'🇬🇧',currency:'RATIO'},
{id:'usdjpy',name:'USD / JPY',short:'USD / JPY',group:'forex',symbol:'JPY=X',icon:'🇯🇵',currency:'RATIO'},
{id:'usdchf',name:'USD / CHF',short:'USD / CHF',group:'forex',symbol:'CHF=X',icon:'🇨🇭',currency:'RATIO'},
{id:'audusd',name:'AUD / USD',short:'AUD / USD',group:'forex',symbol:'AUDUSD=X',icon:'🇦🇺',currency:'RATIO'},
{id:'usdcny',name:'USD / CNY',short:'USD / CNY',group:'forex',symbol:'CNY=X',icon:'🇨🇳',currency:'RATIO'},
{id:'btc',name:'Bitcoin (BTC)',short:'Bitcoin',group:'crypto',symbol:'BTC-USD',icon:'₿',currency:'USD',coingeckoId:'bitcoin'},
{id:'eth',name:'Ethereum (ETH)',short:'Ethereum',group:'crypto',symbol:'ETH-USD',icon:'◆',currency:'USD',coingeckoId:'ethereum'},
{id:'sol',name:'Solana (SOL)',short:'Solana',group:'crypto',symbol:'SOL-USD',icon:'◎',currency:'USD',coingeckoId:'solana'},
{id:'xrp',name:'XRP',short:'XRP',group:'crypto',symbol:'XRP-USD',icon:'✕',currency:'USD',coingeckoId:'ripple'},
{id:'bnb',name:'BNB',short:'BNB',group:'crypto',symbol:'BNB-USD',icon:'⬡',currency:'USD',coingeckoId:'binancecoin'},
{id:'doge',name:'Dogecoin (DOGE)',short:'Dogecoin',group:'crypto',symbol:'DOGE-USD',icon:'Ð',currency:'USD',coingeckoId:'dogecoin'},
{id:'inj',name:'Injective (INJ)',short:'Injective',group:'crypto',symbol:'INJ-USD',icon:'∿',currency:'USD',coingeckoId:'injective-protocol'},
{id:'ore',name:'ORE Protocol (ORE)',short:'ORE Protocol',group:'crypto',symbol:'ORE',icon:'⛏',currency:'USD',coingeckoId:'ore',network:'Solana'},
{id:'ada',name:'Cardano (ADA)',short:'Cardano',group:'crypto',symbol:'ADA-USD',icon:'₳',currency:'USD',coingeckoId:'cardano'},
{id:'avax',name:'Avalanche (AVAX)',short:'Avalanche',group:'crypto',symbol:'AVAX-USD',icon:'▲',currency:'USD',coingeckoId:'avalanche-2'},
{id:'link',name:'Chainlink (LINK)',short:'Chainlink',group:'crypto',symbol:'LINK-USD',icon:'⬡',currency:'USD',coingeckoId:'chainlink'},
{id:'dot',name:'Polkadot (DOT)',short:'Polkadot',group:'crypto',symbol:'DOT-USD',icon:'●',currency:'USD',coingeckoId:'polkadot'},
{id:'trx',name:'TRON (TRX)',short:'TRON',group:'crypto',symbol:'TRX-USD',icon:'△',currency:'USD',coingeckoId:'tron'},
{id:'ton',name:'Toncoin (TON)',short:'Toncoin',group:'crypto',symbol:'TON-USD',icon:'◇',currency:'USD',coingeckoId:'the-open-network'},
{id:'sui',name:'Sui (SUI)',short:'Sui',group:'crypto',symbol:'SUI-USD',icon:'◈',currency:'USD',coingeckoId:'sui'},
{id:'ltc',name:'Litecoin (LTC)',short:'Litecoin',group:'crypto',symbol:'LTC-USD',icon:'Ł',currency:'USD',coingeckoId:'litecoin'},
{id:'bch',name:'Bitcoin Cash (BCH)',short:'Bitcoin Cash',group:'crypto',symbol:'BCH-USD',icon:'₿',currency:'USD',coingeckoId:'bitcoin-cash'},
{id:'xlm',name:'Stellar (XLM)',short:'Stellar',group:'crypto',symbol:'XLM-USD',icon:'✦',currency:'USD',coingeckoId:'stellar'},
{id:'hbar',name:'Hedera (HBAR)',short:'Hedera',group:'crypto',symbol:'HBAR-USD',icon:'ℏ',currency:'USD',coingeckoId:'hedera-hashgraph'},
{id:'near',name:'NEAR Protocol (NEAR)',short:'NEAR',group:'crypto',symbol:'NEAR-USD',icon:'N',currency:'USD',coingeckoId:'near'},
{id:'apt',name:'Aptos (APT)',short:'Aptos',group:'crypto',symbol:'APT-USD',icon:'A',currency:'USD',coingeckoId:'aptos'},
{id:'atom',name:'Cosmos (ATOM)',short:'Cosmos',group:'crypto',symbol:'ATOM-USD',icon:'⚛',currency:'USD',coingeckoId:'cosmos'},
{id:'uni',name:'Uniswap (UNI)',short:'Uniswap',group:'crypto',symbol:'UNI-USD',icon:'U',currency:'USD',coingeckoId:'uniswap'},
{id:'aave',name:'Aave (AAVE)',short:'Aave',group:'crypto',symbol:'AAVE-USD',icon:'A',currency:'USD',coingeckoId:'aave'},
{id:'arb',name:'Arbitrum (ARB)',short:'Arbitrum',group:'crypto',symbol:'ARB-USD',icon:'◉',currency:'USD',coingeckoId:'arbitrum'},
{id:'op',name:'Optimism (OP)',short:'Optimism',group:'crypto',symbol:'OP-USD',icon:'OP',currency:'USD',coingeckoId:'optimism'},
{id:'shib',name:'Shiba Inu (SHIB)',short:'Shiba Inu',group:'crypto',symbol:'SHIB-USD',icon:'S',currency:'USD',coingeckoId:'shiba-inu'},
{id:'pepe',name:'Pepe (PEPE)',short:'Pepe',group:'crypto',symbol:'PEPE-USD',icon:'P',currency:'USD',coingeckoId:'pepe'},
{id:'render',name:'Render (RENDER)',short:'Render',group:'crypto',symbol:'RENDER-USD',icon:'R',currency:'USD',coingeckoId:'render-token'},
{id:'ray',name:'Raydium (RAY)',short:'Raydium',group:'crypto',symbol:'RAY-USD',icon:'R',currency:'USD',coingeckoId:'raydium'},
{id:'lunc',name:'Terra Luna Classic (LUNC)',short:'Luna Classic',group:'crypto',symbol:'LUNC-USD',icon:'L',currency:'USD',coingeckoId:'terra-luna'},
{id:'vra',name:'Verasity (VRA)',short:'Verasity',group:'crypto',symbol:'VRA-USD',icon:'V',currency:'USD',coingeckoId:'verasity'},
{id:'wlfi',name:'World Liberty Financial (WLFI)',short:'WLFI',group:'crypto',symbol:'WLFI-USD',icon:'W',currency:'USD',coingeckoId:'world-liberty-financial'},
{id:'hot',name:'Holo (HOT)',short:'Holo',group:'crypto',symbol:'HOT-USD',icon:'H',currency:'USD',coingeckoId:'holotoken'},
{id:'ksm',name:'Kusama (KSM)',short:'Kusama',group:'crypto',symbol:'KSM-USD',icon:'K',currency:'USD',coingeckoId:'kusama'},
{id:'wld',name:'Worldcoin (WLD)',short:'Worldcoin',group:'crypto',symbol:'WLD-USD',icon:'W',currency:'USD',coingeckoId:'worldcoin-wld'},
{id:'fet',name:'Fetch.ai / Artificial Superintelligence Alliance (FET)',short:'Fetch.ai (FET)',group:'crypto',symbol:'FET-USD',icon:'F',currency:'USD',coingeckoId:'fetch-ai'},
{id:'orai',name:'Oraichain (ORAI)',short:'Oraichain',group:'crypto',symbol:'ORAI-USD',icon:'O',currency:'USD',coingeckoId:'oraichain-token'},
{id:'tai',name:'TARS AI (TAI)',short:'TARS AI',group:'crypto',symbol:'TAI-USD',icon:'T',currency:'USD',coingeckoId:'tars-protocol'},
{id:'virtual',name:'Virtuals Protocol (VIRTUAL)',short:'Virtuals Protocol',group:'crypto',symbol:'VIRTUAL-USD',icon:'V',currency:'USD',coingeckoId:'virtual-protocol'},
{id:'tao',name:'Bittensor (TAO)',short:'Bittensor',group:'crypto',symbol:'TAO-USD',icon:'τ',currency:'USD',coingeckoId:'bittensor'},
{id:'luna',name:'Terra (LUNA)',short:'Terra 2.0',group:'crypto',symbol:'LUNA-USD',icon:'L',currency:'USD',coingeckoId:'terra-luna-2'}
];
// I 220 simboli delle schermate sono disponibili in tutti i selettori crypto.
// I 42 strumenti originari rimangono invariati: nessun doppione per simbolo.
const screenshotCrypto=Array.isArray(window.__VERTEX_EXTRA_CRYPTO__)?window.__VERTEX_EXTRA_CRYPTO__:[];
const knownCryptoSymbols=new Set(ASSETS.filter(a=>a.group==='crypto')
 .map(a=>String(a.symbol).replace(/-USD$/i,'').toUpperCase()));
for(const entry of screenshotCrypto){
 if(!Array.isArray(entry))continue;
 const ticker=String(entry[0]||'').trim().toUpperCase();
 if(!ticker||ticker.length>40)continue;
 if(knownCryptoSymbols.has(ticker)){
  const existing=ASSETS.find(a=>a.group==='crypto'&&
   String(a.symbol).replace(/-USD$/i,'').toUpperCase()===ticker);
  if(existing&&typeof entry[2]==='string'&&/^[a-z0-9-]{1,100}$/.test(entry[2])&&!existing.coingeckoId)
   existing.coingeckoId=entry[2];
  continue;
 }
 const label=String(entry[1]||ticker).trim().slice(0,100)||ticker;
 const coingeckoId=typeof entry[2]==='string'&&/^[a-z0-9-]{1,100}$/.test(entry[2])?entry[2]:null;
 const id=/^[A-Z0-9_-]+$/.test(ticker)?ticker.toLowerCase():
  'crypto-'+Array.from(ticker).map(char=>char.codePointAt(0).toString(16)).join('-');
 if(ASSETS.some(a=>a.id===id))continue;
 ASSETS.push({id,name:label===ticker?ticker:label+' ('+ticker+')',
  short:label,group:'crypto',symbol:ticker+'-USD',
  icon:ticker.slice(0,1),currency:'USD',extended:true,
  ...(coingeckoId?{coingeckoId}:{})});
 knownCryptoSymbols.add(ticker);
}
const ASSET_BY_ID=Object.fromEntries(ASSETS.map(a=>[a.id,a]));
const TECH_IDS=["ndx","sox","xlk","qqq","smh"];
const BIGTECH_IDS=["nvda","msft","aapl","googl","amzn","meta","tsla","avgo","amd","orcl","tsm","asml"];
const SECTIONS={
home:['Home','La tua panoramica dei mercati e degli strumenti.'],
global:['Global','Global market data across every region, market and asset class.'],
marketforce:['Forza mercato','Conta mercati rialzisti, neutri e ribassisti con dati verificati.'],
markets:['Markets','Prezzi, variazioni, grafici e mercati mondiali.'],
watchlist:['Watchlist','I mercati che vuoi seguire, salvati sul tuo dispositivo.'],
portfolio:['Portfolio','Tieni traccia delle posizioni inserite manualmente.'],
wallet:['Wallet & Rewards','Monitora indirizzi pubblici, staking, premi e obiettivi dei tuoi portafogli.'],
news:['Notizie','Calendario economico degli eventi ad alto impatto.'],
analytics:['Analytics','Indicatori e andamento dei principali mercati mondiali.'],
orderbook:['Order Book','Ordini Spot di acquisto e vendita delle criptovalute.'],
workspace:['Workspace','Tutti i moduli Vertex in uno spazio personalizzabile.'],
etf:['ETF','ETF ed ETP su Bitcoin, Ethereum, Solana e Injective.'],
priceboard:['Prezzo grande','Prezzi a schermo intero per tutti i mercati.'],
settings:['Settings','Aspetto, origini dei dati e accesso al terminale originale.']
};
const REGIONS=[
{id:'north-america',name:'North America',italian:'America del Nord',glyph:'🌎',ids:['sp500','nasdaq','tsx'],lead:'sp500',pin:[-93,42],callout:[20,34],color:'#18dba0'},
{id:'south-america',name:'South America',italian:'America del Sud',glyph:'🌎',ids:['ibov'],lead:'ibov',pin:[-60,-18],callout:[27,68]},
{id:'europe',name:'Europe',italian:'Europa',glyph:'🌍',ids:['ftse','dax','cac'],lead:'ftse',pin:[11,51],callout:[50,21]},
{id:'africa',name:'Africa',italian:'Africa',glyph:'🌍',ids:['jse'],lead:'jse',pin:[21,-4],callout:[54,64]},
{id:'middle-east',name:'Middle East',italian:'Medio Oriente',glyph:'🌏',ids:['tadawul'],lead:'tadawul',pin:[47,25],callout:[67,52]},
{id:'asia',name:'Asia',italian:'Asia',glyph:'🌏',ids:['nikkei','hsi','nifty','kospi'],lead:'hsi',pin:[112,39],callout:[80,31]},
{id:'oceania',name:'Oceania',italian:'Oceania',glyph:'🌏',ids:['asx'],lead:'asx',pin:[136,-27],callout:[86,77]}
];
const REGION_BY_ID=Object.fromEntries(REGIONS.map(r=>[r.id,r]));
const REGIONAL_ASSET_IDS=new Set(REGIONS.flatMap(r=>r.ids));
const QUOTE_GROUPS=[
{group:'commodities',title:'Commodities',icon:'🌐',ids:['gold','brent','wti','silver','naturalgas','copper']},
{group:'forex',title:'Forex',icon:'🌐',ids:['eurusd','gbpusd','usdjpy','usdchf','audusd','usdcny']},
{group:'crypto',title:'Crypto',icon:'🌐',ids:ASSETS.filter(a=>a.group==='crypto').map(a=>a.id)}
];
const TOP_IDS=['sp500','nasdaq','ftse','dax','nikkei','hsi'];
const FALLBACK_LAND=[
'M70 113L136 53L211 53L256 78L267 110L239 148L225 168L218 198L183 220L164 180L128 169L101 153Z',
'M191 204L240 221L251 266L232 302L239 345L211 437L190 389L182 338L165 300Z',
'M268 36L315 18L344 43L309 78L273 71Z',
'M451 136L476 113L516 112L538 135L508 157L475 150Z',
'M464 169L515 166L548 196L561 244L546 295L514 352L484 311L468 275L451 223Z',
'M515 129L547 104L593 98L624 70L672 75L718 66L793 93L846 128L889 146L871 173L840 181L801 202L778 181L748 199L707 201L677 235L648 210L613 222L593 190L563 176L540 167Z',
'M683 239L719 242L740 277L716 313L695 288Z',
'M795 345L842 314L889 344L905 387L862 411L819 393Z','M904 397L929 398L931 428L912 435Z'];
const CITY_MARKETS=[
[-74,40.7,'sp500'],[-79.38,43.65,'tsx'],[-46.63,-23.55,'ibov'],[-0.13,51.51,'ftse'],[8.68,50.11,'dax'],[2.35,48.86,'cac'],[28.04,-26.2,'jse'],[46.7,24.7,'tadawul'],[139.7,35.7,'nikkei'],[114.17,22.31,'hsi'],[72.8,19.1,'nifty'],[126.9,37.5,'kospi'],[151.2,-33.87,'asx']
];
const deviceThemeQuery=typeof window.matchMedia==='function'?window.matchMedia('(prefers-color-scheme: dark)'):null;
const THEME_NAMES={light:'Chiaro',dark:'Scuro',ocean:'Oceano',emerald:'Smeraldo',violet:'Viola',sand:'Sabbia',ice:'Ghiaccio',sunset:'Tramonto',graphite:'Grafite',ruby:'Rubino'};
function resolvedTheme(mode){
 if(mode==='auto')return deviceThemeQuery&&deviceThemeQuery.matches?'dark':'light';
 return Object.hasOwn(THEME_NAMES,mode)?mode:'dark';
}
function loadPortfolioHoldings(){
 // When permanent storage is unavailable (e.g., certain local-file/private
 // modes), a session-only fallback can retain entries during this tab session.
 try{
  const fallback=sessionStorage.getItem(STORE+'holdings-session');
  if(fallback!==null){
   const rows=JSON.parse(fallback);
   if(Array.isArray(rows))return rows;
  }
 }catch(_e){}
 const saved=load('holdings',[]);
 return Array.isArray(saved)?saved:[];
}
const VERTEX_FONTS=Object.freeze({
 inter:{name:'Inter',description:'Moderno e pulito'},
 roboto:{name:'Roboto',description:'Essenziale e leggibile'},
 poppins:{name:'Poppins',description:'Morbido e contemporaneo'},
 montserrat:{name:'Montserrat',description:'Deciso ed elegante'},
 lora:{name:'Lora',description:'Raffinato, con grazie'},
 nunito:{name:'Nunito Sans',description:'Arrotondato e facile da leggere'}
});
const state={
 page:(location.hash||'#global').slice(1).toLowerCase(),quotes:{},feedTime:null,feedError:false,loading:true,
 watch:Array.isArray(load('watch',[]))?load('watch',[]):[],
 holdings:loadPortfolioHoldings(),
 alerts:(()=>{const saved=load('alerts',[]);return Array.isArray(saved)?saved.filter(a=>
  a&&ASSET_BY_ID[a.id]?.group==='crypto'&&
  ['above','below'].includes(a.operator)&&Number.isFinite(Number(a.value))&&Number(a.value)>0
 ).map(a=>({id:a.id,operator:a.operator,value:Number(a.value)})):[]})(),
 alertSound:load('cryptoAlertSound',false)===true,
 // Automatic UPPER/LOWER threshold as a percent of the first observed spot price.
 cryptoAutoPercent:(()=>{const p=Number(load('cryptoAutoPercent',1));return Number.isFinite(p)?Math.min(5,Math.max(.1,p)):1})(),
 theme:load('theme','dark'),themeMode:load('themeMode',load('theme','dark')),fontStyle:load('fontStyle','inter'),clickSound:load('clickSound',true),clickVolume:load('clickVolume',70),brightness:load('brightness',100),adaptiveBrightness:load('adaptiveBrightness',false)===true,region:null,marketFilter:'all',marketSearch:'',dialogId:null,chartShift:0,chartHover:null,
 land:'',searchResults:[],errorText:'',cryptoExpanded:false,
 solarLastRoot:null,solarLastUpdate:0,solarLastStatus:0
};
if(!SECTIONS[state.page])state.page='global';
if(!Object.hasOwn(VERTEX_FONTS,state.fontStyle))state.fontStyle='inter';
if(!(state.themeMode==='auto'||Object.hasOwn(THEME_NAMES,state.themeMode)))state.themeMode='dark';
state.theme=resolvedTheme(state.themeMode);
state.clickSound=state.clickSound!==false;
state.clickVolume=Number.isFinite(Number(state.clickVolume))?Math.min(100,Math.max(0,Math.round(Number(state.clickVolume)))):70;
state.brightness=Number.isFinite(Number(state.brightness))?Math.min(100,Math.max(0,Math.round(Number(state.brightness)))):100;
document.body.className='theme-'+state.theme;
const safeDate=t=>{const d=new Date(t);return Number.isFinite(d.getTime())?d:null};
const localeDate=(t,opts)=>{const d=safeDate(t);return d?new Intl.DateTimeFormat('it-IT',opts).format(d):'n.d.'};
const pct=x=>num(x)?(x>0?'▲ +':x<0?'▼ ':'')+x.toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})+'%':'—';
const trend=x=>!num(x)?'unknown':x>0?'up':x<0?'down':'flat';
const trendClass=x=>'color-'+trend(x);
const quote=id=>state.quotes[id]||null;
const change=id=>quote(id)&&quote(id).change;
const dataCount=()=>ASSETS.filter(a=>quote(a.id)&&num(quote(a.id).value)).length;
const formatValue=(v,a)=>{
 if(!num(v))return '—';
 if(a&&a.group==='forex')return v.toLocaleString('it-IT',{minimumFractionDigits:v>=100?2:4,maximumFractionDigits:v>=100?3:5});
 if(a&&a.group==='markets')return v.toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
 const digits=Math.abs(v)<0.00001?10:Math.abs(v)<0.001?8:Math.abs(v)<0.1?6:Math.abs(v)<1?5:Math.abs(v)<10?3:2;
 return (a&&(a.group==='crypto'||a.group==='commodities'||a.group==='bigtech')?'$':'')+v.toLocaleString('it-IT',{minimumFractionDigits:digits,maximumFractionDigits:digits});
};
const assetValue=a=>formatValue(quote(a.id)&&quote(a.id).value,a);
const refTime=id=>quote(id)&&quote(id).time?localeDate(quote(id).time,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'Non disponibile';
const classArrow=id=>trendClass(change(id));
// Price colors compare successive observed prices, not the 24h percentage.
const quotePriceDirections=new Map();
function quoteFeedFamily(q){
 const source=String(q?.source||'').toLowerCase();
 if(source.includes('binance'))return 'binance';
 if(source.includes('coingecko'))return 'coingecko';
 if(source.includes('yahoo'))return 'yahoo';
 if(source.includes('mt5')||source.includes('biquote'))return 'broker-mt5';
 return source;
}
function recordQuotePriceDirection(id,previous,incoming){
 const next=Number(incoming?.value),old=Number(previous?.value);
 if(!Number.isFinite(next)||next<=0){quotePriceDirections.delete(id);return}
 if(!Number.isFinite(old)||old<=0){quotePriceDirections.set(id,'neutral');return}
 const oldTime=Date.parse(previous?.time||''),nextTime=Date.parse(incoming?.time||'');
 // Old snapshots must not reverse the trend of fresher ticks.
 if(Number.isFinite(oldTime)&&Number.isFinite(nextTime)&&nextTime<oldTime)return;
 // A different vendor/market price is not a tick of the original feed.
 if(quoteFeedFamily(previous)!==quoteFeedFamily(incoming)){
  quotePriceDirections.set(id,'neutral');return;
 }
 if(next===old){
  // Preserve movement on duplicate snapshots; neutral for a genuine flat tick.
  if(!Number.isFinite(oldTime)||!Number.isFinite(nextTime)||nextTime>oldTime)
   quotePriceDirections.set(id,'neutral');
  return;
 }
 quotePriceDirections.set(id,next>old?'up':'down');
}
// Cryptocurrencies show the latest comparable price-tick direction; where no
// comparable tick exists, use the verified 24h price movement from the quote.
// This ensures the Global catalog (including slow-updating coins) is colored.
function quotePriceClass(id){
 const asset=ASSET_BY_ID[id],direction=quotePriceDirections.get(id);
 if(asset?.group==='crypto'&&(!direction||direction==='neutral')){
  const change24h=Number(quote(id)?.change);
  if(Number.isFinite(change24h)&&change24h!==0)
   return 'quote-price-'+(change24h>0?'up':'down');
 }
 return 'quote-price-'+(direction||'neutral');
}
function setQuotePriceMovement(el,id){
 if(!el)return;
 const next=quotePriceClass(id);
 if(el.classList.contains(next))return;
 el.classList.remove('quote-price-up','quote-price-down','quote-price-neutral');
 el.classList.add(next);
}
function sparkLine(id,width=120,height=32){
 const q=quote(id),candles=q&&q.candles,values=Array.isArray(candles)&&candles.length>2?candles.slice(-26).map(x=>x.c):q&&Array.isArray(q.history)?q.history:[];
 let arr=values.map(Number).filter(num);
 // Tadawul's historic feed can contain just one closing price. If the quote
 // includes a verified session percentage, recover the prior close mathematically
 // and draw the real last-session movement, not a simulated price series.
 if(id==='tadawul'&&arr.length<2&&q&&num(q.value)&&num(q.change)&&q.change>-99.9){
  const previous=q.value/(1+q.change/100);
  if(num(previous)&&previous>0)arr=[previous,q.value];
 }
 if(arr.length<2)return '<svg class="spark" aria-hidden="true" viewBox="0 0 '+width+' '+height+'"><path d="M 4 '+height/2+' L '+(width-4)+' '+height/2+'" stroke="currentColor" opacity=".35" stroke-dasharray="2 4" fill="none"/></svg>';
 const min=Math.min(...arr),max=Math.max(...arr),range=Math.max(max-min,Math.abs(max)*.002,1e-8);
 const points=arr.map((v,i)=>[(4+i*(width-8)/(arr.length-1)),(height-5-(v-min)/range*(height-10))]);
 const path=points.map((p,i)=>(i?'L':'M')+p[0].toFixed(2)+' '+p[1].toFixed(2)).join(' ');
 return '<svg class="spark" viewBox="0 0 '+width+' '+height+'" preserveAspectRatio="none" aria-hidden="true"><path d="'+path+'" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}
function meanRegion(r){
 const changes=r.ids.map(change).filter(num);
 return changes.length?changes.reduce((a,b)=>a+b,0)/changes.length:null;
}
function regionLastQuoteLabel(r){
 const a=ASSET_BY_ID[r.lead],q=quote(r.lead);
 if(!a)return 'Indice non disponibile';
 const date=q&&q.time?safeDate(q.time):null;
 const last=date?new Intl.DateTimeFormat('it-IT',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Rome'}).format(date):'non disponibile';
 return a.short+' · ultima quotazione: '+last+(q&&q.change!=null?' · '+pct(q.change):'');
}
function meanPrice(r){const a=ASSET_BY_ID[r.lead];return a?assetValue(a):'—';}
function selectRegion(id){state.region=state.region===id?null:id;render();const map=$('#worldMap');if(map)map.scrollIntoView({block:'nearest',behavior:'smooth'});}
function indexCard(id){
 const a=ASSET_BY_ID[id],q=quote(id),tr=trend(q&&q.change);
 return '<button class="index-mini panel" type="button" data-asset="'+esc(id)+'" data-trend="'+tr+'" aria-label="Apri '+esc(a.name)+'">'+
 '<span class="mini-title'+(showAssetLogo(a)?' crypto-mini-title':'')+'">'+(showAssetLogo(a)?assetLogo(a):'')+'<span>'+esc(a.short)+'</span></span><span class="mini-price mono '+quotePriceClass(id)+'">'+assetValue(a)+'</span><span class="mini-country">'+esc(a.group==='crypto'?'Crypto':a.country||'')+'</span>'+
 '<b class="mini-change change">'+pct(q&&q.change)+'</b>'+sparkLine(id)+'</button>';
}
function geographicLegend(){return '<div class="map-legend"><span style="color:var(--green)"><i></i> Rialzo</span><span style="color:var(--red)"><i></i> Ribasso</span><span style="color:var(--muted)"><i></i> N/D</span></div>';}
const coord=(lon,lat)=>[(lon+180)/360*1000,(90-lat)/180*580];
function mapArc(a,b,red){
 const s=coord(...a.pin),e=coord(...b.pin),cx=(s[0]+e[0])/2,cy=(s[1]+e[1])/2-65;
 return '<path class="region-arc'+(red?' red':'')+'" d="M'+s.map(x=>x.toFixed(1)).join(' ')+' Q'+cx.toFixed(1)+' '+cy.toFixed(1)+' '+e.map(x=>x.toFixed(1)).join(' ')+'"/>';
}
/* Earth day/night follows the real current UTC time using approximate NOAA solar coordinates.
   No accelerated or simulated day/night cycle. */
const SOLAR_RADIANS=Math.PI/180;
const SOLAR_DAY=86400000;
const SOLAR_CITY_POINTS=[
 [-122.4,37.8],[-118.2,34.1],[-74,40.7],[-87.6,41.9],[-99.1,19.4],
 [-79.4,43.7],[-46.6,-23.5],[-58.4,-34.6],[-0.13,51.5],[2.35,48.86],
 [8.68,50.11],[12.5,41.9],[13.4,52.5],[-3.7,40.4],[28,-26.2],
 [31.2,30],[28.9,41],[46.7,24.7],[55.3,25.2],[51.4,35.7],
 [72.9,19.1],[77.2,28.6],[90.4,23.8],[103.8,1.35],[100.5,13.75],
 [114.2,22.3],[121.5,31.2],[116.4,39.9],[126.9,37.5],[139.7,35.7],
 [135.5,34.7],[151.2,-33.9],[144.9,-37.8],[174.8,-36.9]
];
function solarStarsSvg(){
 let out='';
 const fract=n=>{const v=Math.sin(n*127.1+91.3)*43758.5453;return v-Math.floor(v)};
 for(let i=0;i<128;i++){
  const x=(fract(i*13+1)*1000).toFixed(1),y=(fract(i*13+2)*580).toFixed(1);
  const radius=(.35+fract(i*13+3)*.8).toFixed(2);
  const opacity=(.2+fract(i*13+4)*.42).toFixed(2);
  out+='<circle class="solar-star" cx="'+x+'" cy="'+y+'" r="'+radius+'" opacity="'+opacity+'" style="animation-delay:-'+(i%9*.7).toFixed(1)+'s"/>';
 }
 return out;
}
function solarNightCitiesSvg(){
 return SOLAR_CITY_POINTS.map(([lon,lat],i)=>{
  const c=coord(lon,lat),x=c[0].toFixed(1),y=c[1].toFixed(1);
  const small=(i%3)+1;
  return '<g class="solar-night-city" data-lon="'+lon+'" data-lat="'+lat+'" opacity="0">'+
   '<circle cx="'+x+'" cy="'+y+'" r="'+(4+small)+'" fill="#ffcb73" opacity=".40" filter="url(#city-glow)"/>'+
   '<circle cx="'+x+'" cy="'+y+'" r="'+(1.2+small*.16)+'" fill="#ffe6a1" opacity=".9"/>'+
   '<circle cx="'+(c[0]+3).toFixed(1)+'" cy="'+(c[1]-2).toFixed(1)+'" r=".65" fill="#ffd28d" opacity=".75"/>'+
   '</g>';
 }).join('');
}
function solarCoordinates(date){
 const year=date.getUTCFullYear(),month=date.getUTCMonth(),day=date.getUTCDate();
 const daysInYear=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/SOLAR_DAY;
 const dayOfYear=(Date.UTC(year,month,day)-Date.UTC(year,0,1))/SOLAR_DAY+1;
 const utcHour=date.getUTCHours()+date.getUTCMinutes()/60+date.getUTCSeconds()/3600+date.getUTCMilliseconds()/3600000;
 const gamma=2*Math.PI/daysInYear*(dayOfYear-1+(utcHour-12)/24);
 const decl=.006918-.399912*Math.cos(gamma)+.070257*Math.sin(gamma)
  -.006758*Math.cos(2*gamma)+.000907*Math.sin(2*gamma)
  -.002697*Math.cos(3*gamma)+.00148*Math.sin(3*gamma);
 const eqtime=229.18*(.000075+.001868*Math.cos(gamma)-.032077*Math.sin(gamma)
  -.014615*Math.cos(2*gamma)-.040849*Math.sin(2*gamma));
 const longitude=((180-(utcHour*60+eqtime)/4+540)%360)-180;
 return {lat:decl,lon:longitude};
}
function solarAltitudeSin(lon,lat,sun){
 const phi=lat*SOLAR_RADIANS;
 return Math.sin(phi)*Math.sin(sun.lat)+Math.cos(phi)*Math.cos(sun.lat)*Math.cos((lon-sun.lon)*SOLAR_RADIANS);
}
function solarTerminatorPath(sun,side='night',overshoot=0){
 const northSun=sun.lat>=0,night=side==='night';
 const includeBottom=night?northSun:!northSun;
 const curve=[];
 const sine=Math.sin(sun.lat),den=Math.abs(sine)<.001?(northSun?.001:-.001):sine;
 for(let x=0;x<=1000;x+=5){
  const lon=-180+x*.36,ha=(lon-sun.lon)*SOLAR_RADIANS;
  const latitude=Math.atan(-Math.cos(sun.lat)*Math.cos(ha)/den)/SOLAR_RADIANS;
  const y=Math.max(0,Math.min(580,(90-latitude)*580/180+(includeBottom?-overshoot:overshoot)));
  curve.push((x===0?'L':'L')+x+' '+y.toFixed(2));
 }
 return 'M0 '+(includeBottom?580:0)+' '+curve.join(' ')+' L1000 '+(includeBottom?580:0)+' Z';
}
const SOLAR_CLOCK_FORMATTER=new Intl.DateTimeFormat('it-IT',{
 timeZone:'UTC',day:'2-digit',month:'2-digit',hour:'2-digit',
 minute:'2-digit',second:'2-digit',hourCycle:'h23'
});
function updateWorldSunlight(force=false){
 if((state.page!=='global'&&(state.page!=='workspace'||!workspaceShown('global')))||document.hidden)return;
 const root=$('#worldMap');if(!root)return;
 const now=Date.now();
 const same=state.solarLastRoot===root;
 // Compute solar geometry every 10 seconds; show actual UTC time every second.
 if(force||!same||now-state.solarLastUpdate>=45000){
  const night=root.querySelector('#worldNightPath'),day=root.querySelector('#worldDayPath');
  const twilight=root.querySelector('#worldTwilightPath'),nightClip=root.querySelector('#worldNightClipPath');
  if(!night||!day||!twilight||!nightClip)return;
  const sun=solarCoordinates(new Date(now));
  const nightGeometry=solarTerminatorPath(sun,'night');
  night.setAttribute('d',nightGeometry);
  nightClip.setAttribute('d',nightGeometry);
  twilight.setAttribute('d',solarTerminatorPath(sun,'night',14));
  day.setAttribute('d',solarTerminatorPath(sun,'day'));
  const sunP=coord(sun.lon,sun.lat/SOLAR_RADIANS);
  const sunNode=root.querySelector('#worldSunMarker');
  if(sunNode)sunNode.setAttribute('transform','translate('+sunP[0].toFixed(2)+' '+sunP[1].toFixed(2)+')');
  root.querySelectorAll('.solar-night-city').forEach(city=>{
   const altitude=solarAltitudeSin(Number(city.dataset.lon),Number(city.dataset.lat),sun);
   const opacity=Math.max(0,Math.min(.97,(-altitude+.01)*6));
   city.setAttribute('opacity',opacity.toFixed(2));
  });
  state.solarLastRoot=root;
  state.solarLastUpdate=now;
 }
 if(force||!same||now-state.solarLastStatus>=950){
  const displayTime=SOLAR_CLOCK_FORMATTER.format(new Date(now));
  const label=root.querySelector('#worldSolarStatus');
  if(label)label.textContent='● LIVE · Sole reale · '+displayTime+' UTC';
  const help=root.querySelector('#worldSolarHelp');
  if(help)help.textContent='Giorno e notte sincronizzati con la Terra · stima astronomica';
  state.solarLastStatus=now;
 }
}

function svgMap(){
 let graticule='';
 for(let lon=-150;lon<=150;lon+=30){const x=coord(lon,0)[0];graticule+='<path class="longitude" d="M'+x+' 0V580"/>';}
 for(let lat=-60;lat<=60;lat+=30){const y=coord(0,lat)[1];graticule+='<path class="latitude" d="M0 '+y+'H1000"/>';}
 const arcs=[[0,2],[2,5],[5,6],[2,3],[0,1],[5,4],[4,6]].map(([a,b])=>mapArc(REGIONS[a],REGIONS[b],num(meanRegion(REGIONS[b]))&&meanRegion(REGIONS[b])<0)).join('');
 const rand=n=>{const x=Math.sin(n*37.817+8.13)*43758.545;return x-Math.floor(x);};
 const lights=CITY_MARKETS.map(([lon,lat,id],marketIndex)=>{
  const t=trend(change(id)),color=t==='up'?'#20ecaa':t==='down'?'#ff6976':'#6e9eaf';
  let dots='';
  for(let i=0;i<28;i++){
   const n=marketIndex*151+i*3,p=coord(lon+(rand(n+3)-.5)*21,lat+(rand(n+7)-.5)*14);
   const radius=i%13===0?2.2:i%5===0?1.45:.7,opacity=i%13===0?.92:.26+rand(n+11)*.5;
   dots+='<circle class="market-light" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+radius+'" fill="'+color+'" opacity="'+opacity.toFixed(2)+'"/>';
  }
  const c=coord(lon,lat);
  return '<circle cx="'+c[0]+'" cy="'+c[1]+'" r="17" fill="'+color+'" opacity=".15" filter="url(#city-glow)"/><circle cx="'+c[0]+'" cy="'+c[1]+'" r="3.4" fill="'+color+'"/>'+dots;
 }).join('');
 return '<svg class="map-svg" viewBox="0 0 1000 580" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Mappa interattiva dei mercati mondiali">'+
 '<defs><radialGradient id="globeGrad"><stop offset="0" stop-color="#103b52"/><stop offset=".64" stop-color="#0a263b"/><stop offset="1" stop-color="#061524"/></radialGradient>'+
 '<radialGradient id="sunLightGlow"><stop stop-color="#ffe0a3" stop-opacity=".44"/><stop offset=".4" stop-color="#8ed9de" stop-opacity=".17"/><stop offset="1" stop-color="#8ed9de" stop-opacity="0"/></radialGradient>'+
 '<filter id="city-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5"/></filter>'+
 '<filter id="solarHazeBlur" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="8"/></filter>'+
 '<clipPath id="worldNightClip"><path id="worldNightClipPath" d=""/></clipPath></defs>'+
 '<rect width="1000" height="580" fill="url(#globeGrad)"/><g class="graticule">'+graticule+'</g>'+
 '<g class="land-group" id="landGroup">'+(state.land||FALLBACK_LAND.map(d=>'<path class="land" d="'+d+'"/>').join(''))+'</g>'+
 '<g class="world-solar-illumination" aria-hidden="true" pointer-events="none">'+
 '<path id="worldDayPath" fill="#76bac4" opacity=".13" d=""/>'+
 '<path id="worldTwilightPath" fill="#375c70" opacity=".38" filter="url(#solarHazeBlur)" d=""/>'+
 '<path id="worldNightPath" fill="#010816" opacity=".77" d=""/>'+
 '</g>'+
 '<g class="world-night-stars" clip-path="url(#worldNightClip)" pointer-events="none" aria-hidden="true">'+solarStarsSvg()+'</g>'+
 '<g class="world-night-cities" pointer-events="none" aria-hidden="true">'+solarNightCitiesSvg()+'</g>'+
 '<g id="worldSunMarker" class="world-sun-marker" pointer-events="none" aria-hidden="true"><circle r="43" fill="url(#sunLightGlow)"/><circle r="3.8" fill="#ffdc91" opacity=".87"/><circle r="7.5" fill="none" stroke="#ffdc91" stroke-opacity=".34"/></g>'+
 '<g>'+arcs+'</g><g aria-hidden="true">'+lights+'</g></svg>';
}

function mapPanel(){
 return '<section class="world-map-panel" id="worldMap" aria-label="Mappa dei mercati mondiali">'+
 '<div class="world-map-header"><span>WORLD MARKET MAP</span><div class="world-solar-controls" role="status" aria-label="Illuminazione terrestre in tempo reale">'+
 '<span class="world-solar-btn active" title="Giorno e notte secondo la posizione reale del Sole">● LIVE · ORA REALE</span>'+
 '</div></div><div class="map-stage">'+svgMap()+
 REGIONS.map(r=>{
 const p=coord(...r.pin),avg=meanRegion(r),tr=trend(avg),selected=state.region===r.id;
 const hint=esc(regionLastQuoteLabel(r));
 return '<button type="button" class="map-pin'+(selected?' selected':'')+'" data-region="'+r.id+'" data-trend="'+tr+'" style="left:'+(p[0]/10).toFixed(2)+'%;top:'+(p[1]/5.8).toFixed(2)+'%" aria-label="'+esc(r.italian)+': '+pct(avg)+'. '+hint+'" title="'+hint+'"></button>'+
 '<button type="button" class="map-callout'+(selected?' selected':'')+'" data-region="'+r.id+'" data-trend="'+tr+'" style="left:'+r.callout[0]+'%;top:'+r.callout[1]+'%" aria-label="Apri '+esc(r.italian)+'. '+hint+'" title="'+hint+'"><strong>'+esc(r.name)+'</strong><span>'+pct(avg)+'</span></button>';
 }).join('')+
 '<div class="map-hint">● Seleziona una regione · media degli indici disponibili</div></div>'+
 '<div class="world-solar-statusbar"><span class="world-solar-status" id="worldSolarStatus">Illuminazione terrestre…</span><span class="world-solar-help" id="worldSolarHelp">Ciclo giorno/notte</span></div>'+geographicLegend()+
 (state.region?regionInsight(REGION_BY_ID[state.region]):'')+'</section>';
}
function regionInsight(r){
 if(!r)return '';
 const avail=r.ids.filter(id=>quote(id)&&num(quote(id).value)).length;
 return '<div class="region-insight"><strong>'+esc(r.italian)+'</strong><small>Media aritmetica di '+avail+' indici disponibili su '+r.ids.length+'</small>'+
 '<small>'+esc(regionLastQuoteLabel(r))+'</small>'+
 '<div class="region-insight-markets">'+r.ids.map(id=>'<button type="button" data-asset="'+id+'">'+esc(ASSET_BY_ID[id].short)+' <span class="'+classArrow(id)+'">'+pct(change(id))+'</span></button>').join('')+'</div></div>';
}


/* Simplified geographic land silhouettes generated from Natural Earth country polygons.
   One permanent SVG path per region, no national flags or emoji. */
const REGION_LAND_PACKED={"north-america":"XeXgXhZgZiaiakbkblbkblakZjVhTdUgTfScRcQaQXRXQWOULTKTIUHVITHUHTGSIRGRHRGQJPNQPPURUQXQXRXQXPYPZRaQbQbRZRXTYUaVbWbVcUbTbScSdTeUfTfUhVgWeWdYeXfYfXgYeZeYfYeYdZcacbcacbbdbfadZdZeXd.WQTQSQTQRPSPUP.SORPQPQO.VOSOSNUOUN.bSaSZSZR.XPVPWOXO.ZOXNbO.XMZMYN.bPeQfReReSbSbRcRdQbQZQYPaObP.pLmMrMpMqMpNqNpNpOoPpPoPoQpQkRkTiTiShRiQhQhPiPhPgOeOdNeNcNgMjMjLmL.YMdLfLcMcNbOZNaNZNaMZMaM","south-america":"UrRrPqRrSq.TqRrPqPoQkPlReSWPUMPNOMNMMOKOHRFRHSFTGWGYJaJaLcKcMfOiOkPkQiThYeadcagYfZhWiWjUjVkTmUnSp.YpXqWp","europe":"IqHrHp.XaXXaXaWZVaVaUeSeReQeRfSjSiRjQjPlPlQmRnSmTpUpVnWmWlYjYjaiYfWfXhZgagZeXcXaaYb.XTYRZSYT.ZSZQaQZQaQZRbTZUZTaS.WNSNTNSNTMSMVM.iNhOhPgRfRePdQcOgLkKmKlLmLlNmOlPiPiNkN.iGgHeF.hFjFlFjG","africa":"LWGRHMMGOGSFVFVHZJbHeIhIhKgJjPmSnTqSpWkblgijilgmgoeqarZrViWeUZUXSWRV.qhommmnhpf","middle-east":"bVfckZkcnejkXpWjOXPNHNFKNHWIeNnMpOpVrZpblakYfXeV.IIFJGH","asia":"PaLbKaIWITFTFSHRKSKRJRMRNSMTOTNSOSOROSNQOQMQLPMONOQOQNTNUNVNWOZPaOcPcOfPiPjOkNmPoPlSmUlUlSjSiSkTjUkVkWiYgZfYeZfbfceddbcddeefdfcdcabaaYYYWaWcVdUYTZSXOXMVMWNXPXQY.eidhbeegeh.jfihhhghfgidjeif.WcXdWeWd.pjpinhmgngohogqhqj.lekdlc.jbkbjbjZkZ.pRqQrQqR","oceania":"ZkYkXiZi.LeGeFXJVMROSQPSQRSUUWPYUcZbcagYhUgTeSfTdSeRdOc.VKYMYNaPXNVO.mjojnklmjm.ojnhognepgqg"};
const REGION_COORD_ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function decodeRegionLand(encoded){
 return encoded.split('.').map(ring=>{
  if(ring.length<6||ring.length%2)return '';
  const pts=[];
  for(let i=0;i<ring.length;i+=2){
   const x=REGION_COORD_ALPHABET.indexOf(ring[i]),y=REGION_COORD_ALPHABET.indexOf(ring[i+1]);
   if(x<0||y<0)return '';
   pts.push((i?'L':'M')+x+' '+y);
  }
  return pts.join(' ')+'Z';
 }).filter(Boolean).join(' ');
}
const REGION_SHAPES=Object.fromEntries(Object.entries(REGION_LAND_PACKED).map(([id,value])=>[id,decodeRegionLand(value)]));
function regionIcon(r){
 const shape=REGION_SHAPES[r.id]||REGION_SHAPES.europe;
 return '<svg class="region-land-svg" viewBox="0 0 48 48" width="32" height="32" role="img" aria-label="Sagoma geografica: '+esc(r.italian)+'" focusable="false">'+
 '<path d="'+shape+'" fill="currentColor" fill-rule="evenodd"/></svg>';
}

function regionList(){
 return '<section class="global-regions panel"><div class="section-topline"><h2>'+sym('globe')+' Global Markets</h2><button type="button" class="text-action" data-page="markets">View All</button></div><div class="region-list">'+
 REGIONS.map(r=>'<button type="button" class="region-list-item'+(state.region===r.id?' selected':'')+'" data-trend="'+trend(meanRegion(r))+'" data-region="'+r.id+'" title="'+esc(regionLastQuoteLabel(r))+'"><span class="region-glyph '+trendClass(meanRegion(r))+'">'+regionIcon(r)+'</span><span class="region-titles"><strong>'+esc(r.name)+'</strong><span class="region-change '+trendClass(meanRegion(r))+'">'+pct(meanRegion(r))+'</span></span>'+sym('arrow')+'</button>').join('')+
 '</div></section>';
}
function coinLogoUrl(url){
 if(typeof url!=='string'||!url.startsWith('https://'))return '';
 try{
  const parsed=new URL(url);
  return ['coin-images.coingecko.com','assets.coingecko.com'].includes(parsed.hostname)&&parsed.protocol==='https:'?parsed.href:'';
 }catch(e){return ''}
}
const FOREX_FLAGS={
 eurusd:[['eu','🇪🇺'],['us','🇺🇸']],
 gbpusd:[['gb','🇬🇧'],['us','🇺🇸']],
 usdjpy:[['us','🇺🇸'],['jp','🇯🇵']],
 usdchf:[['us','🇺🇸'],['ch','🇨🇭']],
 audusd:[['au','🇦🇺'],['us','🇺🇸']],
 usdcny:[['us','🇺🇸'],['cn','🇨🇳']]
};
function forexPairLogo(a){
 const countries=FOREX_FLAGS[a.id];
 if(!countries)return '<span class="asset-logo" aria-hidden="true">⇄</span>';
 return '<span class="forex-pair-logo" aria-hidden="true">'+countries.map(([code,emoji],i)=>
  '<span class="forex-pair-part forex-part-'+i+'"><span class="forex-flag-fallback">'+emoji+'</span>'+
   '<img class="forex-flag-image" src="https://flagcdn.com/w40/'+code+'.png" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">'+
  '</span>').join('')+'</span>';
}

/* Big Tech: official-domain favicon with ticker fallback when the image is unavailable. */
const BIGTECH_DOMAINS={
 nvda:'nvidia.com',msft:'microsoft.com',aapl:'apple.com',googl:'google.com',
 amzn:'amazon.com',meta:'meta.com',tsla:'tesla.com',avgo:'broadcom.com',
 amd:'amd.com',orcl:'oracle.com',tsm:'tsmc.com',asml:'asml.com'
};
function bigTechLogo(a){
 const domain=BIGTECH_DOMAINS[a.id],fallback=esc((a.symbol||a.short||'?').slice(0,2));
 if(!domain)return '<span class="asset-logo" aria-hidden="true">'+fallback+'</span>';
 const image='https://www.google.com/s2/favicons?domain='+encodeURIComponent(domain)+'&sz=64';
 return '<span class="asset-logo bigtech-logo asset-'+esc(a.id)+'" aria-hidden="true">'+
  '<span class="bigtech-logo-fallback">'+fallback+'</span>'+
  '<img class="bigtech-logo-image" src="'+esc(image)+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span>';
}
/* Commodities have no corporate brand: use distinct lightweight SVG pictograms. */
const COMMODITY_ICONS={
 gold:'<path d="M6 13h20l3 11H3z" fill="#f0b943"/><path d="M6 13l5-7h10l5 7z" fill="#ffe49b"/><path d="M10 13l-2 11M22 13l2 11" stroke="#b77513" stroke-width="1.4" fill="none"/>',
 silver:'<path d="M6 13h20l3 11H3z" fill="#b8c9d6"/><path d="M6 13l5-7h10l5 7z" fill="#f1f8fc"/><path d="M10 13l-2 11M22 13l2 11" stroke="#768f9e" stroke-width="1.4" fill="none"/>',
 brent:'<path d="M16 3C12 10 7 14 7 20a9 9 0 0 0 18 0c0-6-5-10-9-17z" fill="#2298ca"/><path d="M10 20c0 3.8 2.5 6.3 5.8 6.5" stroke="#afe8fb" stroke-width="2" fill="none" stroke-linecap="round"/>',
 wti:'<rect x="9" y="5" width="14" height="22" rx="3" fill="#406eaa"/><path d="M9 10h14M9 22h14" stroke="#9bc7ef" stroke-width="2"/><path d="M16 12c-2 3-4 5-4 7a4 4 0 0 0 8 0c0-2-2-4-4-7z" fill="#bde9ff"/>',
 naturalgas:'<path d="M17 2c1 7-4 8-3 13-3-1-4-4-4-6-4 5-5 8-5 13a11 11 0 0 0 22 0c0-7-4-11-10-20z" fill="#ee8b32"/><path d="M17 15c0 5-5 6-5 10a5 5 0 0 0 10 0c0-4-3-7-5-10z" fill="#ffd275"/>',
 copper:'<circle cx="16" cy="16" r="12" fill="none" stroke="#ae5b35" stroke-width="5"/><circle cx="16" cy="16" r="8" fill="none" stroke="#e3a477" stroke-width="3"/><circle cx="16" cy="16" r="4" fill="#f4be89"/><path d="M9 7l13 18" stroke="#954526" stroke-width="1" opacity=".55"/>'
};
function commodityLogo(a){
 const art=COMMODITY_ICONS[a.id];
 if(!art)return '<span class="asset-logo" aria-hidden="true">'+esc(a.icon||a.short)+'</span>';
 return '<span class="asset-logo commodity-logo commodity-'+esc(a.id)+'" aria-hidden="true">'+
  '<svg viewBox="0 0 32 32" focusable="false">'+art+'</svg></span>';
}


/* Indices and Tech ETFs are tied to index publishers / fund managers.
   Show their recognizable provider favicon; keep a styled short-label fallback
   so the badge remains meaningful if the image provider is unavailable. */
const MARKET_LOGOS=Object.freeze({
 sp500:{domain:'spglobal.com',label:'S&P'},
 nasdaq:{domain:'nasdaq.com',label:'NQ'},
 tsx:{domain:'tsx.com',label:'TSX'},
 ibov:{domain:'b3.com.br',label:'B3'},
 ftse:{domain:'lseg.com',label:'FTSE'},
 dax:{domain:'stoxx.com',label:'DAX'},
 cac:{domain:'euronext.com',label:'CAC'},
 jse:{domain:'jse.co.za',label:'JSE'},
 tadawul:{domain:'saudiexchange.sa',label:'TASI'},
 nikkei:{domain:'nikkei.com',label:'225'},
 hsi:{domain:'hsi.com.hk',label:'HSI'},
 nifty:{domain:'nseindia.com',label:'N50'},
 kospi:{domain:'krx.co.kr',label:'KOS'},
 asx:{domain:'asx.com.au',label:'ASX'},
 ndx:{domain:'nasdaq.com',label:'NDX'},
 sox:{domain:'nasdaq.com',label:'SOX'},
 xlk:{domain:'ssga.com',label:'XLK'},
 qqq:{domain:'invesco.com',label:'QQQ'},
 smh:{domain:'vaneck.com',label:'SMH'}
});
function marketLogo(a){
 const logo=MARKET_LOGOS[a.id];
 if(!logo)return '<span class="asset-logo" aria-hidden="true">'+esc(a.short||a.symbol)+'</span>';
 const image='https://www.google.com/s2/favicons?domain='+encodeURIComponent(logo.domain)+'&sz=64';
 return '<span class="asset-logo market-index-logo'+(a.sector==='tech'?' market-tech-logo':'')+' asset-'+esc(a.id)+'" aria-hidden="true">'+
  '<span class="market-index-logo-fallback">'+esc(logo.label)+'</span>'+
  '<img class="market-index-logo-image" src="'+esc(image)+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span>';
}

function showAssetLogo(a){return a&&['crypto','forex','bigtech','commodities','markets'].includes(a.group);}

// Identity-matched image catalog, independent of live quote availability.
const CRYPTO_CATALOG_LOGOS=Object.freeze({"bitcoin":"https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png?1696501400","ethereum":"https://coin-images.coingecko.com/coins/images/279/large/ethereum.png?1696501628","solana":"https://coin-images.coingecko.com/coins/images/4128/large/solana.png?1718769756","injective-protocol":"https://coin-images.coingecko.com/coins/images/12882/large/Other_200x200.png?1738782212","binancecoin":"https://coin-images.coingecko.com/coins/images/825/large/bnb-icon2_2x.png?1696501970","ore":"https://coin-images.coingecko.com/coins/images/36854/large/IMG_7340.png?1712633659","ripple":"https://coin-images.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png?1696501442","dogecoin":"https://coin-images.coingecko.com/coins/images/5/large/dogecoin.png?1696501409","cardano":"https://coin-images.coingecko.com/coins/images/975/large/cardano.png?1696502090","avalanche-2":"https://coin-images.coingecko.com/coins/images/12559/large/Avalanche_Circle_RedWhite_Trans.png?1696512369","chainlink":"https://coin-images.coingecko.com/coins/images/877/large/Chainlink_Logo_500.png?1760023405","polkadot":"https://coin-images.coingecko.com/coins/images/12171/large/polkadot.jpg?1766533446","tron":"https://coin-images.coingecko.com/coins/images/1094/large/photo_2026-04-13_09-59-16.png?1776048311","the-open-network":"https://coin-images.coingecko.com/coins/images/17980/large/Gram_Circular_Badge.png?1781524778","sui":"https://coin-images.coingecko.com/coins/images/26375/large/sui-ocean-square.png?1727791290","litecoin":"https://coin-images.coingecko.com/coins/images/2/large/litecoin.png?1696501400","bitcoin-cash":"https://coin-images.coingecko.com/coins/images/780/large/bitcoin-cash-circle.png?1696501932","stellar":"https://coin-images.coingecko.com/coins/images/100/large/fmpFRHHQ_400x400.jpg?1735231350","hedera-hashgraph":"https://coin-images.coingecko.com/coins/images/3688/large/hbar.png?1696504364","near":"https://coin-images.coingecko.com/coins/images/10365/large/near.jpg?1696510367","aptos":"https://coin-images.coingecko.com/coins/images/26455/large/Aptos-Network-Profile-Picture_%281%29.png?1788259511","cosmos":"https://coin-images.coingecko.com/coins/images/1481/large/cosmos_hub.png?1696502525","uniswap":"https://coin-images.coingecko.com/coins/images/12504/large/uniswap-logo.png?1720676669","aave":"https://coin-images.coingecko.com/coins/images/12645/large/aave-token-round.png?1720472354","arbitrum":"https://coin-images.coingecko.com/coins/images/16547/large/arb.jpg?1721358242","optimism":"https://coin-images.coingecko.com/coins/images/25244/large/Token.png?1774456081","shiba-inu":"https://coin-images.coingecko.com/coins/images/11939/large/shiba.png?1696511800","pepe":"https://coin-images.coingecko.com/coins/images/29850/large/pepe-token.jpeg?1696528776","render-token":"https://coin-images.coingecko.com/coins/images/11636/large/rndr.png?1696511529","raydium":"https://coin-images.coingecko.com/coins/images/13928/large/PSigc4ie_400x400.jpg?1696513668","terra-luna":"https://coin-images.coingecko.com/coins/images/8284/large/01_LunaClassic_color.png?1696508486","verasity":"https://coin-images.coingecko.com/coins/images/14025/large/logo_%281%29.png?1716968890","world-liberty-financial":"https://coin-images.coingecko.com/coins/images/50767/large/wlfi.png?1756438915","holotoken":"https://coin-images.coingecko.com/coins/images/3348/large/hot-mark-med.png?1747766692","kusama":"https://coin-images.coingecko.com/coins/images/9568/large/m4zRhP5e_400x400.jpg?1696509648","worldcoin-wld":"https://coin-images.coingecko.com/coins/images/31069/large/worldcoin.jpeg?1696529903","fetch-ai":"https://coin-images.coingecko.com/coins/images/5681/large/ASI.png?1719827289","oraichain-token":"https://coin-images.coingecko.com/coins/images/12931/large/orai.png?1696512718","tars-protocol":"https://coin-images.coingecko.com/coins/images/37538/large/image_6.png?1736608965","virtual-protocol":"https://coin-images.coingecko.com/coins/images/34057/large/LOGOMARK.png?1708356054","bittensor":"https://coin-images.coingecko.com/coins/images/28452/large/ARUsPeNQ_400x400.jpeg?1696527447","terra-luna-2":"https://coin-images.coingecko.com/coins/images/25767/large/01_Luna_color.png?1696524851","tether":"https://coin-images.coingecko.com/coins/images/325/large/Tether.png?1696501661","usd-coin":"https://coin-images.coingecko.com/coins/images/6319/large/USDC.png?1769615602","figure-heloc":"https://coin-images.coingecko.com/coins/images/68480/large/figure.png?1755863954","hyperliquid":"https://coin-images.coingecko.com/coins/images/50882/large/hyperliquid.jpg?1729431300","zcash":"https://coin-images.coingecko.com/coins/images/486/large/Brandmark-Yellow_%281%29.png?1785810558","monero":"https://coin-images.coingecko.com/coins/images/69/large/monero_logo.png?1696501460","leo-token":"https://coin-images.coingecko.com/coins/images/8418/large/leo-token.png?1696508607","usds":"https://coin-images.coingecko.com/coins/images/39926/large/usds.webp?1726666683","whitebit":"https://coin-images.coingecko.com/coins/images/27045/large/wbt_token.png?1696526096","ethena-usde":"https://coin-images.coingecko.com/coins/images/33613/large/usde.png?1733810059","dai":"https://coin-images.coingecko.com/coins/images/9956/large/Badge_Dai.png?1696509996","canton-network":"https://coin-images.coingecko.com/coins/images/70468/large/Canton-Ticker_%281%29.png?1762826299","tether-gold":"https://coin-images.coingecko.com/coins/images/10481/large/logo.png?1774627372","usd1-wlfi":"https://coin-images.coingecko.com/coins/images/54977/large/USD1_1000x1000_transparent.png?1749297002","ripple-usd":"https://coin-images.coingecko.com/coins/images/39651/large/RLUSD_200x200_%281%29.png?1727376633","global-dollar":"https://coin-images.coingecko.com/coins/images/51281/large/GDN_USDG_Token_200x200.png?1730484111","rain":"https://coin-images.coingecko.com/coins/images/69134/large/Rain_logo_1_.png?1762952191","paypal-usd":"https://coin-images.coingecko.com/coins/images/31212/large/PYUSD_Token_Logo_2x.png?1765987788","ondo-us-dollar-yield":"https://coin-images.coingecko.com/coins/images/31700/large/usdy_%281%29.png?1696530524","crypto-com-chain":"https://coin-images.coingecko.com/coins/images/7310/large/CRO.png?1794186148","quant-network":"https://coin-images.coingecko.com/coins/images/3370/large/5ZOu7brX_400x400.jpg?1696504070","hashnote-usyc":"https://coin-images.coingecko.com/coins/images/51054/large/Hashnote_SDYC_200x200.png?1730370965","spiko-amundi-overnight-swap-fund-eur":"https://coin-images.coingecko.com/coins/images/102172591/large/Fund_eurSAF0.png?1774104814","memecore":"https://coin-images.coingecko.com/coins/images/53247/large/square-bg-transparent.png?1752637478","okb":"https://coin-images.coingecko.com/coins/images/4463/large/WeChat_Image_20220118095654.png?1696505053","pax-gold":"https://coin-images.coingecko.com/coins/images/9519/large/asset-paxg.png?1785284785","falcon-finance":"https://coin-images.coingecko.com/coins/images/54558/large/ff_200_X_200.png?1740741076","ethena":"https://coin-images.coingecko.com/coins/images/36530/large/ethena.png?1711701436","blackrock-usd-institutional-digital-liquidity-fund":"https://coin-images.coingecko.com/coins/images/36291/large/blackrock.png?1711013223","aster-2":"https://coin-images.coingecko.com/coins/images/69040/large/_ASTER.png?1757326782","united-stables":"https://coin-images.coingecko.com/coins/images/71157/large/united-stables-logo.jpg?1766061640","ondo-finance":"https://coin-images.coingecko.com/coins/images/26580/large/ONDO.png?1696525656","pump-fun":"https://coin-images.coingecko.com/coins/images/67164/large/pump.jpg?1751949376","usdd":"https://coin-images.coingecko.com/coins/images/25380/large/UUSD.jpg?1696524513","internet-computer":"https://coin-images.coingecko.com/coins/images/14495/large/Internet_Computer_logo.png?1696514180","htx-dao":"https://coin-images.coingecko.com/coins/images/35491/large/Frame_1321318576.png?1708908626","morpho":"https://coin-images.coingecko.com/coins/images/29837/large/Morpho-token-icon.png?1726771230","sky":"https://coin-images.coingecko.com/coins/images/39925/large/sky.jpg?1724827980","mantle":"https://coin-images.coingecko.com/coins/images/30980/large/MNT_Token_Logo.png?1765516974","bfusd":"https://coin-images.coingecko.com/coins/images/68227/large/bfusd.png?1755132827","just":"https://coin-images.coingecko.com/coins/images/11095/large/JUST.jpg?1696511035","bitget-token":"https://coin-images.coingecko.com/coins/images/11610/large/Bitget_logo.png?1736925727","usdgo":"https://coin-images.coingecko.com/coins/images/102172077/large/USDGO_Primary_Icon.png?1789694084","bitway":"https://coin-images.coingecko.com/coins/images/71205/large/BTW_Token_200x200.png?1786291907","ethereum-classic":"https://coin-images.coingecko.com/coins/images/453/large/ethereum-classic-logo.png?1696501717","open-usd":"https://coin-images.coingecko.com/coins/images/102174264/large/open_standard.png?1782864430","kucoin-shares":"https://coin-images.coingecko.com/coins/images/1047/large/sa9z79.png?1696502152","venice-token":"https://coin-images.coingecko.com/coins/images/54023/large/VVV_Token_Transparent.png?1741856877","gatechain-token":"https://coin-images.coingecko.com/coins/images/8183/large/200X200.png?1735246724","polygon-ecosystem-token":"https://coin-images.coingecko.com/coins/images/32440/large/pol.png?1759114181","jupiter-exchange-solana":"https://coin-images.coingecko.com/coins/images/34188/large/jup.png?1704266489","midnight-3":"https://coin-images.coingecko.com/coins/images/71015/large/midnight.png?1765193080","kaspa":"https://coin-images.coingecko.com/coins/images/25751/large/kaspa-icon-exchanges.png?1696524837","pi-network":"https://coin-images.coingecko.com/coins/images/54342/large/pi_network.jpg?1739347576","lighter":"https://coin-images.coingecko.com/coins/images/71121/large/lighter.png?1765888098","algorand":"https://coin-images.coingecko.com/coins/images/4380/large/download.png?1696504978","gho":"https://coin-images.coingecko.com/coins/images/30663/large/gho-token-logo.png?1720517092","nexo":"https://coin-images.coingecko.com/coins/images/3695/large/CG-nexo-token-200x200_2x.png?1730414360","superstate-short-duration-us-government-securities-fund-ustb":"https://coin-images.coingecko.com/coins/images/35012/large/Invesco_icon_lg.png?1780816895","layerzero":"https://coin-images.coingecko.com/coins/images/28206/large/ftxG9_TJ_400x400.jpeg?1696527208","beldex":"https://coin-images.coingecko.com/coins/images/5111/large/Beldex.png?1696505631","pearl-2":"https://coin-images.coingecko.com/coins/images/102173580/large/pearl.png?1780324634","janus-henderson-anemoy-aaa-clo-fund":"https://coin-images.coingecko.com/coins/images/70446/large/jaaa.png?1762078666","filecoin":"https://coin-images.coingecko.com/coins/images/12817/large/filecoin.png?1696512609","pancakeswap-token":"https://coin-images.coingecko.com/coins/images/12632/large/pancakeswap-cake-logo_%281%29.png?1696512440","xdce-crowd-sale":"https://coin-images.coingecko.com/coins/images/2912/large/xdc-icon.png?1696503661","ether-fi":"https://coin-images.coingecko.com/coins/images/35958/large/etherfi.jpeg?1710254562","openeden-open-dollar":"https://coin-images.coingecko.com/coins/images/53750/large/USDO_LOGO-white.png?1737181887","blockstack":"https://coin-images.coingecko.com/coins/images/2069/large/Stacks_Logo_png.png?1709979332","euro-coin":"https://coin-images.coingecko.com/coins/images/26045/large/EURC.png?1769615705","dash":"https://coin-images.coingecko.com/coins/images/19/large/dash-logo.png?1696501423","true-usd":"https://coin-images.coingecko.com/coins/images/3449/large/tusd.png?1696504140","ylds":"https://coin-images.coingecko.com/coins/images/66486/large/YLDS.png?1772560579","pieverse":"https://coin-images.coingecko.com/coins/images/68773/large/pieverse.png?1756546685","eutbl":"https://coin-images.coingecko.com/coins/images/39657/large/EUTBL.png?1723517425","pyth-network":"https://coin-images.coingecko.com/coins/images/31924/large/pyth.png?1701245725","a7a5":"https://coin-images.coingecko.com/coins/images/66657/large/A7A5_200.png?1750163839","stable-2":"https://coin-images.coingecko.com/coins/images/69242/large/stable-logotype-framed-square-light.png?1762753913","bianrensheng":"https://coin-images.coingecko.com/coins/images/69848/large/%E5%B8%81%E5%AE%89%E4%BA%BA%E7%94%9F.png?1759839225","flare-networks":"https://coin-images.coingecko.com/coins/images/28624/large/FLR-icon200x200.png?1696527609","vechain":"https://coin-images.coingecko.com/coins/images/1167/large/VET.png?1742383283","hash-2":"https://coin-images.coingecko.com/coins/images/66154/large/Hastra_Icon.png?1748497203","re-protocol-reusd":"https://coin-images.coingecko.com/coins/images/66291/large/Points_Program_Group_91.png?1749676055","celestia":"https://coin-images.coingecko.com/coins/images/31967/large/tia.jpg?1696530772","curve-dao-token":"https://coin-images.coingecko.com/coins/images/12124/large/Curve.png?1696511967","pudgy-penguins":"https://coin-images.coingecko.com/coins/images/52622/large/PUDGY_PENGUINS_PENGU_PFP.png?1733809110","kinesis-gold":"https://coin-images.coingecko.com/coins/images/29788/large/kau-currency-ticker.png?1696528718","sofiusd":"https://coin-images.coingecko.com/coins/images/71688/large/CRY25-3266080_StableCoinLogo.png?1768922282","aero":"https://coin-images.coingecko.com/coins/images/102179737/large/aero-token.png?1792751076","falcon-finance-ff":"https://coin-images.coingecko.com/coins/images/69121/large/ff.png?1757573403","ousg":"https://coin-images.coingecko.com/coins/images/29023/large/OUSG.png?1696527993","bittorrent":"https://coin-images.coingecko.com/coins/images/22457/large/btt_logo.png?1696521780","kite-2":"https://coin-images.coingecko.com/coins/images/70426/large/KITE-ICON.png?1762328605","grass":"https://coin-images.coingecko.com/coins/images/40094/large/Grass.jpg?1725697048","bitcoin-cash-sv":"https://coin-images.coingecko.com/coins/images/6799/large/BSV.png?1696507128","spx6900":"https://coin-images.coingecko.com/coins/images/31401/large/centeredcoin_%281%29.png?1737048493","apxusd":"https://coin-images.coingecko.com/coins/images/102172243/large/apxUSD.png?1772448502","official-trump":"https://coin-images.coingecko.com/coins/images/53746/large/trump.png?1737171561","sun-token":"https://coin-images.coingecko.com/coins/images/12424/large/RSFOmQ.png?1696512245","derive":"https://coin-images.coingecko.com/coins/images/52889/large/Token_Logo.png?1734601695","first-digital-usd":"https://coin-images.coingecko.com/coins/images/31079/large/FDUSD_icon_black.png?1731097953","sei-network":"https://coin-images.coingecko.com/coins/images/28205/large/SEI_2x.png?1794394439","akedo":"https://coin-images.coingecko.com/coins/images/68410/large/akedo.png?1755678461","starknet":"https://coin-images.coingecko.com/coins/images/26433/large/starknet.png?1696525507","pendle":"https://coin-images.coingecko.com/coins/images/15069/large/Pendle_Logo_Normal-03.png?1696514728","unibase":"https://coin-images.coingecko.com/coins/images/69108/large/unibase.png?1757501820","ape-and-pepe":"https://coin-images.coingecko.com/coins/images/39614/large/APEPE_200.png?1723142351","safo":"https://coin-images.coingecko.com/coins/images/102172590/large/Fund_usdSAFO.png?1774104804","gnosis":"https://coin-images.coingecko.com/coins/images/662/large/logo_square_simple_300px.png?1696501854","tezos":"https://coin-images.coingecko.com/coins/images/976/large/Tezos-logo.png?1696502091","lido-dao":"https://coin-images.coingecko.com/coins/images/13573/large/Lido_DAO.png?1696513326","olympus":"https://coin-images.coingecko.com/coins/images/14483/large/token_OHM_%281%29.png?1696514169","plasma":"https://coin-images.coingecko.com/coins/images/66489/large/Plasma-symbol-green-1.png?1755142558","tradable-na-rent-financing-platform-sstn":"https://coin-images.coingecko.com/coins/images/66150/large/tradable.jpg?1748488921","bonk":"https://coin-images.coingecko.com/coins/images/28600/large/bonk.jpg?1696527587","frax":"https://coin-images.coingecko.com/coins/images/13422/large/LFRAX.png?1751911193","beam-2":"https://coin-images.coingecko.com/coins/images/32417/large/cgicon.png?1747892021","backpack":"https://coin-images.coingecko.com/coins/images/102171961/large/image_%285%29.png?1774269858","conflux-token":"https://coin-images.coingecko.com/coins/images/13079/large/3vuYMbjN.png?1696512867","usx":"https://coin-images.coingecko.com/coins/images/68429/large/Solstice_Icons_for_DEX_512x512_USX.png?1755718377","ozone-chain":"https://coin-images.coingecko.com/coins/images/31385/large/ozonechain-momogram-200x200.png?1696530201","cap-4":"https://coin-images.coingecko.com/coins/images/102174107/large/cap.jpg?1782391237","kaia":"https://coin-images.coingecko.com/coins/images/39901/large/KAIA.png?1724734368","decred":"https://coin-images.coingecko.com/coins/images/329/large/dcr.png?1762890696","apenft":"https://coin-images.coingecko.com/coins/images/15687/large/AINFT.png?1761099340","compound-governance-token":"https://coin-images.coingecko.com/coins/images/10775/large/COMP.png?1696510737","societe-generale-forge-eurcv":"https://coin-images.coingecko.com/coins/images/33415/large/eurcv_%281%29.png?1701752017","midas-fasanara-global-open":"https://coin-images.coingecko.com/coins/images/102174031/large/mglobal-Cm4yjVTI.png?1781967852","bnb48-club-token":"https://coin-images.coingecko.com/coins/images/13827/large/bnb48.png?1696513570","monad":"https://coin-images.coingecko.com/coins/images/38927/large/mon.png?1766029057","shuffle-2":"https://coin-images.coingecko.com/coins/images/35148/large/shuffle_token_200x200.png?1707552712","btse-token":"https://coin-images.coingecko.com/coins/images/10807/large/BTSE_logo_Square.jpeg?1696510765","the-graph":"https://coin-images.coingecko.com/coins/images/13397/large/Graph_Token.png?1696513159","floki":"https://coin-images.coingecko.com/coins/images/16746/large/PNG_image.png?1696516318","kamino":"https://coin-images.coingecko.com/coins/images/35801/large/Kamino_200x200.png?1767944671","arweave":"https://coin-images.coingecko.com/coins/images/4343/large/oRt6SiEN_400x400.jpg?1696504946","kinesis-silver":"https://coin-images.coingecko.com/coins/images/29789/large/kag-currency-ticker.png?1696528719","usa":"https://coin-images.coingecko.com/coins/images/71792/large/usat_logo_200x200.png?1769440161","zebec-network":"https://coin-images.coingecko.com/coins/images/37052/large/zbcn.jpeg?1713168241","thorchain":"https://coin-images.coingecko.com/coins/images/6595/large/THORChain_RUNE_Token.png?1782452363","spiko-us-t-bills-money-market-fund":"https://coin-images.coingecko.com/coins/images/39666/large/USTB.png?1723541269","ethereum-name-service":"https://coin-images.coingecko.com/coins/images/19785/large/ENS.jpg?1727872989","spacex-bstocks-tokenized-stock":"https://coin-images.coingecko.com/coins/images/102173888/large/bstocks_spacex.png?1781280362","geodnet":"https://coin-images.coingecko.com/coins/images/31608/large/Circular_White.png?1696530424","jasmycoin":"https://coin-images.coingecko.com/coins/images/13876/large/JASMY200x200.jpg?1696513620","tradable-apac-diversified-finance-provider-sstn":"https://coin-images.coingecko.com/coins/images/66798/large/tradable.jpg?1750576460","collector-crypt":"https://coin-images.coingecko.com/coins/images/68728/large/cards-logo.jpeg?1756534539","meteora":"https://coin-images.coingecko.com/coins/images/69110/large/meteora.png?1757517561","anvil":"https://coin-images.coingecko.com/coins/images/50825/large/anvil.png?1744709012","instadapp":"https://coin-images.coingecko.com/coins/images/14688/large/Frame_1686566116_%281%29_%281%29.png?1784708239","iota":"https://coin-images.coingecko.com/coins/images/692/large/IOTA_Thumbnail_%281%29.png?1743772896","usdai":"https://coin-images.coingecko.com/coins/images/55857/large/USDai_Token_Full_Glyph.png?1755229050","nvidia-bstocks":"https://coin-images.coingecko.com/coins/images/102173743/large/nvidia-tokenized-bStocks-nvdab.png?1781196662","jito-governance-token":"https://coin-images.coingecko.com/coins/images/33228/large/jto.png?1701137022","akash-network":"https://coin-images.coingecko.com/coins/images/12785/large/akash-logo.png?1696512580","basic-attention-token":"https://coin-images.coingecko.com/coins/images/677/large/basic-attention-token.png?1696501867","trust-wallet-token":"https://coin-images.coingecko.com/coins/images/11085/large/Trust.png?1696511026","agora-dollar":"https://coin-images.coingecko.com/coins/images/39284/large/AUSD_1024px.png?1764684132","gusd":"https://coin-images.coingecko.com/coins/images/68725/large/gusd-logo.jpeg?1757681286","zama":"https://coin-images.coingecko.com/coins/images/70921/large/zama.png?1764591992","convex-finance":"https://coin-images.coingecko.com/coins/images/15585/large/convex.png?1696515221","gmt-token":"https://coin-images.coingecko.com/coins/images/15662/large/GoMining_Logo.webp?1769225542","eigenlayer":"https://coin-images.coingecko.com/coins/images/37441/large/eigencloud.jpg?1751003565","dogwifcoin":"https://coin-images.coingecko.com/coins/images/33566/large/dogwifhat.jpg?1702499428","sonic-3":"https://coin-images.coingecko.com/coins/images/38108/large/200x200_Sonic_Logo.png?1734679256","apyusd":"https://coin-images.coingecko.com/coins/images/102172527/large/apyUSD.png?1773763322","origintrail":"https://coin-images.coingecko.com/coins/images/1877/large/TRAC.jpg?1696502873","bedrock-token":"https://coin-images.coingecko.com/coins/images/54908/large/BR_200px.png?1742453499","theta-token":"https://coin-images.coingecko.com/coins/images/2538/large/theta-token-logo.png?1696503349","crvusd":"https://coin-images.coingecko.com/coins/images/30118/large/crvusd.jpg?1746670973","tradable-latam-fintech-sstn":"https://coin-images.coingecko.com/coins/images/66796/large/tradable.jpg?1750576421","quack-ai":"https://coin-images.coingecko.com/coins/images/68793/large/quack_ai.png?1756615808","cash-4":"https://coin-images.coingecko.com/coins/images/69679/large/cash.jpg?1759283906","circle-internet-group-bstock":"https://coin-images.coingecko.com/coins/images/102173742/large/circle-internet-group-tokenized-bStocks-crclb.png?1781196448","coco-2":"https://coin-images.coingecko.com/coins/images/71124/large/%E6%9C%AA%E5%91%BD%E5%90%8D%E7%9A%84%E8%AE%BE%E8%AE%A1_%2821%29.png?1765893957","3jane-usd3":"https://coin-images.coingecko.com/coins/images/102176550/large/20.png?1788098498","mx-token":"https://coin-images.coingecko.com/coins/images/8545/large/mexc.jpg?1747142259","swissborg":"https://coin-images.coingecko.com/coins/images/2117/large/YJUrRy7r_400x400.png?1696503083","jpysc":"https://coin-images.coingecko.com/coins/images/102174247/large/jpysc_200.png?1782808870","axie-infinity":"https://coin-images.coingecko.com/coins/images/13029/large/axie_infinity_logo.png?1696512817","bc-token":"https://coin-images.coingecko.com/coins/images/53197/large/Graphic_Only-200black.png?1746867614","decentraland":"https://coin-images.coingecko.com/coins/images/878/large/decentraland-mana.png?1696502010","celium":"https://coin-images.coingecko.com/coins/images/66328/large/lium_Icon_FullColor_500x500.png?1766792920","vision-3":"https://coin-images.coingecko.com/coins/images/67399/large/Logo-Vision-Symbol-BG-Green.png?1752676915","syrup":"https://coin-images.coingecko.com/coins/images/51232/large/_SYRUP.png?1790835983","immutable-x":"https://coin-images.coingecko.com/coins/images/17233/large/immutableX-symbol-BLK-RGB.png?1696516787","maker":"https://coin-images.coingecko.com/coins/images/1364/large/Mark_Maker.png?1696502423","dydx-chain":"https://coin-images.coingecko.com/coins/images/32594/large/dydx.png?1698673495","havven":"https://coin-images.coingecko.com/coins/images/3406/large/SNX.png?1696504103","1inch":"https://coin-images.coingecko.com/coins/images/13469/large/0x111111111117dc0aa78b770fa6a738034120c302_0x2b2c127f11a6604d4319c936334506b86c339a3773b6f2731db0ed4a4fb7fb72.jpg?1787890016","zilliqa":"https://coin-images.coingecko.com/coins/images/2687/large/Zilliqa-logo.png?1696503475","elrond-erd-2":"https://coin-images.coingecko.com/coins/images/12335/large/egld-token-logo.png?1696512162","mina-protocol":"https://coin-images.coingecko.com/coins/images/15628/large/JM4_vQ34_400x400.png?1696515261","oasis-network":"https://coin-images.coingecko.com/coins/images/13162/large/200x200_%28Rounded%29.png?1743579893","chiliz":"https://coin-images.coingecko.com/coins/images/8834/large/CHZ_Token_updated.png?1696508986","enjincoin":"https://coin-images.coingecko.com/coins/images/1102/large/Symbol_Only_-_Purple.png?1709725966","sushi":"https://coin-images.coingecko.com/coins/images/12271/large/512x512_Logo_no_chop.png?1696512101","yearn-finance":"https://coin-images.coingecko.com/coins/images/11849/large/yearn.jpg?1696511720","amp-token":"https://coin-images.coingecko.com/coins/images/12409/large/amp-200x200.png?1696512231","casper-network":"https://coin-images.coingecko.com/coins/images/15279/large/Casper_Monogram_Favicon_White_on_Red_Circle_RGB_200px.png?1749832573","loopring":"https://coin-images.coingecko.com/coins/images/913/large/LRC.png?1696502034","ankr":"https://coin-images.coingecko.com/coins/images/4324/large/Ankr_Blue_Symbol.png?1754623142","celo":"https://coin-images.coingecko.com/coins/images/11090/large/InjXBNx9_400x400.jpg?1696511031","blur":"https://coin-images.coingecko.com/coins/images/28453/large/blur.png?1696527448","gmx":"https://coin-images.coingecko.com/coins/images/18323/large/arbit.png?1696517814","woo-network":"https://coin-images.coingecko.com/coins/images/12921/large/WOO_token_transparent_200x200.png?1792544663","qtum":"https://coin-images.coingecko.com/coins/images/684/large/Qtum_Logo_blue_CG.png?1696501874","kyber-network-crystal":"https://coin-images.coingecko.com/coins/images/14899/large/RwdVsGcw_400x400.jpg?1696514562","osmosis":"https://coin-images.coingecko.com/coins/images/16724/large/osmo.png?1696516298","ecash":"https://coin-images.coingecko.com/coins/images/16646/large/Logo_final-22.png?1696516207","gala":"https://coin-images.coingecko.com/coins/images/12493/large/GALA_token_image_-_200PNG.png?1709725869","arkham":"https://coin-images.coingecko.com/coins/images/30929/large/Arkham_Logo_CG.png?1696529771","notcoin":"https://coin-images.coingecko.com/coins/images/33453/large/rFmThDiD_400x400.jpg?1701876350","turbo":"https://coin-images.coingecko.com/coins/images/30117/large/TurboMark-QL_200.png?1708079597","popcat":"https://coin-images.coingecko.com/coins/images/33760/large/image.jpg?1702964227","wax":"https://coin-images.coingecko.com/coins/images/1372/large/WAX_Coin_Tickers_P_512px.png?1696502430","coti":"https://coin-images.coingecko.com/coins/images/2962/large/Coti.png?1696503705","audius":"https://coin-images.coingecko.com/coins/images/12913/large/audio-token-asset_2x.png?1747243328","balancer":"https://coin-images.coingecko.com/coins/images/11683/large/Balancer.png?1696511572","band-protocol":"https://coin-images.coingecko.com/coins/images/9545/large/Band_Token.png?1754368504","api3":"https://coin-images.coingecko.com/coins/images/13256/large/Api3-Token.png?1742439807","skale":"https://coin-images.coingecko.com/coins/images/13245/large/SKALE_token_300x300.png?1696513021","storj":"https://coin-images.coingecko.com/coins/images/949/large/storj.png?1696502065","numeraire":"https://coin-images.coingecko.com/coins/images/752/large/numeraire.png?1696501906","iexec-rlc":"https://coin-images.coingecko.com/coins/images/646/large/pL1VuXm.png?1696501840","cartesi":"https://coin-images.coingecko.com/coins/images/11038/large/Cartesi_Logo.png?1696510982","dent":"https://coin-images.coingecko.com/coins/images/1152/large/DENT_Token.png?1718837065","civic":"https://coin-images.coingecko.com/coins/images/788/large/civic-icon-black-padding.png?1750494984","iotex":"https://coin-images.coingecko.com/coins/images/3334/large/20250731-171811.png?1754021073","harmony":"https://coin-images.coingecko.com/coins/images/4344/large/Y88JAze.png?1696504947","ravencoin":"https://coin-images.coingecko.com/coins/images/3412/large/ravencoin.png?1696504108","siacoin":"https://coin-images.coingecko.com/coins/images/289/large/shard_transparent_200.png?1752867579","0x":"https://coin-images.coingecko.com/coins/images/863/large/0x.png?1696501996","zencash":"https://coin-images.coingecko.com/coins/images/691/large/Horizen2.0-logo_icon-on-yellow_%281%29.png?1751696763","komodo":"https://coin-images.coingecko.com/coins/images/611/large/Icon-Light-500.png?1700052011","icon":"https://coin-images.coingecko.com/coins/images/1060/large/ICON-symbol-coingecko_latest.png?1706638336","ong":"https://coin-images.coingecko.com/coins/images/5716/large/ONG_logo.png?1696506172","ontology":"https://coin-images.coingecko.com/coins/images/3447/large/ONT.png?1696504138","helium":"https://coin-images.coingecko.com/coins/images/4284/large/helium_logo_use.png?1748092589","chia":"https://coin-images.coingecko.com/coins/images/15174/large/zV5K5y9f_400x400.png?1696514829","nano":"https://coin-images.coingecko.com/coins/images/756/large/nano.png?1696501910","pha":"https://coin-images.coingecko.com/coins/images/12451/large/phala.png?1696512270","celer-network":"https://coin-images.coingecko.com/coins/images/4379/large/Celr.png?1696504978","zelcash":"https://coin-images.coingecko.com/coins/images/5163/large/Flux_symbol_blue-white.png?1696505679","kadena":"https://coin-images.coingecko.com/coins/images/3693/large/4uC_GVak_400x400.png?1765311205"});
function assetLogo(a,options={}){
 const fallback=esc(a.icon||(a.short||a.name||'?').trim().charAt(0));
 if(a.group==='forex')return forexPairLogo(a);
 if(a.group==='markets')return marketLogo(a);
 if(a.group==='bigtech')return bigTechLogo(a);
 if(a.group==='commodities')return commodityLogo(a);
 if(a.group!=='crypto')return '<span class="asset-logo asset-'+esc(a.id)+'">'+fallback+'</span>';
 const q=quote(a.id),catalogLogo=coinLogoUrl(CRYPTO_CATALOG_LOGOS[a.coingeckoId]),verifiedLogo=catalogLogo||coinLogoUrl(q&&q.logo);
 // Prefer the identity-matched CoinGecko image from the market feed. If absent,
 // request a symbol-based open icon set and retain initials when unavailable.
 // Symbol icons are a visual fallback only, never evidence of token identity.
 const ticker=String(a.symbol||'').replace(/-USD$/i,'').toLowerCase();
 const fallbackLogo=/^[a-z0-9]{2,15}$/.test(ticker)?
  'https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/128/color/'+encodeURIComponent(ticker)+'.png':'';
 const logo=verifiedLogo||fallbackLogo;
 const alternateLogo=verifiedLogo&&verifiedLogo.includes('coin-images.coingecko.com')?verifiedLogo.replace('coin-images.coingecko.com','assets.coingecko.com'):'';
 return '<span class="asset-logo crypto-logo asset-'+esc(a.id)+'" aria-hidden="true">'+
  '<span class="crypto-logo-fallback">'+fallback+'</span>'+
  (logo?'<img class="crypto-logo-image" src="'+esc(logo)+'"'+(alternateLogo?' data-logo-alternate="'+esc(alternateLogo)+'"':'')+' alt="" loading="'+(options.eager?'eager':'lazy')+'" decoding="async" referrerpolicy="no-referrer">':'')+'</span>';
}
function sidePanel(group){
 const crypto=group.group==='crypto';
 const visible=crypto&&!state.cryptoExpanded?group.ids.slice(0,8):group.ids;
 const count=group.ids.length;
 return '<section class="market-panel panel'+(crypto?' crypto-market-panel':'')+'"><div class="section-topline"><h3>'+sym('globe')+' '+esc(group.title)+(crypto?'<span class="crypto-counter">'+count+'</span>':'')+'<span class="market-feed-pill" data-market-group="'+group.group+'">'+marketGroupStatus(group.group)+'</span>'+'</h3><button type="button" class="text-action" data-page="markets" data-category="'+group.group+'">View All</button></div>'+
 '<div class="instrument-rows">'+visible.map(id=>{
 const a=ASSET_BY_ID[id],q=quote(id);
 const cryptoAlertRow=crypto&&a?.group==='crypto';
 return '<button type="button" class="instrument-row"'+
  ' data-asset="'+id+'" aria-label="Apri '+esc(a.name)+'">'+assetLogo(a)+
  '<span class="asset-label">'+esc(a.name)+'</span>'+
  '<span class="asset-price '+quotePriceClass(id)+(cryptoAlertRow&&cryptoBoundaryFor(id)?' crypto-threshold-flash':'')+'">'+assetValue(a)+'</span><span class="asset-change '+classArrow(id)+'">'+pct(q&&q.change)+'</span></button>';
 }).join('')+'</div>'+
 (crypto?'<button type="button" class="crypto-expand-btn" data-crypto-expand="1" aria-expanded="'+String(state.cryptoExpanded)+'">'+(state.cryptoExpanded?'− Mostra meno':'＋ Mostra altre '+(count-visible.length)+' crypto')+'</button>':'')+'</section>';
}
function middleEastPhotoChart(){
 const q=quote('tadawul');
 const historic=!!(q&&(
  (Array.isArray(q.candles)&&q.candles.filter(row=>row&&num(Number(row.c))).length>=2)||
  (Array.isArray(q.history)&&q.history.filter(v=>num(Number(v))).length>=2)
 ));
 const sessionChange=!!(q&&num(q.value)&&num(q.change)&&q.change>-99.9);
 const subtitle=historic?'TASI · andamento delle sedute':sessionChange?'TASI · ultima variazione':'TASI · storico non disponibile';
 return '<span class="middle-east-spark" role="img" aria-label="Grafico Tadawul All Share, '+esc(subtitle)+'">'+
  sparkLine('tadawul',120,34)+'<small>'+subtitle+'</small></span>';
}
function photoCard(r){
 const lead=ASSET_BY_ID[r.lead],q=quote(r.lead);
 const spark=r.id==='middle-east'?middleEastPhotoChart():sparkLine(r.lead,120,32);
 return '<button type="button" class="photo-card" data-region="'+r.id+'" data-trend="'+trend(q&&q.change)+'" data-id="'+r.id+'" aria-label="Apri '+esc(r.name)+'">'+
 '<span class="photo-cover" aria-hidden="true"></span><span class="photo-card-body"><span class="photo-card-title">'+esc(r.name)+'</span>'+
 '<span class="photo-card-metrics"><strong class="'+quotePriceClass(r.lead)+'">'+meanPrice(r)+'</strong><span class="change '+trendClass(change(r.lead))+'">'+pct(change(r.lead))+'</span></span>'+spark+'</span></button>';
}

/* Live market feed: streaming Binance Spot USDT quotes when available.
   Non-crypto indices, futures and FX remain provider-delayed snapshot quotes. */
const STREAM_PAIRS={
 btc:'btcusdt',eth:'ethusdt',sol:'solusdt',xrp:'xrpusdt',bnb:'bnbusdt',doge:'dogeusdt',
 inj:'injusdt',ada:'adausdt',avax:'avaxusdt',link:'linkusdt',dot:'dotusdt',
 trx:'trxusdt',ton:'tonusdt',sui:'suiusdt',ltc:'ltcusdt',bch:'bchusdt',
 xlm:'xlmusdt',hbar:'hbarusdt',near:'nearusdt',apt:'aptusdt',atom:'atomusdt',
 uni:'uniusdt',aave:'aaveusdt',arb:'arbusdt',op:'opusdt',shib:'shibusdt',
 pepe:'pepeusdt',render:'renderusdt',ray:'rayusdt',lunc:'luncusdt',
 vra:'vrausdt',wlfi:'wlfiusdt',hot:'hotusdt',
 ksm:'ksmusdt',wld:'wldusdt',fet:'fetusdt',virtual:'virtualusdt',tao:'taousdt',luna:'lunausdt'
};
const STREAM_IDS=Object.fromEntries(Object.entries(STREAM_PAIRS).map(([id,pair])=>[pair.toUpperCase(),id]));
const STREAM_OVERLAY=new Map();
const streamStatus={socket:null,connected:false,seen:new Set(),last:0,openedAt:0,attempt:0,retryTimer:null,flushTimer:null,dirty:new Set(),endpointIndex:0};
const cryptoRestStatus={last:0,busy:false,retryAt:0,failures:0};
function liveConnected(){return streamStatus.connected&&Date.now()-streamStatus.last<25000;}
function liveLabel(){
 const active=liveConnected(),count=[...streamStatus.seen].filter(id=>STREAM_OVERLAY.has(id)&&Date.now()-STREAM_OVERLAY.get(id).received<25000).length;
 return active?'● LIVE crypto: '+count+' coppie Binance Spot (USDT)':'○ Crypto: '+(streamStatus.connected?'in attesa dei tick':'connessione / riconnessione');
}
function snapshotAgeMinutes(){
 const t=Date.parse(state.feedTime||'');
 return Number.isFinite(t)?Math.max(0,Math.round((Date.now()-t)/60000)):null;
}

function marketGroupFacts(group){
 const now=Date.now(),all=ASSETS.filter(a=>(a.sector==='tech'?'tech':a.group)===group);
 const rows=all.map(a=>quote(a.id)).filter(q=>q&&num(q.value)&&q.value>0);
 const times=rows.map(q=>Date.parse(q.time||'')).filter(Number.isFinite);
 const latest=times.length?Math.max(...times):null;
 const connected=group==='crypto'?liveConnected():group==='forex'?fxConnected():false;
 const live=connected?rows.filter(q=>q.live===true&&Number.isFinite(q.received)&&
  now-q.received>=0&&now-q.received<(group==='crypto'?25000:45000)).length:0;
 const polled=rows.filter(q=>q.polled===true&&Number.isFinite(q.received)&&
  now-q.received>=0&&now-q.received<45000).length;
 const recent=rows.filter(q=>{const t=Date.parse(q.time||'');return Number.isFinite(t)&&now-t>=0&&now-t<=20*60000}).length;
 return {total:all.length,available:rows.length,live,polled,recent,latest,
  age:latest===null?null:Math.max(0,Math.round((now-latest)/60000))};
}
function marketGroupStatus(group,f=marketGroupFacts(group)){
 const age=snapshotAgeMinutes();
 if(f.live>0){
  const venue=group==='crypto'?'Binance Spot':'Forex MT5';
  return '● LIVE '+venue+' '+f.live+'/'+f.total+(f.available>f.live?' · altre quotazioni differite':'');
 }
 if(group==='crypto'&&f.polled>0)
  return '↻ Binance REST ~15 s · '+f.polled+'/'+f.total+' · non streaming';
 if(!f.available)return '◌ Dati non disponibili · 0/'+f.total;
 if(f.age!==null&&f.age>20)
  return '◌ Ultima quotazione '+localeDate(new Date(f.latest).toISOString(),{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+
   ' · '+f.available+'/'+f.total;
 if(state.feedError||age===null||age>18)
  return '⚠ Feed non recente · '+f.recent+'/'+f.total+' quotazioni recenti';
 return '↻ Feed ~5 min · '+f.recent+'/'+f.total+' quotazioni recenti · possibili ritardi';
}
function marketGroupLive(group,facts){return (facts||marketGroupFacts(group)).live>0}
function marketStatusStrip(){
 const groups=[['markets','Indici'],['tech','Tech'],['bigtech','Big Tech'],['forex','Forex'],['commodities','Commodities'],['crypto','Crypto']];
 return '<div class="market-live-strip" aria-label="Aggiornamento automatico dei mercati">'+
 groups.map(([key,name])=>{
  const facts=marketGroupFacts(key);
  return '<span class="market-data-pill'+(marketGroupLive(key,facts)?' live':'')+'" data-market-group="'+key+'"><strong>'+name+'</strong><small>'+marketGroupStatus(key,facts)+'</small></span>';
 }).join('')+
 '</div>';
}
function feedSummaryLabel(){
 const stamp=state.feedTime?localeDate(state.feedTime,{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'n.d.';
 const minutes=snapshotAgeMinutes();
 const label=state.feedError?'Connessione al feed non riuscita':
  minutes===null||minutes>18?'Feed non recente':'Controllo automatico attivo';
 return label+' · '+dataCount()+'/'+ASSETS.length+' prezzi · Feed '+stamp;
}
function updateLiveBadges(){
 document.querySelectorAll('[data-market-group]').forEach(n=>{
  const group=n.dataset.marketGroup;
  if(!group)return;
  const facts=marketGroupFacts(group),live=facts.live>0,age=snapshotAgeMinutes();
  const status=marketGroupStatus(group,facts),body=n.querySelector('small');
  if(body){if(body.textContent!==status)body.textContent=status}
  else if(n.textContent!==status)n.textContent=status;
  n.classList.toggle('live',live);
  n.classList.toggle('stale',!live&&
   (state.feedError||age===null||age>18||(facts.age!==null&&facts.age>20)));
  n.title='Fonte: '+(group==='crypto'?'Binance Spot/USDT e CoinGecko':group==='forex'?'Broker MT5 e Yahoo Finance':'Yahoo Finance')+
   '. Gli orari e i ritardi dipendono dalla fonte e dalle sessioni di mercato.';
 });
 document.querySelectorAll('.crypto-stream-status').forEach(n=>{
  n.textContent=liveLabel();n.classList.toggle('live-online',liveConnected());
 });
 document.querySelectorAll('.live-stream-note').forEach(n=>{
  n.textContent=(liveConnected()?'Crypto Binance WebSocket LIVE':Date.now()-cryptoRestStatus.last<45000?'Crypto Binance REST ~15 s':'Crypto CoinGecko · feed ~5 min')+
    ' · '+(fxConnected()?'Forex MT5 LIVE':'Forex Yahoo · feed ~5 min')+
    ' · Indici, Tech, Big Tech e materie prime: Yahoo Finance ~5 min, quotazioni anche ritardate.';
 });
 document.querySelectorAll('.feed-summary-text').forEach(n=>n.textContent=feedSummaryLabel());
 document.querySelectorAll('.data-status').forEach(n=>n.classList.toggle('error',state.feedError));
 if(state.page==='priceboard')window.VertexPriceBoard?.paint();
 if(state.page==='global'||state.page==='marketforce')patchMarketForce();
}

function setMovementClass(element,value){
 if(!element)return;
 const target=trendClass(value);
 if(element.classList.contains(target))return;
 element.classList.remove('color-up','color-down','color-flat','color-unknown');
 element.classList.add(target);
}
function patchRegions(){
 if(state.page!=='global'&&(state.page!=='workspace'||!workspaceShown('global')))return;
 for(const r of REGIONS){
  const avg=meanRegion(r),lead=ASSET_BY_ID[r.lead],leadQuote=quote(r.lead);
  const hint=regionLastQuoteLabel(r);
  document.querySelectorAll('#pageContainer .region-list-item[data-region="'+r.id+'"]').forEach(el=>{
   el.dataset.trend=trend(avg);
   el.title=hint;
   const d=el.querySelector('.region-change'),i=el.querySelector('.region-glyph');
   if(d){d.textContent=pct(avg);setMovementClass(d,avg)}
   setMovementClass(i,avg);
  });
  document.querySelectorAll('#worldMap .map-callout[data-region="'+r.id+'"]').forEach(el=>{
   el.dataset.trend=trend(avg);el.title=hint;
   el.setAttribute('aria-label','Apri '+r.italian+'. '+hint);
   const v=el.querySelector('span');if(v)v.textContent=pct(avg);
  });
  document.querySelectorAll('#worldMap .map-pin[data-region="'+r.id+'"]').forEach(el=>{el.dataset.trend=trend(avg);el.title=hint;el.setAttribute('aria-label',r.italian+': '+pct(avg)+'. '+hint)});
  document.querySelectorAll('#pageContainer .photo-card[data-region="'+r.id+'"]').forEach(el=>{
   el.dataset.trend=trend(change(r.lead));
   const v=el.querySelector('.photo-card-metrics strong'),p=el.querySelector('.photo-card-metrics .change');
   if(v&&lead){v.textContent=assetValue(lead);setQuotePriceMovement(v,r.lead)};
   if(p){p.textContent=pct(leadQuote&&leadQuote.change);setMovementClass(p,leadQuote&&leadQuote.change)}
   // Update the SVG when the daily series arrives after the card was rendered.
   if(r.id==='middle-east'){
    const chart=el.querySelector('.middle-east-spark');
    if(chart)chart.outerHTML=middleEastPhotoChart();
   }
  });
 }
}
function patchPortfolio(){
 if(state.page!=='portfolio')return;
 const totals=portfolioTotals(),stats=document.querySelectorAll('#pageContainer .portfolio-summary .summary-card strong');
 if(stats[0])stats[0].textContent=totals.priced?portfolioUsd(totals.value):'—';
 if(stats[1])stats[1].textContent=totals.costed?portfolioUsd(totals.invested):'—';
 if(stats[2]){
  stats[2].textContent=totals.pnlCount?portfolioUsd(totals.pnl):'—';
  setMovementClass(stats[2],totals.pnlCount?totals.pnl:NaN);
 }
 if(stats[3])stats[3].textContent=String(totals.count);
 const cards=document.querySelectorAll('#pageContainer .portfolio-summary .summary-card');
 const coverage=cards[0]?.querySelector('.micro-note');
 if(coverage)coverage.textContent=totals.priced+'/'+(totals.count-totals.invalid)+' con prezzo disponibile';
 const costNote=cards[1]?.querySelector('.micro-note');
 if(costNote)costNote.textContent=totals.costed+' posizioni con importo investito';
 const pnlNote=cards[2]?.querySelector('.micro-note');
 if(pnlNote)pnlNote.textContent=totals.pnlCount+' con prezzo e costo disponibili';
 const positionsNote=cards[3]?.querySelector('.micro-note');
 if(positionsNote)positionsNote.textContent=totals.priced+' valutate'+
  (totals.missing?' · '+totals.missing+' senza prezzo':'')+
  (totals.invalid?' · '+totals.invalid+' da correggere':'');
 state.holdings.map(portfolioRow).forEach(r=>{
  const row=document.querySelector('#pageContainer tr[data-portfolio-row="'+r.index+'"]');
  if(!row)return;
  const price=row.querySelector('[data-portfolio-price]'),
        value=row.querySelector('[data-portfolio-value]'),
        pnl=row.querySelector('[data-portfolio-pnl]');
  if(price)price.innerHTML=portfolioUnitUsd(r.hasPrice?r.price:NaN)+
   '<small class="portfolio-quote-status">'+esc(r.source)+(r.source==='Manuale'?' · non live':'')+'</small>';
  if(value)value.textContent=portfolioUsd(r.value);
  if(pnl){
   pnl.textContent=portfolioUsd(r.pnl);
   setMovementClass(pnl,r.pnl!==null?r.pnl:NaN);
  }
 });
 patchPortfolioScenario();
 if(!document.hidden)void loadPortfolioScenarioHistory();
}
function patchSummary(){
 if(state.page!=='home'&&state.page!=='analytics')return;
 const c=countMarketMood(),stats=document.querySelectorAll('#pageContainer .summary-grid .summary-card strong');
 if(state.page==='home'){
  if(stats[0])stats[0].textContent=dataCount()+'/'+ASSETS.length;
  if(stats[1])stats[1].textContent=String(c.up);
  if(stats[2])stats[2].textContent=String(c.down);
 }else{
  if(stats[0])stats[0].textContent=String(c.up);
  if(stats[1])stats[1].textContent=String(c.down);
  if(stats[2])stats[2].textContent=String(c.flat);
  if(stats[3])stats[3].textContent=c.total+'/'+ASSETS.length;
 }
}
function updatePriceDom(){
 const ids=[...streamStatus.dirty];streamStatus.dirty.clear();
 if(document.hidden)return;
 // Sparse ticks target only their price cards; bulk feed changes use
 // one traversal. Avoid walking all 288+ cards on every streaming tick.
 const dirty=new Set(ids),nodesById=new Map();
 const addNode=(id,el)=>{
  if(!nodesById.has(id))nodesById.set(id,[]);
  nodesById.get(id).push(el);
 };
 if(ids.length<=24){
  for(const id of ids){
   const escaped=typeof CSS!=='undefined'&&CSS.escape?CSS.escape(id):
    id.replace(/[^a-z0-9_-]/gi,'');
   if(!escaped)continue;
   document.querySelectorAll('#pageContainer [data-asset="'+escaped+'"]')
    .forEach(el=>addNode(id,el));
  }
 }else if(ids.length){
  document.querySelectorAll('#pageContainer [data-asset]').forEach(el=>{
   const id=el.dataset.asset;
   if(dirty.has(id))addNode(id,el);
  });
 }
 for(const id of ids){
  const a=ASSET_BY_ID[id],q=quote(id);
  if(!a||!q)continue;
  const shownPrice=assetValue(a),shownChange=pct(q.change),shownStatus=instrumentQuoteStatus(id);
  for(const el of nodesById.get(id)||[]){
   const price=el.querySelector('.asset-price,.mini-price,.tech-asset-value');
   const delta=el.querySelector('.asset-change,.mini-change,.tech-asset-change');
   if(price){
    if(price.textContent!==shownPrice)price.textContent=shownPrice;
    setQuotePriceMovement(price,id);
   }
   if(delta){
    if(delta.textContent!==shownChange)delta.textContent=shownChange;
    setMovementClass(delta,q.change);
   }
   if(el.matches('tr[data-asset]')){
    const cells=el.querySelectorAll('td');
    if(cells.length>=3){
     // Preserve the Watchlist's selected-font spans across every live tick.
     const priceTarget=cells[1].querySelector('.watchlist-price-number')||cells[1];
     const changeTarget=cells[2].querySelector('.watchlist-change-number')||cells[2];
     if(priceTarget.textContent!==shownPrice)priceTarget.textContent=shownPrice;
     setQuotePriceMovement(cells[1],id);
     if(changeTarget.textContent!==shownChange)changeTarget.textContent=shownChange;
     setMovementClass(cells[2],q.change);
     // Preserve the selected typeface after every WebSocket/REST price tick.
     syncVertexPriceTypography(el);
    }
   }
   if(el.hasAttribute('data-trend')){
    const current=trend(q.change);
    if(el.dataset.trend!==current)el.dataset.trend=current;
   }
   const asof=el.querySelector('.market-quote-asof');
   if(asof&&asof.textContent!==shownStatus)asof.textContent=shownStatus;
   if(el.classList.contains('market-chart-card')&&el.title!==shownStatus)
    el.title=shownStatus;
  }
  // Keep an open search suggestion in sync with each received price.
  const searchMenu=$('#searchMenu');
  if(searchMenu&&!searchMenu.hidden){
   for(const button of searchMenu.querySelectorAll('button[data-asset]')){
    if(button.dataset.asset!==id)continue;
    const priceNode=button.lastElementChild;
    if(priceNode){
     if(priceNode.textContent!==shownPrice)priceNode.textContent=shownPrice;
     setQuotePriceMovement(priceNode,id);
    }
   }
  }
  if(state.dialogId===id){
   const p=document.querySelector('#dialogBody .dialog-stats strong');
   const c=document.querySelector('#dialogBody .dialog-stats .change');
   const m=document.querySelector('#dialogBody .dialog-meta');
   if(p){
    if(p.textContent!==shownPrice)p.textContent=shownPrice;
    setQuotePriceMovement(p,id);
   }
   if(c){
    if(c.textContent!==shownChange)c.textContent=shownChange;
    setMovementClass(c,q.change);
   }
   const metadata=instrumentQuoteStatus(id);
   if(m&&m.textContent!==metadata)m.textContent=metadata;
   updateChartLiveQuoteStatus();
   scheduleDetailChartDraw();
  }
 }
 if(ids.length){
  if(state.page==='workspace'){
   for(const name of ['summary','portfolio','analytics']){
    if(!workspaceShown(name))continue;
    const slot=document.querySelector('[data-ws-content="'+name+'"]');
    if(slot)slot.innerHTML=workspaceWidgetBody(name);
   }
  }
  if(ids.some(id=>REGIONAL_ASSET_IDS.has(id)))patchRegions();
  patchPortfolio();
  patchSummary();
  evaluateCryptoAlerts();
  if(ids.some(id=>ASSET_BY_ID[id]?.group==='crypto'))paintCryptoPriceHighlights();
 }
 updateLiveBadges();
}
/* A live badge must expire when its underlying tick stops. Refresh visible
   instrument labels without downloading or fabricating replacement quotes. */
function refreshVisibleQuoteFreshness(){
 if(document.hidden)return;
 document.querySelectorAll('#pageContainer [data-asset]').forEach(node=>{
  const id=node.dataset.asset;
  if(!ASSET_BY_ID[id])return;
  const status=instrumentQuoteStatus(id);
  const asof=node.querySelector('.market-quote-asof');
  if(asof&&asof.textContent!==status)asof.textContent=status;
  if(node.classList.contains('market-chart-card')&&node.title!==status)
   node.title=status;
 });
 if(state.dialogId){
  const meta=document.querySelector('#dialogBody .dialog-meta');
  const status=detailVerifiedPriceStatus(state.dialogId);
  if(meta&&meta.textContent!==status)meta.textContent=status;
  syncDetailVerifiedPrice();
 }
 updateLiveBadges();
}
function scheduleLivePaint(){
 if(streamStatus.flushTimer)return;
 streamStatus.flushTimer=window.setTimeout(()=>{
  streamStatus.flushTimer=null;
  if(!document.hidden)updatePriceDom();
 },900);
}
function applyLiveTick(d){
 const id=STREAM_IDS[d&&d.s],close=Number(d&&d.c),open=Number(d&&d.o);
 if(!id||!Number.isFinite(close)||close<=0)return;
 const eventMs=Number(d.E),timeMs=Number.isFinite(eventMs)&&eventMs>1000000000000?eventMs:Date.now();
 const change24h=Number.isFinite(open)&&open>0?(close/open-1)*100:null;
 const fresh={value:close,change:change24h,currency:'USDT',source:'Binance Spot (USDT)',time:new Date(timeMs).toISOString(),live:true,polled:false,received:Date.now()};
 recordQuotePriceDirection(id,state.quotes[id],fresh);
  STREAM_OVERLAY.set(id,fresh);
 state.quotes[id]={...(state.quotes[id]||{id,history:[],candles:[]}),...fresh};
 observeChartQuote(id,fresh);scheduleMarketMiniPaint();
 streamStatus.last=Date.now();streamStatus.seen.add(id);streamStatus.dirty.add(id);
 scheduleLivePaint();
}
function closeStream(){
 if(streamStatus.retryTimer){clearTimeout(streamStatus.retryTimer);streamStatus.retryTimer=null}
 if(streamStatus.socket){
  const ws=streamStatus.socket;streamStatus.socket=null;
  ws.onclose=null;ws.onmessage=null;ws.onerror=null;
  try{ws.close()}catch(e){}
 }
 streamStatus.connected=false;
}
function connectCryptoStream(){
 if(document.hidden||!navigator.onLine||typeof WebSocket==='undefined')return;
 if(streamStatus.socket&&(streamStatus.socket.readyState===WebSocket.OPEN||streamStatus.socket.readyState===WebSocket.CONNECTING))return;
 if(streamStatus.retryTimer){clearTimeout(streamStatus.retryTimer);streamStatus.retryTimer=null}
 const streams=Object.values(STREAM_PAIRS).map(s=>s+'@miniTicker').join('/');
 const host=streamStatus.endpointIndex%2?'wss://stream.binance.com:443':'wss://data-stream.binance.vision';
 let ws;
 try{ws=new WebSocket(host+'/stream?streams='+streams)}catch(e){scheduleReconnect();return}
 streamStatus.socket=ws;streamStatus.connected=false;
 ws.onopen=()=>{if(streamStatus.socket!==ws)return;streamStatus.connected=true;streamStatus.openedAt=Date.now();streamStatus.attempt=0;updateLiveBadges()};
 ws.onmessage=e=>{
  if(streamStatus.socket!==ws)return;
  try{
   const msg=JSON.parse(e.data),d=msg&&msg.data||msg;
   if(d&&d.e==='24hrMiniTicker')applyLiveTick(d);
  }catch(err){}
 };
 ws.onerror=()=>{if(streamStatus.socket===ws){streamStatus.connected=false;updateLiveBadges()}};
 ws.onclose=()=>{
  if(streamStatus.socket!==ws)return;
  streamStatus.socket=null;streamStatus.connected=false;
  streamStatus.endpointIndex++;updateLiveBadges();scheduleReconnect();
 };
 updateLiveBadges();
}
function scheduleReconnect(){
 if(streamStatus.retryTimer||document.hidden||!navigator.onLine)return;
 const ms=Math.min(45000,1500*Math.pow(2,Math.min(5,streamStatus.attempt++)));
 streamStatus.retryTimer=setTimeout(()=>{streamStatus.retryTimer=null;connectCryptoStream()},ms);
}
/* Real Binance Spot prices while the WebSocket is down. REST is never labeled LIVE.
   Fetch the public mini ticker for each available market in small batches; a
   delisted pair cannot suppress the entire market list. */
async function pollCryptoPrices(){
 if(document.hidden||!navigator.onLine||cryptoRestStatus.busy||liveConnected()||
    Date.now()<cryptoRestStatus.retryAt)return;
 cryptoRestStatus.busy=true;
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),9000);
 try{
  const symbols=Object.values(STREAM_PAIRS).map(pair=>pair.toUpperCase());
  const chunks=[];
  for(let i=0;i<symbols.length;i+=10)chunks.push(symbols.slice(i,i+10));
  let added=0;
  const rows=await Promise.all(chunks.map(async chunk=>{
   try{
    const url='https://data-api.binance.vision/api/v3/ticker/24hr?type=MINI&symbols='+
     encodeURIComponent(JSON.stringify(chunk));
    const response=await fetch(url,{cache:'no-store',signal:controller.signal});
    if(!response.ok)return [];
    const data=await response.json();
    return Array.isArray(data)?data:[];
   }catch(_error){return []}
  }));
  if(liveConnected())return;
  const now=Date.now();
  for(const row of rows.flat()){
   const id=STREAM_IDS[row.symbol],price=Number(row.lastPrice),open=Number(row.openPrice);
   if(!id||!Number.isFinite(price)||price<=0)continue;
   const exchangeMs=Number(row.closeTime);
   if(!Number.isFinite(exchangeMs)||exchangeMs<now-120000||exchangeMs>now+60000)continue;
   const stamp=exchangeMs;
   const changePct=Number.isFinite(open)&&open>0?(price/open-1)*100:null;
   const fresh={value:price,change:changePct,currency:'USDT',
    source:'Binance Spot · REST',time:new Date(stamp).toISOString(),
    live:false,polled:true,received:now};
   recordQuotePriceDirection(id,state.quotes[id],fresh);
  STREAM_OVERLAY.set(id,fresh);
   state.quotes[id]={...(state.quotes[id]||{id,history:[],candles:[]}),...fresh};
   observeChartQuote(id,fresh);scheduleMarketMiniPaint();
   streamStatus.dirty.add(id);added++;
  }
  if(!added)throw new Error('Binance REST non disponibile');
  cryptoRestStatus.last=now;cryptoRestStatus.failures=0;cryptoRestStatus.retryAt=0;
  scheduleLivePaint();
 }catch(_error){
  cryptoRestStatus.failures++;
  cryptoRestStatus.retryAt=Date.now()+Math.min(120000,15000*cryptoRestStatus.failures);
  updateLiveBadges();
 }finally{
  clearTimeout(timer);cryptoRestStatus.busy=false;
 }
}
function keepStreamAlive(){
 if(document.hidden||!navigator.onLine){closeStream();updateLiveBadges();return}
 const silence=Date.now()-streamStatus.last;
 if(streamStatus.connected&&((streamStatus.last&&silence>45000)||
  (!streamStatus.last&&streamStatus.openedAt&&Date.now()-streamStatus.openedAt>30000))){
  closeStream();scheduleReconnect();
 }else if(!streamStatus.socket)connectCryptoStream();
 updateLiveBadges();
}

/* Optional independent FX broker streaming (MT5 quotes, not official exchange mid).
   The dashboard keeps its Yahoo snapshot when this service is offline/unavailable.
   No secrets are embedded in the public website. */
const FX_STREAM_IDS={EURUSD:'eurusd',GBPUSD:'gbpusd',USDJPY:'usdjpy',USDCHF:'usdchf',AUDUSD:'audusd',USDCNY:'usdcny'};
const FX_OVERLAY=new Map();
const fxStatus={connection:null,connected:false,last:0,seen:new Set(),connecting:false,activeSince:0,retryAt:0};
function fxConnected(){
 return fxStatus.connected&&Date.now()-fxStatus.last<45000;
}
function fxLabel(){
 if(fxConnected())return '● FX LIVE · '+fxStatus.seen.size+'/6 coppie · broker MT5';
 if(fxStatus.connected)return '◌ FX connesso · nessun tick recente';
 return '◌ FX automatico · snapshot / connessione';
}
function forexTick(tick){
 const id=FX_STREAM_IDS[String(tick&&tick.symbol||'').replace('/','').toUpperCase()];
 if(!id||tick.marketState==='closed'||tick.stale===true)return;
 const mid=Number(tick.mid),bid=Number(tick.bid),ask=Number(tick.ask);
 const value=Number.isFinite(mid)&&mid>0?mid:(Number.isFinite(bid)&&Number.isFinite(ask)&&bid>0&&ask>=bid?(bid+ask)/2:null);
 if(!Number.isFinite(value)||value<=0)return;
 const sent=Date.parse(tick.timestamp);
 if(!Number.isFinite(sent)||sent>Date.now()+60000||Date.now()-sent>45000)return;
 const changePct=Number(tick.dayDiffPercent);
 const fresh={
  value,change:Number.isFinite(changePct)?changePct:null,
  currency:'RATIO',time:new Date(sent).toISOString(),live:true,
  source:'biquote · broker Forex MT5',received:Date.now(),marketState:'open'
 };
 recordQuotePriceDirection(id,state.quotes[id],fresh);
  FX_OVERLAY.set(id,fresh);
 state.quotes[id]={...(state.quotes[id]||{id,history:[],candles:[]}),...fresh};
 observeChartQuote(id,fresh);scheduleMarketMiniPaint();
 fxStatus.last=Date.now();fxStatus.seen.add(id);
 streamStatus.dirty.add(id);scheduleLivePaint();
}
function preserveForexQuotes(snapshot){
 const now=Date.now();
 for(const [id,fx] of FX_OVERLAY){
  if(now-fx.received<90000&&snapshot[id])snapshot[id]={...snapshot[id],...fx};
  else if(now-fx.received>=90000)FX_OVERLAY.delete(id);
 }
 return snapshot;
}
function connectForexStream(){
 if(document.hidden||!navigator.onLine||!window.signalR||fxStatus.connection||fxStatus.connecting||Date.now()<fxStatus.retryAt)return;
 fxStatus.connecting=true;
 let connection;
 try{
  connection=new window.signalR.HubConnectionBuilder()
   .withUrl('https://biquote.io/hubs/tick')
   .withAutomaticReconnect([0,2500,10000,30000])
   .build();
 }catch(e){fxStatus.connecting=false;fxStatus.retryAt=Date.now()+60000;return}
 fxStatus.connection=connection;
 const subscribe=()=>connection.invoke('Subscribe',Object.keys(FX_STREAM_IDS)).catch(()=>{});
 connection.on('ReceiveTick',forexTick);
 connection.onreconnecting(()=>{fxStatus.connected=false;updateLiveBadges()});
 connection.onreconnected(()=>{fxStatus.connected=true;subscribe();updateLiveBadges()});
 connection.onclose(()=>{if(fxStatus.connection!==connection)return;fxStatus.connection=null;fxStatus.connected=false;fxStatus.connecting=false;fxStatus.retryAt=Date.now()+45000;updateLiveBadges()});
 connection.start().then(()=>{
  if(fxStatus.connection!==connection)return;
  fxStatus.connecting=false;fxStatus.connected=true;fxStatus.activeSince=Date.now();
  subscribe();updateLiveBadges();
 }).catch(()=>{
  if(fxStatus.connection===connection)fxStatus.connection=null;
  fxStatus.connected=false;fxStatus.connecting=false;fxStatus.retryAt=Date.now()+45000;
  updateLiveBadges();
 });
}
function disconnectForexStream(){
 const old=fxStatus.connection;fxStatus.connection=null;fxStatus.connected=false;fxStatus.connecting=false;
 if(old)old.stop().catch(()=>{});
}

function preserveStreamingQuotes(snapshot){
 const now=Date.now();
 for(const [id,live] of STREAM_OVERLAY){
  if(now-live.received<90000&&snapshot[id])snapshot[id]={...snapshot[id],...live};
  else if(now-live.received>=90000)STREAM_OVERLAY.delete(id);
 }
 return snapshot;
}

function feedStatus(){
 return '<div class="data-footnote"><span class="data-status'+(state.feedError?' error':'')+'"><i></i><span class="feed-summary-text">'+feedSummaryLabel()+'</span></span>'+
 '<span class="live-stream-note">Crypto e Forex: streaming dove disponibile. Indici, Tech, Big Tech e materie prime: verifica ~5 min, con eventuali ritardi della fonte.</span>'+
 '<span>Mercati chiusi = ultima seduta. <button type="button" data-refresh="1">'+sym('refresh')+' Verifica ora</button></span></div>';
}
function techBigTechOverview(){
 return '<section class="sector-overview" aria-label="Mercato Tech e Big Tech">'+
 '<div class="sector-heading"><div><span class="eyebrow">TECHNOLOGY MARKETS</span><h2>Mercato Tech <span>&amp;</span> Big Tech</h2><p>Indici tecnologici, ETF e grandi aziende quotate.</p></div>'+
 '<div class="sector-actions"><button type="button" class="btn btn-small" data-page="markets" data-category="tech">Mercato Tech</button>'+
 '<button type="button" class="btn btn-small" data-page="markets" data-category="bigtech">Big Tech</button></div></div>'+
 '<div class="sector-overview-grid"><div class="panel sector-panel"><h3>'+sym('trend')+' Indici e ETF Tech <span class="market-feed-pill" data-market-group="tech">'+marketGroupStatus('tech')+'</span></h3>'+
 '<div class="sector-card-grid sector-tech-cards">'+TECH_IDS.map(indexCard).join('')+'</div></div>'+
 '<div class="panel sector-panel"><h3>'+sym('bars')+' Big Tech · Azioni <span class="market-feed-pill" data-market-group="bigtech">'+marketGroupStatus('bigtech')+'</span></h3>'+
 '<div class="sector-card-grid sector-bigtech-cards">'+BIGTECH_IDS.slice(0,7).map(indexCard).join('')+'</div>'+
 '<button type="button" class="text-action sector-view-all" data-page="markets" data-category="bigtech">Vedi tutte le '+BIGTECH_IDS.length+' aziende →</button></div></div>'+
 '<p class="sector-footnote">Nasdaq-100 e PHLX SOX sono indici; XLK, QQQ e SMH sono ETF. Le Big Tech sono azioni. Prezzi da Yahoo Finance, anche ritardati.</p></section>';
}


/* TOTAL, TOTAL2, TOTAL3, TOTALDEFI — market caps from public CoinGecko endpoints.
   TOTAL2/TOTAL3 are computed from real global cap and reported BTC/ETH dominance;
   figures may differ from other index providers. No fabricated fallback values. */
const globalCryptoCapState={values:{},loadedAt:0,lastAttempt:0,loading:false,partial:false,liveIds:new Set()};
const GLOBAL_CRYPTO_CAP_POLL_MS=90000;
let capArchivePromise=null;
async function loadGlobalCapArchivedPills(){
 if(capArchivePromise)return capArchivePromise;
 capArchivePromise=(async()=>{
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),15000);
  try{
   const response=await fetch('./global-cap-history.json?v='+Math.floor(Date.now()/300000),{cache:'no-store',signal:ctl.signal});
   if(!response.ok)throw Error('HTTP '+response.status);
   const payload=await response.json();
   const series=payload?.series||{};
   let restored=0;
   for(const id of ['TOTAL','TOTAL2','TOTAL3','TOTALDEFI']){
    const points=Array.isArray(series[id])?series[id]:[];
    const last=[...points].reverse().find(p=>Array.isArray(p)&&Number.isFinite(Number(p[1]))&&Number(p[1])>0);
    if(!last)continue;
    if(!(Number(globalCryptoCapState.values[id])>0)){
     globalCryptoCapState.values[id]=Number(last[1]);restored++;
    }
   }
   if(restored){
    globalCryptoCapState.archiveUpdatedAt=payload.updatedAt||null;
    globalCryptoCapState.snapshot=true;
    paintGlobalCryptoCaps();
   }
  }catch(err){console.warn('Market cap archive unavailable:',err)}
  finally{clearTimeout(timer)}
 })();
 return capArchivePromise;
}

function globalCryptoCapUsd(value){
 if(!num(value)||value<=0)return '—';
 const unit=value>=1e12?1e12:value>=1e9?1e9:1e6;
 const symbol=unit===1e12?'T':unit===1e9?'B':'M';
 return '$'+(value/unit).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+symbol;
}
function paintGlobalCryptoCaps(){
 const root=$('#globalCryptoCaps');
 if(!root||root.hidden)return;
 for(const el of root.querySelectorAll('[data-global-cap]')){
  const cap=globalCryptoCapState.values[el.dataset.globalCap];
  el.textContent=globalCryptoCapUsd(cap);
 }
 const status=$('#globalCryptoCapsStatus');
 if(!status)return;
 const s=globalCryptoCapState;
 const available=Object.values(s.values).some(v=>num(v)&&v>0);
 const clock=s.loadedAt?' alle '+new Date(s.loadedAt).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}):'';
 if(s.loading&&!available)status.textContent='CoinGecko · caricamento dati reali…';
 else if(s.loading)status.textContent='CoinGecko · aggiornamento in corso…';
 else if(!available)status.textContent='CoinGecko · dati temporaneamente non disponibili';
 else if(s.snapshot&&s.partial)status.textContent='Archivio · dati storici aggiornati al '+(s.archiveUpdatedAt?new Date(s.archiveUpdatedAt).toLocaleString('it-IT'):'ultimo salvataggio')+' · live non disponibile';
 else if(s.partial)status.textContent='CoinGecko · ultimo dato disponibile'+clock+' · aggiornamento parziale/non riuscito';
 else if(s.snapshot)status.textContent='Archivio · ultime chiusure disponibili'+(s.archiveUpdatedAt?' · '+new Date(s.archiveUpdatedAt).toLocaleString('it-IT'):'');
 else status.textContent='CoinGecko · dati recuperati'+clock+' · verifica automatica ogni 90 s';
}
async function requestGlobalCryptoCapData(url){
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),12000);
 try{
  const response=await fetch(url,{cache:'no-store',headers:{Accept:'application/json'},signal:controller.signal});
  if(!response.ok)throw new Error('CoinGecko HTTP '+response.status);
  return await response.json();
 }finally{clearTimeout(timeout)}
}
async function refreshGlobalCryptoCaps(force=false){
 if(state.page!=='global'||document.hidden)return;
 const s=globalCryptoCapState,now=Date.now();
 if(s.loading||(!force&&now-s.lastAttempt<GLOBAL_CRYPTO_CAP_POLL_MS))return;
 s.loading=true;
 s.lastAttempt=now;
 paintGlobalCryptoCaps();
 const requests=[
  requestGlobalCryptoCapData('https://api.coingecko.com/api/v3/global'),
  requestGlobalCryptoCapData('https://api.coingecko.com/api/v3/global/decentralized_finance_defi')
 ];
 const results=await Promise.allSettled(requests);
 let validGlobal=false,validDefi=false;
 if(results[0].status==='fulfilled'){
  const data=results[0].value?.data;
  const total=Number(data?.total_market_cap?.usd);
  const btc=Number(data?.market_cap_percentage?.btc);
  const eth=Number(data?.market_cap_percentage?.eth);
  if(Number.isFinite(total)&&total>0&&Number.isFinite(btc)&&Number.isFinite(eth)&&btc>=0&&eth>=0&&btc+eth<100){
   s.values.TOTAL=total;
   s.values.TOTAL2=total*(1-btc/100);
   s.values.TOTAL3=total*(1-(btc+eth)/100);
   validGlobal=true;
  }
 }
 if(results[1].status==='fulfilled'){
  const defi=Number(results[1].value?.data?.defi_market_cap);
  if(Number.isFinite(defi)&&defi>0){
   s.values.TOTALDEFI=defi;
   validDefi=true;
  }
 }
 if(validGlobal||validDefi){s.loadedAt=Date.now();s.snapshot=false;}
 s.liveIds=new Set([...(validGlobal?['TOTAL','TOTAL2','TOTAL3']:[]),...(validDefi?['TOTALDEFI']:[])]);
 nativeCapSyncLiveValues();
 s.partial=!(validGlobal&&validDefi);
 s.loading=false;
 paintGlobalCryptoCaps();
}


/* Real historical OHLC candles of TradingView's CRYPTOCAP market indices. */
const GLOBAL_CAP_CHART_NAMES=Object.freeze({
 TOTAL:'Capitalizzazione complessiva delle criptovalute',
 TOTAL2:'Capitalizzazione senza Bitcoin',
 TOTAL3:'Capitalizzazione senza Bitcoin ed Ethereum',
 TOTALDEFI:'Capitalizzazione del settore DeFi',
 ALTCOIN:'Altcoin Season Index · scala 0–100',
 BTC_RAINBOW:'BTC · Rainbow Chart',
 ETH_RAINBOW:'ETH · Rainbow Chart'
});
let currentGlobalCapChart=null;
const nativeCapChart={
 data:Object.create(null),ohlc:Object.create(null),sources:{},indexRequested:Object.create(null),loaded:false,loading:false,error:'',
 timeframe:'1D',range:'90D',visibleCount:null,shift:0,hover:null,drag:null
};
function globalCryptoHistoryPanel(){
 return '<section id="globalCryptoHistory" class="global-crypto-history panel" hidden>'+
 '<header class="global-crypto-history-header"><div><span class="eyebrow" id="globalCapChartEyebrow">VERTEX · HISTORICAL MARKET CAP</span>'+
 '<h2 id="globalCryptoHistoryTitle">Storico capitalizzazione</h2>'+
 '<p id="globalCapFullRangeStatus" aria-live="polite">Seleziona 1D, 1W, 1M, 30D, 90D, 1Y oppure TUTTO</p></div>'+
 '<div class="global-crypto-history-actions" style="display:flex;flex-wrap:nowrap;align-items:center;justify-content:flex-end;justify-self:stretch;align-self:stretch;grid-column:1 / -1;width:100%;max-width:100%;margin:0"><button type="button" data-cap-zoom="in" aria-label="Ingrandisci">+</button>'+
 '<button type="button" data-cap-zoom="out" aria-label="Riduci">−</button>'+
 '<button type="button" data-cap-reset="1" aria-label="Ripristina grafico">↺</button>'+
 '<button type="button" data-close-global-cap-chart="1" aria-label="Chiudi grafico">✕</button></div></header>'+
 '<div class="global-crypto-history-toolbar" role="group" aria-label="Seleziona il periodo del grafico">'+
 '<div class="global-cap-chart-tabs global-cap-chart-tabs-all">'+
 ['1D','1W','1M','30D','90D','1Y','ALL'].map(k=>
 '<button type="button" data-cap-range="'+k+'" aria-pressed="'+String(k===nativeCapChart.range)+'" class="'+(k===nativeCapChart.range?'active':'')+'" title="'+
 (k==='1D'?'Ultime 24 ore':k==='1W'?'Ultimi 7 giorni':k==='1M'?'Ultimo mese di calendario':k==='30D'?'Ultimi 30 giorni':k==='90D'?'Ultimi 90 giorni':k==='1Y'?'Ultimo anno':'Tutto lo storico')+'">'+(k==='ALL'?'TUTTO':k)+'</button>').join('')+'</div></div>'+
 '<div class="global-cap-chart-stats" id="globalCapChartStats"></div>'+
 '<div class="global-crypto-history-chart" id="globalCryptoHistoryChart">'+
 '<canvas id="globalCapCanvas" role="img" aria-label="Capitalizzazione storica osservata in dollari"></canvas>'+
 '<div class="global-cap-chart-empty" id="globalCapChartEmpty" hidden></div>'+
 '<div class="global-cap-chart-tooltip" id="globalCapChartTooltip" hidden></div></div>'+
 '<p class="global-crypto-history-source" id="globalCapHistorySource"></p></section>';
}
function nativeCapUsd(v){
 if(!Number.isFinite(v)||v<=0)return '—';
 const unit=v>=1e12?1e12:v>=1e9?1e9:1e6;
 const label=unit===1e12?'T':unit===1e9?'B':'M';
 return '$'+(v/unit).toLocaleString('en-US',{maximumFractionDigits:2})+label;
}
function nativeCapDate(t){
 return new Date(t).toLocaleDateString('it-IT',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'});
}
async function loadNativeCapHistory(force=false){
 if(nativeCapChart.loading||(nativeCapChart.loaded&&!force))return;
 nativeCapChart.loading=true;drawNativeCapChart();
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 try{
  const response=await fetch('./global-cap-history.json?v='+Math.floor(Date.now()/300000),{cache:'no-store',signal:controller.signal});
  if(!response.ok)throw Error('HTTP '+response.status);
  const payload=await response.json();
  if(!payload?.series||typeof payload.series!=='object')throw Error('Formato storico non valido');
  for(const id of Object.keys(GLOBAL_CAP_CHART_NAMES)){
   // Optional Altcoin Season and Rainbow series live in global-special-charts.json.
   // Never overwrite them with missing entries from the cap-history archive.
   if(!Object.hasOwn(payload.series,id))continue;
   const input=Array.isArray(payload.series[id])?payload.series[id]:[];
   const clean=new Map();
   for(const p of input){
    if(!Array.isArray(p)||p.length!==2)continue;
    const t=Number(p[0]),v=Number(p[1]);
    if(Number.isFinite(t)&&t>1356998400000&&Number.isFinite(v)&&v>0)clean.set(t,[t,v]);
   }
   nativeCapChart.data[id]=[...clean.values()].sort((a,b)=>a[0]-b[0]);
  }
  // Load verified original exchange-index candles, never synthetic OHLC.
  const candles=payload?.ohlc?.TOTALDEFI;
  const validSource=String(payload?.sources?.TOTALDEFI||'').includes('CRYPTOCAP:TOTALDEFI');
  if(validSource&&Array.isArray(candles)){
   const actual=new Map(),known=new Map(nativeCapChart.data.TOTALDEFI||[]);
   for(const row of candles){
    if(!Array.isArray(row)||row.length<5)continue;
    const [t,o,h,l,c]=row.slice(0,5).map(Number);
    if(!Number.isFinite(t)||!known.has(t)||![o,h,l,c].every(x=>Number.isFinite(x)&&x>0))continue;
    if(l>Math.min(o,c)||Math.max(o,c)>h||Math.abs(c-known.get(t))>c*.00001)continue;
    actual.set(t,[o,h,l,c]);
   }
   if(actual.size>=2000)nativeCapChart.ohlc.TOTALDEFI=actual;
  }
  nativeCapChart.sources=payload.sources||{};
  nativeCapChart.loaded=true;nativeCapChart.error='';
  nativeCapSyncLiveValues();
 }catch(err){nativeCapChart.error='Storico temporaneamente non raggiungibile ('+(err?.message||'errore')+').';}
 finally{
  clearTimeout(timer);
  nativeCapChart.loading=false;
  // After global snapshot load, request real daily index OHLC for the active tab.
  if(nativeCapChart.loaded&&state.page==='global'&&currentGlobalCapChart)paintGlobalCapChart();
  else drawNativeCapChart();
 }
}
/* For TOTAL, TOTAL2 and TOTAL3, load the genuine daily index candles.
   The independent files avoid mixing Santiment close-only history with OHLC. */
async function loadRealNativeCapIndex(id){
 if(!['TOTAL','TOTAL2','TOTAL3'].includes(id)||nativeCapChart.indexRequested[id])return;
 nativeCapChart.indexRequested[id]=true;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),16000);
 try{
  const url='./global-cap-'+id.toLowerCase()+'.json?v='+Math.floor(Date.now()/300000);
  const response=await fetch(url,{signal:controller.signal,cache:'no-store'});
  if(!response.ok)throw Error('HTTP '+response.status);
  const payload=await response.json();
  if(payload?.symbol!=='CRYPTOCAP:'+id||payload?.interval!=='1D'||!Array.isArray(payload.bars))
   throw Error('Fonte OHLC non valida');
  const candles=new Map();
  for(const bar of payload.bars){
   if(!Array.isArray(bar)||bar.length<5)continue;
   const [t,o,h,l,c]=bar.slice(0,5).map(Number);
   if(!Number.isFinite(t)||![o,h,l,c].every(v=>Number.isFinite(v)&&v>0))continue;
   if(l>Math.min(o,c)||Math.max(o,c)>h)continue;
   candles.set(t,[o,h,l,c]);
  }
  if(candles.size<1500)throw Error('Storico OHLC incompleto');
  const ordered=[...candles.entries()].sort((a,b)=>a[0]-b[0]);
  nativeCapChart.ohlc[id]=new Map(ordered);
  nativeCapChart.data[id]=ordered.map(([t,bar])=>[t,bar[3]]);
  nativeCapSyncLiveValues();
  nativeCapChart.sources[id]=payload.source||('CRYPTOCAP:'+id+' · OHLC giornalieri verificati');
 }catch(error){
  // Keep the previous Santiment close-only graph if an independent
  // genuine-candle feed is not available. Never invent daily highs/lows.
  console.warn('Vertex market history',id,error?.message||error);
 }finally{
  clearTimeout(timer);
  if(state.page==='global'&&currentGlobalCapChart===id)paintGlobalCapChart();
 }
}
/* Add actual observed live market caps to the selected historical chart.
   A value from the archive never becomes a fabricated live candle. */
function nativeCapSyncLiveValues(){
 if(!nativeCapChart.loaded||!globalCryptoCapState.loadedAt)return;
 const time=globalCryptoCapState.loadedAt;
 if(Date.now()-time>180000)return;
 let changed=false;
 for(const id of ['TOTAL','TOTAL2','TOTAL3','TOTALDEFI']){
  if(!globalCryptoCapState.liveIds.has(id))continue;
  const value=globalCryptoCapState.values[id];
  const rows=nativeCapChart.data[id];
  if(!num(value)||value<=0||!Array.isArray(rows)||!rows.length)continue;
  const day=Math.floor(time/86400000);
  const updated=rows.filter(row=>Math.floor(row[0]/86400000)!==day);
  updated.push([time,value]);
  updated.sort((a,b)=>a[0]-b[0]);
  nativeCapChart.data[id]=updated;
  changed=true;
 }
 if(changed&&state.page==='global'&&
  ['TOTAL','TOTAL2','TOTAL3','TOTALDEFI'].includes(currentGlobalCapChart)){
  paintGlobalCapChart();
 }
}
function nativeCapBuckets(rows){
 const verified=nativeCapChart.ohlc[currentGlobalCapChart];
 const points=rows.map(([t,v])=>{
  const p=verified?.get(t);
  return p?{t,o:p[0],h:p[1],l:p[2],c:p[3],n:1,verifiedOHLC:true}:
   {t,o:v,h:v,l:v,c:v,n:1,verifiedOHLC:false};
 });
 if(nativeCapChart.timeframe==='1D')return points;
 const bucket=new Map(),isWeek=nativeCapChart.timeframe==='1W';
 for(const p of points){
  const date=new Date(p.t),day=date.getUTCDay();
  const key=isWeek?new Date(p.t-((day+6)%7)*86400000).toISOString().slice(0,10):date.toISOString().slice(0,7);
  let item=bucket.get(key);
  if(!item){item={...p};bucket.set(key,item);}
  else{
   item.h=Math.max(item.h,p.h);
   item.l=Math.min(item.l,p.l);
   item.c=p.c;
   item.n++;
   item.verifiedOHLC=item.verifiedOHLC&&p.verifiedOHLC;
  }
 }
 return [...bucket.values()];
}
const NATIVE_CAP_PERIOD_LABEL=Object.freeze({
 '1D':'Ultime 24 ore','1W':'Ultimi 7 giorni','1M':'Ultimo mese di calendario',
 '30D':'Ultimi 30 giorni','90D':'Ultimi 90 giorni','1Y':'Ultimo anno','ALL':'Tutto lo storico'
});
function nativeCapPeriodStart(last,period){
 const day=86400000;
 if(period==='ALL')return -Infinity;
 if(period==='1D')return last-day;
 if(period==='1W')return last-7*day;
 if(period==='30D')return last-30*day;
 if(period==='90D')return last-90*day;
 if(period==='1M'||period==='1Y'){
  const d=new Date(last),month=d.getUTCMonth()-(period==='1Y'?12:1);
  const first=new Date(Date.UTC(d.getUTCFullYear(),month,1));
  const maxDate=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
  return Date.UTC(first.getUTCFullYear(),first.getUTCMonth(),Math.min(d.getUTCDate(),maxDate),
   d.getUTCHours(),d.getUTCMinutes(),d.getUTCSeconds(),d.getUTCMilliseconds());
 }
 return last-90*day;
}
function nativeCapWindow(){
 const input=nativeCapChart.data[currentGlobalCapChart]||[];
 if(!input.length)return {rows:[],all:[],first:0};
 const latest=input[input.length-1][0];
 const start=nativeCapPeriodStart(latest,nativeCapChart.range);
 const selected=input.filter(p=>p[0]>=start&&p[0]<=latest);
 const all=nativeCapBuckets(selected),total=all.length;
 const visible=Math.min(total,Math.max(1,nativeCapChart.visibleCount||total));
 nativeCapChart.shift=Math.min(Math.max(0,nativeCapChart.shift),Math.max(0,total-visible));
 const first=Math.max(0,total-visible-nativeCapChart.shift);
 return {rows:all.slice(first,first+visible),all,first,start,end:latest};
}

function nativeCapPalette(key,fallback){
 return getComputedStyle(document.body).getPropertyValue(key).trim()||fallback;
}
/* Fixed right-axis value flag: triangle pointing to the exact selected/latest
   graph value. Used by all seven Global chart types and updated on hover/live. */
function vertexDrawChartValueFlag(ctx,canvasWidth,chartRight,valueY,label,color){
 if(!Number.isFinite(valueY)||typeof label!=='string'||!label.length)return;
 const right=Math.max(10,Math.min(canvasWidth-12,chartRight));
 const start=right+3;
 const available=canvasWidth-start-5;
 if(available<26)return;
 const fontSize=available<73?9:10;
 ctx.save();
 ctx.font=vertexCanvasFont(fontSize,'700');
 let text=label;
 let measured=ctx.measureText(text).width;
 if(measured>available-17){
  while(text.length>2&&ctx.measureText(text+'…').width>available-17)
   text=text.slice(0,-1);
  text+='…';
  measured=ctx.measureText(text).width;
 }
 const width=Math.min(available,Math.max(30,measured+14));
 const height=23;
 const y=Math.max(5,Math.min(valueY,canvasWidth===0?5:1e6));
 const top=Math.max(5,Math.min(y-height/2,
  Math.max(5,(ctx.canvas?.height||0)>0?(ctx.canvas.height/(window.devicePixelRatio||1))-height-5:y-height/2)));
 const mid=top+height/2;
 const x=start+7;
 ctx.beginPath();
 ctx.moveTo(start,mid);
 ctx.lineTo(x,top+2);
 ctx.lineTo(x+width-6,top+2);
 ctx.quadraticCurveTo(x+width,top+2,x+width,top+8);
 ctx.lineTo(x+width,top+height-8);
 ctx.quadraticCurveTo(x+width,top+height-2,x+width-6,top+height-2);
 ctx.lineTo(x,top+height-2);
 ctx.closePath();
 ctx.fillStyle=color||'#2387da';
 ctx.fill();
 ctx.fillStyle='#ffffff';
 ctx.textAlign='left';ctx.textBaseline='middle';
 ctx.fillText(text,x+5,mid);
 ctx.restore();
}
window.__vertexDrawChartValueFlag=vertexDrawChartValueFlag;
window.__vertexCanvasFont=vertexCanvasFont;
function drawNativeCapChart(){
 const canvas=$('#globalCapCanvas'),host=$('#globalCryptoHistoryChart'),empty=$('#globalCapChartEmpty');
 if(!canvas||!host||!currentGlobalCapChart||state.page!=='global')return;
 const rect=host.getBoundingClientRect(),w=Math.max(285,Math.floor(rect.width-2)),h=Math.max(360,Math.floor(rect.height-2));
 const dpr=Math.min(3,window.devicePixelRatio||1);
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 canvas.style.width=w+'px';canvas.style.height=h+'px';
 const c=canvas.getContext('2d');if(!c)return;
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
 if(currentGlobalCapChart==='ALTCOIN'&&typeof window.__vertexDrawAltcoinIndex==='function'){
  window.__vertexDrawAltcoinIndex(c,w,h,host);return;
 }
 if((currentGlobalCapChart==='BTC_RAINBOW'||currentGlobalCapChart==='ETH_RAINBOW')&&
  typeof window.__vertexDrawRainbowChart==='function'){
  window.__vertexDrawRainbowChart(c,w,h,host);return;
 }
 const {rows,all}=nativeCapWindow(),original=nativeCapChart.data[currentGlobalCapChart]||[];
 const verifiedDeFi=currentGlobalCapChart==='TOTALDEFI'&&nativeCapChart.ohlc.TOTALDEFI?.size>=2000;
 const realOHLC=(nativeCapChart.ohlc[currentGlobalCapChart]?.size||0)>=1500;
 const subtitle=$('#globalCapFullRangeStatus');
 const firstVisible=rows[0],lastVisible=rows[rows.length-1];
 const periodLabel=NATIVE_CAP_PERIOD_LABEL[nativeCapChart.range]||nativeCapChart.range;
 if(subtitle)subtitle.textContent=periodLabel+' · '+rows.length+' rilevazioni visibili'+
  (firstVisible&&lastVisible?' · '+nativeCapDate(firstVisible.t)+' – '+nativeCapDate(lastVisible.t):'')+
  (nativeCapChart.range==='1D'?' · dati giornalieri, storico intraday non disponibile':'');
 const stats=$('#globalCapChartStats'),source=$('#globalCapHistorySource');
 if(stats){
  if(firstVisible&&lastVisible){
   const change=rows.length>1&&firstVisible.c>0?(lastVisible.c/firstVisible.c-1)*100:null;
   stats.innerHTML='<div><small>Ultimo valore nel periodo</small><strong>'+nativeCapUsd(lastVisible.c)+'</strong></div>'+
    '<div><small>Variazione '+nativeCapChart.range+'</small><strong class="'+(change>0?'color-up':change<0?'color-down':'')+'">'+
    (change===null?'n/d':(change>=0?'+':'')+change.toFixed(2)+'%')+'</strong></div>'+
    '<div><small>Periodo visualizzato</small><strong>'+nativeCapDate(firstVisible.t)+' – '+nativeCapDate(lastVisible.t)+'</strong></div>';
  }else stats.innerHTML='';
 }
 if(source)source.textContent=realOHLC?
  (nativeCapChart.sources[currentGlobalCapChart]||'CRYPTOCAP · OHLC verificati')+
  ' · Intervallo '+nativeCapChart.timeframe+': 1D usa le candele originali; 1W e 1M aggregano apertura, massimo, minimo e chiusura della settimana o del mese. Nessun widget TradingView.':
  (nativeCapChart.sources[currentGlobalCapChart]||'Dati di mercato verificati')+
  ' · Storico di chiusure giornaliere; i massimi e minimi intraday non sono disponibili da questa fonte.';
 const message=nativeCapChart.loading?'Caricamento dello storico verificato…':
 nativeCapChart.error||(!rows.length?'Nessuno storico verificato per questo indice; verranno mostrate le rilevazioni realmente archiviate.':'');
 if(empty){empty.textContent=message;empty.hidden=!message;}
 if(!rows.length)return;
 const colors={text:nativeCapPalette('--text','#dbe6f5'),muted:nativeCapPalette('--muted','#8898a9'),
  line:nativeCapPalette('--line','#35475c'),brand:nativeCapPalette('--brand','#4d9dff'),up:'#19b891',down:'#f06478'};
 const L=16,R=84,T=28,B=43,PW=Math.max(50,w-L-R),PH=Math.max(50,h-T-B);
 const vals=rows.flatMap(x=>[x.l,x.h]);
 let lo=Math.min(...vals),hi=Math.max(...vals);
 const pad=Math.max((hi-lo)*.12,hi*.003);lo=Math.max(0,lo-pad);hi+=pad;
 const x=i=>L+(i+.5)*PW/rows.length;
 const y=v=>T+(hi-v)/(hi-lo)*PH;
 c.font=vertexCanvasFont(11);c.textBaseline='middle';
 for(let k=0;k<=5;k++){
  const val=lo+(hi-lo)*k/5,cy=y(val);
  c.strokeStyle=colors.line;c.globalAlpha=.48;c.lineWidth=.75;
  c.beginPath();c.moveTo(L,cy);c.lineTo(L+PW,cy);c.stroke();c.globalAlpha=1;
  c.textAlign='left';c.fillStyle=colors.muted;c.fillText(nativeCapUsd(val),w-R+8,cy);
 }
 c.textAlign='center';
 for(let k=0;k<6;k++){
  const pos=Math.min(rows.length-1,Math.floor((rows.length-1)*k/5));
  c.fillStyle=colors.muted;
  c.fillText(new Date(rows[pos].t).toLocaleDateString('it-IT',{day:'2-digit',month:'short',year:rows.length>50?'2-digit':'numeric',timeZone:'UTC'}),x(pos),h-17);
 }
 c.save();c.beginPath();c.rect(L,T,PW,PH);c.clip();

 if(nativeCapChart.timeframe==='1D'&&!realOHLC){
  // Other indices have observed daily closes rather than original OHLC.
  const path=()=>{c.beginPath();rows.forEach((p,i)=>i===0?c.moveTo(x(i),y(p.c)):c.lineTo(x(i),y(p.c)));};
  const gradient=c.createLinearGradient(0,T,0,T+PH);
  gradient.addColorStop(0,'rgba(49,148,235,.27)');
  gradient.addColorStop(1,'rgba(49,148,235,.015)');
  path();c.lineTo(x(rows.length-1),T+PH);c.lineTo(x(0),T+PH);c.closePath();c.fillStyle=gradient;c.fill();
  path();c.strokeStyle=colors.brand;c.lineWidth=2.4;c.lineJoin='round';c.lineCap='round';c.stroke();
  if(rows.length){
   const lastRow=rows[rows.length-1];
   c.beginPath();c.arc(x(rows.length-1),y(lastRow.c),3.8,0,Math.PI*2);
   c.fillStyle=colors.brand;c.fill();
  }
 }else{
  // Fine candlesticks with real high/low wicks, not overlapping 3px bars.
  const step=PW/rows.length;
  const dense=realOHLC&&nativeCapChart.timeframe==='1D'&&step<2;
  const bodyWidth=dense?Math.max(.72,Math.min(1.0,step*.85)):Math.max(1.15,Math.min(16,step*.7));
  const wickWidth=dense?Math.max(.45,Math.min(.8,step*.7)):Math.max(.65,Math.min(1.3,bodyWidth*.22));
  const minBody=dense?.65:1.35;
  for(let i=0;i<rows.length;i++){
   const p=rows[i],at=x(i);
   c.strokeStyle=c.fillStyle=p.c>=p.o?colors.up:colors.down;
   c.lineWidth=wickWidth;
   c.beginPath();c.moveTo(at,y(p.h));c.lineTo(at,y(p.l));c.stroke();
   c.fillRect(at-bodyWidth/2,y(Math.max(p.o,p.c)),bodyWidth,
    Math.max(minBody,Math.abs(y(p.o)-y(p.c))));
  }
 }
 const last=rows[rows.length-1];
 c.strokeStyle=colors.brand;c.setLineDash([4,5]);c.lineWidth=.9;c.beginPath();
 c.moveTo(L,y(last.c));c.lineTo(L+PW,y(last.c));c.stroke();c.setLineDash([]);

 if(nativeCapChart.hover!==null&&nativeCapChart.hover<rows.length){
  const pos=nativeCapChart.hover,p=rows[pos];
  c.strokeStyle=colors.muted;c.lineWidth=.8;c.setLineDash([3,4]);c.beginPath();
  c.moveTo(x(pos),T);c.lineTo(x(pos),T+PH);c.moveTo(L,y(p.c));c.lineTo(L+PW,y(p.c));c.stroke();c.setLineDash([]);
 }
 c.restore();c.fillStyle=colors.muted;c.textAlign='left';c.font=vertexCanvasFont(10);c.fillText('USD · CAPITALIZZAZIONE',L,14);
 const valueIndex=nativeCapChart.hover!==null&&nativeCapChart.hover>=0&&nativeCapChart.hover<rows.length?
  nativeCapChart.hover:rows.length-1;
 const valuePoint=rows[valueIndex];
 vertexDrawChartValueFlag(c,w,L+PW,y(valuePoint.c),nativeCapUsd(valuePoint.c),colors.brand);
 host.dataset.plotWidth=String(PW);host.dataset.plotLeft=String(L);host.dataset.viewCount=String(rows.length);
}
function nativeCapAttach(){
 const host=$('#globalCryptoHistoryChart');
 if(!host||host.dataset.vertexBound)return;
 host.dataset.vertexBound='1';
 const tip=$('#globalCapChartTooltip');
 const hideTooltip=()=>{
  nativeCapChart.hover=null;
  if(tip)tip.hidden=true;
  drawNativeCapChart();
 };
 const tooltipHtml=p=>{
  if(currentGlobalCapChart==='ALTCOIN')
   return '<strong>'+nativeCapDate(p.t)+'</strong><span>Altcoin Season Index</span>'+
    '<span class="global-tooltip-value">'+Math.round(p.c)+'%</span>';
  if(currentGlobalCapChart==='BTC_RAINBOW'||currentGlobalCapChart==='ETH_RAINBOW'){
   if(typeof window.__vertexRainbowTooltip==='function')
    return window.__vertexRainbowTooltip(p,currentGlobalCapChart);
   return '<strong>'+nativeCapDate(p.t)+'</strong><span class="global-tooltip-value">'+
    (currentGlobalCapChart==='BTC_RAINBOW'?'BTC ':'ETH ')+p.c.toLocaleString('en-US',{
     style:'currency',currency:'USD',maximumFractionDigits:2})+'</span>';
  }
  const verified=p.verifiedOHLC===true;
  return '<strong>'+nativeCapDate(p.t)+'</strong>'+
   '<span class="global-tooltip-value">Capitalizzazione '+nativeCapUsd(p.c)+'</span>'+
   (verified?'<span>Apertura '+nativeCapUsd(p.o)+'</span><span>Massimo '+nativeCapUsd(p.h)+
    '</span><span>Minimo '+nativeCapUsd(p.l)+'</span>':'');
 };
 function showTooltip(clientX,clientY){
  const view=nativeCapWindow(),rows=view.rows;
  if(!rows.length||!tip){if(tip)tip.hidden=true;return}
  const bounds=host.getBoundingClientRect();
  const x=Math.max(0,Math.min(bounds.width,clientX-bounds.left));
  const y=Math.max(0,Math.min(bounds.height,clientY-bounds.top));
  const left=Number(host.dataset.plotLeft)||16;
  const plotWidth=Math.max(1,Number(host.dataset.plotWidth)||bounds.width-100);
  const pos=Math.max(0,Math.min(rows.length-1,
   Math.floor((x-left)/plotWidth*rows.length)));
  const point=rows[pos];
  nativeCapChart.hover=pos;
  drawNativeCapChart();
  tip.innerHTML=tooltipHtml(point);
  tip.hidden=false;
  tip.setAttribute('role','status');
  tip.setAttribute('aria-live','off');
  const cardWidth=tip.offsetWidth||200,cardHeight=tip.offsetHeight||80;
  const proposedLeft=x+cardWidth+18>bounds.width?x-cardWidth-14:x+14;
  const proposedTop=y-cardHeight-14>=6?y-cardHeight-14:y+14;
  tip.style.left=Math.max(6,Math.min(bounds.width-cardWidth-6,proposedLeft))+'px';
  tip.style.top=Math.max(6,Math.min(bounds.height-cardHeight-6,proposedTop))+'px';
 }
 const point=e=>showTooltip(e.clientX,e.clientY);
 const touch=e=>{
  const t=e.touches?.[0]||e.changedTouches?.[0];
  if(!t)return;
  showTooltip(t.clientX,t.clientY);
 };
 host.addEventListener('wheel',e=>{
  e.preventDefault();
  const total=nativeCapWindow().all.length;
  if(total<6)return;
  const existing=nativeCapChart.visibleCount||total;
  nativeCapChart.visibleCount=Math.min(total,Math.max(5,Math.round(existing*(e.deltaY>0?1.28:.8))));
  nativeCapChart.hover=null;if(tip)tip.hidden=true;
  drawNativeCapChart();
 },{passive:false});
 host.addEventListener('pointerenter',e=>{
  if(e.pointerType!=='touch')point(e);
 });
 host.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  nativeCapChart.drag={x:e.clientX,shift:nativeCapChart.shift,pointerId:e.pointerId,
   pointerType:e.pointerType,moved:false};
  point(e);
  if(e.pointerType==='mouse'){
   try{host.setPointerCapture(e.pointerId)}catch(_err){}
  }
 });
 host.addEventListener('pointermove',e=>{
  const drag=nativeCapChart.drag;
  if(drag&&drag.pointerId===e.pointerId&&drag.pointerType==='mouse'){
   const dx=e.clientX-drag.x;
   if(Math.abs(dx)>7)drag.moved=true;
   if(drag.moved){
    const width=Math.max(1,Number(host.dataset.plotWidth)||host.clientWidth-100);
    const count=nativeCapWindow().rows.length;
    nativeCapChart.shift=Math.max(0,Math.round(drag.shift+dx*count/width));
   }
  }
  point(e);
 });
 // Explicit touch events cover browsers that cancel pointer events while panning.
 host.addEventListener('touchstart',e=>{
  touch(e);
 },{passive:true});
 host.addEventListener('touchmove',e=>{
  if(e.touches.length===1){
   if(e.cancelable)e.preventDefault();
   touch(e);
  }
 },{passive:false});
 host.addEventListener('touchend',e=>{
  touch(e);
  nativeCapChart.drag=null;
 },{passive:true});
 host.addEventListener('pointerup',e=>{
  point(e);
  nativeCapChart.drag=null;
  try{if(host.hasPointerCapture(e.pointerId))host.releasePointerCapture(e.pointerId)}catch(_err){}
 });
 host.addEventListener('pointercancel',e=>{
  nativeCapChart.drag=null;
  if(e.pointerType!=='touch')hideTooltip();
 });
 host.addEventListener('pointerleave',e=>{
  if(e.pointerType==='touch')return;
  if(nativeCapChart.drag?.pointerType==='mouse')return;
  hideTooltip();
 });
 host.addEventListener('click',e=>point(e));
 document.addEventListener('pointerdown',e=>{
  if(!host.contains(e.target)&&tip&&!tip.hidden)hideTooltip();
 },{passive:true});
}

function paintGlobalCapChart(){
 for(const b of $$('#globalCryptoCaps [data-global-cap-chart]')){
  const active=state.page==='global'&&currentGlobalCapChart===b.dataset.globalCapChart;
  b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));
  b.setAttribute('aria-expanded',String(active));
 }
 const panel=$('#globalCryptoHistory');if(!panel)return;
 const id=currentGlobalCapChart,show=state.page==='global'&&Object.hasOwn(GLOBAL_CAP_CHART_NAMES,id||'');
 panel.hidden=!show;
 if(!show)return;
 const title=$('#globalCryptoHistoryTitle');
 if(title)title.textContent=id+' · '+GLOBAL_CAP_CHART_NAMES[id];
 const eyebrow=$('#globalCapChartEyebrow');
 if(eyebrow)eyebrow.textContent=(id==='BTC_RAINBOW'||id==='ETH_RAINBOW')?
  'VERTEX · RAINBOW CHART · MODELLO STORICO':
  id==='ALTCOIN'?'VERTEX · ALTCOIN SEASON INDEX · 0–100':
  'VERTEX · HISTORICAL MARKET CAP';
 panel.querySelectorAll('[data-cap-range]').forEach(b=>{
  const active=b.dataset.capRange===nativeCapChart.range;
  b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));
 });
 nativeCapAttach();drawNativeCapChart();
 if((id==='ALTCOIN'||id==='BTC_RAINBOW'||id==='ETH_RAINBOW')&&
  typeof loadExtraGlobalCharts==='function')loadExtraGlobalCharts();
 else if(!nativeCapChart.loaded)loadNativeCapHistory();
 else if(id!=='TOTALDEFI')loadRealNativeCapIndex(id);
}
function toggleGlobalCapChart(id){
 if(state.page!=='global'||!Object.hasOwn(GLOBAL_CAP_CHART_NAMES,id))return;
 currentGlobalCapChart=currentGlobalCapChart===id?null:id;
 // Use actual daily TOTALDEFI candles across the whole 2017–2026 span, as requested.
 nativeCapChart.timeframe='1D';
 nativeCapChart.range='90D';nativeCapChart.visibleCount=null;nativeCapChart.shift=0;nativeCapChart.hover=null;
 paintGlobalCapChart();
 if(currentGlobalCapChart)$('#globalCryptoHistory')?.scrollIntoView({block:'nearest',behavior:'smooth'});
}


/* Market breadth: real counts and percentages, not trading signals.
   Prices and charts share Vertex's validated snapshot and streaming quotes. */
const MARKET_FORCE_RING_LENGTH=2*Math.PI*50;
const MARKET_FORCE_FILTERS=[
 ['all','Tutti'],['crypto','Crypto'],['stocks','Azioni'],['forex','Forex'],['indices','Indici'],
 ['commodities','Materie prime']
];
let marketForceFilter=load('marketForceFilter','all');
if(!MARKET_FORCE_FILTERS.some(([key])=>key===marketForceFilter))marketForceFilter='all';
function marketForceAssets(){
 return ASSETS.filter(a=>
  marketForceFilter==='all'||
  (marketForceFilter==='crypto'&&a.group==='crypto')||
  (marketForceFilter==='stocks'&&a.group==='bigtech')||
  (marketForceFilter==='forex'&&a.group==='forex')||
  (marketForceFilter==='indices'&&a.group==='markets'&&a.symbol?.startsWith('^'))||
  (marketForceFilter==='commodities'&&a.group==='commodities')
 );
}
/* A transparent per-instrument momentum score, computed only from the selected
   quote's published percentage change. Not a prediction or trade signal.
   Intensity = abs(change)/(abs(change)+2). Missing data yields no score. */
function marketForceMood(){
 const id=marketForceLeadId(),q=quote(id);
 const valid=q&&num(q.value)&&q.value>0&&num(q.change);
 if(!valid)return {up:0,down:0,flat:0,total:0,universe:1,valid:false,id};
 const delta=q.change;
 const intensity=Math.min(100,Math.max(0,Math.round(100*Math.abs(delta)/(Math.abs(delta)+2))));
 return {
  up:delta>0?intensity:0,
  down:delta<0?intensity:0,
  flat:100-intensity,
  total:100,universe:100,valid:true,id,delta
 };
}
function marketForceLiveAsset(a){
 const q=quote(a.id);
 if(!q||q.live!==true||!num(q.received))return false;
 const age=Date.now()-q.received;
 if(age<0)return false;
 if(a.group==='crypto')return liveConnected()&&age<25000;
 if(a.group==='forex')return fxConnected()&&age<45000;
 return false;
}
function marketForceHasLive(){
 const asset=ASSET_BY_ID[marketForceLeadId()];
 return !!asset&&marketForceLiveAsset(asset);
}
function marketForceRingOffset(mood,key){
 const ratio=mood.total?Math.max(0,Math.min(1,mood[key]/mood.total)):0;
 return (MARKET_FORCE_RING_LENGTH*(1-ratio)).toFixed(2);
}

const savedForceAssets=load('marketForceSelectedAssets',{});
let marketForceSelectedAssets=savedForceAssets&&typeof savedForceAssets==='object'&&!Array.isArray(savedForceAssets)?{...savedForceAssets}:{};
let marketForceAssetSearch='';
const MARKET_FORCE_GROUPS={crypto:'Criptovalute',bigtech:'Azioni',forex:'Forex',markets:'Indici ed ETF',commodities:'Materie prime'};
function marketForceLeadId(){
 const candidates=marketForceAssets();
 const saved=marketForceSelectedAssets[marketForceFilter];
 if(candidates.some(a=>a.id===saved))return saved;
 const defaults={all:'btc',crypto:'btc',stocks:'nvda',forex:'eurusd',indices:'sp500',commodities:'gold'};
 return candidates.some(a=>a.id===defaults[marketForceFilter])?defaults[marketForceFilter]:candidates[0]?.id||'btc';
}
function marketForceMatchedAssets(){
 const term=marketForceAssetSearch.trim().toLocaleLowerCase('it-IT');
 const candidates=marketForceAssets();
 return !term?candidates:candidates.filter(a=>(a.name+' '+a.short+' '+a.symbol+' '+(a.country||'')).toLocaleLowerCase('it-IT').includes(term));
}
function marketForceSelectLabel(asset){
 return asset.name;
}
function marketForceAssetOptions(){
 const id=marketForceLeadId(),selected=ASSET_BY_ID[id],found=marketForceMatchedAssets();
 const groups=[...new Set(found.map(a=>a.group))];
 let html='';
 if(selected&&!found.some(a=>a.id===id))
  html+='<optgroup label="Selezionato"><option value="'+esc(id)+'" selected>'+esc(marketForceSelectLabel(selected))+'</option></optgroup>';
 for(const group of groups){
  html+='<optgroup label="'+esc(MARKET_FORCE_GROUPS[group]||group)+'">'+
   found.filter(a=>a.group===group).map(a=>
    '<option value="'+esc(a.id)+'"'+(a.id===id?' selected':'')+'>'+esc(marketForceSelectLabel(a))+'</option>'
   ).join('')+'</optgroup>';
 }
 return html;
}
function marketForceChooseAsset(id){
 if(!marketForceAssets().some(a=>a.id===id))return;
 // All supported crypto intervals stay within the 1H to 1W range.
 // Keep the user's selected interval when switching assets.
 if(!MARKET_FORCE_BULLISH_PERIODS.includes(marketForceBullishPeriod))
  marketForceBullishPeriod='1D';
 marketForceSelectedAssets[marketForceFilter]=id;
 save('marketForceSelectedAssets',marketForceSelectedAssets);
 marketForceAssetSearch='';
 const panel=document.querySelector('#pageContainer .market-force-section');
 if(!panel)return;
 panel.outerHTML=marketForceSection();
 requestAnimationFrame(()=>requestAnimationFrame(()=>patchMarketForce()));
}
function marketForceStepAsset(step){
 const candidates=marketForceAssets(),i=candidates.findIndex(a=>a.id===marketForceLeadId());
 if(!candidates.length)return;
 marketForceChooseAsset(candidates[(i+step+candidates.length)%candidates.length].id);
}
function marketForceLeadLabel(a,q){
 if(a.group==='crypto'&&typeof a.symbol==='string')
  return a.symbol.replace(/-USD$/,q?.currency==='USDT'?'/USDT':'/USD');
 if(a.group==='forex')return (a.short||a.symbol).replace(/\s+/g,'');
 return a.short||a.symbol;
}
function marketForceLeadChart(id){
 const q=quote(id);
 const raw=Array.isArray(q?.candles)&&q.candles.length>=2?q.candles.slice(-65).map(x=>Number(x?.c)):
  Array.isArray(q?.history)&&q.history.length>=2?q.history.slice(-65).map(Number):[];
 const values=raw.filter(x=>num(x)&&x>0);
 if(values.length<2)return '<div class="market-force-no-history">Storico non disponibile</div>';
 const w=440,h=88,padX=7,padY=14;
 const min=Math.min(...values),max=Math.max(...values);
 const range=Math.max(max-min,Math.abs(max)*.0002,1e-8);
 const points=values.map((v,i)=>({
  x:padX+(w-2*padX)*i/(values.length-1),
  y:h-padY-(v-min)/range*(h-2*padY)
 }));
 const d=points.map((p,i)=>(i?'L':'M')+p.x.toFixed(2)+' '+p.y.toFixed(2)).join(' ');
 const last=points[points.length-1];
 const fill=d+' L'+last.x.toFixed(2)+' '+h+' L'+padX+' '+h+' Z';
 const idSafe=String(id).replace(/[^a-z0-9-]/gi,'');
 const color=trend(q?.change)==='down'?'var(--red)': 'var(--green)';
 return '<svg class="market-force-spark" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" role="img" aria-label="Andamento storico di '+esc(ASSET_BY_ID[id]?.name||id)+'">'+
  '<defs><linearGradient id="forceShade-'+idSafe+'" x1="0" y1="0" x2="0" y2="1">'+
  '<stop offset="0" stop-color="'+color+'" stop-opacity=".30"/>'+
  '<stop offset="1" stop-color="'+color+'" stop-opacity="0"/></linearGradient></defs>'+
  '<path class="force-spark-area" d="'+fill+'" fill="url(#forceShade-'+idSafe+')"/>'+
  '<path class="force-spark-line" d="'+d+'" stroke="'+color+'" fill="none" stroke-width="2.35" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'+
  '<circle class="force-spark-point" cx="'+last.x.toFixed(2)+'" cy="'+last.y.toFixed(2)+'" r="3.5" fill="'+color+'"/>'+
  '</svg>';
}
function marketForceLeadSeriesKey(id){
 const q=quote(id);
 const arr=Array.isArray(q?.candles)&&q.candles.length>2?q.candles:Array.isArray(q?.history)?q.history:[];
 const first=arr[0],last=arr[arr.length-1];
 return [id,arr.length,typeof first==='object'?first?.c:first,typeof last==='object'?last?.c:last].join(':');
}
function marketForceCoverageText(mood){
 const a=ASSET_BY_ID[mood.id];
 if(!a)return 'Strumento non disponibile';
 return mood.valid?'Forza '+a.short+' · variazione '+pct(mood.delta):'Forza '+a.short+' · quotazione non disponibile';
}

/* Detail view opened from Forza rialzista.
   Pressure cards are a transparent price-change proxy, never order-flow metrics. */
const MARKET_FORCE_BULLISH_PERIODS=['1H','4H','1D','1W'];
const MARKET_FORCE_BULLISH_CIRCUMFERENCE=2*Math.PI*132;
let marketForceBullishPeriod='1D';
function marketForceDatedCandles(id,period){
 const q=quote(id),raw=Array.isArray(q?.candles)?q.candles:[];
 const hours={'1H':1,'4H':4,'1D':24,'1W':168}[period];
 const items=raw.map(x=>{
  const value=Number(x?.c),time=x?.t;
  let timestamp=typeof time==='string'&&!/^\d+$/.test(time)?Date.parse(time):Number(time);
  if(Number.isFinite(timestamp)&&timestamp<1e11)timestamp*=1000;
  return {v:value,t:timestamp};
 }).filter(x=>num(x.v)&&x.v>0&&num(x.t)&&x.t>946684800000)
 .sort((a,b)=>a.t-b.t);
 if(items.length<2)return [];
 const latest=items[items.length-1].t;
 // Do not treat candles from a stale or very short range as a full period.
 if(latest>Date.now()+300000||Date.now()-latest>86400000*8)return [];
 const duration=hours*3600000,begin=latest-duration;
 const earlier=items.filter(x=>x.t<=begin).at(-1);
 const within=items.filter(x=>x.t>=begin);
 const candidates=earlier?[earlier,...within]:within;
 if(candidates.length<2)return [];
 const coverage=latest-candidates[0].t;
 if(coverage<duration*.65)return [];
 return candidates;
}
/* Real-time status always belongs to the selected instrument, never an unrelated stream. */
function marketForceBullishFeedState(id){
 const a=ASSET_BY_ID[id],q=quote(id);
 if(!a||!q||!num(q.value)||q.value<=0)return {kind:'unavailable',label:'DATI N/D',description:'Prezzo non disponibile'};
 if(marketForceLiveAsset(a)){
  return {kind:'live',label:'LIVE',description:'Streaming '+(a.group==='forex'?'Forex MT5':'Binance Spot')};
 }
 const received=Number(q.received),age=Date.now()-received;
 if(a.group==='crypto'&&q.polled===true&&Number.isFinite(received)&&age>=0&&age<45000)
  return {kind:'poll',label:'REST ~15 S',description:'Binance REST, aggiornamento automatico'};
 const timestamp=Date.parse(q.time||'');
 const delay=Number.isFinite(timestamp)?Date.now()-timestamp:Infinity;
 if(Number.isFinite(delay)&&delay>=0&&delay<=20*60*1000)
  return {kind:'delayed',label:'QUOTAZIONE',description:'Feed periodico, possibili ritardi'};
 return {kind:'stale',label:'ULTIMO DATO',description:'Ultima quotazione disponibile (non in diretta)'};
}
/* Observed prices have real timestamps and matching feed venues; never interpolate. */
function marketForceBullishObserved(id,period){
 const q=quote(id),venue=chartQuoteVenue(q);
 const source=chartObservedQuotes.get(id)||[];
 const milliseconds={'1H':3600000,'4H':14400000,'1D':86400000,'1W':604800000}[period]||86400000;
 const now=Date.now();
 if(!venue)return [];
 return source.filter(p=>p.venue===venue&&num(p.price)&&p.price>0&&
  num(p.ts)&&p.ts<=now+60000&&p.ts>=now-milliseconds)
  .map(p=>({t:p.ts,v:p.price}));
}

/* True OHLC for Force Market. Never reinterpret close-only history as candles. */
const FORCE_OHLC_PERIODS={
 '1H':{ms:3600000,interval:'1m',lbank:'minute1',step:60000,group:60000,yahoo:['1m','5m']},
 '4H':{ms:14400000,interval:'5m',lbank:'minute5',step:300000,group:300000,yahoo:['5m','1m']},
 '1D':{ms:86400000,interval:'15m',lbank:'minute15',step:900000,group:1800000,yahoo:['5m','60m']},
 '1W':{ms:604800000,interval:'1h',lbank:'hour1',step:3600000,group:14400000,yahoo:['60m','1d']},
 '1A':{ms:366*86400000,interval:'1w',lbank:'day1',step:86400000,
  group:604800000,yahoo:['1d','1wk']}
};
const marketForceOHLC=new Map(),marketForceOHLCLoading=new Map();
function forceOHLCGet(id,period){return marketForceOHLC.get(id+':'+period)||null}
function forceOHLCValid(b){
 return b&&[b.t,b.o,b.h,b.l,b.c].every(Number.isFinite)&&b.t>946684800&&
 b.o>0&&b.h>=Math.max(b.o,b.c)&&b.l>0&&b.l<=Math.min(b.o,b.c);
}
function forceOHLCSelect(rows,cfg,now=Date.now()){
 const valid=rows.filter(forceOHLCValid).sort((a,b)=>a.t-b.t);
 if(valid.length<2)return [];
 const newest=valid.at(-1).t*1000;
 if(newest>now+300000||now-newest>8*86400000)return [];
 return valid.filter(b=>b.t*1000>=newest-cfg.ms-cfg.step&&b.t*1000<=newest+cfg.step);
}
function forceOHLCAggregate(rows,ms){
 const out=[];
 for(const b of rows){
  const bucket=Math.floor(b.t*1000/ms),last=out.at(-1);
  if(last&&last.bucket===bucket){
   last.h=Math.max(last.h,b.h);last.l=Math.min(last.l,b.l);last.c=b.c;
  }else out.push({...b,bucket});
 }
 return out.map(({bucket,...bar})=>bar);
}
/* ORE historical candles are published within this site as a verified LBank snapshot.
   Fetch this same-origin archive before trying external API hosts that can block CORS. */
const FORCE_ORE_SNAPSHOT_RESOLUTIONS=Object.freeze({
 '1H':['minute1'],'4H':['minute5','minute1'],
 '1D':['minute15','minute5','hour1'],'1W':['hour1','hour4','day1']
});
const FORCE_ORE_SNAPSHOT_STEPS=Object.freeze({
 minute1:60000,minute5:300000,minute15:900000,
 hour1:3600000,hour4:14400000,day1:86400000
});
function forceOREFromSnapshot(payload,cfg,period,now=Date.now()){
 if(!payload||payload.mint!=='oreoU2P8bN6jkk3jbaiVxYnG1dCXcYxwhwyK9jSybcp'||
  payload.pair!=='ORE/USDT'||!payload.sets)return null;
 for(const resolution of FORCE_ORE_SNAPSHOT_RESOLUTIONS[period]||[]){
  const raw=payload.sets[resolution]?.candles;
  if(!Array.isArray(raw)||raw.length<2)continue;
  const parsed=chartNormalizeCandles(raw,'LBank',0,now,FORCE_ORE_SNAPSHOT_STEPS[resolution]);
  const bars=forceOHLCSelect(parsed,cfg,now);
  if(bars.length>=2)return {bars,interval:resolution,
   source:'LBank Spot · ORE/USDT · storico OHLC verificato (snapshot)'};
 }
 return null;
}

/* Price observations are not OHLC, so never manufacture candlesticks. */
function forceMarketPricePoints(raw,period,now=Date.now()){
 const cfg=FORCE_OHLC_PERIODS[period];if(!cfg||!Array.isArray(raw))return [];
 const result=new Map(),min=now-cfg.ms-Math.max(900000,cfg.step);
 for(const row of raw){
  const ts=Number(Array.isArray(row)?row[0]:row?.timestamp);
  const price=Number(Array.isArray(row)?row[1]:row?.price);
  const t=ts>1e11?ts/1000:ts;
  if(!Number.isFinite(t)||!Number.isFinite(price)||t<946684800||price<=0||
   t*1000<min||t*1000>now+300000)continue;
  result.set(t,{t,v:price});
 }
 const points=[...result.values()].sort((a,b)=>a.t-b.t);
 if(points.length<2)return [];
 const age=now-points.at(-1).t*1000;
 const maxAge=period==='1H'?4200000:period==='4H'?7200000:
  period==='1D'?14400000:21600000;
 return age<=maxAge&&points.at(-1).t-points[0].t>=cfg.ms/1000*.25?points:[];
}
async function forceMarketObservedArchive(asset,period,now){
 if(asset.group!=='crypto'||asset.id==='ore'||period==='1A'||!asset.coingeckoId)return null;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4500);
 try{
  const response=await fetch('./chart-history/crypto/intraday/'+encodeURIComponent(asset.id)+
   '.json?v='+Math.floor(now/1800000),{cache:'no-store',signal:controller.signal});
  if(!response.ok)return null;
  const data=await response.json();
  if(data?.id!==asset.id||data.coingeckoId!==asset.coingeckoId||
   data.kind!=='observed-price-line')return null;
  const points=forceMarketPricePoints(data.periods?.[period],period,now);
  return points.length>=2?{points,source:data.source||'Prezzi reali osservati in USD',
   interval:period==='1W'?'1 ora':'5 minuti'}:null;
 }catch(_error){return null}finally{clearTimeout(timer)}
}
async function forceMarketObservedDirect(asset,period,now){
 if(asset.group!=='crypto'||asset.id==='ore'||period==='1A'||!asset.coingeckoId)return null;
 const weekly=period==='1W',span=weekly?177:315,step=weekly?3600:300;
 const key='coingecko:'+asset.coingeckoId;
 const url='https://coins.llama.fi/chart/'+encodeURIComponent(key)+
  '?start='+(Math.floor(now/1000)-span*step)+'&span='+span+
  '&period='+(weekly?'1h':'5m');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),5500);
 try{
  const response=await fetch(url,{cache:'no-store',signal:controller.signal});
  if(!response.ok)return null;
  const data=await response.json();
  const points=forceMarketPricePoints(data?.coins?.[key]?.prices,period,Date.now());
  return points.length>=2?{points,source:'DefiLlama · prezzi reali osservati (non OHLC)',
   interval:weekly?'1 ora':'5 minuti'}:null;
 }catch(_error){return null}finally{clearTimeout(timer)}
}
/* A second ID-matched provider helps crypto omitted by the first price source. */
async function forceMarketObservedCoinGecko(asset,period,now){
 if(asset.group!=='crypto'||!asset.coingeckoId||asset.id==='ore'||period==='1A')return null;
 const days=period==='1W'?7:1,controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),6000);
 try{
  const url='https://api.coingecko.com/api/v3/coins/'+
   encodeURIComponent(asset.coingeckoId)+'/market_chart?vs_currency=usd&days='+days;
  const response=await fetch(url,{cache:'no-store',signal:controller.signal});
  if(!response.ok)return null;
  const data=await response.json();
  const points=forceMarketPricePoints(data?.prices,period,Date.now());
  return points.length>=2?{points,
   source:'CoinGecko · storico dei prezzi osservati (non OHLC)',
   interval:days===7?'1 ora':'5 minuti'}:null;
 }catch(_error){return null}finally{clearTimeout(timer)}
}

/* Sampled candles reflect movements between ACTUAL observations, not OHLC.
   1H uses 5-minute observations and 4H uses 10-minute sampled intervals.
   Never invent intra-interval highs, lows or missing prices. */
function forceMarketSampledCandles(points,period){
 if(!Array.isArray(points)||points.length<2)return [];
 const seconds={'1H':300,'4H':600,'1D':3600,'1W':14400}[period];
 if(!seconds)return [];
 const sorted=points.filter(p=>Number.isFinite(p.t)&&Number.isFinite(p.v)&&p.v>0)
  .slice().sort((a,b)=>a.t-b.t);
 if(period==='1H'||period==='4H'){
  // One observed close per 5/10-minute bucket. The preceding observed close
  // is the opening sample; no fabricated intermediate price or wick.
  const samples=new Map();
  for(const p of sorted)samples.set(Math.floor(p.t/seconds)*seconds,p.v);
  const entries=[...samples.entries()].sort((a,b)=>a[0]-b[0]);
  const bars=[];
  for(let i=1;i<entries.length;i++){
   const [t,close]=entries[i],[previous,open]=entries[i-1];
   if(t-previous>seconds*2)continue; // Preserve gaps in sparse data.
   bars.push({t,o:open,h:Math.max(open,close),l:Math.min(open,close),c:close});
  }
  return bars;
 }
 const buckets=new Map();
 for(const p of sorted){
  const t=Math.floor(p.t/seconds)*seconds;
  let b=buckets.get(t);
  if(!b){b={t,o:p.v,h:p.v,l:p.v,c:p.v,n:0};buckets.set(t,b)}
  b.h=Math.max(b.h,p.v);b.l=Math.min(b.l,p.v);b.c=p.v;b.n++;
 }
 return [...buckets.values()].filter(b=>b.n>=2).map(({n,...b})=>b);
}
async function forceMarketFetchTrueOHLC(asset,period){
 if(asset?.group!=='crypto'||!asset.coingeckoId||asset.id==='ore'||period==='1A')return null;
 const days=period==='1W'?7:1,controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),7000);
 try{
  const response=await fetch('https://api.coingecko.com/api/v3/coins/'+
   encodeURIComponent(asset.coingeckoId)+'/ohlc?vs_currency=usd&days='+days,
   {cache:'no-store',signal:controller.signal});
  if(!response.ok)return null;
  const raw=await response.json();
  if(!Array.isArray(raw))return null;
  const list=chartReadAllCandles(raw.map(p=>Array.isArray(p)&&p.length>=5?
   [Math.floor(Number(p[0])/1000),...p.slice(1,5)]:[]));
  const bars=forceOHLCSelect(list,FORCE_OHLC_PERIODS[period],Date.now());
  return bars.length>=2?{bars,source:'CoinGecko · OHLC reale in USD',
   interval:days===7?'4 ore':'30 minuti'}:null;
 }catch(_error){return null}finally{clearTimeout(timer)}
}
async function forceMarketFetchPublishedOHLC(asset,period,now){
 if(asset?.group!=='crypto'||!asset.coingeckoId||asset.id==='ore'||period==='1A')return null;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),5500);
 try{
  const response=await fetch('./chart-history/crypto/ohlc/'+
   encodeURIComponent(asset.id)+'.json?v='+Math.floor(now/1800000),
   {cache:'no-store',signal:controller.signal});
  if(!response.ok)return null;
  const data=await response.json();
  if(data?.id!==asset.id||data.coingeckoId!==asset.coingeckoId||
   data.kind!=='verified-ohlc')return null;
  const set=period==='1W'?data.sets?.week:data.sets?.short;
  const bars=forceOHLCSelect(chartReadAllCandles(set?.candles),
   FORCE_OHLC_PERIODS[period],Date.now());
  return bars.length>=2?{bars,source:set?.source||data.source||'OHLC verificato',
   interval:set?.interval||'OHLC'}:null;
 }catch(_error){return null}finally{clearTimeout(timer)}
}
/* Extended real Binance Spot OHLC: each period is a candle interval, not a lookback window. */
const FORCE_LONG_HISTORY_TARGET={'1H':2160,'4H':2190,'1D':1825,'1W':1000};
const FORCE_LONG_HISTORY_INTERVAL={'1H':'1h','4H':'4h','1D':'1d','1W':'1w'};
const forceLongPan=new Map();
async function forceMarketFetchLongHistory(asset,period){
 const symbol=CHART_APPROVED_BINANCE_SPOT[asset?.id],interval=FORCE_LONG_HISTORY_INTERVAL[period];
 if(!symbol||!interval)return null;
 const target=FORCE_LONG_HISTORY_TARGET[period],seen=new Map();
 let endTime=Date.now(),lastStart=Infinity;
 for(let page=0;page<Math.ceil(target/1000);page++){
  const limit=Math.min(1000,target-seen.size);
  if(limit<=0)break;
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),9000);
  try{
   const params=new URLSearchParams({symbol,interval,limit:String(limit),endTime:String(endTime)});
   const response=await fetch('https://data-api.binance.vision/api/v3/klines?'+params,
    {signal:controller.signal,cache:'no-store'});
   if(!response.ok)break;
   const raw=await response.json();
   if(!Array.isArray(raw)||!raw.length)break;
   const bars=chartReadAllCandles(raw.map(row=>Array.isArray(row)&&row.length>=5?
    [Math.floor(Number(row[0])/1000),...row.slice(1,5)]:[]));
   if(!bars.length||bars[0].t>=lastStart)break;
   for(const bar of bars)if(forceOHLCValid(bar))seen.set(bar.t,bar);
   lastStart=bars[0].t;endTime=lastStart*1000-1;
   if(raw.length<limit)break;
  }catch(_error){break}
  finally{clearTimeout(timeout)}
 }
 const bars=[...seen.values()].sort((a,b)=>a.t-b.t);
 return bars.length>=2?{bars,source:'Binance Spot · '+symbol+' · OHLC reale',
  interval,extended:true}:null;
}
function forceLongPanKey(id,period){return id+':'+period}
function forceLongVisibleBars(id,period,bars){
 const key=forceLongPanKey(id,period),count=120;
 const offset=Math.min(Math.max(0,forceLongPan.get(key)||0),Math.max(0,bars.length-count));
 const end=Math.max(0,bars.length-offset);
 return {bars:bars.slice(Math.max(0,end-count),end),offset,total:bars.length};
}
let forceLongDrag=null;
document.addEventListener('pointerdown',event=>{
 const svg=event.target.closest?.('.force-ohlc-svg');
 if(!svg)return;
 const panel=svg.closest('[data-force-bullish-panel]');
 if(!panel)return;
 forceLongDrag={x:event.clientX,id:marketForceLeadId(),period:marketForceBullishPeriod};
});
document.addEventListener('pointerup',event=>{
 if(!forceLongDrag)return;
 const drag=forceLongDrag;forceLongDrag=null;
 if(drag.id!==marketForceLeadId()||drag.period!==marketForceBullishPeriod)return;
 const shift=event.clientX-drag.x;
 if(Math.abs(shift)<8)return;
 const key=forceLongPanKey(drag.id,drag.period),data=forceOHLCGet(drag.id,drag.period);
 if(!data?.extended)return;
 const step=Math.round(Math.abs(shift)/4)*Math.sign(shift);
 const old=forceLongPan.get(key)||0;
 forceLongPan.set(key,Math.max(0,Math.min(Math.max(0,data.bars.length-120),old+step)));
 const chart=document.querySelector('#pageContainer [data-bullish-chart]');
 if(chart)chart.innerHTML=marketForceBullishPlot(marketForceBullishMetrics());
});
async function marketForceLoadOHLC(id,period){
 const a=ASSET_BY_ID[id],cfg=FORCE_OHLC_PERIODS[period],key=id+':'+period;
 if(!a||!cfg||marketForceOHLCLoading.has(key))return;
 const old=marketForceOHLC.get(key),ttl=a.group==='crypto'?60000:120000;
 if(old&&Date.now()-old.at<(old.bars.length?ttl:90000))return;
 const job=(async()=>{
  let bars=[],source='',interval='',sampledBars=false,points=[],observedSource='',observedInterval='',
   error='Nessuna candela verificata o campionabile per il periodo';
  const now=Date.now();
  if(a.group==='crypto'&&period!=='1A'){
   const extended=await forceMarketFetchLongHistory(a,period);
   if(extended){bars=extended.bars;source=extended.source;interval=extended.interval;}
   const published=bars.length<2?await forceMarketFetchPublishedOHLC(a,period,now):null;
   if(published){bars=published.bars;source=published.source;interval=published.interval;}
   // Sparse but valid hourly candles can still look isolated. Fetch denser
   // actual observations when the number of bars is too small for 1H/4H.
   const minDense=period==='1H'?8:period==='4H'?16:2;
   const observed=bars.length<minDense?await forceMarketObservedArchive(a,period,now):null;
   if(observed){
    points=observed.points;observedSource=observed.source;observedInterval=observed.interval;
    marketForceOHLC.set(key,{bars:[],points,source:observedSource,
     interval:observedInterval,error:'',sampled:true,at:Date.now()});
    if(!document.hidden&&marketForceLeadId()===id&&marketForceBullishPeriod===period)
     requestAnimationFrame(()=>patchMarketForceBullish());
   }
  }
  if(period==='1A'&&a.group==='crypto'){
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),11000);
   try{
    // Same-origin verified archives have stable token identity. ORE has
    // a separate vetted LBank archive with a unique mint address.
    if(id==='ore'){
     const response=await fetch('./ore-chart-history.json?v='+Math.floor(now/3600000),
      {signal:controller.signal,cache:'force-cache'});
     if(response.ok){
      const payload=await response.json();
      if(payload.pair==='ORE/USDT'&&payload.mint==='oreoU2P8bN6jkk3jbaiVxYnG1dCXcYxwhwyK9jSybcp'){
       const sourceRows=payload.sets?.day1?.candles||payload.sets?.hour4?.candles||[];
       bars=chartReadAllCandles(sourceRows).filter(c=>c.t*1000>=now-cfg.ms-86400000);
       if(bars.length>=2){source='LBank Spot · archivio ORE/USDT';interval='giornaliero';}
      }
     }
    }else{
     const response=await fetch('./chart-history/crypto/'+encodeURIComponent(id)+
      '.json?v='+Math.floor(now/3600000),{signal:controller.signal,cache:'force-cache'});
     if(response.ok){
      const data=await response.json();
      if(data?.id===id&&(!a.coingeckoId||!data.coingeckoId||
         data.coingeckoId===a.coingeckoId)){
       const rows=chartReadAllCandles(data.candles||data.recentCandles);
       bars=rows.filter(c=>c.t*1000>=now-cfg.ms-86400000);
       if(bars.length>=2){
        source=data.source||'Archivio storico crypto';
        interval=data.timeframe==='1mo'?'mensile':
         data.timeframe==='1d'?'giornaliero':'risoluzione fonte';
       }
      }
     }
    }
   }catch(_error){/* Archive unavailable; verified price observations below. */}
   finally{clearTimeout(timeout);}
   if(bars.length<2&&id!=='ore'){
    const signaler=new AbortController(),deadline=setTimeout(()=>signaler.abort(),10500);
    try{
     const observed=await chartLoadObservedPriceArchive(a,signaler.signal);
     const sampled=chartSampledCandlesFromPrices(observed?.points,7);
     if(sampled.length>=2){
      bars=sampled.filter(c=>c.t*1000>=now-cfg.ms-86400000);
      if(bars.length>=2){
       source='DefiLlama · candele settimanali CAMPIONATE da prezzi osservati, non OHLC exchange';
       interval='1 settimana · massimi/minimi fra campioni';sampledBars=true;
      }
     }
    }catch(_error){/* A source outage never creates artificial OHLC. */}
    finally{clearTimeout(deadline);}
   }
  }
  if(id==='ore'&&period!=='1A'){
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),7500);
   try{
    const response=await fetch('./ore-chart-history.json?v='+Math.floor(now/120000),
     {cache:'no-store',signal:controller.signal});
    if(!response.ok)throw Error('ORE OHLC archive unavailable: '+response.status);
    const found=forceOREFromSnapshot(await response.json(),cfg,period,Date.now());
    if(found){bars=found.bars;source=found.source;interval=found.interval;}
   }catch(_error){/* Fall back to the LBank public API below. */}
   finally{clearTimeout(timer)}
  }
  if(a.group==='crypto'&&bars.length<2&&period!=='1A'){
   for(const endpoint of chartMarketUrls(a,cfg,now-cfg.ms,now)){
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),7000);
    try{
     const response=await fetch(endpoint.url,{cache:'no-store',signal:controller.signal});
     if(!response.ok)throw Error('HTTP '+response.status);
     const json=await response.json();
     if(endpoint.venue==='LBank'&&json?.error_code!==undefined&&Number(json.error_code)!==0)
      throw Error('LBank');
     const raw=endpoint.venue==='Binance'?json:Array.isArray(json)?json:json?.data;
     const parsed=chartNormalizeCandles(raw,endpoint.venue,now-cfg.ms,Date.now(),cfg.step);
     bars=forceOHLCSelect(parsed,cfg);
     if(bars.length<2)throw Error('OHLC insufficienti');
     source=endpoint.source;interval=cfg.interval;break;
    }catch(_err){bars=[]}
    finally{clearTimeout(timeout)}
   }
  }else if(a.group!=='crypto'){
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),9000);
   try{
    const response=await fetch('./chart-history/'+encodeURIComponent(id)+'.json?v='+Math.floor(now/120000),
     {cache:'no-store',signal:controller.signal});
    if(!response.ok)throw Error('HTTP '+response.status);
    const json=await response.json();
    if(json?.id!==id||json.symbol!==a.symbol||!json.sets)throw Error('Wrong instrument');
    for(const key of cfg.yahoo){
     const raw=json.sets[key]?.candles;
     if(!Array.isArray(raw))continue;
     const list=forceOHLCSelect(chartReadAllCandles(raw),cfg);
     if(list.length>=2){bars=list;source='Yahoo Finance';interval=key;break}
    }
   }catch(_err){/* No false candles in the event of a source outage. */}
   finally{clearTimeout(timeout)}
   if(bars.length<2&&period==='1W'){
    const daily=forceOHLCSelect(chartDailyCandles(a),cfg);
    if(daily.length>=2){
     bars=daily;source=quote(id)?.candleSource||'OHLC giornaliero';interval='1d';
    }
   }
  }
  const extended=bars.length>=2&&!!CHART_APPROVED_BINANCE_SPOT[id]&&interval===FORCE_LONG_HISTORY_INTERVAL[period]&&period!=='1A';
  const actual=bars.length>=2?(extended||sampledBars?bars:forceOHLCAggregate(bars,cfg.group)):[];
  if(!actual.length&&a.group==='crypto'&&period!=='1A'){
   const verified=await forceMarketFetchTrueOHLC(a,period);
   if(verified){
    actual.push(...forceOHLCAggregate(verified.bars,cfg.group));
    source=verified.source;interval=verified.interval;
   }
  }
  if(!actual.length&&points.length<2&&a.group==='crypto'&&period!=='1A'){
   let observed=await forceMarketObservedDirect(a,period,Date.now());
   if(!observed)observed=await forceMarketObservedCoinGecko(a,period,Date.now());
   if(observed){
    points=observed.points;observedSource=observed.source;observedInterval=observed.interval;
   }
  }
  // Prefer a denser set of verified sampled movements when available
  // exchange OHLC is too sparse on 1H or 4H. Keep samples labeled.
  const sampledCount=period==='1H'||period==='4H'?
   forceMarketSampledCandles(points,period).length:0;
  const betterSampled=(period==='1H'&&actual.length<8&&sampledCount>=8)||
   (period==='4H'&&actual.length<16&&sampledCount>=16);
  if((!actual.length||betterSampled)&&points.length>=2){
   source=observedSource;interval=observedInterval;
  }
  marketForceOHLC.set(key,{bars:betterSampled?[]:actual,
   points:betterSampled||!actual.length?points:[],
   source,interval,sampled:sampledBars||betterSampled,
   error:actual.length||points.length>=2?'':error,extended,at:Date.now()});
  if(marketForceOHLC.size>28)marketForceOHLC.delete(marketForceOHLC.keys().next().value);
 })().catch(()=>{
  marketForceOHLC.set(key,{bars:[],error:'Storico OHLC non raggiungibile',source:'',interval:'',at:Date.now()});
 }).finally(()=>{
  marketForceOHLCLoading.delete(key);
  if(!document.hidden&&marketForceBullishPeriod===period&&marketForceLeadId()===id&&
   document.querySelector('#pageContainer [data-force-bullish-panel]'))
   requestAnimationFrame(()=>patchMarketForceBullish());
 });
 marketForceOHLCLoading.set(key,job);
 return job;
}
function marketForceBullishChartSignature(m){
 return [m.id,marketForceBullishPeriod,forceOHLCGet(m.id,marketForceBullishPeriod)?.at||0].join(':');
}
function marketForceBullishMetrics(){
 const id=marketForceLeadId(),q=quote(id),period=marketForceBullishPeriod;
 const allBars=forceOHLCGet(id,period)?.bars||[];
 const bars=forceOHLCGet(id,period)?.extended?allBars.slice(-2):allBars;
 let delta=null,series=[];
 if(bars.length>=2){
  delta=(bars.at(-1).c/bars[0].o-1)*100;
  series=bars.map(x=>({t:x.t*1000,v:x.c}));
 }else if((forceOHLCGet(id,period)?.points||[]).length>=2){
  const p=forceOHLCGet(id,period).points;
  delta=(p.at(-1).v/p[0].v-1)*100;
  series=p.map(x=>({t:x.t*1000,v:x.v}));
 }else if(period==='1D'){
  if(q&&num(q.value)&&q.value>0&&num(q.change))delta=q.change;
  series=marketForceDatedCandles(id,'1D');
 }else{
  series=marketForceDatedCandles(id,period);
  if(series.length<2){
   const observed=marketForceBullishObserved(id,period);
   if(observed.length>=2&&observed.at(-1).t-observed[0].t>=FORCE_OHLC_PERIODS[period].ms*.65)
    series=observed;
  }
  if(series.length>=2)delta=(series.at(-1).v/series[0].v-1)*100;
 }
 const valid=delta!==null&&num(delta);
 const intensity=valid?Math.round(100*Math.abs(delta)/(Math.abs(delta)+2)):0;
 return {id,valid,delta,series,up:valid&&delta>0?intensity:0,
  down:valid&&delta<0?intensity:0,flat:valid?100-intensity:0};
}

function marketForceBullishPlot(m){
 const period=marketForceBullishPeriod,data=forceOHLCGet(m.id,period);
 if(!data)return '<div class="bullish-detail-unavailable" role="status">Caricamento candele OHLC '+period+'…</div>';
 const realBars=data.bars||[];
 const observed=realBars.length<2?forceMarketSampledCandles(data.points||[],period):[];
 const fullBars=realBars.length>=2?realBars:observed;
 const view=data.extended?forceLongVisibleBars(m.id,period,fullBars):null;
 const bars=view?view.bars:fullBars;
 const sampled=!!(data.sampled||observed.length>=2);
 if(bars.length<2)return '<div class="bullish-detail-unavailable" role="status">'+
  esc(data.error||'Storico OHLC non disponibile')+' · '+period+'</div>';
 const w=490,h=190,L=10,R=77,T=8,B=31,pw=w-L-R,ph=h-T-B;
 const low=Math.min(...bars.map(b=>b.l)),high=Math.max(...bars.map(b=>b.h));
 const pad=Math.max((high-low)*.1,high*.0004,1e-9),min=Math.max(0,low-pad),max=high+pad;
 const y=v=>T+(max-v)/(max-min)*ph;
 // Keep candle bodies compact on 1H AND 4H, rather than isolated sticks.
 // Wider bodies cannot fill actual holes in the market-data source.
 const width=pw/bars.length;
 const body=Math.max(1.8,Math.min(
  period==='1H'?34:period==='4H'?24:14,
  width*(period==='1H'?.84:period==='4H'?.8:.72)));
 const fmt=n=>new Intl.NumberFormat('it-IT',{maximumFractionDigits:n>=100?2:n>=1?4:8}).format(n);
 const levels=[0,.5,1].map(v=>{
  const yy=T+v*ph;
  return '<line class="force-ohlc-grid" x1="'+L+'" y1="'+yy+'" x2="'+(w-R)+'" y2="'+yy+'"/>'+
  '<text class="force-ohlc-axis" x="'+(w-R+7)+'" y="'+(yy+4)+'">'+esc(fmt(max-(max-min)*v))+'</text>';
 }).join('');
 const candles=bars.map((b,i)=>{
  const x=L+(i+.5)*width,up=b.c>=b.o,by=y(Math.max(b.o,b.c));
  const date=new Intl.DateTimeFormat('it-IT',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Rome'})
   .format(new Date(b.t*1000));
  return '<g class="force-ohlc-candle '+(up?'up':'down')+'"><title>'+
  esc(date+' | O '+fmt(b.o)+' H '+fmt(b.h)+' L '+fmt(b.l)+' C '+fmt(b.c))+'</title>'+
  '<line x1="'+x.toFixed(2)+'" y1="'+y(b.h).toFixed(2)+
  '" x2="'+x.toFixed(2)+'" y2="'+y(b.l).toFixed(2)+'"/>'+
  '<rect x="'+(x-body/2).toFixed(2)+'" y="'+by.toFixed(2)+'" width="'+body.toFixed(2)+
  '" height="'+Math.max(1.2,y(Math.min(b.o,b.c))-by).toFixed(2)+'" rx=".4"/></g>';
 }).join('');
 const time=(b)=>new Intl.DateTimeFormat('it-IT',period==='1W'||period==='1A'?
  {day:'2-digit',month:'2-digit',timeZone:'Europe/Rome'}:
  {hour:'2-digit',minute:'2-digit',timeZone:'Europe/Rome'}).format(new Date(b.t*1000));
 const labels=[bars[0],bars[Math.floor(bars.length/2)],bars.at(-1)].map((b,i)=>
  '<text class="force-ohlc-axis" x="'+(L+i*pw/2)+'" y="'+(h-5)+'" text-anchor="'+
  (i===0?'start':i===2?'end':'middle')+'">'+esc(time(b))+'</text>').join('');
 const last=new Intl.DateTimeFormat('it-IT',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Rome'}).format(new Date(bars.at(-1).t*1000));
 return '<div class="bullish-live-chart-content force-ohlc-chart">'+
  '<div class="force-ohlc-legend"><span><i class="up"></i>Rialzo</span>'+
  '<span><i class="down"></i>Ribasso</span><b>'+(sampled?'Candele campionate':'OHLC reale')+' · '+period+'</b></div>'+
  '<svg class="force-ohlc-svg" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" role="img" aria-label="'+
  (sampled?'Candele campionate da prezzi osservati ':'Candele reali OHLC ')+
  esc(ASSET_BY_ID[m.id]?.name||m.id)+' · '+period+'">'+levels+candles+labels+'</svg>'+
  '<span class="bullish-detail-chart-note">'+esc(data.source)+' · '+esc(data.interval)+
  ' · ultima '+esc(last)+' · '+(view?view.total:bars.length)+
  (sampled?' candele CAMPIONATE (variazioni fra prezzi osservati; non OHLC exchange)':' candele reali OHLC')+
  (view?' · Trascina il grafico verso destra per vedere le candele precedenti · '+(view.offset+1)+'–'+Math.min(view.total,view.offset+bars.length):'')+
  '</span></div>';
}
/* The ring signals the prevailing real price-movement component; its orbit is decorative. */
const MARKET_FORCE_BULL_ICON='<img class="market-force-realistic-bull" src="data:image/webp;base64,UklGRrQRAABXRUJQVlA4WAoAAAAQAAAAVAAAQAAAQUxQSAkMAAAB/yckSPD/eGtEpO4TDtpIcqSedKlr+QP+eQ4R/Z8A7XB6MUQgCAroUfBfroY29WPgfasoHdnKTCwJdKRlh7db25ap0bZ9Xuu27/uh5QWFu8ddSNpJX+7u7u7u7u7u1+nu1q4RmnggIU0cKPeq4zj27UOogkEiYgKwjQkAGC2JCBrCJIWYayBba7DvASaDDWM7bZaZFEnDUJ5arRhK1n3TbSYiiZjv+bVHB2AoDqBlMi7L5UFUFSFkpms9AwqihXgEoF3ls9cdXelZ/7bXbuqysIoNNZ68jU5u8QgKYiTcvNW5sIef9P6BAVKwo7tWrg7Yjw6BQlyJRuz6YV+pj0Z7YJHwPD0xHjmQx6MjbOnV3I5IIhWgvDwL6QcwlP6pf7w8ngRAjwYiVKv1uvYeZjT/7tknhVXzSca6v+JHr/YZj4aAtBRn7L642pdgqr/+6fVGcXlsbV2kepdXfmr9Ch5JQWSJpnZtegKBXHx55NIVVb0+tMpQcbncP/XJR4CYWLhNlh1BaS8CWXxLJ+/n05XKes0VsulFkapvOyI2hGEyadskX4GErxBIrPqR+SVPqmJHkzvWt52QllKoiLAMoPRzk4rAIAYBaN6WlgWNG3p7CbZMw6hLR2cj0XhX1XilYTDhYQZAABAYpc/u31YEN+Q22QrkeF0miglgUAOr+VxyXOJhBqDW/vlQ73YiWBHXDlumzGbmegEw08rHhktp/+kZSwsAYPJe/9S3T+ltQgBBMUuPTDthxGZ8MIiIBwofOu75JRVpVsAAwLidU6VtAgFFIiRQz4veGEUBFgBAxtfc/xBiS/vY6YyAANTmK7nGZDsEgIm3CORGRDwysSNVGrJ8MBEerj+3msrPnQoWkxACAOPODYrWSy2IAckUIl0PGLw5w3VIpouJnV81HAAgbKiza1m2vjpnLGa7GQ9RZcTpjHgthENS2lwxRAXcaEEgEME1IBAzpsNadsbQtledsIK+7L1opOg7hA2n8vkOZwMSvW6Iah6zFSCtmhUIIaC1AClXBloYRlcqNRDpBIPaoaqRaCQerNpDqDf0RrNfes8UD9lE/d1GfVfIdVZFuu/Fmg82wRCMQNkQygwXvRhSNkBoW2TtLuNmjcuBqCzYdQbAzn4v4wEgIz41mT7wrRqAEYwtvicf0wWtlNEtmIOickORukg6QxKE9r26DtW68ud25G6Zjmc95wLQgm6WCQDE0JfvfvyPwmAARvlzXyBk0OWQ1FlWlvaELmiROqYB3szt4rTlmR2n01264TfTo30mIEU61xMCiMTeJwZf6/clgUGfDk7GXTKkH0BaprCiRqMmxxgACG1WnWaxYvYxGSHnHSt9kd0wFmkv0PyXyNeelwDkjpHP/+CX+QqsZfC/9T2JZKflqABcNQxp2EJZGgAT2r/jepGwo8q6mpx46Ub21vhX/ND9z3Ub7zaPphQRBsOPf5D9td5iI4Xqv/Z/VWDaPNEMJRraIjQqPgAwgdC+m8nFIQVTwnC9A4WFbxnN/d5Crhz94q96cYUEDyR/izM/vGf3zpPD+dOfbfxQx86byq6GGRItGUTY/PDVfMITnh12vGZ0b2zm7lz//sFKLVPsdoQe2vOt/I4e7M+s7prgwvjMy6XizNMAwNiYQNhKtmPnh9aVwaZX6E10fkH5m48OvSwStaZQAHJH858zjOSMzFP3TF8Y/ZPjFhggarHVxGPV87FMyjdluCOewqdXvu5uzU772LD0vfybQ90ju9cQT/V1DRzfCYAFtqMxcib1INq0zFTcCXBm+AXbbKD1H+mf7EFkd7T2BJzZuS4wE7YlYar3bkWZpVi9qwv3z5TI99Da+n3+XvSO9VYPX+NfexYBCC2DTbFntgU2Ur5VdShWH8LdX5uERboNzAVXPn/2yS9O9ia/YZg9A635Uhrc3vWOBBPALcAdSJWiKtwD/a/OSFgR2jX/lXnxHa9Nhi1ce2VumFs1/+9SA9QG37k30k0AuOYxGGDhro8hVo504X0DX/iBCNoWNPCDLzMz1m9f+FRfH2Njxs2ffy1u8QYccC2f6Sgo3glGZv5yAQTh64xKGpZnwK/me4z2aiAkvvDHf7pQuTqR+FZDb0TAJ/5kbZQra2RJ36t6UneIa2rYsVG/8fHzt1VF10vL0348OXCdqWzuuU3tARBAOKKTGJicBG0Eavz/hypm8cFFwzSJhbYIg9dv/8xC+szi7XrhdvNTMRm/eiy0Omgww2vciWHz5HT2Vyod2Q6HW7B1+w8/6RVQWTENX0nD8LS1Y3FOf2ai6/DUlF7k873H7pl8/Ey1G8xCXja2AAC5u1AdAKNFz+LlzKBZyThaC5MtNKzw6z9+uH6gD9C048Et7wEv766Z3WtgGg2PJrGVBHdIrQ5MgwAGiIzO+Qe6adcyoXo90EZAUtjGbpgnwCTYiL3dd3dhaWribRGW2g0KgSm2AkRVqikbAGmAOTz2dq7PsouBtFeLQaLRFK6VPnsqpAUBjF2vpC6n8zyNrAuanDfrVWwN8s7haxoAr5fSV5fXuo3vPmaXCovnFgctNFxRqZWtzMrnMzGBxQ1eELGby1TLE6vqTamMrVFJzk1XHAC0dBPh651P5+2XFjL9I4fsRda5QKLanLp4/mkwCKL+/r2jVuHCp8/etyHktfGE0FtBMjlDjv35Sgu46ftvH+ydKf3P6QAA9n7tE5W1oh8NHOmJLECEQP3/sV20spq+fjtkU2+oRnXCltLhL60PDH8tE/ik7d9RU3RaP1FYFNXYZa/76e63C3c0pNHvAwCr0uk5fYciRjmWfO7syZPc8MSWJMee+p4n9w4mGKARW3bXzj8597ml/rnI808F7+aws/OJpp/PXtS3WQFMv/3YXPrB0qun+0Ze+Nn0oUS6y+GtoJ7UR75ybwIg8P2//fe1xVlEviZ79970oWfXnY+/etyKfs2/X+mq374nGWCRq0/n8vrkt7yc/x3796sIh1cKWyJvRCdGtAcE94OZu5U/7oDCD3r3ZeX88R/Yw78MAhCPBc3mNwsmxjsy/T1O45MXP/WbyS/6hyXEtTaxhRTycrNVgziH6D7x/0cBE2O/d39c4pnOe7/8e8NCCFsAAtqDluAX34P9X0m/dhA/+Zff8Gd5PJFKdUVpc3YluXwQqJVD8//yJ38BSIGp535xte/k7M6/+x48LEwQGexqEBNRJ878MgAK/9dvfoT1ntnhurA3Z0SC+Ahs277y9/+w4LpKGvip9T89/taXRT9/GUoSNtQNK1wHWPzdy6llAQgh8B1Lny0I9qJO0NyUSND9L2hwyiytxPtqVUBIPD7/V7vR/67SqVtZgdZ2IoLA+MhPjqxXGQCIIv/z4E6A2HrYCzbV14TdA5+Oj8esUWxIeOYdKogffPXVKYbYiCJO/AsBvDq9Cqf6EAjup3VAc8pwsFmCwBc1tfkFJ8o5yI1AOHFgXAw/8yf+NARIAOT2DVdPQAXBkff338TGEntqJmaPDPUN25vgTPfRSfji45e9ElMLSDy9eK3Jf3Fi/4gFp5MIiuyvYS0x8h/dadUCTtdn9vnhY1f9W1K1Z5oD/dAKqCmnqFvBoF/RzYA/vOPUzqQUJFM6v/p1YJYRpeaF0C3cf5wRmChQJRuitsZu6YpNxN2dD6TmNqxER5qDgE//+b5hCZijxLG3UsQYxqshUcWGBPzFOAGncK05oKgdu+vqNLMW4VD3jaAVkTlO/1T3A4/rv27bvdKaVo1Ejlnoo2PvmjHWcz4BAPV+cf5pCbEz9eaBENptxBJhCMKRk89VmBgACSENAvV8hh8uHU7scaJT2l/8OgiQOnVeZBQ35UPYNfmhX4UAjgaH3bYid+atoWY9h+RtnVpHazEc7f/TCwsXL10+/20jU5P7D5V0pg7TLnv5ufOlaFQLQxkqNNo3saRYVwoDvVDtlPuXvrfXqVEDt+Mu2jR3DRkj+3aNTIxFwkfGwjt2KQr9NIXy/auhLzyXiDaFlers7HInZt/4h+LFc8tXb4DaulF5vPP9Xk+/Ps9raFvZeLhratiWABlAz+tGh58dFNH98z42JiiKXVvV2TI22fCWcy7KTYMoaA+ACJtk2OG+pCICBNzkxDAQmehAa9MABGATaBMAVlA4IIQFAACwGgCdASpVAEEAPtFUoEuoJKMhsjh52QAaCWwAx2QX0oaIfovIV4BRkrcPpG8qjol877/p/1A95e8Tehz+pPXAenNdHuLXpFEaq7ngLnFXk3Y7av/66OLl8mVjIONXKq66ABG4yDurvlTWdI7PhpHXErteYGmOoPt7d92gogcATSWdPoyLQSLGfUZJ4cbUz+w8aK218GaRthp3b47+z/BKM7G+XkV1NICubbW8K4AutZ2P3nnE9S9zpGbVCCaLU4/9DF9d8wt2kMLt64+wxpK/bxuQe9PFGudNdSXHzoAA/v3pvBs0/OORB6x8EeNrzsaOMWjSIZh794JVvgfW3bFfyX/PJ8l++KKBTFxldm2u4i2hlPaRgVONWnRF33ZBFg+CIKBG2gNubb1Kvf3jw2Cmptv4qfEeuwWfs6iuzHlaQxV96AUOs1mDM4edac0LY8f3yURtaojFc2Dvfgg//f7c+trjEaA8p7DnwzmzMVi75SPSM1a073+RNahogc3UhMqB5+dmoQUv/km1wlSNQjLafQrQxEcJItXLnu/JYToJJ/zmfBey11DOOJKW7BpMeaVJUUNNyc2uI2iwu1rxLTagCuGcgf6i1CgTdRxaa7Sfn1qWDmhsnyYb3yl4xx6JTPXBT1U5qAcsvOvPAlu8uExkj19ATPRJ5KhNv9bgiV2hV8LdxaZ9Si/mJQvny05Ju5n/IsEUA4jMH+tUlwdZQ+G5hXbYE72pL9TP4sug3fSpnBJOYEbIGFNtyQGknEXIrJalEG3zvZRWIBmdb7EEYtAAjqnGXV3yyJfOvOUPPhyW32JjgZY+adR0Io7DLUjH9bIwA9VfIJLrr69VEL/g/uFjaFgFC2lDkjGBJTB/S1keiq9HUdsYs2bH6IxJoLWej3XoBHQJYqmR+hLQuT7j6VprHFd6JMRlIKGBArsubDquZHCXgke6QElbwIDCV5nMukol9LETygx1ZndK9c1ZJJmxnJkr2AEoVB8J9eyMrwABNQ4RDNlAe+HGupJYB3/EkHT5T1HTOYn+o4md8YmlTmOGzEj4qqQmO4YiJ+YnlI1dTUNfZDRn3mugGQ+hxRuM/nxLrOuE/gClFzFqu6vAv8BdCBybVkR63nO7yMecex/Tbwayc0m+ZGQTqZap5TvjeuPmVZyqt969FbLNNZ/AZ4LK5z/ACq0tdRTnipmoQa0QzLn64nkcyu9UxCV08ZondsKbDPJ5pKfJ7xadZAB1aZmuLTFzF53+n/l+80QGuKDq/6k9B/pLUjzt3CVjbE7gHraMEUKMbnfoV5Lo0yS6NoUUgvkMhPov6e9kUgGvQxvcgM3+8iw57xUnbQNXnJ8AZZoAHyWtRYa9jkOL/FobhKoESV9WTwTioJTVbAXpEO+hBt0K8Yk7JMcpfheIk5zsY4uo65YMiT1unePyS+HKIrpE5b0FbBo/KxpRLsiKYLx1Zt3e3ZP8LHVRQ/0fylb+JSZKLNMvDRV1Vh8Ze++lOEAK2XYN/RCvmQNw+XWPAgDplKxXGNTivkzccPoJEfqXsR+saGl8zJNC4e13jdymTCnpQ1AlasuIcjGQLCSi3Cd86TjMZPtKqRr2K+rnVrG4y632EVNU33zN+AiGeFZdqfov/22R8bjbEkDOTp8TZ7hJCY7jWDpnZ2PR5cWMRUaoUt6Tezs06HKjxvS4HIVPpIjYaAaBiWMQe+JsueKxyluIcoj+1rZQxS/QDwaAM5Q1cc18fVTIQ5U31UwXekeoond7h/aj5fbAYTFULHRVEwa4spfzzrB674gIc7/BiNo2FIANUZKF3M0RbXVpvwIvdEHPmRgfIBciEu/SYKEbvTLngIaWdzuDeUEO+Ar/8Yv+pG9hvYfic5w+2xyh8ksAx38jzAAAAA==" alt="" aria-hidden="true" decoding="async" width="110" height="85">';
const MARKET_FORCE_NEUTRAL_ICON='<svg viewBox="0 0 128 74" aria-hidden="true"><path d="M28 26h72M28 48h72" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round"/></svg>';
const MARKET_FORCE_BEAR_ICON='<svg viewBox="0 0 128 74" aria-hidden="true"><path d="m14 15 40 30 21-16 38 31m-19 0h19V41" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function marketForceDialState(m){
 const key=!m.valid?'unavailable':
  m.up>m.flat&&m.up>=m.down?'up':
  m.down>m.flat&&m.down>=m.up?'down':'flat';
 const labels={up:['Rialzista','RIALZISTA'],flat:['Neutrale','NEUTRALE'],
  down:['Ribassista','RIBASSISTA'],unavailable:['Dati N/D','DATI N/D']};
 return {key,score:m.valid?m[key]:null,label:labels[key][0],caption:labels[key][1]};
}
function marketForceDialIcon(key){
 return key==='up'?MARKET_FORCE_BULL_ICON:key==='down'?MARKET_FORCE_BEAR_ICON:MARKET_FORCE_NEUTRAL_ICON;
}
function marketForceBullishMessage(m){
 if(!m.valid)return ['Dati insufficienti','Nessuna variazione verificabile per il periodo selezionato'];
 const type=marketForceDialState(m).key;
 if(type==='up')return [m.up>=65?'Forza rialzista elevata':'Forza rialzista prevalente',
  'La variazione del prezzo mostra una prevalenza rialzista'];
 if(type==='down')return [m.down>=65?'Forza ribassista elevata':'Forza ribassista prevalente',
  'La variazione del prezzo mostra una prevalenza ribassista'];
 return ['Forza neutrale prevalente','Il movimento del prezzo è contenuto rispetto alla scala dell’indicatore'];
}

const BULLISH_CATEGORY_CHOICES=[
 ['all','Tutti i mercati','◈'],['crypto','Criptovaluta','₿'],
 ['stocks','Azione','↗'],['indices','Indice','▥'],['forex','Coppia Forex','⇄'],
 ['commodities','Materie prime','◆']
];
let bullishCategoryMenuOpen=false;
function bullishRingSlice(index,total=56){
 const c=170,outer=152,inner=134,step=2*Math.PI/total;
 const a0=-Math.PI/2+(index+.09)*step,a1=-Math.PI/2+(index+.88)*step;
 const pt=(r,a)=>[(c+r*Math.cos(a)).toFixed(2),(c+r*Math.sin(a)).toFixed(2)];
 const a=pt(outer,a0),b=pt(outer,a1),d=pt(inner,a1),e=pt(inner,a0);
 return 'M'+a.join(' ')+' A'+outer+' '+outer+' 0 0 1 '+b.join(' ')+
  ' L'+d.join(' ')+' A'+inner+' '+inner+' 0 0 0 '+e.join(' ')+' Z';
}
function bullishSymbolIcon(type){
 if(type==='crypto')return '₿';
 if(type==='stocks')return '↗';
 if(type==='indices')return '▥';
 if(type==='forex')return '⇄';
 return '◈';
}
function marketForceBullishPanel(){
 const m=marketForceBullishMetrics(),asset=ASSET_BY_ID[m.id],q=quote(m.id);
 const dial=marketForceDialState(m);
 const feed=marketForceBullishFeedState(m.id);
 const message=marketForceBullishMessage(m);
 const selectedCategory=BULLISH_CATEGORY_CHOICES.find(row=>row[0]===marketForceFilter)||BULLISH_CATEGORY_CHOICES[0];
 const ring=MARKET_FORCE_BULLISH_CIRCUMFERENCE.toFixed(2);
 const slices=Array.from({length:56},(_,i)=>'<path class="bullish-detail-segment" data-bullish-segment="'+i+
  '" d="'+bullishRingSlice(i)+'" style="--slice:'+i+'"></path>').join('');
 const ticks=Array.from({length:40},(_,i)=>{
  const angle=i*2*Math.PI/40,x1=170+112*Math.sin(angle),y1=170-112*Math.cos(angle),
   x2=170+(i%5===0?123:117)*Math.sin(angle),y2=170-(i%5===0?123:117)*Math.cos(angle);
  return '<line class="'+(i%5===0?'major':'')+'" x1="'+x1.toFixed(2)+'" y1="'+y1.toFixed(2)+
   '" x2="'+x2.toFixed(2)+'" y2="'+y2.toFixed(2)+'"/>';
 }).join('');
 const iconTrend='<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M7 49 25 28l12 11 20-26M45 13h12v12" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 const chev='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 const marketIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 9 5-9 5-9-5 9-5Zm-9 10 9 5 9-5M3 17l9 5 9-5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>';
 const calendarIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 3v5M17 3v5M3 11h18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
 function metricCard(key,title,symbol){
  return '<div class="bullish-detail-metric bullish-detail-'+key+(dial.key===key?' is-dominant':'')+'" data-force-metric="'+key+'">'+
   '<span class="bullish-detail-metric-icon" aria-hidden="true">'+symbol+'</span>'+
   '<div><span>'+title+'</span><strong data-bullish-stat="'+key+'">'+(m.valid?m[key]+'%':'—')+'</strong></div></div>';
 }
 return '<section class="market-force-section bullish-detail-panel" data-force-bullish-panel data-force-tone="'+dial.key+'" aria-labelledby="marketForceTitle">'+
 '<div class="bullish-detail-heading"><div class="bullish-detail-title-group">'+
 '<span class="bullish-detail-arrow" aria-hidden="true">'+iconTrend+'</span><div>'+
 '<h2 id="marketForceTitle">Forza mercato</h2>'+
 '<p>Forza rialzista, neutrale o ribassista in base al prezzo</p></div></div>'+
 '<div class="bullish-detail-heading-right"><span class="bullish-detail-feed" data-bullish-feed data-feed-kind="'+feed.kind+'" title="'+esc(feed.description)+'">'+
 '<i aria-hidden="true"></i><span data-bullish-feed-text>'+esc(feed.label)+'</span></span>'+
 '<span class="bullish-detail-state" data-bullish-state data-direction="'+dial.key+'">'+
 '<i class="bullish-state-dot" aria-hidden="true"></i><span data-bullish-state-text>'+dial.label+'</span></span>'+
 '</div></div>'+
 '<div class="bullish-detail-toolbar">'+
 '<div class="bullish-detail-field bullish-detail-category-field"><label for="bullishGroup">'+marketIcon+'<span>Asset</span></label>'+
 '<div class="bullish-detail-category-picker">'+
 '<button id="bullishGroup" class="bullish-detail-category-trigger" type="button" data-bullish-category-toggle aria-expanded="'+String(bullishCategoryMenuOpen)+'" aria-controls="bullishCategoryList">'+
 '<span class="bullish-category-icon">'+selectedCategory[2]+'</span><span class="bullish-category-name">'+selectedCategory[1]+'</span>'+chev+'</button>'+
 '<div id="bullishCategoryList" class="bullish-detail-category-list" role="group" aria-label="Tipo di mercato"'+(!bullishCategoryMenuOpen?' hidden':'')+'>'+
 BULLISH_CATEGORY_CHOICES.map(([key,name,icon])=>'<button type="button" data-bullish-category="'+key+'" class="'+(key===marketForceFilter?'selected':'')+'" aria-pressed="'+String(key===marketForceFilter)+'">'+
 '<span class="bullish-category-icon" aria-hidden="true">'+icon+'</span><span>'+name+'</span>'+
 '<span class="bullish-category-check" aria-hidden="true">'+(key===marketForceFilter?'✓':'')+'</span></button>').join('')+
 '</div></div></div>'+
 '<div class="bullish-detail-field bullish-detail-instrument-field">'+
 '<div class="bullish-detail-asset-select"><span class="market-force-selected-logo" aria-hidden="true">'+(asset?assetLogo(asset):'◈')+'</span>'+
 '<select id="bullishAsset" aria-label="Seleziona un mercato">'+marketForceAssetOptions()+'</select>'+chev+'</div></div>'+
 '<div class="bullish-detail-field"><span class="bullish-detail-label">'+calendarIcon+'<span>Periodo</span></span>'+
 '<div class="bullish-detail-periods" role="group" aria-label="Periodo di analisi">'+
 MARKET_FORCE_BULLISH_PERIODS
 .map(p=>'<button type="button" data-bullish-period="'+p+'" aria-pressed="'+String(p===marketForceBullishPeriod)+'"'+(p===marketForceBullishPeriod?' class="active"':'')+'>'+p+'</button>').join('')+
 '</div></div></div>'+
 '<div class="bullish-detail-body"><div class="bullish-detail-dial-wrap">'+
 '<div class="bullish-detail-gauge" aria-label="Forza prevalente del prezzo">'+
 '<svg class="bullish-detail-dial-svg" viewBox="0 0 340 340" aria-hidden="true">'+
 '<circle class="bullish-detail-outer-guide" cx="170" cy="170" r="163"/>'+ 
 '<circle class="bullish-detail-orbit" cx="170" cy="170" r="163"/>'+
 '<circle class="bullish-detail-dial-track" cx="170" cy="170" r="142"/>'+
 '<circle class="bullish-detail-dial-progress" data-bullish-gauge cx="170" cy="170" r="132" stroke-dasharray="'+ring+'" stroke-dashoffset="'+ring+'"/>'+
 '<g class="bullish-detail-segments">'+slices+'</g>'+
 '<g class="bullish-detail-ticks">'+ticks+'</g>'+
 '<circle class="bullish-detail-inner-guide" cx="170" cy="170" r="104"/>'+
 '</svg>'+
 '<div class="bullish-detail-gauge-inner"><span class="bullish-detail-bull-icon" data-bullish-gauge-icon data-force-icon="'+dial.key+'" aria-hidden="true">'+marketForceDialIcon(dial.key)+'</span>'+
 '<strong data-bullish-gauge-value aria-live="polite">'+(m.valid?dial.score+'%':'—')+'</strong><small data-bullish-gauge-label data-caption-key="'+dial.key+'">FORZA<br>'+dial.caption+'</small></div></div></div>'+
 '<div class="bullish-detail-right">'+
 '<div class="bullish-live-quote" data-bullish-quote><span>'+esc(marketForceLeadLabel(asset,q))+'</span>'+
 '<strong data-bullish-price>'+esc(assetValue(asset))+'</strong>'+
 '<em data-bullish-delta data-trend="'+trend(q?.change)+'">'+esc(pct(q?.change))+'</em></div>'+
 '<div class="bullish-detail-assessment">'+
 '<strong data-bullish-assessment>'+esc(message[0])+'</strong>'+
 '<p data-bullish-description>'+esc(message[1])+'</p></div>'+
 '<div class="bullish-detail-metrics">'+metricCard('up','Rialzista',iconTrend)+
 metricCard('flat','Neutro','=')+metricCard('down','Ribassista','↘')+'</div>'+
 '<div class="bullish-detail-chart" data-bullish-chart data-bullish-chart-key="'+esc(marketForceBullishChartSignature(m))+'">'+marketForceBullishPlot(m)+'</div>'+
 '<div class="bullish-detail-source" data-bullish-source>'+esc(instrumentQuoteStatus(m.id))+'</div></div></div>'+
 '<div class="bullish-detail-footnote"><span><i aria-hidden="true"></i> Indicatore sintetico dal movimento del prezzo; non misura gli ordini di acquisto.</span>'+
 '<span>Quotazioni disponibili · nessun dato simulato</span></div>'+
 '</section>';
}
function patchMarketForceBullish(){
 const panel=document.querySelector('#pageContainer [data-force-bullish-panel]');
 if(!panel)return;
 const m=marketForceBullishMetrics(),messages=marketForceBullishMessage(m);
 const dial=marketForceDialState(m);
 if(panel.dataset.forceTone!==dial.key)panel.dataset.forceTone=dial.key;
 const q=quote(m.id),asset=ASSET_BY_ID[m.id],feed=marketForceBullishFeedState(m.id);
 const badge=panel.querySelector('[data-bullish-feed]');
 if(badge){
  if(badge.dataset.feedKind!==feed.kind)badge.dataset.feedKind=feed.kind;
  if(badge.title!==feed.description)badge.title=feed.description;
  const label=badge.querySelector('[data-bullish-feed-text]');
  if(label&&label.textContent!==feed.label)label.textContent=feed.label;
 }
 const livePrice=panel.querySelector('[data-bullish-price]'),
       liveDelta=panel.querySelector('[data-bullish-delta]');
 if(livePrice&&livePrice.textContent!==assetValue(asset))livePrice.textContent=assetValue(asset);
 if(liveDelta){
  const value=pct(q?.change);
  if(liveDelta.textContent!==value)liveDelta.textContent=value;
  liveDelta.dataset.trend=trend(q?.change);
 }
 const value=panel.querySelector('[data-bullish-gauge-value]');
 const text=m.valid?dial.score+'%':'—';
 if(value&&value.textContent!==text)value.textContent=text;
 const icon=panel.querySelector('[data-bullish-gauge-icon]');
 if(icon&&icon.dataset.forceIcon!==dial.key){icon.innerHTML=marketForceDialIcon(dial.key);icon.dataset.forceIcon=dial.key;}
 const caption=panel.querySelector('[data-bullish-gauge-label]');
 if(caption&&caption.dataset.captionKey!==dial.key){caption.innerHTML='FORZA<br>'+dial.caption;caption.dataset.captionKey=dial.key;}
 const segments=panel.querySelectorAll('[data-bullish-segment]');
 if(segments.length){
  const count=Math.round(segments.length*(m.valid?dial.score:0)/100);
  segments.forEach((segment,index)=>segment.classList.toggle('is-active',index<count));
 }
 const gauge=panel.querySelector('[data-bullish-gauge]');
 if(gauge){
  const offset=(MARKET_FORCE_BULLISH_CIRCUMFERENCE*(1-(m.valid?dial.score:0)/100)).toFixed(2);
  if(gauge.style.strokeDashoffset!==offset)gauge.style.strokeDashoffset=offset;
 }
 for(const key of ['up','flat','down']){
  const node=panel.querySelector('[data-bullish-stat="'+key+'"]'),label=m.valid?m[key]+'%':'—';
  if(node&&node.textContent!==label)node.textContent=label;
  const metric=panel.querySelector('[data-force-metric="'+key+'"]');
  if(metric)metric.classList.toggle('is-dominant',dial.key===key);
 }
 const head=panel.querySelector('[data-bullish-assessment]'),description=panel.querySelector('[data-bullish-description]');
 if(head&&head.textContent!==messages[0])head.textContent=messages[0];
 if(description&&description.textContent!==messages[1])description.textContent=messages[1];
 const status=panel.querySelector('[data-bullish-state]');
 if(status){
  const state=status.querySelector('[data-bullish-state-text]');
  if(state&&state.textContent!==dial.label)state.textContent=dial.label;
  status.dataset.direction=dial.key;
 }
 const source=panel.querySelector('[data-bullish-source]');
 if(source)source.textContent=instrumentQuoteStatus(m.id);
 marketForceLoadOHLC(m.id,marketForceBullishPeriod);
 const chart=panel.querySelector('[data-bullish-chart]');
 if(chart){
  const stamp=marketForceBullishChartSignature(m);
  if(chart.dataset.bullishChartKey!==stamp){
   chart.dataset.bullishChartKey=stamp;
   chart.innerHTML=marketForceBullishPlot(m);
  }
 }
}
function marketForceSetBullishPeriod(period){
 if(!MARKET_FORCE_BULLISH_PERIODS.includes(period))return;
 marketForceBullishPeriod=period;
 const panel=document.querySelector('#pageContainer .market-force-section');
 if(!panel)return;
 panel.outerHTML=marketForceSection();
 requestAnimationFrame(()=>requestAnimationFrame(()=>patchMarketForce()));
}

/* The selected reference design is the only Market Force view. */
function marketForceSection(){
 return marketForceBullishPanel();
}
function patchMarketForce(){
 // Clean up remnants of the legacy all-market logo gallery.
 document.querySelectorAll('#pageContainer .market-force-logo-gallery, #pageContainer #marketForceLogoGallery')
  .forEach(node=>node.remove());
 patchMarketForceBullish();
}
function setMarketForceFilter(key){
 if(!MARKET_FORCE_FILTERS.some(([id])=>id===key)||key===marketForceFilter)return;
 bullishCategoryMenuOpen=false;
 marketForceFilter=key;
 if(!MARKET_FORCE_BULLISH_PERIODS.includes(marketForceBullishPeriod))
  marketForceBullishPeriod='1D';
 marketForceAssetSearch='';
 save('marketForceFilter',key);
 const panel=document.querySelector('#pageContainer .market-force-section');
 if(!panel)return;
 panel.outerHTML=marketForceSection();
 requestAnimationFrame(()=>requestAnimationFrame(()=>patchMarketForce()));
}

function globalPage(){
 return globalCryptoHistoryPanel()+'<section class="market-index-strip">'+TOP_IDS.map(indexCard).join('')+'</section>'+
  '<div class="global-grid">'+regionList()+mapPanel()+
 '<aside class="aside-stack">'+QUOTE_GROUPS.map(sidePanel).join('')+'</aside>'+
 '<div class="region-photo-grid" aria-label="Panoramica fotografica delle regioni">'+REGIONS.map(photoCard).join('')+'</div></div>'+
 marketForceSection()+feedStatus();
}
function marketForcePage(){
 return marketForceSection()+feedStatus();
}
function secHeader(title,subtitle,actions){return '<div class="content-heading"><div><h2>'+esc(title)+'</h2><p>'+esc(subtitle||'')+'</p></div>'+(actions?'<div class="btn-group">'+actions+'</div>':'')+'</div>';}
function countMarketMood(){
 const q=ASSETS.filter(a=>quote(a.id)&&num(change(a.id)));
 return {up:q.filter(a=>change(a.id)>0).length,down:q.filter(a=>change(a.id)<0).length,flat:q.filter(a=>change(a.id)===0).length,total:q.length};
}
function overviewCard(label,value,note,cls=''){
 return '<article class="summary-card panel"><small>'+esc(label)+'</small><strong class="'+cls+'">'+esc(value)+'</strong><div class="micro-note">'+esc(note)+'</div></article>';
}
function homePage(){
 const s=countMarketMood();
 const g=(id)=>ASSET_BY_ID[id];
 const marketCards=['btc','eth','sol','sp500','nasdaq','dax'].map(indexCard).join('');
 return secHeader('Panoramica','Controlla gli indici e le criptovalute','<button class="btn btn-primary" type="button" data-page="global">'+sym('globe')+' Mappa mondiale</button>')+
 '<div class="summary-grid">'+overviewCard('Mercati disponibili',dataCount()+'/'+ASSETS.length,'Dati reali da fonti esterne')+
 overviewCard('Strumenti in rialzo',String(s.up),'Variazioni disponibili','color-up')+
 overviewCard('Strumenti in ribasso',String(s.down),'Ultima seduta / 24h','color-down')+
 overviewCard('Mercati nella watchlist',String(state.watch.length),'Salvati in questo browser')+'</div>'+
 secHeader('Indici e criptovalute','Grafici e variazioni')+'<div class="market-index-strip">'+marketCards+'</div>'+
  feedStatus();
}
function watchlistSelectedFontAttribute(){
 // Only known Settings font IDs can reach this HTML style attribute.
 const font=Object.hasOwn(VERTEX_FONT_FAMILIES,state.fontStyle)?state.fontStyle:'inter';
 return ' style="font-family:'+esc(VERTEX_FONT_FAMILIES[font])+' !important;font-weight:600 !important;font-variant-numeric:normal !important;font-feature-settings:normal !important"';
}
function tableForAssets(items,emptyTitle){
 if(!items.length)return '<div class="empty-state"><h3>'+esc(emptyTitle||'Nessun mercato da mostrare')+'</h3><p>Modifica la ricerca o aggiungi strumenti alla watchlist.</p></div>';
 return '<div class="data-table-scroll watchlist-data-table" data-watchlist-font="'+esc(state.fontStyle)+'"><table class="data-table watchlist-font-table"><thead><tr><th>Strumento</th><th>Ultimo prezzo</th><th>Variazione</th><th>Storico</th><th>Fonte</th></tr></thead><tbody>'+
 items.map(a=>'<tr tabindex="0" data-asset="'+a.id+'" aria-label="Dettagli '+esc(a.name)+'"><td><span class="market-table-asset">'+(showAssetLogo(a)?assetLogo(a):'')+'<span><strong>'+esc(a.name)+'</strong><small>'+esc(a.symbol)+'</small></span></span></td>'+
 '<td class="watchlist-price-cell '+quotePriceClass(a.id)+'"><span class="watchlist-value watchlist-price-number"'+watchlistSelectedFontAttribute()+'>'+assetValue(a)+'</span></td><td class="watchlist-change-cell '+classArrow(a.id)+'"><span class="watchlist-value watchlist-change-number"'+watchlistSelectedFontAttribute()+'>'+pct(change(a.id))+'</span></td>'+
 '<td class="'+classArrow(a.id)+'">'+sparkLine(a.id,90,26)+'</td><td><small>'+esc(a.group==='crypto'?'Binance/CoinGecko':a.group==='forex'?'Broker MT5/Yahoo':'Yahoo Finance')+'</small></td></tr>').join('')+
 '</tbody></table></div>';
}

/* Visual Markets gallery: charts only from actual historical candles or price data. */
const MARKET_CHART_GROUPS=[
 ['crypto','Criptovalute'],['commodities','Materie prime'],['bigtech','Big Tech'],
 ['tech','Tech · Indici ed ETF'],['markets','Indici mondiali'],['forex','Forex']
];
function marketCategory(a){return a.sector==='tech'?'tech':a.group;}
function marketFilterMatch(a){return state.marketFilter==='all'||marketCategory(a)===state.marketFilter;}
/* Preview cards use only observed prices on the same original OHLC venue.
   The active day's sampled high/low may be incomplete; never draw phantom bars. */
function marketPreviewCandles(id,base){
 if(base.length<2)return base;
 const asset=ASSET_BY_ID[id],q=quote(id),ticks=chartObservedQuotes.get(id);
 if(!asset||!q||!ticks?.length)return base;
 const source=String(q.candleSource||'').toLowerCase();
 const compatible=venue=>venue==='yahoo'&&asset.group!=='crypto'||
  venue==='binance'&&asset.group==='crypto'&&source.includes('binance')||
  venue==='lbank'&&asset.group==='crypto'&&source.includes('lbank');
 const out=base.slice(),now=Date.now();
 let bucket=chartBucket(Number(base[base.length-1].t)*1000,86400000);
 const minimum=Number(base[base.length-1].t)*1000;
 for(const tick of ticks){
  if(!compatible(tick.venue)||tick.ts<minimum||tick.ts>now+60000||
     tick.ts<now-4*3600000)continue;
  const next=chartBucket(tick.ts,86400000);
  if(next<bucket)continue;
  if(next>bucket){
   out.push({t:next/1000,o:tick.price,h:tick.price,l:tick.price,c:tick.price,observed:true});
   bucket=next;
  }else{
   const i=out.length-1,p=out[i];
   out[i]={...p,h:Math.max(Number(p.h),tick.price),
    l:Math.min(Number(p.l),tick.price),c:tick.price,observed:true};
  }
 }
 return out.slice(-48);
}
/* Markets gallery: lazily load real OHLC for the 186 added cryptocurrencies.
   The compact quote feed has no historical candles for those assets. Each
   thumbnail reads the same verified same-origin archive as MAX; optional
   direct CoinGecko retrieval is attempted only for visible, missing archives.
   Never synthesize candle data from 24h % changes or spot-price series. */
const marketCryptoHistoryPreviews=new Map();
const marketCryptoHistoryQueue=[];
let marketCryptoHistoryActive=0,marketCryptoHistoryObserver=null;
let marketCryptoHistoryApiPauseUntil=0;
const MARKET_CRYPTO_PREVIEW_CONCURRENCY=3;
function marketCryptoHistoryDate(seconds){
 const time=Number(seconds)*1000;
 if(!Number.isFinite(time))return 'n.d.';
 return new Intl.DateTimeFormat('it-IT',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(time));
}
function redrawMarketCryptoHistoryPreview(id){
 if(!['markets','workspace'].includes(state.page))return;
 document.querySelectorAll('#pageContainer .market-chart-card[data-asset]').forEach(card=>{
  if(card.dataset.asset!==id)return;
  const chart=card.querySelector('.market-mini-chart');
  if(chart)chart.innerHTML=marketChartPlot(id);
  if(miniCandleHover?.card===card)hideMiniCandle(card);
 });
}
async function loadMarketCryptoHistoryPreview(id){
 const asset=ASSET_BY_ID[id];
 if(!asset||asset.group!=='crypto')return null;
 // Markets thumbnail: show genuine recent 5-minute OHLC when available;
 // otherwise show numerous observed, explicitly sampled 10-minute candles.
 // Monthly candles are considered only if there is no recent detail.
 // MAX preview: archived OHLC comes first; short live periods are available inside the full chart.
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),11500);
 let record=null;
 try{
  const path=(id==='ore'?'./ore-chart-history.json':
   './chart-history/crypto/'+encodeURIComponent(id)+'.json')+'?v='+
   Math.floor(Date.now()/3600000);
  const response=await fetch(path,{signal:controller.signal,cache:'force-cache'});
  if(response.ok){
   const data=await response.json();
   if(id==='ore'){
    if(data.pair!=='ORE/USDT'||data.mint!=='oreoU2P8bN6jkk3jbaiVxYnG1dCXcYxwhwyK9jSybcp')
     throw Error('Archivio ORE non verificato');
   }else if(!data||data.id!==id||
    (asset.coingeckoId&&data.coingeckoId&&data.coingeckoId!==asset.coingeckoId))
    throw Error('Identità dello storico non corrispondente');
   const monthly=chartReadAllCandles(id==='ore'?
    (data.sets?.day1?.candles||data.sets?.hour4?.candles||[]):data.candles);
   const recent=chartReadAllCandles(id==='ore'?[]:data.recentCandles);
   const rows=monthly.length>=2?monthly:recent;
   if(rows.length>=2){
    record={
     status:'ready',candles:rows,
     source:String(id==='ore'?'LBank Spot · ORE/USDT':data.source||'Archivio OHLC verificato').slice(0,180),
     first:rows[0].t,last:rows[rows.length-1].t,
     resolution:monthly.length>=2?
      id==='ore'?'giornaliera':data.timeframe==='1mo'?'1 mese':
       data.timeframe==='1d'?'1 giorno':'4 giorni':
      '4 ore',
     partial:data.partial===true
    };
   }
  }
 }catch(_error){
  // A missing, corrupt or stale archive may still have a verified remote source.
 }finally{clearTimeout(timer);}
 if(record)return record;
 // Genuine sampled prices are a LINE graph, not synthetic OHLC candles.
 try{
  const prices=await chartLoadObservedPriceArchive(asset,controller.signal);
  if(prices?.points?.length>=2){
   const sampled=chartSampledCandlesFromPrices(prices.points,7);
   if(sampled.length>=2)return {
    status:'ready',candles:sampled,sampled:true,
    source:prices.source+' · max/min solo fra rilevazioni giornaliere',
    resolution:'1 settimana · candele campionate',
    first:sampled[0].t,
    last:sampled[sampled.length-1].t,partial:true
   };
   // Two true price observations are sufficient for a LINE, not for
   // inventing candle high/low data. A short honest chart beats no chart.
   return {status:'ready',linePoints:prices.points,
    source:prices.source,resolution:'rilevazioni disponibili',
    first:prices.points[0].t,last:prices.points.at(-1).t,
    partial:true};
  }
 }catch(_error){/* Price history might not be indexed for this token. */}
 if(Date.now()<marketCryptoHistoryApiPauseUntil)return null;
 const fallbackCtl=new AbortController(),deadline=setTimeout(()=>fallbackCtl.abort(),9000);
 try{
  // The 365-day CoinGecko OHLC response has genuine ~4-day candles.
  // Do not mistake them for 1-minute or native exchange candles.
  const rows=await chartCoinGeckoCandles(asset,365,fallbackCtl);
  if(rows.length>=2)return {
   status:'ready',candles:rows,
   source:'CoinGecko · OHLC in USD',
   first:rows[0].t,last:rows[rows.length-1].t,
   resolution:'4 giorni',partial:true
  };
 }catch(error){
  if(String(error?.message||'').includes('429'))
   marketCryptoHistoryApiPauseUntil=Date.now()+10*60000;
 }finally{clearTimeout(deadline);}
 return null;
}

const MARKET_HISTORY_SUCCESS_TTL=30*60000;
const MARKET_HISTORY_RETRY_TTL=12*60000;
function pumpMarketCryptoHistoryPreviews(){
 while(marketCryptoHistoryActive<MARKET_CRYPTO_PREVIEW_CONCURRENCY&&marketCryptoHistoryQueue.length){
  const id=marketCryptoHistoryQueue.shift();
  if(ASSET_BY_ID[id]?.group!=='crypto')continue;
  marketCryptoHistoryActive++;
  marketCryptoHistoryPreviews.set(id,{status:'loading'});
  redrawMarketCryptoHistoryPreview(id);
  loadMarketCryptoHistoryPreview(id).then(record=>{
   marketCryptoHistoryPreviews.set(id,{...(record||{status:'unavailable'}),fetchedAt:Date.now()});
  }).catch(()=>{
   marketCryptoHistoryPreviews.set(id,{status:'unavailable',fetchedAt:Date.now()});
  }).finally(()=>{
   marketCryptoHistoryActive--;
   redrawMarketCryptoHistoryPreview(id);
   pumpMarketCryptoHistoryPreviews();
  });
 }
}
function queueMarketCryptoHistoryPreview(id){
 const asset=ASSET_BY_ID[id];
 if(!asset||asset.group!=='crypto')return;
 const previous=marketCryptoHistoryPreviews.get(id);
 if(previous?.status==='loading'||previous?.status==='queued')return;
 const ttl=previous?.status==='ready'?MARKET_HISTORY_SUCCESS_TTL:MARKET_HISTORY_RETRY_TTL;
 if(previous&&Date.now()-(previous.fetchedAt||0)<ttl)return;
 marketCryptoHistoryPreviews.set(id,{status:'queued'});
 marketCryptoHistoryQueue.push(id);
 pumpMarketCryptoHistoryPreviews();
}
function observeMarketCryptoHistoryPreviews(){
 marketCryptoHistoryObserver?.disconnect();
 marketCryptoHistoryObserver=null;
 if(!['markets','workspace'].includes(state.page))return;
 const cards=Array.from(document.querySelectorAll('#pageContainer .market-chart-card[data-asset]'))
  .filter(card=>ASSET_BY_ID[card.dataset.asset]?.group==='crypto');
 if(!cards.length)return;
 if(typeof IntersectionObserver==='undefined'){
  cards.slice(0,12).forEach(card=>queueMarketCryptoHistoryPreview(card.dataset.asset));
  return;
 }
 marketCryptoHistoryObserver=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   marketCryptoHistoryObserver?.unobserve(entry.target);
   queueMarketCryptoHistoryPreview(entry.target.dataset.asset);
  }
 },{rootMargin:'180px 0px',threshold:0.01});
 cards.forEach(card=>marketCryptoHistoryObserver.observe(card));
}
const marketPreviewCache=new Map();
function marketPreviewCandleData(id){
 const historical=marketCryptoHistoryPreviews.get(id);
 if(historical?.status==='ready'&&Array.isArray(historical.candles))
  return historical.candles;
 const q=quote(id);
 if(!q||!Array.isArray(q.candles))return [];
 const version=chartObservedVersions.get(id)||0,epoch=Math.floor(Date.now()/60000);
 const cached=marketPreviewCache.get(id);
 if(cached&&cached.base===q.candles&&cached.version===version&&
    cached.epoch===epoch&&cached.source===q.candleSource)return cached.result;
 const valid=c=>{
  if(!c)return false;
  const o=Number(c.o),h=Number(c.h),l=Number(c.l),cl=Number(c.c);
  return [o,h,l,cl].every(Number.isFinite)&&o>0&&l>0&&cl>0&&
   h>=Math.max(o,cl)&&l<=Math.min(o,cl);
 };
 const result=marketPreviewCandles(id,q.candles.filter(valid).slice(-48));
 marketPreviewCache.set(id,{base:q.candles,version,epoch,source:q.candleSource,result});
 if(marketPreviewCache.size>250)marketPreviewCache.delete(marketPreviewCache.keys().next().value);
 return result;
}
/* Markets previews retain all archived data. Only SVG bars are compacted,
   aggregating adjacent genuine OHLC with true open/high/low/close. */
const MARKET_PREVIEW_MAX_BARS=100;
function marketPreviewVisibleCandles(id){
 const rows=marketPreviewCandleData(id);
 if(ASSET_BY_ID[id]?.group!=='crypto'||rows.length<=MARKET_PREVIEW_MAX_BARS)
  return rows;
 const batchSize=Math.ceil(rows.length/MARKET_PREVIEW_MAX_BARS),packed=[];
 for(let i=0;i<rows.length;i+=batchSize){
  const batch=rows.slice(i,i+batchSize),first=batch[0],last=batch.at(-1);
  packed.push({t:first.t,endT:last.t,o:first.o,
   h:Math.max(...batch.map(c=>Number(c.h))),
   l:Math.min(...batch.map(c=>Number(c.l))),c:last.c,
   aggregated:true,observations:batch.length});
 }
 return packed;
}
function marketChartPlot(id){
 const q=quote(id),W=320,H=142,L=10,R=10,T=10,B=14,chartW=W-L-R,chartH=H-T-B;
 const grid='<path d="M10 42H310 M10 82H310 M10 122H310" stroke="currentColor" stroke-opacity=".13" stroke-width=".7" fill="none"/>';
 const plot=(svg,note)=>'<svg viewBox="0 0 320 142" preserveAspectRatio="none" aria-hidden="true">'+grid+svg+'</svg><span class="market-chart-note">'+note+'</span>';
 const observed=marketCryptoHistoryPreviews.get(id);
 if(ASSET_BY_ID[id]?.group==='crypto'&&observed?.status!=='ready'){
  return '<span class="market-chart-unavailable">'+
   (observed?.status==='unavailable'?'Storico MAX non disponibile dalla fonte':
    'Caricamento dello storico completo disponibile…')+'</span>'+
   '<span class="market-chart-note">MAX · prima e ultima candela verificata · nessun dato simulato</span>';
 }
 if(observed?.status==='ready'&&Array.isArray(observed.linePoints)&&
    observed.linePoints.length>=2){
  const values=observed.linePoints.map(p=>Number(p.p));
  const low=Math.min(...values),high=Math.max(...values);
  const pad=Math.max((high-low)*.08,high*.0001,1e-12);
  const first=Number(observed.linePoints[0].t),last=Number(observed.linePoints.at(-1).t);
  const timeSpan=Math.max(1,last-first),span=Math.max(1e-12,high-low+pad*2);
  const path=observed.linePoints.map((point,i)=>
   (i?'L':'M')+(L+(Number(point.t)-first)/timeSpan*chartW).toFixed(2)+' '+
   (T+(high+pad-Number(point.p))/span*chartH).toFixed(2)).join(' ');
  const color=values.at(-1)>=values[0]?'#18d8a0':'#f57185';
  return plot('<path d="'+path+'" stroke="'+color+
   '" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>',
   'Prezzi realmente osservati · linea (non OHLC) · '+
   esc(marketCryptoHistoryDate(first))+' – '+esc(marketCryptoHistoryDate(last))+
   ' · '+esc(observed.source));
 }
 const candles=marketPreviewVisibleCandles(id);
 if(candles.length>=2){
  const low=Math.min(...candles.map(c=>Number(c.l))),high=Math.max(...candles.map(c=>Number(c.h)));
  const pad=Math.max((high-low)*.09,high*.0002),min=low-pad,max=high+pad;
  // Sparse real history stays sparse, but a handful of candles should sit
  // together at the right instead of being stretched across the whole card.
  const slots=Math.max(18,candles.length),lead=slots-candles.length;
  const y=v=>T+(max-v)/(max-min)*chartH,step=chartW/slots;
  const paths=candles.map((c,i)=>{
   const o=Number(c.o),cl=Number(c.c),x=L+(lead+i+.5)*step,co=cl>=o?'#18d8a0':'#f57185';
   const yo=y(o),yc=y(cl),cw=Math.max(1.8,Math.min(11,step*.82));
   return '<path d="M'+x.toFixed(2)+' '+y(Number(c.h)).toFixed(2)+'V'+y(Number(c.l)).toFixed(2)+'" stroke="'+co+'" stroke-width="1.15"/>'+
    '<rect x="'+(x-cw/2).toFixed(2)+'" y="'+Math.min(yo,yc).toFixed(2)+'" width="'+cw.toFixed(2)+'" height="'+Math.max(1,Math.abs(yo-yc)).toFixed(2)+'" rx=".5" fill="'+co+'"/>';
  }).join('');
  const historical=marketCryptoHistoryPreviews.get(id);
  const note=historical?.status==='ready'?
   'MAX · '+(historical.sampled?'Candele campionate · max/min fra prezzi osservati, non OHLC exchange':'Storico OHLC reale')+
   ' · '+esc(historical.resolution)+' · '+esc(marketCryptoHistoryDate(historical.first))+
   ' – '+esc(marketCryptoHistoryDate(historical.last))+' · '+esc(historical.source)+
   (historical.candles?.length>candles.length?' · '+historical.candles.length+' candele aggregate in '+candles.length+' barre OHLC':''):
   'Candele OHLC · '+candles.length+' barre'+(candles[candles.length-1]?.observed?' · ultima candela parziale':'')+
   (q&&q.candleSource?' · '+esc(q.candleSource):'');
  return plot(paths,note);
 }
 const status=marketCryptoHistoryPreviews.get(id);
 if(ASSET_BY_ID[id]?.group==='crypto'&&status?.status==='loading')
  return '<span class="market-chart-unavailable">Caricamento dello storico OHLC verificato…</span>'+
   '<span class="market-chart-note">Archivio della criptovaluta · nessuna candela simulata</span>';
 if(ASSET_BY_ID[id]?.group==='crypto'&&status?.status==='queued')
  return '<span class="market-chart-unavailable">Storico in coda di caricamento…</span>';
 if(ASSET_BY_ID[id]?.group==='crypto'&&status?.status==='unavailable')
  return '<span class="market-chart-unavailable">Storico OHLC non disponibile dalla fonte</span>'+
   '<span class="market-chart-note">Apri il grafico completo per riprovare · nessun dato simulato</span>';
 return '<span class="market-chart-unavailable">Candele OHLC non disponibili per questo strumento</span>'+
  '<span class="market-chart-note">Nessun grafico a linee o candele simulate</span>';
}

function instrumentQuoteStatus(id){
 const q=quote(id);
 if(!q||!num(q.value)||q.value<=0)return 'Quotazione non disponibile';
 const asset=ASSET_BY_ID[id];
 const focusedLive=asset?.group==='crypto'&&focusedChartStream.id===id&&
  focusedChartStream.connected&&Date.now()-focusedChartStream.last<25000;
 const connected=asset&&asset.group==='crypto'?liveConnected()||focusedLive:
  asset&&asset.group==='forex'?fxConnected():false;
 const isLive=connected&&q.live===true&&Number.isFinite(q.received)&&
  Date.now()-q.received>=0&&Date.now()-q.received<(asset.group==='crypto'?25000:45000);
 if(isLive)return '● LIVE · '+(q.source||'streaming')+' · '+refTime(id);
 if(asset&&asset.group==='crypto'&&q.polled===true&&Number.isFinite(q.received)&&
   Date.now()-q.received<45000)
  return '↻ Binance Spot REST ~15 s · '+refTime(id)+' · non WebSocket';
 const t=Date.parse(q.time||'');
 const old=Number.isFinite(t)&&Date.now()-t>20*60000;
 return (old?'◌ Ultima quotazione · ':'↻ Quotazione aggiornata · ')+refTime(id)+
  (Number.isFinite(q.delayMinutes)&&q.delayMinutes>0?' · ritardo fonte '+q.delayMinutes+' min':
   ' · fonte anche differita');
}
function marketChartCard(a){
 const q=quote(a.id),cat=marketCategory(a);
 const label={markets:'Indice',tech:'Tech',bigtech:'Azione',commodities:'Materia prima',forex:'Cambio',crypto:'Crypto'}[cat]||cat;
 return '<button type="button" class="market-chart-card" data-asset="'+esc(a.id)+'" data-trend="'+trend(q&&q.change)+'" aria-label="Apri grafico completo di '+esc(a.name)+'">'+
 '<span class="market-chart-top">'+(showAssetLogo(a)?assetLogo(a):'')+
 '<span class="market-chart-title"><strong>'+esc(a.short||a.name)+'</strong><small>'+esc(a.symbol)+' · '+label+'</small></span></span>'+
 '<span class="market-chart-values"><strong class="asset-price '+quotePriceClass(a.id)+'">'+assetValue(a)+'</strong>'+
 '<span class="asset-change '+classArrow(a.id)+'">'+pct(q&&q.change)+'</span></span>'+
 '<small class="market-quote-asof">'+esc(instrumentQuoteStatus(a.id))+'</small>'+
 '<span class="market-mini-chart">'+marketChartPlot(a.id)+'</span>'+ 
  '<span class="mini-candle-tooltip" aria-hidden="true" hidden></span>'+
 '<span class="market-chart-open">'+(a.group==='crypto'?'Apri MAX e scegli un periodo · ':'Grafico completo · ')+'EMA · RSI · Stoch RSI · MACD</span></button>';
}
function marketsCards(items){
 if(!items.length)return '<div class="empty-state"><h3>Nessuno strumento trovato</h3><p>Modifica ricerca o categoria.</p></div>';
 return MARKET_CHART_GROUPS.map(([group,title])=>{
  const assets=items.filter(a=>marketCategory(a)===group);
  if(!assets.length)return '';
  return '<section class="market-chart-section" aria-label="'+esc(title)+'">'+
   '<div class="market-chart-section-head"><h3>'+esc(title)+'</h3><span>'+assets.length+' grafici</span></div>'+
   '<div class="market-chart-grid">'+assets.map(marketChartCard).join('')+'</div></section>';
 }).join('');
}
const marketMiniDirty=new Set();
let miniCandlePointer=null,miniCandleHover=null,miniCandleSuppressClickUntil=0;
function inspectMiniCandle(card,clientX){
 if(!card||!card.isConnected)return;
 // Observed price lines are not OHLC candlesticks; omit OHLC tooltip.
 if(marketCryptoHistoryPreviews.get(card.dataset.asset)?.linePoints?.length>=2){
  const tip=card.querySelector('.mini-candle-tooltip');
  if(tip)tip.hidden=true;
  return;
 }
 const svg=card.querySelector('.market-mini-chart svg');
 const tooltip=card.querySelector('.mini-candle-tooltip');
 if(!svg||!tooltip)return;
 const candles=marketPreviewVisibleCandles(card.dataset.asset);
 if(candles.length<2){tooltip.hidden=true;return;}
 const box=svg.getBoundingClientRect();
 if(!box.width)return;
 const chartX=((clientX-box.left)/box.width)*320;
 const slots=Math.max(18,candles.length),lead=slots-candles.length;
 const candidate=Math.floor((chartX-10)/(300/slots))-lead;
 if(candidate<0||candidate>=candles.length){tooltip.hidden=true;return;}
 const index=candidate;
 const candle=candles[index];
 const tooltipKey=[candle.t,candle.h,candle.l,candle.observed||false].join(':');
 if(miniCandleHover?.card===card&&miniCandleHover.index===index&&
    tooltip.dataset.candleKey===tooltipKey&&!tooltip.hidden){
  miniCandleHover.clientX=clientX;return;
 }
 if(tooltip.dataset.candleKey!==tooltipKey){
  tooltip.innerHTML=candleTooltipMarkup(candle)+(candle.aggregated?
   '<span class="candle-tooltip-partial">Barra riassuntiva · fino al '+esc(marketCryptoHistoryDate(candle.endT))+'</span>':'');
  tooltip.dataset.candleKey=tooltipKey;
 }
 tooltip.hidden=false;
 // Position this compact label so its lower edge reaches the candle LOW,
 // using the same real OHLC scale as the miniature SVG.
 const cardBox=card.getBoundingClientRect();
 const low=Math.min(...candles.map(c=>Number(c.l)));
 const high=Math.max(...candles.map(c=>Number(c.h)));
 const pad=Math.max((high-low)*.09,high*.0002),min=low-pad,max=high+pad;
 const candleY=10+(max-Number(candle.l))/(max-min)*(142-10-14);
 const xInSvg=10+(lead+index+.5)*300/slots;
 const localX=box.left-cardBox.left+(xInSvg/320)*box.width;
 const localLowY=box.top-cardBox.top+(candleY/142)*box.height;
 positionCandleTooltip(tooltip,card,localX,localLowY);
 let guide=svg.querySelector('[data-mini-candle-guide]');
 if(!guide){
  guide=document.createElementNS('http://www.w3.org/2000/svg','rect');
  guide.setAttribute('data-mini-candle-guide','1');
  guide.setAttribute('fill','rgba(95,173,220,.23)');
  guide.setAttribute('pointer-events','none');
  svg.appendChild(guide);
 }
 const step=300/slots;
 guide.setAttribute('x',String(10+(lead+index)*step));
 guide.setAttribute('y','10');
 guide.setAttribute('width',String(Math.max(1,step)));
 guide.setAttribute('height','118');
 miniCandleHover={card,clientX,index};
}
function hideMiniCandle(card){
 if(!card)return;
 const tooltip=card.querySelector('.mini-candle-tooltip');
 if(tooltip)tooltip.hidden=true;
 const guide=card.querySelector('[data-mini-candle-guide]');
 if(guide)guide.remove();
 if(miniCandleHover?.card===card)miniCandleHover=null;
}
function setupMiniCandleInteractions(){
 const page=$('#pageContainer');
 page.addEventListener('pointerdown',e=>{
  if(!['markets','workspace'].includes(state.page))return;
  const chart=e.target.closest('.market-mini-chart');
  if(!chart)return;
  miniCandlePointer={chart,id:e.pointerId,x:e.clientX,y:e.clientY,dragged:false};
  if(e.pointerType==='touch')e.preventDefault();
  try{chart.setPointerCapture(e.pointerId)}catch(_error){}
  inspectMiniCandle(chart.closest('.market-chart-card'),e.clientX);
 });
 page.addEventListener('pointermove',e=>{
  if(!['markets','workspace'].includes(state.page))return;
  const chart=e.target.closest('.market-mini-chart')||
   (miniCandlePointer?.id===e.pointerId?miniCandlePointer.chart:null);
  if(!chart)return;
  if(miniCandlePointer?.id===e.pointerId){
   if(Math.hypot(e.clientX-miniCandlePointer.x,e.clientY-miniCandlePointer.y)>9)
    miniCandlePointer.dragged=true;
  }
  inspectMiniCandle(chart.closest('.market-chart-card'),e.clientX);
 });
 const finish=e=>{
  if(miniCandlePointer?.id!==e.pointerId)return;
  if(miniCandlePointer.dragged)miniCandleSuppressClickUntil=Date.now()+550;
  // Remove the rectangle and LOW indicator as soon as touch/mouse is lifted.
  hideMiniCandle(miniCandlePointer.chart.closest('.market-chart-card'));
  miniCandlePointer=null;
 };
 page.addEventListener('pointerup',finish);
 page.addEventListener('pointercancel',finish);
 page.addEventListener('pointerleave',e=>{
  if(!e.target.classList?.contains('market-mini-chart')||e.pointerType==='touch')return;
  if(miniCandlePointer?.chart===e.target)return;
  hideMiniCandle(e.target.closest('.market-chart-card'));
 },true);
}
function updateMarketsSnapshotCharts(){
 if(!['markets','workspace'].includes(state.page)||!marketMiniDirty.size)return;
 const bottom=window.innerHeight+180;
 document.querySelectorAll((state.page==='workspace'?'#workspaceGrid':'#marketRows')+' .market-chart-card[data-asset]').forEach(card=>{
  const id=card.dataset.asset;
  if(!marketMiniDirty.has(id))return;
  // Don't generate hundreds of SVG paths for offscreen market cards.
  const bounds=card.getBoundingClientRect();
  if(bounds.bottom< -180||bounds.top>bottom)return;
  const node=card.querySelector('.market-mini-chart');
  if(!node){marketMiniDirty.delete(id);return;}
  const next=marketChartPlot(id);
  if(node.innerHTML!==next){
   node.innerHTML=next;
   if(miniCandleHover?.card===card)inspectMiniCandle(card,miniCandleHover.clientX);
  }
  marketMiniDirty.delete(id);
 });
}
function marketsPage(){
 const options=[['all','Tutti'],['markets','Indici'],['tech','Tech'],['bigtech','Big Tech'],['commodities','Materie prime'],['forex','Forex'],['crypto','Crypto']];
 const text=state.marketSearch.trim().toLowerCase();
 const filtered=ASSETS.filter(a=>marketFilterMatch(a)&&(!text||(a.name+' '+a.symbol+' '+(a.country||'')).toLowerCase().includes(text)));
 return (window.VertexHeatmap?.page()||'')+
  '<div class="vh-charts-anchor" id="vertexMarketsCharts"></div>'+
  secHeader('Tutti i grafici dei mercati','Grafici visibili per ogni strumento: selezionane uno per aprire le medie mobili e gli indicatori',
 '<a class="btn btn-small" href="#global">'+sym('globe')+' Mappa mondiale</a>')+
  '<section class="content-card panel markets-gallery"><div class="filter-row"><div class="tab-filters" role="group" aria-label="Categorie mercati">'+
 options.map(([id,label])=>'<button type="button" data-filter="'+id+'" class="'+(state.marketFilter===id?'active':'')+'">'+label+'</button>').join('')+
 '</div><input class="filter-input" type="search" id="marketSearch" value="'+esc(state.marketSearch)+'" placeholder="Cerca per nome o ticker..." aria-label="Filtra strumenti"></div>'+
 '<p class="markets-gallery-info">Crypto · MAX: tutte le candele storiche disponibili, dalla prima all’ultima registrata. Le miniatura riassumono barre OHLC consecutive senza inventare prezzi; tocca una scheda per scorrere lo storico e scegliere 1H, 1D, 1W, 1M o MAX. Se la fonte offre solo osservazioni campionate, sono segnalate come non OHLC di borsa. Alcuni archivi possono essere parziali.</p>'+
 '<div id="marketRows">'+marketsCards(filtered)+'</div></section>'+feedStatus();
}

function watchlistPage(){
 const assets=state.watch.map(id=>ASSET_BY_ID[id]).filter(Boolean);
 return secHeader('La tua Watchlist','Preferiti memorizzati solo in questo browser','<button type="button" class="btn btn-primary" data-page="markets">'+sym('plus')+' Aggiungi mercati</button>')+
 '<section class="content-card panel"><h3>Strumenti preferiti ('+assets.length+')</h3>'+tableForAssets(assets,'La watchlist è vuota')+
 '<p class="subnote">Apri uno strumento e premi ☆ Watchlist per salvarlo o rimuoverlo.</p></section>'+feedStatus();
}
// Portfolio records remain local to the browser. Every add/edit/delete writes
// a complete validated next array before changing in-memory holdings.
let portfolioEditIndex=-1;
let portfolioMemoryOnly=false;
function portfolioStorageTemporary(){
 if(portfolioMemoryOnly)return true;
 try{return sessionStorage.getItem(STORE+'holdings-session')!==null}
 catch(_e){return false}
}
function portfolioStorageWarning(){
 if(portfolioMemoryOnly){
  return '<p class="portfolio-storage-warning" role="status">Attenzione: il browser blocca il salvataggio dei dati. Questa posizione è visibile soltanto finché la pagina rimane aperta: se aggiorni o chiudi la pagina potresti perderla. Per conservarla, abilita i dati dei siti e apri il sito tramite HTTPS.</p>';
 }
 if(portfolioStorageTemporary()){
  return '<p class="portfolio-storage-warning" role="status">Attenzione: il browser non consente il salvataggio permanente. Le posizioni sono conservate soltanto per questa sessione; possono scomparire alla chiusura del browser. Per conservarle, abilita la memoria dei siti o usa la versione HTTPS.</p>';
 }
 return '';
}
function portfolioFormError(message,fieldId){
 const box=$('#portfolioFormFeedback');
 if(box){
  box.textContent=message;
  box.hidden=false;
  box.classList.add('is-error');
 }
 if(fieldId){
  const input=$('#'+fieldId);
  if(input){input.setAttribute('aria-invalid','true');input.focus()}
 }
 toast(message);
}
function parsePortfolioNumber(value){
 let raw=String(value==null?'':value).trim().replace(/[\s\u00a0\u202f]/g,'');
 raw=raw.replace(/^(?:USD|USDT|EUR|€|\$)/i,'').replace(/(?:USD|USDT|EUR|€|\$)$/i,'');
 // Preserve scientific notation for very small crypto amounts during edits.
 if(/^\d+(?:[.,]\d+)?e[+-]?\d+$/i.test(raw)){
  const scientific=Number(raw.replace(',','.'));
  return Number.isFinite(scientific)&&scientific>=0?scientific:NaN;
 }
 if(!raw||!/^[0-9.,]+$/.test(raw))return NaN;
 const commas=(raw.match(/,/g)||[]).length,dots=(raw.match(/\./g)||[]).length;
 let normalized=raw;
 if(commas&&dots){
  // Accept both Italian "1.234,56" and English "1,234.56".
  const decimal=raw.lastIndexOf(',')>raw.lastIndexOf('.')?',':'.';
  normalized=raw.split(decimal==='.'?',':'.').join('').replace(decimal,'.');
 }else if(commas>1||dots>1){
  const sep=commas?',':'.';
  if(!new RegExp('^\\d{1,3}(?:\\'+sep+'\\d{3})+$').test(raw))return NaN;
  normalized=raw.split(sep).join('');
 }else if(commas){
  normalized=raw.replace(',','.');
 }
 if(!/^\d+(?:\.\d+)?$/.test(normalized))return NaN;
 const n=Number(normalized);
 return Number.isFinite(n)?n:NaN;
}
function portfolioUsd(value){
 if(!Number.isFinite(value))return '—';
 return (value<0?'-':'')+'$'+Math.abs(value).toLocaleString('it-IT',
  {minimumFractionDigits:2,maximumFractionDigits:2});
}
function portfolioQuantity(value){
 return Number.isFinite(value)?value.toLocaleString('it-IT',
  {minimumFractionDigits:0,maximumFractionDigits:18}):'—';
}
function portfolioUnitUsd(value){
 if(!Number.isFinite(value))return '—';
 const abs=Math.abs(value),digits=abs>0&&abs<1?
  Math.min(18,Math.max(2,Math.ceil(-Math.log10(abs))+5)):2;
 return (value<0?'-':'')+'$'+abs.toLocaleString('it-IT',
  {minimumFractionDigits:digits>10?0:2,maximumFractionDigits:digits});
}
function portfolioEligible(id){
 const a=ASSET_BY_ID[id];
 return !!a&&['crypto','commodities','bigtech'].includes(a.group);
}
function portfolioRow(holding,index){
 const h=holding&&typeof holding==='object'?holding:{};
 const a=ASSET_BY_ID[h.id]||null;
 const qty=Number(h.qty);
 const valid=portfolioEligible(h.id)&&Number.isFinite(qty)&&qty>0;
 // The amount invested in USD is authoritative for new positions.
 // Previous records with only a unit acquisition cost remain compatible.
 const hasInvestedField=Object.prototype.hasOwnProperty.call(h,'investedUsd');
 const directAmount=hasInvestedField&&h.investedUsd!==null&&h.investedUsd!==''?Number(h.investedUsd):null;
 const directValid=valid&&directAmount!==null&&Number.isFinite(directAmount)&&directAmount>=0;
 const averageField=h.avgBuyPrice!==undefined&&h.avgBuyPrice!==null&&h.avgBuyPrice!=='';
 const average=averageField?Number(h.avgBuyPrice):null;
 const averageValid=valid&&average!==null&&Number.isFinite(average)&&average>=0&&Number.isFinite(qty*average);
 const legacyCost=!hasInvestedField&&h.cost!==undefined&&h.cost!==null&&h.cost!==''?Number(h.cost):null;
 const legacyValid=valid&&legacyCost!==null&&Number.isFinite(legacyCost)&&legacyCost>=0&&Number.isFinite(qty*legacyCost);
 // A manually saved average purchase price takes priority. Legacy invested
 // amounts and cost fields remain supported without a data migration.
 const hasCost=averageValid||directValid||legacyValid;
 const invested=averageValid?qty*average:(directValid?directAmount:(legacyValid?qty*legacyCost:null));
 const cost=averageValid?average:(hasCost?invested/qty:null);
 const override=h.manualPrice!==null&&h.manualPrice!==undefined&&h.manualPrice!=='';
 const manual=override?Number(h.manualPrice):null;
 const manualValid=override&&Number.isFinite(manual)&&manual>0;
 const q=quote(h.id),market=q&&Number(q.value);
 const marketValid=Number.isFinite(market)&&market>0;
 const price=valid?(manualValid?manual:marketValid?market:null):null;
 const hasPrice=Number.isFinite(price)&&price>0&&Number.isFinite(price*qty);
 const value=hasPrice?price*qty:null;
 const pnl=hasPrice&&hasCost?value-invested:null;
 const source=manualValid?'Manuale':marketValid?'Mercato':'Senza quotazione';
 const time=manualValid?h.manualUpdatedAt:(q&&q.time);
 return {h,index,a,qty,cost,valid,hasCost,invested,price,hasPrice,value,pnl,source,time};
}
function portfolioTotals(){
 const rows=state.holdings.map(portfolioRow);
 let invested=0,pricedCost=0,value=0,pnl=0,priced=0,costed=0,pnlCount=0,invalid=0;
 for(const row of rows){
  if(!row.valid){invalid++;continue}
  if(row.hasCost){invested+=row.invested;costed++}
  if(row.hasPrice){
   value+=row.value;priced++;
   if(row.hasCost){pricedCost+=row.invested;pnl+=row.pnl;pnlCount++}
  }
 }
 return {invested,value,pricedCost,pnl,priced,costed,pnlCount,
  missing:rows.length-priced-invalid,missingCost:rows.length-costed-invalid,
  invalid,count:rows.length};
}
function persistPortfolio(next){
 const serialized=JSON.stringify(next),key=STORE+'holdings';
 try{
  localStorage.setItem(key,serialized);
  if(localStorage.getItem(key)!==serialized)throw Error('Persistenza non verificata');
  // Remove a previous temporary copy only after successfully writing locally.
  try{sessionStorage.removeItem(STORE+'holdings-session')}catch(_error){}
  state.holdings=next;
  portfolioMemoryOnly=false;
  return true;
 }catch(_storageError){
  // Browsers can disable localStorage for file://, private browsing or policies.
  // Allow session-only use, but display a prominent warning (not a false
  // "saved permanently" confirmation).
  try{
   sessionStorage.setItem(STORE+'holdings-session',serialized);
   if(sessionStorage.getItem(STORE+'holdings-session')!==serialized)throw Error('Sessione non verificata');
   state.holdings=next;
   portfolioMemoryOnly=false;
   return true;
  }catch(_sessionError){
   // Still allow the user to see and work with the position until reload.
   // Never describe this fallback as permanent or session-persistent.
   state.holdings=next;
   portfolioMemoryOnly=true;
   return true;
  }
 }
}

const PORTFOLIO_SCENARIO_PERIODS=[['1h','1 ora',3600,600],['1g','1 giorno / 1d',86400,3600],['1s','1 settimana',604800,10800],['1M','1 mese (30 giorni)',2592000,86400],['1Y','1 anno (365 giorni)',31536000,172800]];
let portfolioScenarioAsset='',portfolioScenarioQuantity='';
const portfolioScenarioHistory=new Map();
const portfolioScenarioTargets=(()=>{const saved=load('portfolio-scenario-targets',{});return saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:{}})();
function portfolioScenarioCoin(){
 const owned=state.holdings.map(portfolioRow).find(r=>r.valid&&r.a?.group==='crypto');
 return ASSET_BY_ID[portfolioScenarioAsset]?.group==='crypto'?portfolioScenarioAsset:owned?.h.id||ASSETS.find(a=>a.group==='crypto')?.id||'';
}
function portfolioScenarioPosition(id){
 const rows=state.holdings.map(portfolioRow).filter(r=>r.valid&&r.h.id===id),qty=rows.reduce((n,r)=>n+r.qty,0);
 const invested=rows.length&&rows.every(r=>r.hasCost)?rows.reduce((n,r)=>n+r.invested,0):null;
 const hypothetical=parsePortfolioNumber(portfolioScenarioQuantity);
 return {qty:qty>0?qty:Number.isFinite(hypothetical)&&hypothetical>0?hypothetical:null,invested,owned:qty>0};
}
function portfolioScenarioMath(qty,target,current,invested){
 const value=Number.isFinite(qty)&&qty>0&&Number.isFinite(target)&&target>0&&Number.isFinite(qty*target)?qty*target:null;
 return {value,fromNow:value!==null&&Number.isFinite(current)&&current>0&&Number.isFinite(qty*current)?value-qty*current:null,pnl:value!==null&&Number.isFinite(invested)?value-invested:null,pct:Number.isFinite(target)&&target>0&&Number.isFinite(current)&&current>0&&Number.isFinite((target/current-1)*100)?(target/current-1)*100:null};
}
function portfolioScenarioPoints(raw){
 const rows=new Map();
 for(const x of Array.isArray(raw)?raw:[]){
  let t=Number(Array.isArray(x)?x[0]:x?.timestamp),p=Number(Array.isArray(x)?x[1]:x?.price);
  if(t>1e11)t/=1000;
  if(Number.isFinite(t)&&t>946684800&&Number.isFinite(p)&&p>0&&t<=Date.now()/1000+60)rows.set(t,{t,p});
 }
 return [...rows.values()].sort((a,b)=>a.t-b.t);
}
function portfolioScenarioHistorical(series,seconds,tolerance,qty){
 let best=null;
 for(const entry of series||[]){
  const points=entry.points||[],last=points.at(-1);if(!last)continue;
  const target=last.t-seconds,first=points.reduce((a,p)=>!a||Math.abs(p.t-target)<Math.abs(a.t-target)?p:a,null);
  if(!first||first.t>=last.t||Math.abs(first.t-target)>tolerance)continue;
  const pct=(last.p/first.p-1)*100,delta=Number.isFinite(qty)&&qty>0?(last.p-first.p)*qty:null;
  if(!Number.isFinite(pct)||delta!==null&&!Number.isFinite(delta))continue;
  const distance=Math.abs(first.t-target);
  if(!best||last.t>best.time||(last.t===best.time&&distance<best.distance))best={pct,delta,time:last.t,start:first.t,source:entry.source,distance};
 }
 return best;
}
function portfolioScenarioTickerDay(q,qty,now=Date.now()){
 const price=Number(q?.value),pct=q?.change,stamp=Date.parse(q?.time);
 if(!Number.isFinite(price)||price<=0||typeof pct!=='number'||!Number.isFinite(pct)||pct<=-100||!Number.isFinite(stamp)||stamp>now+60000||now-stamp>180000||!['USD','USDT'].includes(String(q?.currency||'').toUpperCase()))return null;
 const prev=price/(1+pct/100),delta=Number.isFinite(qty)&&qty>0?(price-prev)*qty:null;
 if(!Number.isFinite(prev)||delta!==null&&!Number.isFinite(delta))return null;
 return {pct,delta,time:stamp/1000,start:stamp/1000-86400,source:String(q.source||'Quotazione mercato')+' · variazione 24h'+(q.currency==='USDT'?' (USDT ≈ USD)':''),distance:0};
}
// Same-quote reported rolling changes cover the entire catalog without relying on an exchange listing.
const PORTFOLIO_RETURN_KEYS={'1h':'1h','1g':'24h','1s':'7d','1M':'30d','1Y':'1y'};
function portfolioProviderReturns(raw){
 if(!raw||typeof raw!=='object')return null;
 const price=raw.current_price,observedAt=raw.last_updated,changes={};
 for(const p of Object.values(PORTFOLIO_RETURN_KEYS)){
  const n=raw['price_change_percentage_'+p+'_in_currency']??(p==='24h'?raw.price_change_percentage_24h:null);
  if(typeof n==='number'&&Number.isFinite(n)&&n>-100)changes[p]=n;
 }
 return {price,observedAt,changes,source:'CoinGecko · API · USD'};
}
function portfolioReportedPeriod(data,key,qty,now=Date.now()){
 const pct=data?.changes?.[PORTFOLIO_RETURN_KEYS[key]],price=data?.price,stamp=Date.parse(data?.observedAt);
 if(typeof price!=='number'||!Number.isFinite(price)||price<=0||typeof pct!=='number'||!Number.isFinite(pct)||pct<=-100||!Number.isFinite(stamp)||stamp<=0||stamp>now+60000)return null;
 const duration=PORTFOLIO_SCENARIO_PERIODS.find(p=>p[0]===key)?.[2],prev=price/(1+pct/100);
 const delta=Number.isFinite(qty)&&qty>0?(price-prev)*qty:null;
 if(!duration||!Number.isFinite(prev)||delta!==null&&!Number.isFinite(delta))return null;
 return {pct,delta,time:stamp/1000,start:stamp/1000-duration,source:String(data.source||'CoinGecko')+' · variazione '+PORTFOLIO_RETURN_KEYS[key],distance:0};
}
let portfolioCatalogReturnsCache=null;
function portfolioCatalogReturns(){
 const now=Date.now();
 if(portfolioCatalogReturnsCache&&now-portfolioCatalogReturnsCache.at<120000)return portfolioCatalogReturnsCache.promise;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),5500);
 const promise=fetch('./crypto-heatmap-data.json?v='+Math.floor(now/120000),{cache:'no-store',signal:controller.signal}).then(r=>r.ok?r.json():null).then(j=>Array.isArray(j?.coins)?j.coins:[]).catch(()=>[]).finally(()=>clearTimeout(timer));
 portfolioCatalogReturnsCache={at:now,promise};return promise;
}
function portfolioScenarioSigned(value,percent=false){
 if(value===null||!Number.isFinite(value))return '—';
 return (value>0?'+':'')+(percent?value.toLocaleString('it-IT',{maximumFractionDigits:2,minimumFractionDigits:2})+'%':portfolioUsd(value));
}
function portfolioScenarioDate(t){return Number.isFinite(t)?new Date(t*1000).toLocaleString('it-IT',{timeZone:'Europe/Rome'}):'—';}

let portfolioScenarioStorageFailed=false;
function portfolioScenarioMarketQuote(id,now=Date.now()){
 const q=quote(id);
 const candidates=[q,...(portfolioScenarioHistory.get(id)?.reported||[]).map(r=>({value:r.price,time:r.observedAt,currency:'USD',source:r.source}))];
 return candidates.filter(r=>r&&typeof r.value==='number'&&Number.isFinite(r.value)&&r.value>0&&['USD','USDT'].includes(String(r.currency||'').toUpperCase())&&Number.isFinite(Date.parse(r.time))&&Date.parse(r.time)>0&&Date.parse(r.time)<=now+60000).sort((a,b)=>Date.parse(b.time)-Date.parse(a.time))[0]||null;
}
function portfolioScenarioTargetProgress(target,current,reference){
 if(!Number.isFinite(target)||target<=0||!Number.isFinite(current)||current<=0)return null;
 const gap=target-current,remaining=(target/current-1)*100;
 const hasReference=Number.isFinite(reference)&&reference>0;
 // Show immediate price-to-target progress, not distance traveled since setting the goal.
 // Keep the original direction for saved goals, including downward targets.
 const direction=hasReference?(target<reference?-1:1):(target<current?-1:1);
 const reached=direction>0?current>=target:current<=target;
 const ratio=direction>0?current/target:target/current;
 const progress=reached?100:Math.max(0,Math.min(100,ratio*100));
 return {gap,remaining,progress,reached,direction};
}
function portfolioScenarioStore(id,targets){
 portfolioScenarioTargets[id]=targets;
 try{
  const key=STORE+'portfolio-scenario-targets',raw=JSON.stringify(portfolioScenarioTargets);
  localStorage.setItem(key,raw);if(localStorage.getItem(key)!==raw)throw Error('Salvataggio non verificato');
  portfolioScenarioStorageFailed=false;
 }catch(_error){portfolioScenarioStorageFailed=true;}
}
// Recover missing references for previously saved targets using the first fresh quote.
function portfolioScenarioEnsureReferences(id,market,now=Date.now()){
 const saved=portfolioScenarioTargets[id]||{};
 const stamp=Date.parse(market?.time);
 if(!Number.isFinite(market?.value)||market.value<=0||!Number.isFinite(stamp)||stamp<=0||stamp>now+60000||now-stamp>180000)return saved;
 const refs={...(saved._references||{})};
 let changed=false;
 for(const [key] of PORTFOLIO_SCENARIO_PERIODS){
  const target=saved[key],ref=refs[key];
  if(!Number.isFinite(target)||target<=0)continue;
  if(ref?.target===target&&Number.isFinite(ref.price)&&ref.price>0)continue;
  refs[key]={target,price:market.value,time:market.time,initialized:true};
  changed=true;
 }
 if(!changed)return saved;
 const updated={...saved,_references:refs};
 portfolioScenarioStore(id,updated);
 return updated;
}
function portfolioScenarioCount(id){
 const saved=portfolioScenarioTargets[id]||{};
 return PORTFOLIO_SCENARIO_PERIODS.filter(([key])=>typeof saved[key]==='number'&&Number.isFinite(saved[key])&&saved[key]>0).length;
}
function portfolioScenarioPresetPrice(current,pct){
 const result=current*(1+pct/100);
 return Number.isFinite(current)&&current>0&&Number.isFinite(pct)&&pct>-100&&Number.isFinite(result)&&result>0?Number(result.toPrecision(12)):null;
}
function applyPortfolioScenarioPreset(select){
 const key=select.dataset.portfolioPreset,row=select.closest('[data-scenario-period]'),input=row?.querySelector('[data-portfolio-target]'),choice=select.value;
 select.value='';if(!input||!choice)return;
 if(choice==='clear'){input.value='';setPortfolioScenarioTarget(input);return;}
 const market=portfolioScenarioMarketQuote(portfolioScenarioCoin());
 if(!market||Date.now()-Date.parse(market.time)>180000){toast('Serve una quotazione recente per impostare un obiettivo percentuale.');return;}
 const price=portfolioScenarioPresetPrice(market.value,Number(choice));if(price===null)return;
 input.value=String(price);setPortfolioScenarioTarget(input);
}

function portfolioScenarioMarkup(){
 const id=portfolioScenarioCoin(),position=portfolioScenarioPosition(id),market=portfolioScenarioMarketQuote(id),targets=portfolioScenarioEnsureReferences(id,market);
 const current=Number.isFinite(market?.value)&&market.value>0?market.value:NaN;
 const references=PORTFOLIO_SCENARIO_PERIODS.map(([key])=>{const r=targets._references?.[key];return r&&Number.isFinite(targets[key])&&targets[key]>0&&r.target===targets[key]&&Number.isFinite(r.price)&&r.price>0?r:null;}).filter(Boolean);
 const referenceLabel=!references.length?'Da impostare':references.every(r=>r.price===references[0].price)?portfolioUnitUsd(references[0].price):'Per obiettivo';
 const opts=ASSETS.filter(a=>a.group==='crypto').map(a=>'<option value="'+esc(a.id)+'"'+(id===a.id?' selected':'')+'>'+esc(a.name)+(portfolioScenarioCount(a.id)?' · '+portfolioScenarioCount(a.id)+'/5 obiettivi':'')+'</option>').join('');
 return '<section class="content-card panel portfolio-scenarios" id="portfolioScenario"><div class="portfolio-section-heading"><div><h3>Obiettivi di prezzo e rendimento crypto</h3><p>Simula un prezzo diverso per ogni periodo, per qualsiasi criptovaluta del catalogo.</p></div><button type="button" class="btn btn-small" data-portfolio-scenario-refresh="1">Aggiorna storico</button></div>'+
 '<div class="portfolio-scenario-fields"><div class="form-field"><label for="portfolioScenarioAsset">Criptovaluta</label><select id="portfolioScenarioAsset">'+opts+'</select></div><div class="form-field"><label for="portfolioScenarioQty">'+(position.owned?'Quantità in portafoglio':'Quantità ipotetica')+'</label><input id="portfolioScenarioQty" type="text" inputmode="decimal" value="'+esc(position.owned?String(position.qty):portfolioScenarioQuantity)+'" placeholder="Es. 100"'+(position.owned?' readonly':'')+'></div></div>'+
 '<p id="portfolioScenarioTargetStatus" class="portfolio-scenario-note" role="status"></p>'+
 '<div class="portfolio-goals-card"><div class="portfolio-goals-prices"><div><small>Prezzo di riferimento</small><strong id="portfolioGoalsReference" data-goals-reference>'+esc(referenceLabel)+'</strong></div><div><small>Prezzo attuale</small><strong id="portfolioGoalsCurrent" data-goals-current>'+portfolioUnitUsd(current)+'</strong></div></div>'+
 '<p id="portfolioScenarioQuote" class="portfolio-scenario-note portfolio-goals-source"></p>'+
 PORTFOLIO_SCENARIO_PERIODS.map(([key,label])=>'<details class="portfolio-goal-row" data-scenario-period="'+key+'"><summary aria-label="Obiettivo '+label+': espandi per modificare il prezzo e vedere i rendimenti"><div class="portfolio-goal-head"><strong>'+key.toUpperCase()+'</strong><strong data-goal-price>'+(Number.isFinite(targets[key])&&targets[key]>0?portfolioUnitUsd(targets[key]):'Da impostare')+'</strong></div><div class="portfolio-goal-track" role="progressbar" aria-label="Avanzamento obiettivo '+label+'" aria-valuemin="0" aria-valuemax="100" aria-valuetext="Non disponibile"><span data-goal-fill></span></div><div class="portfolio-goal-caption"><span data-goal-percent>'+(Number.isFinite(targets[key])&&targets[key]>0?'Avanzamento in aggiornamento':'Avanzamento 0% · Non avviato')+'</span><span data-goal-distance>Imposta il prezzo</span></div></summary>'+
 '<div class="portfolio-goal-details"><div class="portfolio-goal-editor"><div class="form-field"><label>Prezzo obiettivo (USD)</label><input class="portfolio-target-input" aria-label="Prezzo obiettivo '+label+' in USD" inputmode="decimal" type="text" autocomplete="off" data-portfolio-target="'+key+'" value="'+esc(String(targets[key]??''))+'" placeholder="Prezzo"></div></div>'+
 '<p class="portfolio-goal-reference" data-scenario-progress></p><div class="portfolio-goal-metrics">'+[['Variazione storica','history-pct'],['P/L storico stimato','history-pnl'],['Valore a obiettivo','value'],['Guadagno/perdita da ora','from-now'],['P/L sul capitale investito','pnl'],['Variazione necessaria','pct']].map(([name,field])=>'<div><small>'+name+'</small><strong data-scenario-'+field+'>—</strong></div>').join('')+'</div></div></details>').join('')+
 '</div></section>';
}
function patchPortfolioScenario(){
 if(state.page!=='portfolio'||!$('#portfolioScenario'))return;
 const id=portfolioScenarioCoin(),position=portfolioScenarioPosition(id),q=quote(id),market=portfolioScenarioMarketQuote(id),current=market?.value??NaN;
 const validCurrent=Number.isFinite(current)&&current>0;
 const stamp=Date.parse(market?.time),quoteLabel=$('#portfolioScenarioQuote');
 if(quoteLabel)quoteLabel.textContent=validCurrent?'Ultima quotazione: '+portfolioUnitUsd(current)+(market?.currency==='USDT'?' (USDT ≈ USD)':'')+' · '+String(market?.source||'Mercato')+' · '+(Number.isFinite(stamp)?portfolioScenarioDate(stamp/1000)+(Date.now()-stamp>180000?' · non live':''):'orario non disponibile'):'Quotazione di mercato non disponibile.';
 const section=$('#portfolioScenario'),currentLabel=section.querySelector('[data-goals-current]')||section.querySelector('#portfolioGoalsCurrent');
 if(currentLabel)currentLabel.textContent=validCurrent?portfolioUnitUsd(current):'Non disponibile';
 const saved=portfolioScenarioEnsureReferences(id,market),targetStatus=section.querySelector('#portfolioScenarioTargetStatus');
 const referenceValues=PORTFOLIO_SCENARIO_PERIODS.map(([key])=>{const r=saved._references?.[key];return r&&Number.isFinite(saved[key])&&saved[key]>0&&r.target===saved[key]&&Number.isFinite(r.price)&&r.price>0?r.price:null;}).filter(v=>v!==null);
 const refLabel=section.querySelector('[data-goals-reference]')||section.querySelector('#portfolioGoalsReference');
 if(refLabel)refLabel.textContent=!referenceValues.length?'Da impostare':referenceValues.every(v=>v===referenceValues[0])?portfolioUnitUsd(referenceValues[0]):'Per obiettivo';
 if(targetStatus)targetStatus.textContent=portfolioScenarioCount(id)+'/5 obiettivi impostati'+(portfolioScenarioStorageFailed?' · Salvataggio non disponibile: modifiche valide solo in questa pagina.':' · Salvataggio automatico locale');
 const selector=$('#portfolioScenarioAsset');if(selector)for(const option of Array.from(selector.options||[])){const a=ASSET_BY_ID[option.value];if(a){const count=portfolioScenarioCount(option.value),label=a.name+(count?' · '+count+'/5 obiettivi':'');if(option.textContent!==label)option.textContent=label;}}
 const entry=portfolioScenarioHistory.get(id);
 for(const [key,label,seconds,tol] of PORTFOLIO_SCENARIO_PERIODS){
  const row=$('#portfolioScenario [data-scenario-period="'+key+'"]');if(!row)continue;
  const history=portfolioScenarioHistorical(entry?.series,seconds,tol,position.qty);
  const ticker=key==='1g'?portfolioScenarioTickerDay(q,position.qty):null;
  const reported=(entry?.reported||[]).map(data=>portfolioReportedPeriod(data,key,position.qty)).filter(Boolean).sort((a,b)=>b.time-a.time)[0];
  const hist=[history,ticker,reported].filter(Boolean).sort((a,b)=>b.time-a.time||a.distance-b.distance)[0]||null;
  const input=row.querySelector('[data-portfolio-target]'),raw=input?.value??'',target=parsePortfolioNumber(raw),v=portfolioScenarioMath(position.qty,target,validCurrent?current:null,position.invested);
  if(input)input.setAttribute('aria-invalid',String(!!String(raw).trim()&&(!Number.isFinite(target)||target<=0)));
  const meta=saved._references?.[key],reference=meta?.target===target?meta.price:null,progress=portfolioScenarioTargetProgress(target,validCurrent?current:null,reference);
  const priceLabel=row.querySelector('[data-goal-price]'),percentLabel=row.querySelector('[data-goal-percent]'),distanceLabel=row.querySelector('[data-goal-distance]'),fill=row.querySelector('[data-goal-fill]'),track=row.querySelector('.portfolio-goal-track'),progressCell=row.querySelector('[data-scenario-progress]');
  const hasTarget=Number.isFinite(target)&&target>0,percentage=progress?.progress;
  const knownProgress=Number.isFinite(percentage),stale=validCurrent&&Date.now()-stamp>180000;
  const progressLabel=knownProgress?(progress.reached?'100%':percentage<0.01?'<0,01%':percentage>=99.995?'>99,99%':percentage.toLocaleString('it-IT',{maximumFractionDigits:2})+'%'):null;
  if(priceLabel)priceLabel.textContent=hasTarget?portfolioUnitUsd(target):'Da impostare';
  if(percentLabel)percentLabel.textContent=!hasTarget?'Avanzamento 0% · Non avviato':knownProgress?'Avanzamento '+progressLabel:!validCurrent?'Avanzamento non disponibile':'Avanzamento in attesa del riferimento';
  if(distanceLabel)distanceLabel.textContent=!hasTarget?'Imposta il prezzo':!progress?'Quotazione non disponibile':progress.reached===true||progress.gap===0?'Obiettivo raggiunto':(progress.direction===0?'Distanza ':'Mancano ')+portfolioUnitUsd(Math.abs(progress.gap));
  if(fill){fill.style.width=(knownProgress?Math.max(0,Math.min(100,percentage)):0)+'%';fill.style.minWidth=knownProgress&&percentage>0?'1px':'0';}
  if(track){if(knownProgress)track.setAttribute('aria-valuenow',String(progress.reached?100:Math.min(99.99,percentage)));else track.removeAttribute('aria-valuenow');track.setAttribute('aria-valuetext',!hasTarget?'Non avviato: imposta un prezzo obiettivo':knownProgress?progressLabel+(stale?' · quotazione non live':''):'Non disponibile');}
  if(progressCell)progressCell.textContent=Number.isFinite(reference)&&reference>0?(meta.initialized?'Riferimento inizializzato automaticamente: ':'Riferimento: ')+portfolioUnitUsd(reference)+' · '+portfolioScenarioDate(Date.parse(meta.time)/1000):hasTarget?'Riferimento in attesa di una quotazione recente.':'Imposta un prezzo per iniziare.';
  for(const [selector,value,percent] of [['[data-scenario-history-pct]',hist?.pct??null,true],['[data-scenario-history-pnl]',hist?.delta??null,false],['[data-scenario-value]',v.value,false],['[data-scenario-from-now]',v.fromNow,false],['[data-scenario-pnl]',v.pnl,false],['[data-scenario-pct]',v.pct,true]]){
   const cell=row.querySelector(selector);if(!cell)continue;
   cell.textContent=selector==='[data-scenario-value]'?portfolioUsd(value===null?NaN:value):portfolioScenarioSigned(value,percent);
   if(selector!=='[data-scenario-value]')setMovementClass(cell,value===null?NaN:value);
   if(selector.includes('history'))cell.title=hist?hist.source+' · '+portfolioScenarioDate(hist.start)+' → '+portfolioScenarioDate(hist.time)+(Date.now()/1000-hist.time>900?' · storico non recente':''):'Storico insufficiente';
  }
  const cell=row.querySelector('[data-scenario-history-pct]');
  if(cell&&hist){const small=document.createElement('small');small.textContent=hist.source+' · al '+portfolioScenarioDate(hist.time)+(Date.now()/1000-hist.time>Math.max(900,Math.min(tol,3600))?' · non recente':'');cell.appendChild(small);}else if(cell){const small=document.createElement('small');small.textContent=entry?.loading?'In aggiornamento':'Dati insufficienti per '+key.toUpperCase();cell.appendChild(small);}
 }
}
async function loadPortfolioScenarioHistory(force=false){
 if(state.page!=='portfolio'||!$('#portfolioScenario'))return;
 const id=portfolioScenarioCoin(),asset=ASSET_BY_ID[id];if(!asset)return;
 const existing=portfolioScenarioHistory.get(id);
 if(!force&&(existing?.loading||existing&&Date.now()-existing.loaded<180000))return;
 const entry={loading:true,series:existing?.series||[],reported:existing?.reported||[],loaded:0};
 portfolioScenarioHistory.set(id,entry);patchPortfolioScenario();
 const now=Math.floor(Date.now()/1000),controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
 const request=async url=>{const r=await fetch(url,{cache:'no-store',signal:controller.signal});if(!r.ok)throw Error('HTTP '+r.status);return r.json()};
 const jobs=[];
 const reports=[];
 const acceptReport=data=>{
  if(portfolioScenarioHistory.get(id)!==entry||!data)return;
  if(!PORTFOLIO_SCENARIO_PERIODS.some(p=>portfolioReportedPeriod(data,p[0],null)))return;
  reports.push(data);entry.reported=reports.concat(existing?.reported||[]);
  if(portfolioScenarioCoin()===id)patchPortfolioScenario();
 };
 if(asset.coingeckoId){
  jobs.push(portfolioCatalogReturns().then(rows=>{
   const row=rows.find(c=>c.localId===id&&c.id===asset.coingeckoId);
   if(row?.periodReturns)acceptReport(row.periodReturns);
   return {source:'Archivio CoinGecko · prezzi osservati USD',points:portfolioScenarioPoints(row?.priceObservations)};
  }));
  jobs.push(request('https://api.coingecko.com/api/v3/coins/markets?'+new URLSearchParams({vs_currency:'usd',ids:asset.coingeckoId,per_page:'1',page:'1',sparkline:'false',price_change_percentage:'1h,24h,7d,30d,1y'})).then(rows=>{
   const raw=Array.isArray(rows)?rows.find(c=>c.id===asset.coingeckoId):null;
   if(raw)acceptReport(portfolioProviderReturns(raw));
   return {points:[]};
  }));
 }
 if(asset.coingeckoId&&id!=='ore'){
  const key='coingecko:'+asset.coingeckoId,root='https://coins.llama.fi/chart/'+encodeURIComponent(key);
  for(const [step,span,period] of [[300,315,'5m'],[3600,193,'1h'],[86400,40,'1d'],[86400,370,'1d']]){
   jobs.push(request(root+'?start='+(now-step*(span-1))+'&span='+span+'&period='+period).then(j=>({source:'DefiLlama · USD · '+period,points:portfolioScenarioPoints(j?.coins?.[key]?.prices)})));
  }
  jobs.push(request('./chart-history/crypto/intraday/'+encodeURIComponent(id)+'.json?v='+Math.floor(now/1800)).then(j=>({source:String(j?.source||'Archivio USD'),points:j?.id===id&&j?.coingeckoId===asset.coingeckoId?portfolioScenarioPoints(Object.values(j.periods||{}).flat()):[]})));
  // Daily observations are requested separately: a truncated hourly series cannot cover 30 or 365 days.
  for(const days of [1,7,31,365]){
   const url='https://api.coingecko.com/api/v3/coins/'+encodeURIComponent(asset.coingeckoId)+'/market_chart?vs_currency=usd&days='+days;
   jobs.push(request(url).then(j=>({source:'CoinGecko · USD · storico '+days+' giorni',points:portfolioScenarioPoints(j?.prices)})));
  }
  const pair=CHART_APPROVED_BINANCE_SPOT[id];
  if(pair)for(const [interval,limit] of [['5m','300'],['1h','200'],['1d','370']]){
   jobs.push(request('https://data-api.binance.vision/api/v3/klines?'+new URLSearchParams({symbol:pair,interval,limit})).then(j=>({source:'Binance Spot · '+pair+' · chiusure '+interval+' (USDT ≈ USD)',points:portfolioScenarioPoints(Array.isArray(j)?j.filter(r=>Array.isArray(r)&&Number(r[6])<=Date.now()).map(r=>[r[6],r[4]]):[])})));
  }

 }else if(id==='ore'){
  jobs.push(request('./ore-chart-history.json?v='+Math.floor(now/300)).then(j=>{
   if(j?.mint!=='oreoU2P8bN6jkk3jbaiVxYnG1dCXcYxwhwyK9jSybcp'||j?.pair!=='ORE/USDT')return {points:[]};
   return {source:'LBank ORE/USDT · chiusure (USDT ≈ USD)',points:portfolioScenarioPoints(Object.entries(j.sets||{}).flatMap(([name,set])=>{const step={minute1:60,minute5:300,minute15:900,hour1:3600,hour4:14400,day1:86400}[name];return step&&Array.isArray(set?.candles)?set.candles.filter(r=>Number(r[0])+step<=now).map(r=>[Number(r[0])+step,r[4]]):[];}))};
  }));
 }
 const received=[];
 await Promise.allSettled(jobs.map(job=>job.then(row=>{
  if(portfolioScenarioHistory.get(id)!==entry||!row?.points||row.points.length<2)return;
  received.push(row);entry.series=received.concat(existing?.series||[]);
  if(portfolioScenarioCoin()===id)patchPortfolioScenario();
 })));clearTimeout(timer);
 if(portfolioScenarioHistory.get(id)!==entry)return;
 portfolioScenarioHistory.set(id,{series:received.length?received:existing?.series||[],reported:reports.length?reports:existing?.reported||[],loaded:Date.now(),loading:false});if(portfolioScenarioCoin()===id)patchPortfolioScenario();
}
function setPortfolioScenarioTarget(input){
 const id=portfolioScenarioCoin(),key=input.dataset.portfolioTarget,raw=input.value.trim(),value=parsePortfolioNumber(raw);
 if(!PORTFOLIO_SCENARIO_PERIODS.some(p=>p[0]===key))return;
 const saved={...(portfolioScenarioTargets[id]||{})},refs={...(saved._references||{})};
 if(!raw){delete saved[key];delete refs[key];}
 else if(Number.isFinite(value)&&value>0){
  if(saved[key]!==value||!refs[key]){
   const market=portfolioScenarioMarketQuote(id);
   if(market&&Date.now()-Date.parse(market.time)<=180000)refs[key]={target:value,price:market.value,time:market.time};
   else delete refs[key];
  }
  saved[key]=value;
 }else{patchPortfolioScenario();toast('Inserisci un prezzo obiettivo valido e maggiore di zero.');return;}
 saved._references=refs;portfolioScenarioStore(id,saved);patchPortfolioScenario();
}

function portfolioPage(){
 const total=portfolioTotals(),editing=Number.isInteger(portfolioEditIndex)&&
  portfolioEditIndex>=0&&portfolioEditIndex<state.holdings.length;
 const edit=editing?state.holdings[portfolioEditIndex]:null;
 const editRow=editing?portfolioRow(edit,portfolioEditIndex):null;
 const averageSource=edit&&edit.avgBuyPrice!==undefined&&edit.avgBuyPrice!==null&&edit.avgBuyPrice!==''?
  'average':(editRow&&editRow.hasCost?'invested':'');
 const chosen=editing&&portfolioEligible(edit?.id)?edit.id:
  (ASSETS.find(a=>a.group==='crypto')||ASSETS[0]).id;
 const opts=ASSETS.filter(a=>portfolioEligible(a.id)).map(a=>
  '<option value="'+esc(a.id)+'"'+(a.id===chosen?' selected':'')+'>'+esc(a.name)+'</option>').join('');
 const rows=state.holdings.map(portfolioRow);
 const missingText=total.missing||total.invalid?
  ' · '+total.missing+' senza prezzo'+(total.invalid?' · '+total.invalid+' da correggere':''):'';
 return secHeader('Portfolio','Inserisci, modifica e monitora le tue posizioni con le quotazioni di mercato disponibili.')+
 '<div class="summary-grid portfolio-summary">'+
 overviewCard('Valore delle posizioni quotate',total.priced?portfolioUsd(total.value):'—',total.priced+'/'+(total.count-total.invalid)+' con prezzo disponibile')+
 overviewCard('Capitale investito (USD)',total.costed?portfolioUsd(total.invested):'—',total.costed+' posizioni con importo investito')+
 overviewCard('Profitto / perdita stimato',total.pnlCount?portfolioUsd(total.pnl):'—',total.pnlCount+' con prezzo e costo disponibili',total.pnlCount?trendClass(total.pnl):'')+
 overviewCard('Posizioni',String(total.count),total.priced+' valutate'+missingText)+
 '</div>'+
 '<section class="content-card panel portfolio-editor" id="portfolioEditor">'+
 '<div class="portfolio-section-heading"><div><h3 id="portfolioFormTitle">'+(editing?'Modifica posizione':'Aggiungi una posizione')+'</h3>'+
 '<p>Inserisci la quantità e il prezzo medio di acquisto oppure l’importo investito in USD. L’altro campo si calcola automaticamente. Puoi usare virgola o punto.</p></div>'+
 '<button type="button" class="btn btn-small" data-portfolio-refresh="1">'+sym('refresh')+' Aggiorna prezzi</button></div>'+
 '<form id="portfolioForm" class="form-grid" data-cost-source="'+averageSource+'" novalidate>'+
 '<div class="form-field"><label for="holdingAsset">Criptovaluta o strumento</label>'+
 '<div class="holding-asset-selector"><span id="holdingAssetLogo">'+assetLogo(ASSET_BY_ID[chosen],{eager:true})+'</span>'+
 '<select id="holdingAsset" name="id" required>'+opts+'</select></div></div>'+
 '<div class="form-field"><label for="holdingQty">Quantità posseduta</label>'+
 '<input id="holdingQty" type="text" inputmode="decimal" autocomplete="off" name="qty" placeholder="Es. 1,25" value="'+
 esc(edit?String(edit.qty):'')+'" required></div>'+
 '<div class="form-field"><label for="holdingAverageBuyPrice">Prezzo medio di acquisto (USD)</label>'+
 '<input id="holdingAverageBuyPrice" type="text" inputmode="decimal" autocomplete="off" name="avgBuyPrice" placeholder="Es. 120,50" value="'+
 esc(editRow&&editRow.hasCost?String(editRow.cost):'')+'">'+
 '<small>Prezzo per singola unità inserito manualmente. Calcola l’importo investito in base alla quantità.</small></div>'+
 '<div class="form-field"><label for="holdingInvestedUsd">Importo investito (USD)</label>'+
 '<input id="holdingInvestedUsd" type="text" inputmode="decimal" autocomplete="off" name="investedUsd" placeholder="Es. 1500,00" value="'+
 esc(editRow&&editRow.hasCost?String(editRow.invested):'')+'">'+
 '<small>Totale investito. Se lo modifichi, il prezzo medio viene ricalcolato automaticamente.</small></div>'+
 '<div id="portfolioFormFeedback" class="portfolio-form-feedback" role="alert" hidden></div>'+
 '<div class="form-actions"><button class="btn btn-primary" type="submit" data-portfolio-save="1">'+sym(editing?'check':'plus')+
 (editing?' Salva modifiche':' Aggiungi posizione')+'</button>'+
 (editing?'<button type="button" class="btn btn-small" data-portfolio-cancel="1">Annulla modifica</button>':'')+
 '</div></form></section>'+
 '<section class="content-card panel portfolio-positions" style="margin-top:13px">'+
 '<div class="portfolio-section-heading"><div><h3>Le tue posizioni</h3><p>Valore e risultato aggiornati quando cambiano le quotazioni disponibili.</p></div></div>'+
 (rows.length?'<div class="data-table-scroll"><table class="data-table portfolio-table">'+
 '<thead><tr><th>Strumento</th><th>Quantità</th><th>Prezzo medio acquisto</th><th>Investito (USD)</th>'+
 '<th>Prezzo attuale</th><th>Valore</th><th>P/L</th><th>Azioni</th></tr></thead><tbody>'+
 rows.map(r=>{
  const h=r.h,a=r.a;
  return '<tr data-portfolio-row="'+r.index+'">'+
   '<td><span class="market-table-asset">'+(a&&showAssetLogo(a)?assetLogo(a,{eager:true}):'')+
   '<strong>'+esc(a?a.name:(h.id||'Strumento sconosciuto'))+'</strong></span>'+
   (!r.valid?'<small class="portfolio-quote-status portfolio-invalid">Dati da correggere</small>':'')+'</td>'+
   '<td>'+portfolioQuantity(r.valid?r.qty:NaN)+'</td>'+
   '<td>'+portfolioUnitUsd(r.hasCost?r.cost:NaN)+'</td>'+
   '<td>'+portfolioUsd(r.invested)+'</td>'+
   '<td data-portfolio-price="'+r.index+'">'+portfolioUnitUsd(r.hasPrice?r.price:NaN)+
   '<small class="portfolio-quote-status">'+esc(r.source)+(r.source==='Manuale'?' · non live':'')+'</small></td>'+
   '<td data-portfolio-value="'+r.index+'">'+portfolioUsd(r.value)+'</td>'+
   '<td data-portfolio-pnl="'+r.index+'" class="'+(r.pnl!==null?trendClass(r.pnl):'color-unknown')+'">'+portfolioUsd(r.pnl)+'</td>'+
   '<td><div class="portfolio-row-actions">'+(a?.group==='crypto'?'<button class="btn btn-small" type="button" data-portfolio-scenario-asset="'+esc(a.id)+'">Obiettivi</button>':'')+'<button class="btn btn-small" type="button" data-edit-holding="'+r.index+'">Modifica</button>'+
   '<button class="btn btn-small" type="button" data-delete-holding="'+r.index+'">Rimuovi</button></div></td></tr>';
 }).join('')+'</tbody></table></div>':
 '<div class="empty-state"><h3>Nessuna posizione</h3><p>Seleziona uno strumento, inserisci la quantità e il prezzo medio di acquisto oppure l’importo investito.</p></div>')+
 portfolioStorageWarning()+
 '<p class="notice">Le posizioni sono salvate soltanto in questo browser. Puoi inserire manualmente il prezzo medio di acquisto (USD) oppure il totale investito: i due valori si sincronizzano in base alla quantità. Profitto/perdita = valore attuale meno capitale investito. I dati di carico precedenti vengono conservati. Le quotazioni possono essere ritardate; commissioni, imposte e cambi valutari non sono inclusi.</p>'+
 '</section>'+portfolioScenarioMarkup();
}
const SEC_CATEGORIES=[
 ['all','Tutte le notizie'],['press','Comunicati'],['speeches','Discorsi e dichiarazioni'],
 ['testimony','Testimonianze'],['litigation','Azioni legali'],
 ['administrative','Procedimenti'],['suspensions','Sospensioni'],
 ['rules','Regolamentazione'],['investors','Avvisi investitori'],['edgar','Depositi EDGAR']
];
const secNewsState={items:[],loading:false,loaded:false,error:'',updatedAt:null,seedDate:null,selected:'all',visible:20};
function secNewsDate(value){
 const d=new Date(value);
 return Number.isFinite(d.getTime())?new Intl.DateTimeFormat('it-IT',{day:'2-digit',month:'short',year:'numeric',timeZone:'Europe/Rome'}).format(d):'Data non disponibile';
}
function secNewsSafeLink(value){
 try{const url=new URL(String(value));
  return url.protocol==='https:'&&(url.hostname==='sec.gov'||url.hostname.endsWith('.sec.gov')||url.hostname==='investor.gov'||url.hostname.endsWith('.investor.gov'))?url.href:'';
 }catch(e){return ''}
}
function secNewsCards(items){
 if(!items.length)return '<div class="empty-state"><h3>Nessuna notizia disponibile per questa categoria</h3><p>Prova a scegliere un’altra categoria o visita il sito ufficiale della SEC.</p></div>';
 return items.map(item=>{
  const url=secNewsSafeLink(item.url);
  if(!url)return '';
  const category=SEC_CATEGORIES.find(c=>c[0]===item.category)?.[1]||'SEC';
  return '<article class="sec-news-card"><div class="sec-news-meta"><span class="sec-news-tag">'+esc(category)+'</span><time>'+esc(secNewsDate(item.date))+'</time></div>'+
   '<h3><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(item.title)+'</a></h3>'+
   (item.summary?'<p>'+esc(item.summary)+'</p>':'')+
   '<a class="sec-news-source" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Leggi la fonte ufficiale SEC '+sym('external')+'</a></article>';
 }).join('');
}
function secNewsPage(){
 const total=secNewsState.items.length;
 const categories=SEC_CATEGORIES.filter(([id])=>id==='all'||secNewsState.items.some(item=>item.category===id));
 const chosen=secNewsState.selected;
 const selected=chosen==='all'?secNewsState.items:secNewsState.items.filter(item=>item.category===chosen);
 const visible=selected.slice(0,secNewsState.visible);
 const stamp=secNewsState.updatedAt?'Feed aggiornati: '+secNewsDate(secNewsState.updatedAt):
             secNewsState.seedDate?'Archivio iniziale verificato il '+secNewsDate(secNewsState.seedDate):'In attesa dei dati SEC';
 return secHeader('SEC · Notizie ufficiali','Comunicati, provvedimenti, dichiarazioni e depositi EDGAR pubblicati dalla SEC')+
 '<section class="content-card panel sec-news-panel">'+
 '<div class="sec-news-heading"><div><h2>Ultimi aggiornamenti SEC</h2><p class="subnote">'+esc(stamp)+' · '+total+' elementi in archivio · fonte: SEC.gov</p></div>'+
 '<button class="btn btn-small" data-sec-refresh="1" type="button"'+(secNewsState.loading?' disabled':'')+'>'+sym('refresh')+' '+(secNewsState.loading?'Caricamento…':'Aggiorna elenco')+'</button></div>'+
 (secNewsState.error?'<p class="sec-news-warning" role="status">'+esc(secNewsState.error)+'</p>':'')+
 '<div class="sec-news-filters" role="group" aria-label="Filtra notizie SEC">'+
 categories.map(([id,label])=>'<button type="button" data-sec-category="'+id+'" aria-pressed="'+(chosen===id)+'" class="'+(chosen===id?'active':'')+'">'+esc(label)+(id==='all'?' ('+total+')':'')+'</button>').join('')+
 '</div>'+
 (secNewsState.loading&&!secNewsState.loaded?'<p class="subnote">Caricamento delle pubblicazioni ufficiali SEC…</p>':
   '<div class="sec-news-grid">'+secNewsCards(visible)+'</div>')+
 (selected.length>visible.length?'<div class="sec-news-more"><button class="btn" type="button" data-sec-more="1">Carica altre ('+(selected.length-visible.length)+' rimanenti)</button></div>':'')+
 '<p class="data-footnote">Pubblicazioni originali in inglese. La lista raccoglie i feed ufficiali SEC disponibili e non rappresenta l’intero archivio storico. Gli aggiornamenti periodici possono subire ritardi.</p>'+
 '<p class="data-footnote"><a href="https://www.sec.gov/about/rss-feeds" target="_blank" rel="noopener noreferrer">Feed ufficiali SEC</a> · <a href="https://www.sec.gov/cgi-bin/browse-edgar?action=getcurrent" target="_blank" rel="noopener noreferrer">Ultimi depositi EDGAR</a></p></section>';
}

/* Economic news calendar — high-impact provider events, local time, no invented data. */
const NEWS_API='https://showmytrades.com/api/public/calendar/v1?impact=high&days=30';
const NEWS_SOURCE='https://showmytrades.com/tools/economic-calendar';
const NEWS_CURRENCIES=['USD','EUR','GBP','JPY','AUD','NZD','CAD','CHF','CNY'];
const NEWS_SEED=[
 ['2026-12-09T19:00:00Z','Fed Interest Rate Decision','https://www.federalreserve.gov/newsevents/2026-december.htm'],
 ['2026-12-09T19:00:00Z','FOMC Economic Projections','https://www.federalreserve.gov/monetarypolicy.htm'],
 ['2026-12-09T19:00:00Z',"Fed's Monetary Policy Statement",'https://www.federalreserve.gov/newsevents/2026-december.htm'],
 ['2026-12-09T19:30:00Z','FOMC Press Conference','https://www.federalreserve.gov/newsevents/2026-december.htm'],
 ...['Consumer Price Index MoM','Consumer Price Index YoY','Consumer Price Index ex Food & Energy MoM','Consumer Price Index ex Food & Energy YoY'].map(title=>['2026-12-10T13:30:00Z',title,'https://www.bls.gov/schedule/news_release/cpi.htm'])
].map(([time,title,url],i)=>({id:'official-'+i,ts:Date.parse(time)/1000,title,url,currency:'USD',impact:'high',previous:'',forecast:'',actual:'',status:'scheduled'}));
const nc={period:load('newsCalendarPeriod','week-next'),currency:load('newsCalendarCurrency','USD'),alerts:load('newsCalendarAlerts',false)===true,prefs:false,events:[],loaded:false,busy:false,lastTry:0,stamp:0,error:false,selected:null,notified:new Set()};
function newsNormalize(rows){
 if(!Array.isArray(rows))throw Error('Invalid calendar');
 const out=new Map();
 for(const r of rows){
  if(!r||r.impact!=='high'||!NEWS_CURRENCIES.includes(r.currency)||typeof r.title!=='string'||!r.title.trim()||r.status==='cancelled')continue;
  const ts=Number(r.ts);if(!Number.isFinite(ts)||ts<946684800||ts>4102444800)continue;
  const id=String(r.id||[r.currency,r.title,ts].join('|')).slice(0,250);
  const val=k=>typeof r[k]==='string'||typeof r[k]==='number'?String(r[k]).slice(0,100):'';
  out.set(id,{id,ts,title:r.title.slice(0,250),currency:r.currency,impact:'high',previous:val('previous'),forecast:val('forecast'),actual:val('actual'),status:val('status'),confidence:val('confidence')});
 }
 return [...out.values()].sort((a,b)=>a.ts-b.ts);
}
try{const c=load('newsCalendarSnapshot',null);if(c&&Array.isArray(c.events)&&Number.isFinite(c.stamp)&&Date.now()-c.stamp<48*3600000){nc.events=newsNormalize(c.events);nc.stamp=c.stamp;nc.loaded=true}}catch(_e){}
function newsRange(now=new Date()){
 const start=new Date(now);start.setHours(0,0,0,0);const end=new Date(start);
 if(nc.period==='week-next'||nc.period==='week-this'){start.setDate(start.getDate()-((start.getDay()+6)%7)+(nc.period==='week-next'?7:0));end.setTime(start.getTime());end.setDate(end.getDate()+7)}
 else end.setDate(end.getDate()+(nc.period==='today'?1:nc.period==='month'?30:7));
 return [start.getTime()/1000,end.getTime()/1000];
}
function newsRows(now=new Date()){
 const [start,end]=newsRange(now);return (nc.loaded?nc.events:NEWS_SEED).filter(r=>r.ts>=start&&r.ts<end&&(nc.currency==='all'||r.currency===nc.currency)).sort((a,b)=>a.ts-b.ts);
}

const NEWS_TITLE_IT=Object.freeze({"Fed Interest Rate Decision":"Decisione della Fed sui tassi d’interesse","Fed Rate Decision":"Decisione della Fed sui tassi d’interesse","FOMC Economic Projections":"Proiezioni economiche del FOMC","Fed's Monetary Policy Statement":"Dichiarazione di politica monetaria della Fed","FOMC Press Conference":"Conferenza stampa del FOMC","Interest Rate Projections - 1st year":"Proiezioni dei tassi d’interesse – 1° anno","Interest Rate Projections - 2nd year":"Proiezioni dei tassi d’interesse – 2° anno","Interest Rate Projections - 3rd year":"Proiezioni dei tassi d’interesse – 3° anno","Interest Rate Projections - Current":"Proiezioni dei tassi d’interesse – anno corrente","Interest Rate Projections - Longer":"Proiezioni dei tassi d’interesse – lungo termine","Consumer Price Index ex Food & Energy":"Indice dei prezzi al consumo al netto di alimentari ed energia","Consumer Price Index":"Indice dei prezzi al consumo","Core Consumer Price Index":"Indice dei prezzi al consumo di fondo","Core CPI":"Inflazione di fondo (IPC)","CPI":"Indice dei prezzi al consumo (IPC)","Nonfarm Payrolls":"Occupazione non agricola","Non-Farm Payrolls":"Occupazione non agricola","Unemployment Rate":"Tasso di disoccupazione","Average Hourly Earnings":"Retribuzioni orarie medie","Initial Jobless Claims":"Richieste iniziali di sussidio di disoccupazione","Continuing Jobless Claims":"Richieste continuative di sussidio di disoccupazione","Retail Sales":"Vendite al dettaglio","Core Retail Sales":"Vendite al dettaglio di fondo","Gross Domestic Product":"Prodotto interno lordo","GDP":"Prodotto interno lordo (PIL)","Producer Price Index":"Indice dei prezzi alla produzione","Core Producer Price Index":"Indice dei prezzi alla produzione di fondo","PPI":"Indice dei prezzi alla produzione (IPP)","Core PCE Price Index":"Indice dei prezzi PCE di fondo","PCE Price Index":"Indice dei prezzi della spesa per consumi personali (PCE)","Personal Consumption Expenditures":"Spesa per consumi personali","Personal Spending":"Spesa personale","Personal Income":"Reddito personale","Consumer Confidence":"Fiducia dei consumatori","Consumer Sentiment":"Sentiment dei consumatori","ISM Manufacturing PMI":"Indice ISM manifatturiero","ISM Services PMI":"Indice ISM dei servizi","Manufacturing PMI":"Indice PMI manifatturiero","Services PMI":"Indice PMI dei servizi","Composite PMI":"Indice PMI composito","FOMC Minutes":"Verbali del FOMC","FOMC Meeting Minutes":"Verbali della riunione del FOMC","ECB Interest Rate Decision":"Decisione della BCE sui tassi d’interesse","ECB Rate Decision":"Decisione della BCE sui tassi d’interesse","ECB Press Conference":"Conferenza stampa della BCE","ECB Monetary Policy Statement":"Dichiarazione di politica monetaria della BCE","BoE Interest Rate Decision":"Decisione della Banca d’Inghilterra sui tassi d’interesse","BoJ Interest Rate Decision":"Decisione della Banca del Giappone sui tassi d’interesse","Interest Rate Decision":"Decisione sui tassi d’interesse","Inflation Rate":"Tasso d’inflazione","Employment Change":"Variazione dell’occupazione","Industrial Production":"Produzione industriale","Trade Balance":"Bilancia commerciale","Durable Goods Orders":"Ordini di beni durevoli","JOLTS Job Openings":"Posti di lavoro vacanti (JOLTS)","ADP Employment Change":"Variazione dell’occupazione ADP","Building Permits":"Permessi di costruzione","Housing Starts":"Avvio di nuove costruzioni","Existing Home Sales":"Vendite di abitazioni esistenti","New Home Sales":"Vendite di nuove abitazioni","Crude Oil Inventories":"Scorte di petrolio greggio","Fed Chair Powell Speech":"Discorso del presidente della Fed Powell","Fed Chair Powell Speaks":"Intervento del presidente della Fed Powell","ECB President Lagarde Speech":"Discorso della presidente della BCE Lagarde","ECB President Lagarde Speaks":"Intervento della presidente della BCE Lagarde"});
function newsTitleItalian(title){
 const original=String(title||'').trim();
 const key=original.replace(/[’‘]/g,"'").replace(/[–—]/g,'-').replace(/\s+/g,' ');
 const exact=Object.keys(NEWS_TITLE_IT).find(k=>k.toLowerCase()===key.toLowerCase());
 if(exact)return NEWS_TITLE_IT[exact];
 let suffix='';
 const parts=key.match(/\s*\(?\b(MoM|YoY|QoQ|WoW|m\/m|y\/y|q\/q)\b\)?$/i);
 if(parts){const unit=parts[1].toLowerCase();suffix=['mom','m/m'].includes(unit)?' (mensile)':['yoy','y/y'].includes(unit)?' (annuale)':['qoq','q/q'].includes(unit)?' (trimestrale)':' (settimanale)';}
 const base=parts?key.slice(0,parts.index).trim():key;
 const match=Object.keys(NEWS_TITLE_IT).find(k=>k.toLowerCase()===base.toLowerCase());
 if(match)return NEWS_TITLE_IT[match]+suffix;
 const rules=[[/^(.+?) Interest Rate Decision$/i,'Decisione sui tassi d’interesse – '],[/^(.+?) Monetary Policy Statement$/i,'Dichiarazione di politica monetaria – '],[/^(.+?) Press Conference$/i,'Conferenza stampa – '],[/^(.+?) Manufacturing PMI$/i,'Indice PMI manifatturiero – '],[/^(.+?) Services PMI$/i,'Indice PMI dei servizi – '],[/^(.+?) Composite PMI$/i,'Indice PMI composito – '],[/^(.+?) Consumer Price Index$/i,'Indice dei prezzi al consumo – '],[/^(.+?) Speech$/i,'Discorso – '],[/^(.+?) Speaks$/i,'Intervento – ']];
 for(const [re,prefix] of rules){const m=base.match(re);if(m)return prefix+m[1]+suffix;}
 return base+suffix;
}

function newsCountdown(ts,now=Date.now()/1000){
 const left=ts-now;if(left<=0)return 'Orario previsto trascorso';
 const d=Math.floor(left/86400),h=Math.floor(left%86400/3600),m=Math.floor(left%3600/60);
 return 'tra '+(d?d+' g '+h+' h':h?h+' h '+m+' min':Math.max(1,m)+' min');
}
function newsDate(ts,options){return new Intl.DateTimeFormat('it-IT',options).format(new Date(ts*1000))}
function newsTime(ts){return newsDate(ts,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}
function newsScenario(r){
 const name=r.title.toLowerCase();
 if(/rate decision|cpi|consumer price index|pce price|inflation/.test(name))return 'Un dato sopra le attese può penalizzare gli asset rischiosi; sotto le attese può favorirli.';
 if(/statement|press conference|speech|minutes/.test(name))return 'Una politica monetaria più restrittiva può penalizzare gli asset rischiosi; una più accomodante può favorirli.';
 return 'La propensione al rischio dipende dalla sorpresa rispetto alle attese, dai tassi e dal contesto dei mercati.';
}
function newsCalendarMarkup(){
 const now=Date.now()/1000,rows=newsRows(),next=rows.find(r=>r.ts>now),featured=rows.find(r=>r.ts>now&&/fed interest rate decision|fed rate decision/i.test(r.title))||next;
 const [start,end]=newsRange(),range=newsDate(start,{month:'short',day:'numeric'})+' – '+newsDate(end-1,{month:'short',day:'numeric'});
 const status=nc.busy?'SINCRONIZZAZIONE':nc.loaded&&!nc.error&&Date.now()-nc.stamp<=20*60000?'SINCRONIZZATO':nc.loaded?'DATI SALVATI':nc.error?'CALENDARIO UFFICIALE':'CONNESSIONE';
 const grouped=new Map();for(const r of rows){const day=newsDate(r.ts,{weekday:'long',month:'long',day:'2-digit'});if(!grouped.has(day))grouped.set(day,[]);grouped.get(day).push(r)}
 const options=[['today','Oggi'],['week-this','Questa settimana'],['week-next','Prossima settimana'],['week','Prossimi 7 giorni'],['month','Prossimi 30 giorni']];
 const countdown=r=>'<span class="nc-countdown" data-news-countdown="'+r.ts+'">'+esc(newsCountdown(r.ts))+'</span>';
 const scenario=r=>'<span class="nc-scenario"><small>SCENARIO</small><span>'+esc(newsScenario(r))+'</span></span>';
 const card=r=>'<button type="button" class="nc-event" data-news-event="'+esc(r.id)+'"><span class="nc-event-time"><strong>'+esc(newsTime(r.ts))+'</strong><small>'+esc(r.currency)+'</small></span><span class="nc-event-body"><strong>'+esc(newsTitleItalian(r.title))+'</strong>'+countdown(r)+scenario(r)+'</span><span class="nc-chevron" aria-hidden="true">›</span></button>';
 return '<section class="news-calendar" aria-label="Calendario economico"><div class="nc-summary"><div><small>★★★ EVENTI</small><strong>'+rows.length+'</strong></div><div><small>PROSSIMO EVENTO TRA</small><strong'+(next?' data-news-countdown="'+next.ts+'"':'')+'>'+esc(next?newsCountdown(next.ts):'—')+'</strong></div><div class="nc-sync"><span>'+esc(status)+'</span><button type="button" data-news-refresh aria-label="Aggiorna calendario">↻</button></div></div>'+
 '<details class="nc-preferences"'+(nc.prefs?' open':'')+'><summary><span class="nc-pref-icon" aria-hidden="true">☷</span><span><strong>PREFERENZE</strong><small>Periodo, area geografica e avvisi</small></span><span class="nc-chevron" aria-hidden="true">⌄</span></summary><div class="nc-preference-fields"><label>Periodo<select data-news-filter="period">'+options.map(([id,label])=>'<option value="'+id+'"'+(nc.period===id?' selected':'')+'>'+label+'</option>').join('')+'</select></label><label>Valuta / area geografica<select data-news-filter="currency">'+[['all','Tutte le valute'],...NEWS_CURRENCIES.map(c=>[c,c])].map(([id,label])=>'<option value="'+id+'"'+(nc.currency===id?' selected':'')+'>'+label+'</option>').join('')+'</select></label><label class="nc-alert-toggle"><input type="checkbox" data-news-alert'+(nc.alerts?' checked':'')+'> Avvisi 15 minuti prima (app aperta)</label></div></details>'+
 (featured?'<article class="nc-feature"><div class="nc-feature-top"><small>EVENTO IN EVIDENZA · ★★★</small>'+countdown(featured)+'</div><p>'+esc(featured.currency+' · '+newsDate(featured.ts,{weekday:'short',month:'short',day:'numeric'})+' · '+newsTime(featured.ts))+'</p><h2>'+esc(newsTitleItalian(featured.title))+'</h2>'+scenario(featured)+'<button type="button" data-news-event="'+esc(featured.id)+'">VEDI DETTAGLI ↗</button></article>':'')+
 '<p class="nc-info">Solo eventi ★★★ · aggiornamento automatico · avvisi con app aperta. '+(nc.loaded?'I dati della fonte possono avere fino a 15 minuti di ritardo.'+(nc.error?' Aggiornamento non riuscito: vengono mostrati i dati salvati.':''):'Calendario ufficiale limitato; previsioni e dati effettivi non disponibili finché la fonte non risponde.')+'</p><div class="nc-list-head"><strong>CALENDARIO ECONOMICO</strong><small>'+esc(range)+'</small></div>'+
 ([...grouped].map(([day,items])=>'<section class="nc-day"><div class="nc-day-head"><strong>'+esc(day)+'</strong><small>ORA LOCALE</small></div><div class="nc-events">'+items.map(card).join('')+'</div></section>').join('')||'<p class="nc-empty">'+(nc.busy?'Caricamento calendario…':nc.error&&!nc.loaded?'Fonte non disponibile; nessun evento verificato per questa selezione.':'Nessun evento ad alto impatto disponibile in questo periodo.')+'</p>')+
 '<footer class="nc-footer"><span>Fonte: <a href="'+NEWS_SOURCE+'" target="_blank" rel="noopener noreferrer">ShowMyTrades</a>'+(!nc.loaded?' · <a href="https://www.federalreserve.gov/newsevents/2026-december.htm" target="_blank" rel="noopener noreferrer">Federal Reserve</a> · <a href="https://www.bls.gov/schedule/news_release/cpi.htm" target="_blank" rel="noopener noreferrer">BLS</a>':'')+'</span><span>SOLO EVENTI AD ALTO IMPATTO ★★★</span></footer></section>';
}
function newsPage(){
 return '<div id="newsCalendarHost">'+newsCalendarMarkup()+'</div><dialog class="nc-dialog" id="newsCalendarDialog" aria-labelledby="ncDialogTitle"></dialog>';
}
function newsEventDetails(r){
 const val=k=>esc(r[k]!==''&&r[k]!=null?r[k]:'—');
 return '<div class="nc-dialog-top"><span>★★★ · PUBBLICAZIONE DATI</span><button type="button" data-news-close aria-label="Chiudi evento">×</button></div><h2 id="ncDialogTitle">'+esc(newsTitleItalian(r.title))+'</h2><p class="nc-dialog-date">'+esc(r.currency+' · '+newsDate(r.ts,{weekday:'long',month:'long',day:'numeric',year:'numeric'})+' · '+newsTime(r.ts))+'</p><div class="nc-values">'+[['previous','PRECEDENTE'],['forecast','PREVISIONE'],['actual','EFFETTIVO']].map(([key,label])=>'<div><small>'+label+'</small><strong>'+val(key)+'</strong></div>').join('')+'</div><p class="nc-dialog-note">'+(r.actual?'Dato effettivo comunicato dalla fonte. ':'Dato effettivo non ancora disponibile dalla fonte. ')+'Le previsioni non sono risultati confermati. Scenario illustrativo, non una previsione: '+esc(newsScenario(r))+'</p><a class="nc-dialog-source" href="'+esc(r.url||NEWS_SOURCE)+'" target="_blank" rel="noopener noreferrer">Fonte ↗</a><button type="button" class="nc-close" data-news-close>CHIUDI</button>';
}
function paintNewsCalendar(){
 const host=$('#newsCalendarHost');if(!host||state.page!=='news')return;
 const details=host.querySelector('.nc-preferences');if(details)nc.prefs=details.open;host.innerHTML=newsCalendarMarkup();
 const dialog=$('#newsCalendarDialog');if(dialog?.open&&nc.selected){const r=(nc.loaded?nc.events:NEWS_SEED).find(x=>x.id===nc.selected);if(r)dialog.innerHTML=newsEventDetails(r)}
}
function openNewsEvent(id){
 const r=(nc.loaded?nc.events:NEWS_SEED).find(x=>x.id===id),dialog=$('#newsCalendarDialog');if(!r||!dialog)return;
 nc.selected=id;dialog.innerHTML=newsEventDetails(r);if(!dialog.open){if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','')}
}
function closeNewsEvent(){const d=$('#newsCalendarDialog');if(d){if(typeof d.close==='function')d.close();else d.removeAttribute('open')}nc.selected=null}
async function loadNewsCalendar(force=false){
 if(nc.busy||(!force&&Date.now()-nc.lastTry<15*60000))return;
 nc.busy=true;nc.lastTry=Date.now();paintNewsCalendar();const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 try{const response=await fetch(NEWS_API,{signal:controller.signal,cache:'no-store'});if(!response.ok)throw Error('Calendar '+response.status);const data=await response.json();nc.events=newsNormalize(data.events);nc.loaded=true;nc.error=false;nc.stamp=Date.now();save('newsCalendarSnapshot',{events:nc.events,stamp:nc.stamp})}
 catch(_e){nc.error=true}finally{clearTimeout(timer);nc.busy=false;paintNewsCalendar()}
}
function tickNewsCalendar(){
 if(state.page==='news')document.querySelectorAll('[data-news-countdown]').forEach(n=>{const v=newsCountdown(Number(n.dataset.newsCountdown));if(n.textContent!==v)n.textContent=v});
 if(((state.page==='news')||nc.alerts)&&!document.hidden&&Date.now()-nc.lastTry>=15*60000)void loadNewsCalendar();
 if(nc.alerts&&!document.hidden){const now=Date.now()/1000;for(const r of newsRows())if(r.ts>now&&r.ts-now<=900&&r.status!=='tentative'&&!nc.notified.has(r.id)){nc.notified.add(r.id);toast('★★★ '+r.currency+' · '+newsTitleItalian(r.title)+' · '+newsCountdown(r.ts))}}
}

async function loadSecNews(force=false){
 if(secNewsState.loading||(secNewsState.loaded&&!force))return;
 secNewsState.loading=true;
 if(state.page==='news')render();
 try{
  const response=await fetch('./sec-news.json?v='+(force?Date.now():Math.floor(Date.now()/600000)),{cache:'no-store'});
  if(!response.ok)throw new Error('HTTP '+response.status);
  const result=await response.json();
  if(!result||!Array.isArray(result.items))throw new Error('Formato SEC non valido');
  const parsed=result.items.filter(item=>item&&typeof item.title==='string'&&typeof item.date==='string'&&secNewsSafeLink(item.url)&&typeof item.category==='string')
   .sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
  secNewsState.items=parsed;
  secNewsState.updatedAt=result.updated_at||null;
  secNewsState.seedDate=result.seed_date||null;
  secNewsState.loaded=true;
  secNewsState.error='';
 }catch(e){
  secNewsState.error=secNewsState.loaded?'Impossibile aggiornare il feed: sono visibili gli ultimi dati salvati.':'Feed SEC temporaneamente non disponibile. Apri i collegamenti SEC per leggere le novità.';
 }finally{
  secNewsState.loading=false;
  if(state.page==='news')render();
  else if(state.page==='workspace'&&workspaceShown('news')){
   const slot=document.querySelector('[data-ws-content="news"]');
   if(slot)slot.innerHTML=workspaceWidgetBody('news');
  }
 }
}

function analyticsPage(){
 const s=countMarketMood(),total=s.up+s.down;const r=REGIONS.map(x=>({name:x.italian,avg:meanRegion(x),available:x.ids.filter(id=>num(change(id))).length}));
 return secHeader('Global Analytics','Panoramica calcolata dalle variazioni effettivamente disponibili',
 '<a href="#markets" class="btn btn-primary">'+sym('trend')+' Apri grafici avanzati</a>')+
 '<div class="summary-grid">'+overviewCard('Strumenti in rialzo',s.up,'Positivi','color-up')+
 overviewCard('Strumenti in ribasso',s.down,'Negativi','color-down')+
 overviewCard('Invariati',s.flat,'Variazione = 0')+
 overviewCard('Copertura',s.total+'/'+ASSETS.length,'Strumenti con variazione')+'</div>'+
 '<div class="analytics-grid"><section class="content-card panel"><h3>Ampiezza dei mercati</h3><p class="subnote">Quota di rialzi e ribassi sugli strumenti con dati disponibili.</p>'+
 '<div class="data-bands"><div class="data-band"><span>Rialzi</span><div class="bar-track"><div class="bar-fill" style="width:'+(total?s.up/total*100:0)+'%"></div></div><strong class="color-up">'+s.up+'</strong></div>'+
 '<div class="data-band"><span>Ribassi</span><div class="bar-track"><div class="bar-fill down" style="width:'+(total?s.down/total*100:0)+'%"></div></div><strong class="color-down">'+s.down+'</strong></div></div>'+
 '<p class="subnote">Esclusi i dati mancanti e quelli invariati.</p></section>'+
 '<section class="content-card panel"><h3>Variazione media per regione</h3><p class="subnote">Media aritmetica non ponderata dei principali indici elencati.</p>'+
 '<div class="data-bands">'+r.map(o=>'<div class="data-band"><span>'+esc(o.name)+'</span><div class="bar-track"><div class="bar-fill'+(o.avg<0?' down':'')+'" style="width:'+(num(o.avg)?Math.min(100,Math.abs(o.avg)*20+3):0)+'%"></div></div><strong class="'+trendClass(o.avg)+'">'+pct(o.avg)+'</strong></div>').join('')+'</div></section></div>'+
 '<div class="content-card panel" style="margin-top:14px"><h3>Grafici degli indici principali</h3><div class="market-index-strip">'+TOP_IDS.map(indexCard).join('')+'</div><p class="subnote">Clicca su un indice per accedere al grafico completo con medie mobili e indicatori, dove lo storico è disponibile.</p></div>'+feedStatus();
}

/* Real exchange-specific public Spot order books. No estimates or fake levels.
   Binance provides supported USDT spot pairs; ORE Protocol (Solana mint
   oreoU2P8bN6jkk3jbaiVxYnG1dCXcYxwhwyK9jSybcp) uses LBank Spot ORE/USDT.
   Oraichain uses Gate.io and TARS AI uses MEXC. Only the selected coin
   is polled, with an unavailable state when no verified book is accessible. */
const ORDER_BOOK_COINS=ASSETS.filter(a=>a.group==='crypto');
/* Verify an extended coin by its exact CoinGecko identity AND the live
   Binance Spot exchangeInfo pair before requesting any real BID/ASK levels.
   Discovery is on-demand for the selected coin, never all 288 at once. */
const orderBookDiscoveredSources=new Map();
function orderBookVerifiedBinanceMarket(asset,coinTickers,exchangeInfo){
 const symbol=String(asset?.symbol||'').replace(/-USD$/i,'').toUpperCase();
 if(!asset?.coingeckoId||!/^[A-Z0-9]{1,20}$/.test(symbol)||
  !Array.isArray(coinTickers?.tickers)||!Array.isArray(exchangeInfo?.symbols))return null;
 const pair=symbol+'USDT';
 const listed=coinTickers.tickers.some(t=>t&&
  String(t.market?.identifier||'').toLowerCase()==='binance'&&
  String(t.base||'').toUpperCase()===symbol&&
  String(t.target||'').toUpperCase()==='USDT'&&
  t.is_stale!==true&&t.is_anomaly!==true&&t.trust_score!=='red'&&Number(t.last)>0);
 const market=exchangeInfo.symbols.some(s=>s&&s.symbol===pair&&
  s.baseAsset===symbol&&s.quoteAsset==='USDT'&&s.status==='TRADING'&&
  s.isSpotTradingAllowed!==false);
 return listed&&market?{venue:'Binance Spot',pair:symbol+'/USDT',urls:[
  'https://data-api.binance.vision/api/v3/depth?symbol='+pair+'&limit=50',
  'https://api.binance.com/api/v3/depth?symbol='+pair+'&limit=50'
 ]}:null;
}
async function orderBookDiscoveryFetch(url){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6500);
 try{
  const res=await fetch(url,{cache:'no-store',signal:controller.signal,
   headers:{Accept:'application/json'}});
  if(!res.ok)throw Error('HTTP '+res.status);
  return await res.json();
 }finally{clearTimeout(timer);}
}

/* On-device fallback for an asset missing from the GitHub collector.
   CoinGecko verifies the exact asset ID and exchange ticker; the venue API
   must independently confirm that the specific pair is tradable Spot.
   No price, BID or ASK is generated from a last price or from a DEX pool. */
const ORDER_BOOK_DISCOVERY_VENUES={
 binance:'Binance Spot',gate:'Gate Spot','gate-io':'Gate Spot',
 mxc:'MEXC Spot',mexc:'MEXC Spot',bybit_spot:'Bybit Spot',
 okex:'OKX Spot',okx:'OKX Spot',kucoin:'KuCoin Spot',
 gdax:'Coinbase Exchange Spot',kraken:'Kraken Spot',
 bitget:'Bitget Spot',bitget_spot:'Bitget Spot',
 bingx:'BingX Spot',coinex:'CoinEx Spot',
 poloniex:'Poloniex Spot',bitstamp:'Bitstamp Spot',
 weex:'WEEX Spot',bitunix:'Bitunix Spot',xt:'XT Spot',
 htx:'HTX Spot',huobi:'HTX Spot',lbank:'LBank Spot',
 crypto_com:'Crypto.com Spot','crypto-com':'Crypto.com Spot',
 crypto_com_exchange:'Crypto.com Spot',whitebit:'WhiteBIT Spot',
 btse:'BTSE Spot',bitmart:'BitMart Spot',bitrue:'Bitrue Spot',gemini:'Gemini Spot'
};
function orderBookDiscoveryMarketUrl(venue,base,quote){
 const pair=base+quote,under=base+'_'+quote,dash=base+'-'+quote;
 if(venue==='HTX Spot')return 'https://api.huobi.pro/v2/settings/common/symbols';
 if(venue==='LBank Spot')return 'https://api.lbank.info/v2/currencyPairs.do';
 if(venue==='Crypto.com Spot')return 'https://api.crypto.com/exchange/v1/public/get-instruments';
 if(venue==='WhiteBIT Spot')return 'https://whitebit.com/api/v4/public/markets';
 if(venue==='BTSE Spot')return 'https://api.btse.com/public-api/market/v1/exchangeInfo?symbol='+dash;
 if(venue==='BitMart Spot')return 'https://api-cloud.bitmart.com/spot/v1/symbols/details';
 if(venue==='Bitrue Spot')return 'https://openapi.bitrue.com/api/v1/exchangeInfo';
 if(venue==='Gemini Spot')return 'https://api.gemini.com/v1/symbols/details/'+pair.toLowerCase();
 if(venue==='WEEX Spot')return 'https://api-spot.weex.com/api/v3/exchangeInfo';
 if(venue==='Bitunix Spot')return 'https://openapi.bitunix.com/api/spot/v1/common/coin_pair/list';
 if(venue==='XT Spot')return 'https://sapi.xt.com/v4/public/symbol';
 if(venue==='Poloniex Spot')return 'https://api.poloniex.com/markets/'+under;
 if(venue==='Bitstamp Spot')return 'https://www.bitstamp.net/api/v2/markets/';
 if(venue==='BingX Spot')return 'https://open-api.bingx.com/openApi/spot/v1/common/symbols?symbol='+dash;
 if(venue==='CoinEx Spot')return 'https://api.coinex.com/v2/spot/market?market='+pair;
 if(venue==='Binance Spot')return 'https://data-api.binance.vision/api/v3/exchangeInfo?symbol='+pair;
 if(venue==='Gate Spot')return 'https://api.gateio.ws/api/v4/spot/currency_pairs/'+under;
 if(venue==='MEXC Spot')return 'https://api.mexc.com/api/v3/exchangeInfo?symbol='+pair;
 if(venue==='Bybit Spot')return 'https://api.bybit.com/v5/market/instruments-info?category=spot&symbol='+pair;
 if(venue==='OKX Spot')return 'https://www.okx.com/api/v5/public/instruments?instType=SPOT&instId='+dash;
 if(venue==='KuCoin Spot')return 'https://api.kucoin.com/api/v2/symbols/'+dash;
 if(venue==='Coinbase Exchange Spot')return 'https://api.exchange.coinbase.com/products/'+dash;
 if(venue==='Kraken Spot')return 'https://api.kraken.com/0/public/AssetPairs?pair='+({'BTC':'XBT','DOGE':'XDG'}[base]||base)+quote;
 if(venue==='Bitget Spot')return 'https://api.bitget.com/api/v2/spot/public/symbols?symbol='+pair;
 return null;
}
function orderBookDiscoveryTradable(venue,raw,base,quote){
 if(!raw||typeof raw!=='object')return false;
 const pair=base+quote,under=base+'_'+quote,dash=base+'-'+quote;
 if(venue==='HTX Spot')return raw.status==='ok'&&Array.isArray(raw.data)&&raw.data.some(m=>
   m?.sc===pair.toLowerCase()&&m.bc===base.toLowerCase()&&m.qc===quote.toLowerCase()&&
   m.bcdn===base&&m.qcdn===quote&&m.state==='online'&&m.te===true);
 if(venue==='LBank Spot')return ['true','1'].includes(String(raw.result).toLowerCase())&&
   (raw.error_code===undefined||String(raw.error_code)==='0')&&Array.isArray(raw.data)&&
   raw.data.some(x=>String(x).toLowerCase()===under.toLowerCase());
 if(venue==='Crypto.com Spot')return String(raw.code)==='0'&&Array.isArray(raw.result?.data)&&
   raw.result.data.some(m=>m?.symbol===under&&m.base_ccy===base&&m.quote_ccy===quote&&
   m.inst_type==='CCY_PAIR'&&m.tradable===true);
 if(venue==='WhiteBIT Spot')return Array.isArray(raw)&&raw.some(m=>m?.name===under&&
   m.stock===base&&m.money===quote&&m.type==='spot'&&m.tradesEnabled===true);
 if(venue==='BTSE Spot')return raw.success===true&&Array.isArray(raw.data?.symbols)&&
   raw.data.symbols.some(m=>m?.symbol===dash&&m.baseCurrency===base&&
   m.quoteCurrency===quote&&m.type==='Spot'&&m.active===true);
 if(venue==='BitMart Spot')return String(raw.code)==='1000'&&Array.isArray(raw.data?.symbols)&&
   raw.data.symbols.some(m=>m?.symbol===under&&m.base_currency===base&&
   m.quote_currency===quote&&m.trade_status==='trading');
 if(venue==='Bitrue Spot')return Array.isArray(raw.symbols)&&raw.symbols.some(m=>
   m?.symbol===pair&&m.baseAsset===base&&m.quoteAsset===quote&&
   m.status==='TRADING'&&Array.isArray(m.orderTypes)&&m.orderTypes.includes('LIMIT'));
 if(venue==='Gemini Spot')return raw.symbol?.toUpperCase()===pair&&
   raw.base_currency===base&&raw.quote_currency===quote&&
   raw.product_type==='spot'&&raw.contract_type==='vanilla'&&raw.status==='open';
 if(venue==='WEEX Spot')return Array.isArray(raw.symbols)&&raw.symbols.some(m=>
   m?.symbol===pair&&m.baseAsset===base&&m.quoteAsset===quote&&m.status==='TRADING'&&m.enableTrade===true);
 if(venue==='Bitunix Spot')return String(raw.code)==='0'&&Array.isArray(raw.data)&&
   raw.data.some(m=>String(m?.base||'').toUpperCase()===base&&
    String(m?.quote||'').toUpperCase()===quote&&['1','true'].includes(String(m?.isOpen).toLowerCase())&&
    Array.isArray(m.precisions)&&m.precisions.some(p=>Number(p)>0));
 if(venue==='XT Spot')return String(raw.rc)==='0'&&Array.isArray(raw.result?.symbols)&&
   raw.result.symbols.some(m=>m?.symbol?.toLowerCase()===under.toLowerCase()&&
    String(m.baseCurrency).toUpperCase()===base&&String(m.quoteCurrency).toUpperCase()===quote&&
    m.state==='ONLINE'&&m.tradingEnabled===true&&m.openapiEnabled===true);
 if(venue==='Poloniex Spot')return Array.isArray(raw)&&raw.some(m=>m?.symbol===under&&
    m.baseCurrencyName===base&&m.quoteCurrencyName===quote&&m.state==='NORMAL');
 if(venue==='Bitstamp Spot')return Array.isArray(raw)&&raw.some(m=>m?.market_symbol===pair.toLowerCase()&&
    m.base_currency===base&&m.counter_currency===quote&&m.market_type==='SPOT'&&
    m.trading==='Enabled'&&m.matching==='Enabled');
 if(venue==='BingX Spot')return String(raw.code)==='0'&&Array.isArray(raw.data?.symbols)&&
   raw.data.symbols.some(m=>m?.symbol===dash&&(m.status===1||m.status==='1'));
 if(venue==='CoinEx Spot')return String(raw.code)==='0'&&Array.isArray(raw.data)&&
   raw.data.some(m=>m?.market===pair&&m.base_ccy===base&&m.quote_ccy===quote&&
     m.status==='online'&&m.is_api_trading_available!==false);
 if(venue==='Binance Spot')return Array.isArray(raw.symbols)&&raw.symbols.some(m=>
  m.symbol===pair&&m.baseAsset===base&&m.quoteAsset===quote&&m.status==='TRADING'&&m.isSpotTradingAllowed!==false);
 if(venue==='Gate Spot')return raw.id===under&&raw.base===base&&raw.quote===quote&&raw.trade_status==='tradable';
 if(venue==='MEXC Spot')return Array.isArray(raw.symbols)&&raw.symbols.some(m=>
  m.symbol===pair&&m.baseAsset===base&&m.quoteAsset===quote&&
  ['1','TRADING','ENABLED'].includes(String(m.status||'').toUpperCase())&&m.isSpotTradingAllowed!==false);
 if(venue==='Bybit Spot')return raw.retCode===0&&Array.isArray(raw.result?.list)&&raw.result.list.some(m=>
  m.symbol===pair&&m.baseCoin===base&&m.quoteCoin===quote&&m.status==='Trading');
 if(venue==='OKX Spot')return String(raw.code)==='0'&&Array.isArray(raw.data)&&raw.data.some(m=>
  m.instId===dash&&m.instType==='SPOT'&&m.baseCcy===base&&m.quoteCcy===quote&&m.state==='live');
 if(venue==='KuCoin Spot')return String(raw.code)==='200000'&&raw.data?.symbol===dash&&
  raw.data.baseCurrency===base&&raw.data.quoteCurrency===quote&&raw.data.enableTrading===true;
 if(venue==='Coinbase Exchange Spot')return raw.id===dash&&raw.base_currency===base&&
  raw.quote_currency===quote&&raw.status==='online'&&raw.trading_disabled!==true;
 if(venue==='Kraken Spot')return Array.isArray(raw.error)&&!raw.error.length&&
  raw.result&&Object.values(raw.result).some(m=>m&&m.wsname===
   (({'BTC':'XBT','DOGE':'XDG'}[base]||base)+'/'+quote)&&m.status!=='cancel_only'&&m.status!=='post_only'&&m.status!=='maintenance');
 if(venue==='Bitget Spot')return String(raw.code)==='00000'&&Array.isArray(raw.data)&&raw.data.some(m=>
  m.symbol===pair&&m.baseCoin===base&&m.quoteCoin===quote&&m.status==='online');
 return false;
}
async function discoverOrderBookSource(id,serial){
 const asset=ASSET_BY_ID[id],prior=orderBookDiscoveredSources.get(id);
 // Identity-verified fallback applies equally to the original 42 and the
 // later 246 assets. Never infer a token from its ticker alone.
 if(!asset||!asset.coingeckoId||id==='ore'||id==='ton')return null;
 const ttl=prior?.source?2*60*60*1000:5*60*1000;
 if(prior&&Date.now()-prior.checkedAt<ttl)return prior.source;
 const symbol=String(asset.symbol||'').replace(/-USD$/i,'').toUpperCase();
 if(!/^[A-Z0-9]{1,20}$/.test(symbol))return null;
 const requested=()=>serial===orderBookState.serial&&id===orderBookState.id;
 const quotes=['USDT','USDC','USD','EUR','BTC','ETH'];
 const candidates=new Map();
 try{
  for(const page of [1,2]){
   const response=await orderBookDiscoveryFetch(
    'https://api.coingecko.com/api/v3/coins/'+encodeURIComponent(asset.coingeckoId)+
    '/tickers?order=trust_score_desc&depth=false&page='+page);
   if(!requested())return null;
   if(!Array.isArray(response?.tickers))break;
   for(const t of response.tickers){
    const venue=ORDER_BOOK_DISCOVERY_VENUES[String(t?.market?.identifier||'').toLowerCase()];
    const quoted=String(t?.target||'').toUpperCase();
    if(!venue||String(t?.base||'').toUpperCase()!==symbol||
     !quotes.includes(quoted)||quoted===symbol||t.is_stale===true||
     t.is_anomaly===true||t.trust_score==='red'||!(Number(t.last)>0))continue;
    const existing=candidates.get(venue);
    if(!existing||quotes.indexOf(quoted)<quotes.indexOf(existing))candidates.set(venue,quoted);
   }
   if(candidates.size>=4||response.tickers.length===0)break;
  }
 }catch(_error){/* CoinGecko can rate-limit or block CORS; keep verified snapshots instead. */}
 if(!requested())return null;
 const priority=['Binance Spot','Gate Spot','MEXC Spot','Bybit Spot','OKX Spot',
  'KuCoin Spot','Coinbase Exchange Spot','Kraken Spot','Bitget Spot','BingX Spot','Crypto.com Spot',
  'HTX Spot','LBank Spot','WhiteBIT Spot','BTSE Spot','BitMart Spot','Bitrue Spot','Gemini Spot',
  'CoinEx Spot','Poloniex Spot','Bitstamp Spot','WEEX Spot','Bitunix Spot','XT Spot'];
 const proposed=[...candidates.entries()].sort((a,b)=>priority.indexOf(a[0])-priority.indexOf(b[0])).slice(0,14);
 const tested=await Promise.all(proposed.map(async ([venue,quoted])=>{
  const url=orderBookDiscoveryMarketUrl(venue,symbol,quoted);
  if(!url)return null;
  try{
   const metadata=await orderBookDiscoveryFetch(url);
   if(!orderBookDiscoveryTradable(venue,metadata,symbol,quoted))return null;
   return orderBookVenueDescriptor({venue,pair:symbol+'/'+quoted});
  }catch(_error){return null;}
 }));
 if(!requested())return null;
 const sources=tested.filter(Boolean);
 const source=sources[0]||null;
 orderBookDiscoveredSources.set(id,{source,sources,checkedAt:Date.now()});
 return source;
}
/* Each displayed BID/ASK set must belong to one actual exchange venue. */
function orderBookVenueDescriptor(row){
 const venue=row?.venue,pair=String(row?.pair||''),symbol=pair.split('/')[0],quoted=pair.split('/')[1];
 if(!['Binance Spot','Gate Spot','MEXC Spot','LBank Spot','Bybit Spot','OKX Spot','KuCoin Spot','Coinbase Exchange Spot','Kraken Spot','Bitget Spot','WhiteBIT Spot','BTSE Spot','HTX Spot','BitMart Spot','Bitrue Spot','Crypto.com Spot','Gemini Spot','BingX Spot','CoinEx Spot','Poloniex Spot','Bitstamp Spot','WEEX Spot','Bitunix Spot','XT Spot','LATOKEN Spot','Bitpanda Fusion'].includes(venue)||
  !/^[A-Z0-9]{1,20}\/(USDT|USDC|USD|EUR|BTC|ETH)$/.test(pair))return null;
 const coded=symbol+quoted;
 // Bitpanda Fusion requires a server-side API key and exposes aggregated broker liquidity.
 if(venue==='Bitpanda Fusion')return {venue,pair,format:'snapshot',urls:[]};
 // LATOKEN exposes currency UUIDs and an order book without a source timestamp.
 // Only the server collector can validate active ICX/USDT + a recent traded
 // ticker; display its verified snapshot, never an unverified browser fetch.
 if(venue==='LATOKEN Spot')return {venue,pair,format:'snapshot',urls:[]};
 if(venue==='WEEX Spot')return {venue,pair,format:'weex',urls:[
  'https://api-spot.weex.com/api/v3/market/depth?symbol='+coded+'&limit=200']};
 if(venue==='Bitunix Spot'){
  const precision=String(row?.precision||'');
  return {venue,pair,precision,format:'bitunix',urls:Number(precision)>0?[
   'https://openapi.bitunix.com/api/spot/v1/market/depth?symbol='+
    coded+'&precision='+encodeURIComponent(precision)]:[]};
 }
 if(venue==='XT Spot')return {venue,pair,format:'xt',urls:[
  'https://sapi.xt.com/v4/public/depth?symbol='+(symbol+'_'+quoted).toLowerCase()+'&limit=50']};
 if(venue==='Poloniex Spot')return {venue,pair,format:'poloniex',urls:[
  'https://api.poloniex.com/markets/'+symbol+'_'+quoted+'/orderBook?limit=50']};
 if(venue==='Bitstamp Spot')return {venue,pair,format:'bitstamp',urls:[
  'https://www.bitstamp.net/api/v2/order_book/'+coded.toLowerCase()+'/?group=0']};
 if(venue==='BingX Spot')return {venue,pair,format:'bingx',urls:[
  'https://open-api.bingx.com/openApi/spot/v1/market/depth?symbol='+symbol+'-'+quoted+'&limit=50']};
 if(venue==='CoinEx Spot')return {venue,pair,format:'coinex',urls:[
  'https://api.coinex.com/v2/spot/depth?market='+coded+'&limit=50&interval=0']};
 if(venue==='Binance Spot')return {venue,pair,urls:[
  'https://data-api.binance.vision/api/v3/depth?symbol='+coded+'&limit=50',
  'https://api.binance.com/api/v3/depth?symbol='+coded+'&limit=50']};
 if(venue==='Gate Spot')return {venue,pair,urls:[
  'https://api.gateio.ws/api/v4/spot/order_book?currency_pair='+symbol+'_'+quoted+'&limit=50']};
 if(venue==='MEXC Spot')return {venue,pair,urls:[
  'https://api.mexc.com/api/v3/depth?symbol='+coded+'&limit=50']};
 if(venue==='Bybit Spot')return {venue,pair,format:'bybit',urls:[
  'https://api.bybit.com/v5/market/orderbook?category=spot&symbol='+coded+'&limit=50']};
 if(venue==='OKX Spot')return {venue,pair,format:'okx',urls:[
  'https://www.okx.com/api/v5/market/books?instId='+symbol+'-'+quoted+'&sz=50']};
 if(venue==='KuCoin Spot')return {venue,pair,format:'kucoin',urls:[
  'https://api.kucoin.com/api/v1/market/orderbook/level2_20?symbol='+symbol+'-'+quoted]};
 if(venue==='Coinbase Exchange Spot')return {venue,pair,format:'coinbase',urls:[
  'https://api.exchange.coinbase.com/products/'+symbol+'-'+quoted+'/book?level=2']};
 if(venue==='Kraken Spot')return {venue,pair,format:'kraken',urls:[
  'https://api.kraken.com/0/public/Depth?pair='+({'BTC':'XBT','DOGE':'XDG'}[symbol]||symbol)+quoted+'&count=50']};
 if(venue==='Bitget Spot')return {venue,pair,format:'bitget',urls:[
  'https://api.bitget.com/api/v2/spot/market/orderbook?symbol='+coded+'&type=step0&limit=50']};
 if(venue==='WhiteBIT Spot')return {venue,pair,format:'whitebit',urls:[
  'https://whitebit.com/api/v4/public/orderbook/'+symbol+'_'+quoted+'?limit=50&level=0']};
 if(venue==='BTSE Spot')return {venue,pair,format:'btse',urls:[
  'https://api.btse.com/public-api/market/v1/orderbook?symbol='+symbol+'-'+quoted+'&depth=50']};
 if(venue==='HTX Spot')return {venue,pair,format:'htx',urls:[
  'https://api.huobi.pro/market/depth?symbol='+coded.toLowerCase()+'&type=step0&depth=50']};
 if(venue==='BitMart Spot')return {venue,pair,format:'bitmart',urls:[
  'https://api-cloud.bitmart.com/spot/quotation/v3/books?symbol='+symbol+'_'+quoted+'&limit=50']};
 if(venue==='Bitrue Spot')return {venue,pair,format:'bitrue',urls:[
  'https://openapi.bitrue.com/api/v1/depth?symbol='+coded+'&limit=50']};
 if(venue==='Crypto.com Spot')return {venue,pair,format:'cryptocom',urls:[
  'https://api.crypto.com/exchange/v1/public/get-book?instrument_name='+symbol+'_'+quoted+'&depth=50']};
 if(venue==='Gemini Spot')return {venue,pair,format:'gemini',urls:[
  'https://api.gemini.com/v1/book/'+coded.toLowerCase()+'?limit_bids=20&limit_asks=20']};
 return {venue,pair,format:'lbank',urls:[
  'https://api.lbank.info/v2/depth.do?symbol='+symbol.toLowerCase()+'_'+quoted.toLowerCase()+'&size=50']};
}
const orderBookState={
 id:load('orderBookCoin','btc'),search:'',filter:'all',venueChoice:'',data:null,error:null,busy:false,
 lastTry:0,updatedAt:0,venue:'',pair:'',mode:'',serial:0,abort:null,lastTrade:null,lastTradeAt:0,previousTrade:null
};
if(!ORDER_BOOK_COINS.some(a=>a.id===orderBookState.id))orderBookState.id='btc';
const orderBookLive={
 socket:null,coin:null,transport:'',connected:false,startedAt:0,lastDepthAt:0,
 retryAt:0,attempt:0,session:0,paintTimer:null,pollTimer:null,pollAbort:null,
 polling:false,updateId:0,wsRetryAt:0
};
function orderBookIsStreaming(){
 return orderBookLive.coin===orderBookState.id&&orderBookLive.connected&&
  orderBookLive.transport==='ws'&&Date.now()-orderBookLive.lastDepthAt<12000;
}
function orderBookIsFastPolling(){
 return orderBookLive.coin===orderBookState.id&&orderBookLive.transport==='poll'&&
  Date.now()-orderBookLive.lastDepthAt<12000;
}
function orderBookSource(id){
 const raw=cryptoBookBundle();
 const listings=raw?.marketSources?.[id];
 if(id==='ton')return {
  venue:'Binance Spot',pair:'GRAM/USDT',urls:[
   'https://data-api.binance.vision/api/v3/depth?symbol=GRAMUSDT&limit=50',
   'https://api.binance.com/api/v3/depth?symbol=GRAMUSDT&limit=50'
  ]
 };
 // Current ORE Protocol v2 on Solana. LBank lists the matching ORE/USDT
 // spot market; this is NOT a derivative or the unrelated ORE v1 token.
 if(id==='ore')return {
  venue:'LBank Spot',pair:'ORE/USDT',format:'lbank',
  mint:'oreoU2P8bN6jkk3jbaiVxYnG1dCXcYxwhwyK9jSybcp',
  urls:[
   'https://api.lbank.info/v2/depth.do?symbol=ore_usdt&size=50',
   'https://api.lbkex.com/v2/depth.do?symbol=ore_usdt&size=50'
  ]
 };
 const choice=id===orderBookState.id?orderBookState.venueChoice:'';
 if(choice){
  const selected=orderBookVerifiedVenues(id).find(row=>row.venue===choice);
  if(selected){
   const descriptor=orderBookVenueDescriptor(selected);
   if(descriptor&&(descriptor.urls?.length||cryptoBookEntry(id,choice)))return descriptor;
  }
 }
 // A legacy STREAM_PAIRS ticker must NEVER be enough to display a
 // purported Spot book: only select the same coin's verified venue + pair.
 // This is identical for all 288 assets and on every operating system.
 const verified=cryptoBookEntry(id);
 const preferred=verified&&orderBookVenueDescriptor({
  venue:verified.venue,pair:verified.pair,precision:verified.precision
 });
 if(preferred)return preferred;
 // Never assume the legacy TAI/MEXC pair still exists: use the current
 // identity-verified marketSources or a fresh CoinGecko/exchange discovery.
 const asset=ASSET_BY_ID[id],published=cryptoBookBundle()?.verifiedMarkets?.[id];
 // A currently verified primary USD/USDC pair takes precedence over a
 // previously verified Binance USDT pair when the selected venue is unset.
 const primaryBook=raw?.books?.[id],identity=raw?.marketSources?.[id];
 if(asset?.coingeckoId&&primaryBook&&Array.isArray(identity)){
  const listing=identity.find(x=>x?.venue===primaryBook.venue&&
   x?.pair===primaryBook.pair&&x?.coingeckoId===asset.coingeckoId&&
   Number(x.verifiedAt)>0&&Date.now()/1000-Number(x.verifiedAt)<7*86400);
  const verified=orderBookVenueDescriptor(listing);
  if(verified)return verified;
 }
 if(asset?.coingeckoId&&published?.coingeckoId===asset.coingeckoId&&
    published?.symbol===asset.symbol.replace('-USD','')&&
    published?.pair===published.symbol+'/USDT'&&
    published?.venue==='Binance Spot'&&
    Number(published.verifiedAt)>0&&
    Date.now()/1000-Number(published.verifiedAt)<7*24*60*60){
  const symbol=published.symbol+'USDT';
  return {venue:'Binance Spot',pair:published.pair,urls:[
   'https://data-api.binance.vision/api/v3/depth?symbol='+symbol+'&limit=50',
   'https://api.binance.com/api/v3/depth?symbol='+symbol+'&limit=50'
  ]};
 }
 if(Array.isArray(listings)){
  const extra=listings.find(row=>row?.coingeckoId===asset?.coingeckoId&&
   Number(row.verifiedAt)>0&&Date.now()/1000-Number(row.verifiedAt)<7*86400);
  const source=orderBookVenueDescriptor(extra);
  // LATOKEN and private broker fallbacks do not have a browser-safe public
  // depth URL. A verified pair alone is not a verified order book.
  if(source&&(source.urls?.length||cryptoBookEntry(id,source.venue)))return source;
 }
 const mapped=orderBookDiscoveredSources.get(id);
 return mapped?.source&&Date.now()-mapped.checkedAt<2*60*60*1000?mapped.source:null;
}
// Every item is a verified snapshot from one named Spot venue and one USDT pair.
// Never combine bids from one exchange with asks from another exchange.
function cryptoBookBundle(){
 const p=window.__VERTEX_CRYPTO_BOOKS__;
 return p&&p.books&&typeof p.books==='object'?p:null;
}
function orderBookVerifiedVenues(id){
 const bundle=cryptoBookBundle(),asset=ASSET_BY_ID[id],options=new Map();
 if(!bundle||!asset||asset.group!=='crypto')return [];
 const symbol=id==='ton'?'GRAM':String(asset.symbol||'').replace('-USD','');
 const validProof=(venue,pair)=>{
  if(id==='ore'||id==='ton')return true;
  if(!asset.coingeckoId)return false;
  const records=bundle.marketSources?.[id]||[];
  const fallback=bundle.verifiedMarkets?.[id];
  const proofs=[...(Array.isArray(records)?records:[]),fallback].filter(Boolean);
  return proofs.some(m=>m.venue===venue&&m.pair===pair&&
   m.symbol===symbol&&m.coingeckoId===asset.coingeckoId&&
   Number(m.verifiedAt)>0&&Date.now()/1000-Number(m.verifiedAt)<7*86400&&
   Date.now()/1000-Number(m.verifiedAt)>-60);
 };
 const add=(venue,pair,precision)=>{
  const descriptor=orderBookVenueDescriptor({venue,pair,precision});
  if(descriptor&&validProof(venue,pair))options.set(venue,{venue,pair,precision});
 };
 const primary=cryptoBookEntry(id);
 if(primary)add(primary.venue,primary.pair,primary.precision);
 const rows=bundle.marketSources?.[id];
 if(Array.isArray(rows))rows.forEach(m=>{if(m&&m.symbol===symbol&&
   Number(m.verifiedAt)>0&&Date.now()/1000-Number(m.verifiedAt)<7*86400)
  add(m.venue,m.pair,m.precision)});
 const published=bundle.verifiedMarkets?.[id];
 if(published&&Number(published.verifiedAt)>0&&
   Date.now()/1000-Number(published.verifiedAt)<7*86400)
  add(published.venue,published.pair,published.precision);
 const multi=bundle.venueBooks?.[id];
 if(multi&&typeof multi==='object')
  Object.keys(multi).forEach(venue=>{
   const book=cryptoBookEntry(id,venue);
   if(book)add(book.venue,book.pair,book.precision);
  });
 return [...options.values()].sort((a,b)=>a.venue.localeCompare(b.venue,'it'));
}
function orderBookVenueOptions(id){
 const primary=cryptoBookEntry(id),venues=orderBookVerifiedVenues(id);
 return '<option value="">'+esc('Automatico · '+(primary?primary.venue+' · '+primary.pair:'migliore fonte disponibile'))+'</option>'+
  venues.map(row=>'<option value="'+esc(row.venue)+'"'+
   (orderBookState.venueChoice===row.venue?' selected':'')+'>'+
   esc(row.venue+' · '+row.pair)+(row.venue==='Bitpanda Fusion'?' · profondità aggregata':
    cryptoBookEntry(id,row.venue)?' · book verificato':' · mercato verificato')+
   '</option>').join('')+
  (cryptoBookBundle()?.bitpandaFusion?.status==='needs-readonly-api-key'?'<option disabled>Bitpanda Fusion · richiede API privata</option>':'');
}
function cryptoBookEntry(id,venue){
 const p=cryptoBookBundle(),a=ASSET_BY_ID[id];
 const b=venue?(p?.venueBooks?.[id]?.[venue]||
  (p?.books?.[id]?.venue===venue?p.books[id]:null)):p?.books?.[id];
 if(!a||a.group!=='crypto'||!b||b.id!==id)return null;
 const symbol=id==='ton'?'GRAM':a.symbol.replace('-USD','');
 if(b.unit!==symbol||!/^[A-Z0-9]{1,20}\/(USDT|USDC|USD|EUR|BTC|ETH)$/.test(String(b.pair||''))||
   b.pair.split('/')[0]!==symbol||!Array.isArray(b.bids)||!Array.isArray(b.asks))return null;
 // One rule for all 288: exact CoinGecko ID, venue, Spot pair, and recent
 // proof. A token with the same symbol (or a migrated replacement) is not
 // interchangeable. ORE mint and labeled TON→GRAM have their own safeguards.
 if(id!=='ore'&&id!=='ton'){
  if(!a.coingeckoId)return null;
  const listings=p?.marketSources?.[id]||[],fallback=p?.verifiedMarkets?.[id];
  const fresh=m=>m?.venue===b.venue&&m.pair===b.pair&&
   m.symbol===symbol&&m.coingeckoId===a.coingeckoId&&
   Number(m.verifiedAt)>0&&Date.now()/1000-Number(m.verifiedAt)>=-60&&
   Date.now()/1000-Number(m.verifiedAt)<7*86400;
  const verified=(Array.isArray(listings)?listings:[]).find(fresh)||
   (fresh(fallback)?fallback:null);
  if(!verified)return null;
 }
 if(id==='ore'&&b.mint!=='oreoU2P8bN6jkk3jbaiVxYnG1dCXcYxwhwyK9jSybcp')return null;
 const t=Date.parse(b.capturedAt||'');
 if(!Number.isFinite(t)||t>Date.now()+60000||Date.now()-t>3*60*60*1000)return null;
 if(!['Binance Spot','Gate Spot','MEXC Spot','LBank Spot','Bybit Spot','OKX Spot','KuCoin Spot','Coinbase Exchange Spot','Kraken Spot','Bitget Spot','WhiteBIT Spot','BTSE Spot','HTX Spot','BitMart Spot','Bitrue Spot','Crypto.com Spot','Gemini Spot','BingX Spot','CoinEx Spot','Poloniex Spot','Bitstamp Spot','WEEX Spot','Bitunix Spot','XT Spot','LATOKEN Spot','Bitpanda Fusion'].includes(b.venue))return null;
 const bids=b.bids.map(r=>[Number(r[0]),Number(r[1])])
  .filter(r=>r.length===2&&r.every(x=>Number.isFinite(x)&&x>0)).sort((a,b)=>b[0]-a[0]).slice(0,50);
 const asks=b.asks.map(r=>[Number(r[0]),Number(r[1])])
  .filter(r=>r.length===2&&r.every(x=>Number.isFinite(x)&&x>0)).sort((a,b)=>a[0]-b[0]).slice(0,50);
 if(!bids.length||!asks.length||bids[0][0]>=asks[0][0])return null;
 const trade=Number(b.lastTrade),tradeTime=Date.parse(b.lastTradeAt||'');
 const lastTrade=Number.isFinite(trade)&&trade>0&&Number.isFinite(tradeTime)&&
  tradeTime>=t-60000&&tradeTime<=t+60000?trade:null;
 const previous=Number(b.previousTrade),previousAt=Date.parse(b.previousTradeAt||'');
 const previousTrade=lastTrade!==null&&Number.isFinite(previous)&&previous>0&&
  Number.isFinite(previousAt)&&previousAt<t&&t-previousAt<=3*60*60*1000?previous:null;
 const meta=(p?.marketSources?.[id]||[]).find(m=>m?.venue===b.venue&&m?.pair===b.pair);
 return {bids,asks,unit:symbol,pair:b.pair,venue:b.venue,
  precision:meta?.precision,time:t,lastTrade,
  lastTradeAt:lastTrade!==null?tradeTime:0,previousTrade};
}
function useCryptoBookEntry(id,serial){
 const book=cryptoBookEntry(id,orderBookState.venueChoice||undefined);
 if(!book||serial!==orderBookState.serial||id!==orderBookState.id)return false;
 if(orderBookIsStreaming()||orderBookIsFastPolling())return true;
 if(orderBookState.data&&orderBookState.mode==='snapshot'&&orderBookState.venue===book.venue&&orderBookState.updatedAt>=book.time)
  return true;
 orderBookState.data={bids:book.bids,asks:book.asks,unit:book.unit};
 orderBookState.venue=book.venue;
 orderBookState.pair=book.pair;
 orderBookState.updatedAt=book.time;
 orderBookState.lastTrade=book.lastTrade;
 orderBookState.lastTradeAt=book.lastTradeAt;
 orderBookState.previousTrade=book.previousTrade;
 orderBookState.mode='snapshot';
 orderBookState.error=null;
 paintOrderBook();
 return true;
}
function orderBookActiveSource(id){
 if(id===orderBookState.id&&orderBookState.data&&
  orderBookState.venue&&orderBookState.pair&&
  Date.now()-orderBookState.updatedAt<3*60*60*1000)
  return {venue:orderBookState.venue,pair:orderBookState.pair};
 const verified=cryptoBookEntry(id,id===orderBookState.id?(orderBookState.venueChoice||undefined):undefined);
 return verified?{venue:verified.venue,pair:verified.pair}:orderBookSource(id);
}
function orderBookSourceLabel(id){
 const source=orderBookActiveSource(id);
 return source?source.venue+' · '+source.pair:'Coppia Spot non verificata';
}
function updateOrderBookAssetList(){
 if(state.page==='workspace'&&workspaceShown('orderbook')){
  const list=$('#workspaceBookChoiceList');
  if(list){const left=list.scrollLeft;list.innerHTML=workspaceOrderBookChoices();list.scrollLeft=left;}
  return;
 }
 if(state.page!=='orderbook')return;
 const list=$('#orderBookAssetList');
 if(list){
  const top=list.scrollTop;
  list.innerHTML=orderBookAssetList();
  list.scrollTop=top;
 }
 const coverage=$('#orderBookCoverage');
 if(coverage)coverage.textContent=orderBookCoverageText();
 const label=$('#orderBookSourceLabel');
 if(label)label.textContent=orderBookSourceLabel(orderBookState.id);
 const selector=$('#orderBookVenueSelect');
 if(selector&&document.activeElement!==selector)
  selector.innerHTML=orderBookVenueOptions(orderBookState.id);
 const note=$('#orderBookVenueToolbar .ob-venues-note');
 if(note)note.textContent='Exchange disponibili per questa crypto: '+
  orderBookVerifiedVenues(orderBookState.id).length+
  ' · Le fonti restano separate: BID/ASK mai sommati tra mercati.';
 
}
// Local JS backup works for file:// and every OS. HTTP JSON refreshes the cache.
async function loadAllCryptoBooks(serial,coin){
 let hasBook=useCryptoBookEntry(coin,serial);
 if(serial!==orderBookState.serial)return false;
 const bundle=cryptoBookBundle();
 const fetched=Date.parse(bundle&&bundle.generatedAt||'');
 if(hasBook&&Number.isFinite(fetched)&&Date.now()-fetched<60000)return true;
 const urlBase='https://raw.githubusercontent.com/alerai1994/Dashboard-/main/crypto-orderbooks.json';
 const cdn='https://cdn.jsdelivr.net/gh/alerai1994/Dashboard-@main/crypto-orderbooks.json';
 const urls=location.protocol==='file:'?[urlBase,cdn]:['crypto-orderbooks.json',urlBase,cdn];
 for(const url of urls){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),6500);
  try{
   const response=await fetch(url+(url.includes('?')?'&':'?')+'v='+Date.now(),
     {cache:'no-store',signal:controller.signal});
   if(!response.ok)throw Error('HTTP '+response.status);
   const payload=await response.json();
   if(!payload||!payload.books||typeof payload.books!=='object'||![42,ORDER_BOOK_COINS.length].includes(payload.totalAssets))
    throw Error('Snapshot crypto non valido');
   const old=Date.parse(cryptoBookBundle()&&cryptoBookBundle().generatedAt||'')||0;
   const next=Date.parse(payload.generatedAt||'')||0;
   if(next>=old){
    window.__VERTEX_CRYPTO_BOOKS__=payload;
    updateOrderBookAssetList();
   }
   hasBook=useCryptoBookEntry(coin,serial)||hasBook;
   if(hasBook)return true;
  }catch(_err){/* CORS, timeout, or missing book: keep trying known sources. */}
  finally{clearTimeout(timeout);}
  if(serial!==orderBookState.serial)return false;
 }
 return hasBook;
}

function orderBookSpreadText(bid,ask){
 const buy=Number(bid),sell=Number(ask);
 if(!Number.isFinite(buy)||!Number.isFinite(sell)||buy<=0||sell<=buy)return null;
 const percent=(sell-buy)/((sell+buy)/2)*100;
 return Number.isFinite(percent)?percent.toLocaleString('it-IT',
  {minimumFractionDigits:2,maximumFractionDigits:3})+'%':null;
}
// Only genuine, source-labelled snapshots may appear in the catalog.
function orderBookCardBook(id){
 const snapshot=cryptoBookEntry(id);
 if(snapshot)return snapshot;
 if(id!==orderBookState.id||!orderBookState.data||
    Date.now()-orderBookState.updatedAt>30000)return null;
 const data=orderBookState.data;
 if(!Array.isArray(data.bids)||!Array.isArray(data.asks)||
    !data.bids.length||!data.asks.length||
    !(Number(data.bids[0][0])>0)||!(Number(data.asks[0][0])>Number(data.bids[0][0]))||
    !orderBookState.venue||!orderBookState.pair)return null;
 return {bids:data.bids,asks:data.asks,unit:data.unit,venue:orderBookState.venue,
         pair:orderBookState.pair,time:orderBookState.updatedAt};
}
function orderBookCoverageText(){
 return ORDER_BOOK_COINS.filter(a=>!!orderBookCardBook(a.id)).length+'/'+
   ORDER_BOOK_COINS.length+' book verificati';
}
function orderBookAssetList(){
 const needle=orderBookState.search.trim().toLowerCase();
 const assets=ORDER_BOOK_COINS.filter(a=>{
  if(!(a.name+' '+a.short+' '+a.symbol).toLowerCase().includes(needle))return false;
  const ready=!!orderBookCardBook(a.id);
  return orderBookState.filter==='ready'?ready:
   orderBookState.filter==='waiting'?!ready:true;
 });
 if(!assets.length)return '<div class="ob-empty-list">Nessuna crypto in questa categoria.</div>';
 return assets.map(a=>{
  const src=orderBookSource(a.id),book=orderBookCardBook(a.id),selected=orderBookState.id===a.id;
  const age=book?Math.max(0,Math.floor((Date.now()-book.time)/60000)):null;
  const spread=book?orderBookSpreadText(book.bids[0][0],book.asks[0][0]):null;
  const price=book?'<span class="ob-coin-prices"><span class="color-up" title="Miglior prezzo BID">BID '+orderBookNumber(book.bids[0][0],true)+'</span><span class="color-down" title="Miglior prezzo ASK">ASK '+orderBookNumber(book.asks[0][0],true)+'</span>'+(spread?'<span class="ob-coin-spread" title="Spread BID/ASK">SPREAD '+spread+'</span>':'')+'</span>':
    '<span class="ob-coin-unavailable">'+(a.id==='icx'&&!src?
      'ICX · book Spot non verificato':src?'Book in attesa · '+esc(src.venue):'Mercato Spot non verificato')+'</span>';
  return '<button class="ob-coin'+(selected?' is-selected':'')+'" data-order-book-asset="'+esc(a.id)+'" type="button" aria-pressed="'+selected+'">'+
   '<span class="ob-coin-logo">'+assetLogo(a)+'</span><span class="ob-coin-label"><strong>'+esc(a.short||a.name)+'</strong><small>'+esc(a.id==='ton'?'TON → GRAM':a.symbol.replace('-USD',''))+(book?' · '+esc(book.venue)+(age>30?' · '+age+' min':''):'')+'</small>'+price+'</span>'+
   '<span class="ob-coin-venue" title="'+esc(book?book.venue:(src?src.venue+' · in attesa':'Coppia non verificata'))+'">'+(book?'●':'—')+'</span></button>';
 }).join('');
}
// Verified exchange-traded products shown in the dedicated ETF page below Order Book in the sidebar.
// A fund share price is different from the underlying crypto spot price.
const CRYPTO_ETF_PRODUCTS=[
 {crypto:'btc',ticker:'IBIT',quoteId:'etf-ibit',name:'iShares Bitcoin Trust ETF',
  issuer:'BlackRock · iShares',market:'Nasdaq · USA',kind:'ETF / ETP spot',
  url:'https://www.ishares.com/us/products/333011/ishares-bitcoin-trust-etf',
  description:'Esposizione al prezzo di Bitcoin tramite un prodotto quotato.'},
 {crypto:'eth',ticker:'ETHA',quoteId:'etf-etha',name:'iShares Ethereum Trust ETF',
  issuer:'BlackRock · iShares',market:'Nasdaq · USA',kind:'ETF / ETP spot',
  url:'https://www.ishares.com/us/products/337614/',
  description:'Esposizione a Ether senza detenere direttamente ETH.'},
 {crypto:'sol',ticker:'BSOL',quoteId:'etf-bsol',name:'Bitwise Solana Staking ETF',
  issuer:'Bitwise',market:'NYSE Arca · USA',kind:'ETF / ETP con staking',
  url:'https://bsoletf.com/',
  description:'Esposizione a Solana con rendimento staking variabile, non garantito.'},
 {crypto:'inj',ticker:'AINJ',quoteId:'etf-ainj',name:'21Shares Injective Staking ETP',
  issuer:'21Shares',market:'Amsterdam · Europa',kind:'ETP / ETN · non ETF USA',
  url:'https://www.21shares.com/it-eu/product/ainj',
  description:'ETP su Injective con staking, quotato in Europa; non è un ETF statunitense.'},
 {crypto:'btc',ticker:'FBTC',quoteId:'etf-fbtc',name:'Fidelity Wise Origin Bitcoin Fund',issuer:'Fidelity',market:'Cboe · USA',kind:'ETF / ETP spot',url:'https://www.fidelity.com/etfs/crypto-funds'},
 {crypto:'btc',ticker:'GBTC',quoteId:'etf-gbtc',name:'Grayscale Bitcoin Trust ETF',issuer:'Grayscale',market:'NYSE Arca · USA',kind:'ETF / ETP spot',url:'https://etfs.grayscale.com/gbtc'},
 {crypto:'eth',ticker:'FETH',quoteId:'etf-feth',name:'Fidelity Ethereum Fund',issuer:'Fidelity',market:'Cboe · USA',kind:'ETF / ETP spot',url:'https://www.fidelity.com/etfs/crypto-funds'},
 {crypto:'eth',ticker:'ETHE',quoteId:'etf-ethe',name:'Grayscale Ethereum Trust ETF',issuer:'Grayscale',market:'NYSE Arca · USA',kind:'ETF / ETP spot',url:'https://etfs.grayscale.com/ethe'},
 {crypto:'sol',ticker:'FSOL',quoteId:'etf-fsol',name:'Fidelity Solana Fund',issuer:'Fidelity',market:'USA',kind:'ETF / ETP spot',url:'https://www.fidelity.com/etfs/crypto-funds'},
 {crypto:'sol',ticker:'GSOL',quoteId:'etf-gsol',name:'Grayscale Solana Trust ETF',issuer:'Grayscale',market:'USA',kind:'ETF / ETP spot',url:'https://etfs.grayscale.com/'}
];
// AINJ is one European ETP with two confirmed Euronext listings (same ISIN),
// not two distinct INJ ETFs. Display each exchange's independently verified quote.
const INJ_ETP_LISTINGS=[
 {crypto:'inj',ticker:'AINJ',quoteId:'etf-ainj-amsterdam',
  name:'Euronext Amsterdam · USD',market:'Amsterdam · USD',
  url:'https://www.borsaitaliana.it/borsa/etc-etn/scheda/CH1360612134-XAMC.html?lang=it'},
 {crypto:'inj',ticker:'AINJ',quoteId:'etf-ainj-paris',
  name:'Euronext Parigi · EUR',market:'Parigi · EUR',
  url:'https://www.marketscreener.com/quote/etf/21SHARES-INJECTIVE-STAKIN-172466854/quotes/'}
];
const ALL_CRYPTO_ETF_QUOTES=[...CRYPTO_ETF_PRODUCTS,...INJ_ETP_LISTINGS];
const CRYPTO_ETF_PRIMARY=CRYPTO_ETF_PRODUCTS.filter(p=>['etf-ibit','etf-etha','etf-bsol','etf-ainj'].includes(p.quoteId));
// ETF/ETP share quotes are separate from the underlying crypto quotes.
// Never infer a product price from its underlying coin.
const cryptoEtfQuoteState=Object.create(null);
const cryptoEtfDateFormat=new Intl.DateTimeFormat('it-IT',{
 day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Rome'
});
const cryptoEtfNumberFormat=new Intl.NumberFormat('it-IT',{
 minimumFractionDigits:2,maximumFractionDigits:4
});
const cryptoEtfChangeFormat=new Intl.NumberFormat('it-IT',{
 minimumFractionDigits:2,maximumFractionDigits:2,signDisplay:'always'
});
function cryptoEtfQuote(product){
 const row=cryptoEtfQuoteState[product.quoteId];
 return row&&Number.isFinite(Number(row.value))&&Number(row.value)>0?row:null;
}
function cryptoEtfQuoteMarkup(product){
 const row=cryptoEtfQuote(product);
 if(!row)return '<small>Prezzo quota '+esc(product.ticker)+'</small>'+
  '<strong class="crypto-etf-quote-unavailable">Prezzo non ricevuto</strong>'+
  '<small class="crypto-etf-quote-meta">'+
  (product.quoteId==='etf-ainj-paris'
   ? 'La fonte differita di Euronext Parigi non risponde. Apri la quotazione tramite il link a destra.'
   : 'Dati di borsa momentaneamente non ricevuti. Consulta la fonte per l’ultima quotazione.')+
  '</small>';
 const price=cryptoEtfNumberFormat.format(Number(row.value));
 const currency=typeof row.currency==='string'&&/^[A-Z]{3}$/.test(row.currency)?row.currency:'Valuta n.d.';
 const hasChange=row.change!==null&&row.change!==undefined&&Number.isFinite(Number(row.change));
 const change=hasChange?Number(row.change):null;
 const delta=hasChange?cryptoEtfChangeFormat.format(change)+'%':'—';
 const cls=change>0?'color-up':change<0?'color-down':'color-flat';
 const stamp=Date.parse(row.time||'');
 const date=Number.isFinite(stamp)?cryptoEtfDateFormat.format(new Date(stamp)):'data non fornita';
 const hasDelay=row.delayMinutes!==null&&row.delayMinutes!==undefined&&
  Number.isFinite(Number(row.delayMinutes));
 const delayed=hasDelay?' · ritardo indicato '+Number(row.delayMinutes)+' min':' · possibile ritardo';
 const source=typeof row.source==='string'?row.source:'Yahoo Finance';
 const venue=product.crypto==='inj'?(row.symbol==='AINJ.PA'?' · Euronext Paris':' · Euronext Amsterdam'):'';
 const venueZone=product.crypto==='inj'?'Europe/Amsterdam':'America/New_York';
 const weekDay=new Intl.DateTimeFormat('en-US',{weekday:'short',timeZone:venueZone}).format(new Date());
 const weekend=weekDay==='Sat'||weekDay==='Sun';
 const autoStatus=weekend?'Mercato chiuso · ultimo scambio':
  'Aggiornamento automatico · fonte anche differita';
 return '<small class="crypto-etf-refresh-state">'+esc(autoStatus)+'</small>'+
  '<small>Ultima quotazione quota '+esc(product.ticker)+'</small>'+
  '<div class="crypto-etf-quote-line"><strong class="crypto-etf-share-price">'+esc(price)+' <span>'+esc(currency)+'</span></strong>'+
  '<span class="crypto-etf-share-change '+cls+'">'+esc(delta)+'</span></div>'+
  '<small class="crypto-etf-quote-meta">'+esc('Rilevata '+date+' · '+source+venue+delayed)+'</small>';
}
function ingestCryptoEtfQuotes(rows){
 if(!Array.isArray(rows))return false;
 const ids=new Set(ALL_CRYPTO_ETF_QUOTES.map(p=>p.quoteId));
 let changed=false;
 for(const row of rows){
  if(!row||!ids.has(row.id)||!Number.isFinite(Number(row.value))||Number(row.value)<=0)continue;
  const prior=cryptoEtfQuoteState[row.id];
  const priorTime=Date.parse(prior?.time||''),nextTime=Date.parse(row.time||'');
  // Preserve the last verified trade when feeds arrive out of order.
  if(!Number.isFinite(nextTime)||nextTime>Date.now()+60000||
     (prior&&Number.isFinite(priorTime)&&nextTime<priorTime))continue;
  if(!prior||nextTime!==priorTime||Number(row.value)!==Number(prior.value)||
     row.change!==prior.change||row.currency!==prior.currency||
     row.symbol!==prior.symbol)changed=true;
  cryptoEtfQuoteState[row.id]=row;
 }
 return changed;
}
function updateCryptoEtfQuoteDom(){
 for(const product of ALL_CRYPTO_ETF_QUOTES){
  for(const node of $$('[data-etf-quote-id="'+product.quoteId+'"]')){
   node.innerHTML=cryptoEtfQuoteMarkup(product);
  }
 }
}

const ETF_CHART_PERIODS=['1D','5D','1M','1A'];
const etfPeriods=Object.create(null);
const etfHistory={funds:{},lastFetch:0,loading:false,error:false};

/* Historical ETF/ETP share-volume bars, from actual exchange volumes only.
   Each group sums real Yahoo Finance volume points for the selected period.
   No volume is estimated from prices or from the underlying crypto token. */
const etfVolumeSelection=Object.create(null);
function cryptoEtfVolumeBuckets(samples){
 const valid=samples.filter(p=>Array.isArray(p)&&p.length>=3&&
  Number.isFinite(Number(p[0]))&&Number(p[0])>946684800&&
  p[2]!==null&&p[2]!==undefined&&p[2]!==''&&
  Number.isFinite(Number(p[2]))&&Number(p[2])>=0);
 const count=Math.min(24,valid.length),buckets=[];
 for(let i=0;i<count;i++){
  const first=Math.floor(i*valid.length/count),last=Math.floor((i+1)*valid.length/count);
  const chunk=valid.slice(first,Math.max(first+1,last));
  const volume=chunk.reduce((total,p)=>total+Number(p[2]),0);
  const complete=chunk.every(p=>Number(p[2])===0||(p[1]!==null&&p[1]!==''&&Number.isFinite(Number(p[1]))&&Number(p[1])>0));
  const sum=complete?chunk.reduce((total,p)=>total+(Number(p[2])===0?0:Number(p[2])*Number(p[1])),0):null;
  const turnover=Number.isFinite(sum)?sum:null;
  buckets.push({volume,from:Number(chunk[0][0]),to:Number(chunk[chunk.length-1][0]),turnover,
   reference:volume>0&&turnover!==null?turnover/volume:null});
 }
 return buckets;
}
function cryptoEtfVolumeChart(product,period,samples){
 const buckets=cryptoEtfVolumeBuckets(samples);
 if(!buckets.length)return '<div class="crypto-etf-volumes">'+
  '<div class="crypto-etf-volume-head"><strong>Volumi scambiati · '+esc(product.ticker)+'</strong></div>'+
  '<p class="crypto-etf-volume-empty">Volumi ETF/ETP verificati non disponibili per '+esc(period)+'. Nessun volume simulato.</p></div>';
 const count=buckets.length,maxVolume=Math.max(1,...buckets.map(b=>b.volume));
 const compact=new Intl.NumberFormat('it-IT',{notation:'compact',maximumFractionDigits:1});
 const full=new Intl.NumberFormat('it-IT',{maximumFractionDigits:0});
 const day=t=>new Intl.DateTimeFormat('it-IT',{day:'2-digit',month:'2-digit',
  hour:'2-digit',minute:'2-digit',timeZone:'Europe/Rome'}).format(new Date(Number(t)*1000));
 const currency=String(etfHistory.funds[product.quoteId]?.currency||'').toUpperCase();
 const money=value=>value===null?'—':( /^[A-Z]{3}$/.test(currency)?new Intl.NumberFormat('it-IT',{style:'currency',currency,maximumFractionDigits:2}).format(value):new Intl.NumberFormat('it-IT',{maximumFractionDigits:2}).format(value)+' (valuta n.d.)');
 const key=product.quoteId+'|'+period,remembered=etfVolumeSelection[key];
 let active=remembered===undefined?count-1:buckets.findIndex(b=>remembered>=b.from&&remembered<=b.to);
 if(active<0)active=count-1;
 const slot=465/count,width=Math.min(14,slot*.64),base=120;
 const n=value=>Number(value).toFixed(2);
 const points=buckets.map((b,i)=>{
  const height=b.volume>0?Math.max(1,92*b.volume/maxVolume):0;
  const x=27+i*slot+(slot-width)/2,y=base-height;
  return {...b,x,y,cx:x+width/2,volumeText:full.format(b.volume),dateText:day(b.from)+(b.to!==b.from?' – '+day(b.to):''),turnoverText:money(b.turnover),referenceText:money(b.reference)};
 });
 const bars=points.map(b=>{
  const tooltip=b.volumeText+' quote scambiate · '+b.dateText;
  return '<g class="etf-volume-bar">'+
   '<title>'+esc(tooltip)+'</title>'+
   '<rect class="etf-volume-rect" x="'+n(b.x)+'" y="'+n(b.y)+
   '" width="'+n(width)+'" height="'+n(base-b.y)+'" rx="1" ry="1"/></g>';
 }).join('');
 const total=buckets.reduce((sum,b)=>sum+b.volume,0),selected=points[active];
 return '<div class="crypto-etf-volumes" data-etf-volume-key="'+esc(key)+'" data-etf-volume-active="'+active+'" data-etf-volume-points="'+esc(JSON.stringify(points))+'">'+
  '<div class="crypto-etf-volume-head"><strong>Volumi scambiati · '+esc(product.ticker)+'</strong>'+
   '<span>'+esc(compact.format(total))+' quote · '+esc(period)+'</span></div>'+
  '<div class="etf-volume-interactive" data-etf-volume-interactive tabindex="0" role="group" aria-label="Esplora i volumi: tocca una barra oppure usa le frecce sinistra e destra">'+
  '<div class="etf-volume-tooltip" data-etf-volume-tooltip style="--etf-tooltip-x:'+n(selected.cx/520*100)+'%"><strong data-etf-volume-count>'+esc(selected.volumeText)+' quote</strong><small data-etf-volume-date>'+esc(selected.dateText)+'</small></div>'+
  '<svg class="etf-volume-svg" viewBox="0 0 520 145" preserveAspectRatio="none" role="img" aria-label="Volumi reali scambiati per '+esc(product.ticker)+', '+esc(period)+', totale '+esc(full.format(total))+' quote">'+
   '<line class="etf-volume-baseline" x1="20" y1="120" x2="505" y2="120"/>'+
   '<line class="etf-gridline" x1="20" y1="28" x2="505" y2="28"/><line class="etf-gridline" x1="20" y1="74" x2="505" y2="74"/>'+
   bars+
   '<line class="etf-volume-cursor" data-etf-volume-cursor x1="'+n(selected.cx)+'" x2="'+n(selected.cx)+'" y1="18" y2="120"/>'+
   '<circle class="etf-volume-dot" data-etf-volume-dot cx="'+n(selected.cx)+'" cy="'+n(selected.y)+'" r="4.5"/>'+
   '<text x="25" y="13">Max '+esc(compact.format(maxVolume))+' quote</text>'+
   '<text x="25" y="137">'+esc(day(buckets[0].from))+'</text>'+
   '<text x="495" y="137" text-anchor="end">'+esc(day(buckets[count-1].to))+'</text>'+
  '</svg></div>'+
  '<div class="etf-volume-metrics" aria-live="polite" aria-atomic="true">'+
   '<div><small>Quote scambiate</small><strong data-etf-volume-shares>'+esc(selected.volumeText)+'</strong></div>'+
   '<div><small>Controvalore stimato</small><strong data-etf-volume-turnover>'+esc(selected.turnoverText)+'</strong></div>'+
   '<div><small>Prezzo di riferimento</small><strong data-etf-volume-reference>'+esc(selected.referenceText)+'</strong></div></div>'+
  '<small>Yahoo Finance · volume reale delle quote ETF/ETP · possibile ritardo. Controvalore stimato da volume × prezzo di chiusura di ciascun campione; riferimento ponderato per volume.</small></div>';
}
function selectEtfVolumePoint(host,index){
 let points;try{points=JSON.parse(host.dataset.etfVolumePoints||'[]')}catch(_e){return;}
 if(!points.length)return;
 index=Math.max(0,Math.min(points.length-1,index));
 const b=points[index];if(!b)return;
 host.dataset.etfVolumeActive=String(index);etfVolumeSelection[host.dataset.etfVolumeKey]=b.to;
 const set=(selector,value)=>{const node=host.querySelector(selector);if(node)node.textContent=value};
 set('[data-etf-volume-count]',b.volumeText+' quote');set('[data-etf-volume-date]',b.dateText);
 set('[data-etf-volume-shares]',b.volumeText);set('[data-etf-volume-turnover]',b.turnoverText);set('[data-etf-volume-reference]',b.referenceText);
 const line=host.querySelector('[data-etf-volume-cursor]'),dot=host.querySelector('[data-etf-volume-dot]'),tip=host.querySelector('[data-etf-volume-tooltip]');
 if(line){line.setAttribute('x1',b.cx);line.setAttribute('x2',b.cx)}
 if(dot){dot.setAttribute('cx',b.cx);dot.setAttribute('cy',b.y)}
 if(tip)tip.style.setProperty('--etf-tooltip-x',(b.cx/520*100)+'%');
}
function etfVolumePointer(event){
 const target=event.target?.closest?.('[data-etf-volume-interactive]');if(!target)return;
 if(event.type==='pointermove'&&event.pointerType!=='mouse'&&!event.buttons)return;
 const host=target.closest('[data-etf-volume-key]'),svg=target.querySelector('.etf-volume-svg');
 if(!host||!svg)return;
 const bounds=svg.getBoundingClientRect();if(bounds.width<=0)return;
 let points;try{points=JSON.parse(host.dataset.etfVolumePoints||'[]')}catch(_e){return;}
 if(!points.length)return;
 const x=(event.clientX-bounds.left)/bounds.width*520;
 const index=points.reduce((best,p,i)=>Math.abs(p.cx-x)<Math.abs(points[best].cx-x)?i:best,0);
 if(String(index)!==host.dataset.etfVolumeActive)selectEtfVolumePoint(host,index);
}
function etfVolumeKeyboard(event){
 const target=event.target?.closest?.('[data-etf-volume-interactive]');if(!target||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
 const host=target.closest('[data-etf-volume-key]');if(!host)return;
 event.preventDefault();
 const index=Number(host.dataset.etfVolumeActive)||0;
 selectEtfVolumePoint(host,event.key==='Home'?0:event.key==='End'?Number.MAX_SAFE_INTEGER:index+(event.key==='ArrowLeft'?-1:1));
}
/* Extend the verified historical series with the newest independently
   sourced ETF share quote as soon as a new feed arrives. This is a snapshot
   endpoint, NOT a synthetic candle or a real-time exchange trade stream.
   Quote volume is unknown until actual traded-volume history is published. */
function cryptoEtfSyncedSamples(product,period,rows){
 const samples=Array.isArray(rows)?rows.filter(p=>Array.isArray(p)&&p.length>=2&&
  Number(p[0])>946684800&&Number.isFinite(Number(p[1]))&&Number(p[1])>0):[];
 if(!samples.length)return samples;
 const fund=etfHistory.funds[product.quoteId],latest=cryptoEtfQuote(product);
 if(!fund||!latest||!latest.symbol)return samples;
 if(String(latest.symbol).toUpperCase()!==String(fund.symbol||'').toUpperCase())return samples;
 if(fund.currency&&String(latest.currency||'').toUpperCase()!==String(fund.currency).toUpperCase())
  return samples;
 const ms=Date.parse(latest.time||''),price=Number(latest.value);
 if(!Number.isFinite(ms)||ms>Date.now()+60000||!Number.isFinite(price)||price<=0)return samples;
 const last=Number(samples[samples.length-1][0]);
 if(ms/1000<=last)return samples;
 // 1D must show the SAME trading session, not attach the next day's open to
 // a prior day's chart when the history provider has not refreshed.
 if(period==='1D'){
  const zone=product.crypto==='inj'?'Europe/Amsterdam':'America/New_York';
  const session=new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',
   day:'2-digit',timeZone:zone});
  if(session.format(new Date(ms))!==session.format(new Date(last*1000)))return samples;
 }
 return [...samples,[Math.floor(ms/1000),price,null]];
}

/* Native SVG LINE chart for each genuine ETF share-price observation.
   Only consecutive observed points are connected; no filled areas, vertical
   stripe bars or invented price samples. The stroke is green on increases
   and red on decreases, consistent across desktop and mobile browsers. */
function cryptoEtfTrendLine(points,prices){
 if(!Array.isArray(points)||points.length<2||points.length!==prices?.length)
  return {lines:'',lastTrend:'flat'};
 const fmt=p=>p[0].toFixed(1)+','+p[1].toFixed(1);
 const direction=(a,b,previous)=>b>a?'up':b<a?'down':previous||'flat';
 const groups=[];
 let start=0,trend=direction(prices[0],prices[1],null);
 for(let i=2;i<points.length;i++){
  const next=direction(prices[i-1],prices[i],trend);
  if(next!==trend){
   groups.push({start,end:i-1,trend});
   start=i-1;trend=next;
  }
 }
 groups.push({start,end:points.length-1,trend});
 return {
  lines:groups.map(g=>{
   const segment=points.slice(g.start,g.end+1);
   return '<path class="etf-trend-path etf-trend-'+g.trend+
    '" d="M'+segment.map(fmt).join('L')+'"/>';
  }).join(''),
  lastTrend:groups.at(-1).trend
 };
}

function cryptoEtfChart(product){
 const period=etfPeriods[product.quoteId]||'1M';
 const rows=etfHistory.funds[product.quoteId]?.periods?.[period];
 const samples=cryptoEtfSyncedSamples(product,period,rows);
 const latestTime=samples.length?Number(samples[samples.length-1][0])*1000:
  Date.parse(etfHistory.funds[product.quoteId]?.asOf||'');
 const latestText=Number.isFinite(latestTime)?
  cryptoEtfDateFormat.format(new Date(latestTime)):'non disponibile';
 const header='<div class="crypto-etf-chart-head"><strong>Grafico quota '+esc(product.ticker)+'</strong>'+
  '<small class="crypto-etf-chart-refresh">↻ AUTO · ultimo scambio '+esc(latestText)+'</small>'+
  '<div class="crypto-etf-periods" role="group" aria-label="Periodo del grafico">'+ETF_CHART_PERIODS.map(p=>
   '<button type="button" data-etf-chart-period="'+p+'" data-etf-id="'+esc(product.quoteId)+
   '" aria-pressed="'+(p===period)+'" class="'+(p===period?'active':'')+'">'+p+'</button>').join('')+'</div></div>';
 if(samples.length<2)return '<div class="crypto-etf-chart">'+header+'<p class="crypto-etf-empty">'+
  (etfHistory.error?'Storico temporaneamente non raggiungibile.':'Storico di borsa verificato in preparazione.')+'</p></div>';
 const prices=samples.map(p=>Number(p[1])),lo=Math.min(...prices),hi=Math.max(...prices),pad=Math.max((hi-lo)*.15,hi*.002);
 const points=samples.map((p,i)=>[25+470*i/(samples.length-1),143-120*(Number(p[1])-(lo-pad))/(hi-lo+2*pad)]);
 const trendLine=cryptoEtfTrendLine(points,prices);
 const end=points[points.length-1];
 const dt=v=>new Intl.DateTimeFormat('it-IT',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Rome'}).format(new Date(Number(v)*1000));
 return '<div class="crypto-etf-chart">'+header+
  '<svg viewBox="0 0 520 183" preserveAspectRatio="none" role="img" aria-label="Grafico a linee della quota '+esc(product.ticker)+' · '+period+' · verde in salita e rosso in discesa">'+
  '<line class="etf-gridline" x1="25" y1="42" x2="495" y2="42"/>'+
  '<line class="etf-gridline" x1="25" y1="92" x2="495" y2="92"/>'+
  '<line class="etf-gridline" x1="25" y1="143" x2="495" y2="143"/>'+
  trendLine.lines+
  '<circle class="etf-dot etf-trend-'+trendLine.lastTrend+'" cx="'+end[0].toFixed(1)+'" cy="'+end[1].toFixed(1)+'" r="3"/>'+
  '<text x="25" y="13">'+esc(cryptoEtfNumberFormat.format(hi))+'</text>'+
  '<text x="25" y="158">'+esc(cryptoEtfNumberFormat.format(lo))+'</text>'+
  '<text x="25" y="177">'+esc(dt(samples[0][0]))+'</text>'+
  '<text x="495" y="177" text-anchor="end">'+esc(dt(samples[samples.length-1][0]))+'</text></svg>'+cryptoEtfVolumeChart(product,period,samples)+
  '<small>Yahoo Finance · grafico quota ETF/ETP · possibile ritardo</small></div>';
}
function paintCryptoEtfCharts(){
 if(state.page!=='etf')return;
 for(const product of CRYPTO_ETF_PRIMARY){
  const node=document.querySelector('[data-etf-chart="'+product.quoteId+'"]');
  if(node)node.innerHTML=cryptoEtfChart(product);
 }
}
async function loadCryptoEtfHistory(){
 if(document.hidden||etfHistory.loading||Date.now()-etfHistory.lastFetch<60000)return;
 etfHistory.loading=true;etfHistory.lastFetch=Date.now();
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),7500);
 try{
  const response=await fetch('./etf-history.json?v='+Math.floor(Date.now()/300000),{cache:'no-store',signal:controller.signal});
  if(!response.ok)throw Error('ETF history '+response.status);
  const data=await response.json();
  if(!data||!data.funds||typeof data.funds!=='object')throw Error('ETF data invalid');
  etfHistory.funds=data.funds;etfHistory.error=false;
 }catch(_e){etfHistory.error=true}
 finally{clearTimeout(timer);etfHistory.loading=false;paintCryptoEtfCharts()}
}

function cryptoEtfOtherQuotes(product){
 const items=CRYPTO_ETF_PRODUCTS.filter(p=>p.crypto===product.crypto&&p.quoteId!==product.quoteId)
  .concat(product.crypto==='inj'?INJ_ETP_LISTINGS:[]);
 if(!items.length)return '';
 return '<div class="crypto-etf-others"><h4>Altre quotazioni '+esc(product.crypto.toUpperCase())+'</h4>'+
  items.map(p=>'<div class="crypto-etf-other"><div class="crypto-etf-other-name"><strong>'+esc(p.ticker)+
   '</strong><small>'+esc(p.name)+'</small></div>'+
   '<div class="crypto-etf-other-quote" data-etf-quote-id="'+esc(p.quoteId)+'">'+cryptoEtfQuoteMarkup(p)+'</div>'+
   '<a href="'+esc(p.url)+'" target="_blank" rel="noopener noreferrer" aria-label="Scheda ufficiale '+esc(p.ticker)+' · '+esc(p.name)+'">↗</a></div>').join('')+

  '</div>';
}
function cryptoEtfSection(){
 const cards=CRYPTO_ETF_PRIMARY.map(product=>{
  const asset=ASSET_BY_ID[product.crypto],q=quote(product.crypto);
  const spot=asset&&q&&num(q.value)&&q.value>0?assetValue(asset):'—';
  const delta=q&&Number.isFinite(Number(q.change))?pct(q.change):'—';
  const stamp=q?.time?instrumentQuoteStatus(product.crypto):'Quotazione sottostante non disponibile';
  return '<article class="crypto-etf-card panel" data-asset="'+esc(product.crypto)+'">'+
   '<div class="crypto-etf-card-head">'+
    '<div class="crypto-etf-asset">'+(asset?assetLogo(asset):'')+
     '<span>'+esc(product.crypto.toUpperCase())+'</span></div>'+
    '<span class="crypto-etf-type '+(product.crypto==='inj'?'crypto-etf-etp':'')+'">'+esc(product.kind)+'</span>'+
   '</div>'+
   '<strong class="crypto-etf-ticker">'+esc(product.ticker)+'</strong>'+
   '<h3>'+esc(product.name)+'</h3>'+
   '<div class="crypto-etf-issuer">'+esc(product.issuer)+' · '+esc(product.market)+'</div>'+
   '<p class="crypto-etf-description">'+esc(product.description)+'</p>'+
   '<div class="crypto-etf-market-note" data-etf-quote-id="'+esc(product.quoteId)+'">'+
    cryptoEtfQuoteMarkup(product)+'</div>'+
   '<div data-etf-chart="'+esc(product.quoteId)+'">'+cryptoEtfChart(product)+'</div>'+
    cryptoEtfOtherQuotes(product)+
    '<div class="crypto-etf-spot"><small>Crypto sottostante · prezzo spot (NON quota ETF)</small>'+
    '<div><strong class="asset-price '+quotePriceClass(product.crypto)+'">'+esc(spot)+'</strong>'+
    '<span class="asset-change '+(Number(q?.change)>0?'color-up':Number(q?.change)<0?'color-down':'')+'">'+esc(delta)+'</span></div>'+
    '<small class="market-quote-asof">'+esc(stamp)+'</small></div>'+
   '<a href="'+esc(product.url)+'" target="_blank" rel="noopener noreferrer" class="crypto-etf-link"'+
    ' aria-label="Scheda ufficiale '+esc(product.ticker)+'">Scheda e quotazione del prodotto ↗</a>'+
  '</article>';
 }).join('');
 return '<section class="crypto-etfs-section" aria-label="ETF ed ETP delle criptovalute">'+
  '<div class="crypto-etf-title"><div><h2>ETF ed ETP Crypto</h2>'+
  '<p>Bitcoin, Ethereum, Solana e Injective · aggiornamento automatico di quote e volumi · dati di borsa eventualmente differiti</p></div>'+
  '<span class="crypto-etf-total">'+ALL_CRYPTO_ETF_QUOTES.length+' quotazioni · 4 grafici</span></div>'+
  '<div class="crypto-etf-grid">'+cards+'</div>'+
  '<p class="crypto-etf-disclaimer">Le quotazioni delle quote ETF/ETP provengono da Yahoo Finance e, per Parigi quando necessario, dai dati pubblici Borsa Italiana/Euronext, differiti di 15 minuti. Non è uno streaming di borsa in tempo reale. '+
  'I mercati chiusi non producono nuovi scambi. Per AINJ, il grafico principale usa Amsterdam in USD oppure Parigi in EUR se Amsterdam non è disponibile; sotto sono riportate separatamente le due piazze. '+
  'La fonte, la valuta e l’orario dell’ultima quotazione verificata sono riportati sulle schede. '+
  'Il prezzo spot della criptovaluta è separato e non sostituisce il prezzo della quota ETF/ETP. '+
  'AINJ è un ETP europeo e non un ETF USA. Il capitale investito è a rischio.</p>'+
  '</section>';
}

// Market-cap comparison is separate from ETF products. It uses CoinGecko's
// current market cap and circulating supply, never a guessed or cached spot cap.
const CRYPTO_CAP_IDS={
 btc:'bitcoin',eth:'ethereum',sol:'solana',xrp:'ripple',bnb:'binancecoin',
 doge:'dogecoin',inj:'injective-protocol'
};
const cryptoCapCoins=ASSETS.filter(a=>a.group==='crypto');
const cryptoCapState={a:'inj',b:'btc',data:new Map(),updatedAt:0,loading:false,error:''};
const cryptoCapId=a=>a&&(a.coingeckoId||CRYPTO_CAP_IDS[a.id])||null;
const validCap=n=>Number.isFinite(Number(n))&&Number(n)>0;
const cryptoCapMoney=n=>new Intl.NumberFormat('it-IT',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
const cryptoCapCount=n=>new Intl.NumberFormat('it-IT',{maximumFractionDigits:2}).format(n);
function cryptoCapResults(){
 const A=ASSET_BY_ID[cryptoCapState.a],B=ASSET_BY_ID[cryptoCapState.b];
 const a=cryptoCapState.data.get(cryptoCapId(A)),b=cryptoCapState.data.get(cryptoCapId(B));
 const ready=!!a&&!!b&&validCap(a.circulating_supply)&&validCap(b.market_cap);
 const status=cryptoCapState.loading?'Caricamento capitalizzazioni dai feed Vertex…':
  cryptoCapState.error?cryptoCapState.error:
  !cryptoCapState.updatedAt?'In attesa delle capitalizzazioni reali da CoinGecko…':'';
 if(!ready){
  return '<div class="crypto-cap-placeholder" role="status"><strong>Calcolo non disponibile</strong>'+
   '<p>'+esc(status||'Capitalizzazione o token circolanti non disponibili per una delle crypto scelte. Prova un’altra coppia o aggiorna.')+'</p></div>';
 }
 const supply=Number(a.circulating_supply),targetCap=Number(b.market_cap);
 const cgPrice=Number(a.current_price),dashboardPrice=Number(quote(A.id)?.value);
 const price=validCap(cgPrice)?cgPrice:dashboardPrice;
 const hasPrice=validCap(price);
 const predicted=targetCap/supply;
 if(!validCap(predicted)||!Number.isFinite(predicted))return '<div class="crypto-cap-placeholder">Dati insufficienti per calcolare il prezzo ipotetico.</div>';
 const multiplier=hasPrice?predicted/price:null,change=hasPrice?(multiplier-1)*100:null;
 const changeText=hasPrice?(change>=0?'+':'')+new Intl.NumberFormat('it-IT',{maximumFractionDigits:2}).format(change)+'%':'—';
 const updated=[a.last_updated,b.last_updated].map(t=>Date.parse(t||'')).filter(Number.isFinite);
 const newest=updated.length?new Date(Math.min(...updated)).toLocaleString('it-IT'):'orario non comunicato';
 return '<div class="crypto-cap-metrics">'+
  '<article class="crypto-cap-metric"><small>Prezzo attuale A · '+esc(A.short||A.name)+'</small><strong>'+esc(hasPrice?formatValue(price,A):'Non disponibile')+'</strong></article>'+
  '<article class="crypto-cap-metric"><small>Capitalizzazione A</small><strong>'+esc(validCap(a.market_cap)?cryptoCapMoney(a.market_cap):'Non disponibile')+'</strong></article>'+
  '<article class="crypto-cap-metric"><small>Capitalizzazione B · '+esc(B.short||B.name)+'</small><strong>'+esc(cryptoCapMoney(targetCap))+'</strong></article>'+
  '<article class="crypto-cap-metric"><small>Token circolanti A</small><strong>'+esc(cryptoCapCount(supply))+'</strong></article></div>'+
  '<div class="crypto-cap-answer"><div><small>Prezzo ipotetico di '+esc(A.short||A.name)+' con la capitalizzazione di '+esc(B.short||B.name)+'</small>'+
  '<strong>'+esc(formatValue(predicted,A))+'</strong></div>'+
  '<div class="crypto-cap-growth '+(change===null?'':change>=0?'is-positive':'is-negative')+'"><span>'+esc(changeText)+'</span><small>'+
  (hasPrice?esc(new Intl.NumberFormat('it-IT',{maximumFractionDigits:2}).format(multiplier))+'× rispetto al prezzo attuale':'Prezzo A non disponibile per il confronto')+'</small></div></div>'+
  '<div class="crypto-cap-source">'+(status?'<span>'+esc(status)+'</span>':'')+
  '<span>Capitalizzazioni CoinGecko via Vertex (USD) · ultimo aggiornamento: '+esc(newest)+(!validCap(cgPrice)&&hasPrice?' · prezzo A dal feed Vertex':'')+'</span></div>';
}
function updateCryptoCapResults(){
 const target=$('#cryptoCapResults');
 if(target&&state.page==='etf')target.innerHTML=cryptoCapResults();
}
function cryptoCapCalculator(){
 const options=cryptoCapCoins.map(a=>'<option value="'+esc(a.id)+'"'+
  (a.id===cryptoCapState.a?' selected':'')+'>'+esc(a.name)+'</option>').join('');
 const optionsB=cryptoCapCoins.map(a=>'<option value="'+esc(a.id)+'"'+
  (a.id===cryptoCapState.b?' selected':'')+'>'+esc(a.name)+'</option>').join('');
 return '<section class="crypto-cap-section" aria-label="Confronta capitalizzazioni crypto">'+
  '<div class="crypto-cap-heading"><div><h2>Calcolatore capitalizzazione Crypto A e B</h2>'+
  '<p>Scopri il prezzo ipotetico della Crypto A se raggiungesse la capitalizzazione della Crypto B.</p></div>'+
  '<button class="btn btn-small" type="button" data-cap-refresh="1">↻ Aggiorna dati</button></div>'+
  '<div class="crypto-cap-controls"><label for="cryptoCapA"><span>Crypto A · prezzo da calcolare</span>'+
  '<select id="cryptoCapA" aria-label="Seleziona Crypto A">'+options+'</select></label>'+
  '<button type="button" class="crypto-cap-swap" data-cap-swap="1" aria-label="Scambia Crypto A e Crypto B" title="Inverti le crypto">⇄</button>'+
  '<label for="cryptoCapB"><span>Crypto B · capitalizzazione obiettivo</span>'+
  '<select id="cryptoCapB" aria-label="Seleziona Crypto B">'+optionsB+'</select></label></div>'+
  '<div id="cryptoCapResults" aria-live="polite">'+cryptoCapResults()+'</div>'+
  '<p class="crypto-cap-explainer">Formula: capitalizzazione di mercato di B ÷ token attualmente circolanti di A = prezzo ipotetico di A. '+
  'La simulazione assume che l’offerta circolante resti costante. Non è una previsione, né una garanzia di rendimento. '+
  'Se CoinGecko non fornisce dati verificabili, il risultato non viene inventato.</p></section>';
}
// Read CoinGecko market-cap data from Vertex's own verified GitHub feeds.
// Browsers no longer call api.coingecko.com directly (CORS/429 on shared IPs).
async function loadCryptoCapData(force=false){
 if(cryptoCapState.loading)return;
 if(!force&&cryptoCapState.updatedAt&&Date.now()-cryptoCapState.updatedAt<5*60*1000){
  updateCryptoCapResults();return;
 }
 cryptoCapState.loading=true;
 cryptoCapState.error='';
 updateCryptoCapResults();
 const fresh=new Map();
 let failure='';
 for(const file of ['market-quotes.json','market-data.json']){
  try{
   const response=await fetch('./'+file+'?v='+Math.floor(Date.now()/30000),{cache:'no-store'});
   if(!response.ok)throw new Error(file+' HTTP '+response.status);
   const payload=await response.json();
   if(!payload||!Array.isArray(payload.crypto))throw new Error('Dati non validi in '+file);
   for(const row of payload.crypto){
    const asset=ASSET_BY_ID[row?.id];
    if(!asset||asset.group!=='crypto')continue;
    const id=cryptoCapId(asset);
    if(!id)continue;
    const cap=Number(row.market_cap),supply=Number(row.circulating_supply);
    if(!validCap(cap)||!validCap(supply))continue;
    const updated=row.cap_updated_at||row.last_updated||row.time||payload.generatedAt;
    const stamp=Date.parse(updated||'');
    // Do not display outdated capitalizations as if they were current.
    if(!Number.isFinite(stamp)||Date.now()-stamp>36*60*60*1000||
      stamp>Date.now()+10*60*1000)continue;
    const existing=fresh.get(id);
    if(existing&&Date.parse(existing.last_updated)>=stamp)continue;
    fresh.set(id,{market_cap:cap,circulating_supply:supply,
     current_price:validCap(row.value)?Number(row.value):null,
     last_updated:updated});
   }
   // The compact feed normally contains all 42 coins; skip large OHLC download
   // when both selected assets have their verified market data.
   const aId=cryptoCapId(ASSET_BY_ID[cryptoCapState.a]);
   const bId=cryptoCapId(ASSET_BY_ID[cryptoCapState.b]);
   if(fresh.has(aId)&&fresh.has(bId))break;
  }catch(error){
   failure=String(error?.message||'Errore lettura feed Vertex');
  }
 }
 if(fresh.size){
  cryptoCapState.data=fresh;
  cryptoCapState.updatedAt=Date.now();
  cryptoCapState.error='';
 }else{
  cryptoCapState.error=failure?
   'Capitalizzazioni non disponibili nei feed Vertex. Controlla la connessione al sito e premi Aggiorna dati.':
   'Capitalizzazioni non ancora presenti nei feed Vertex. Premi Aggiorna dati dopo il prossimo aggiornamento dei dati di mercato.';
  // Keep a last verified value if a temporary upstream outage occurs.
  if(cryptoCapState.data.size){
   cryptoCapState.error='Nuove capitalizzazioni non disponibili; ultimi dati verificati conservati.';
   cryptoCapState.updatedAt=Date.now();
  }
 }
 cryptoCapState.loading=false;
 updateCryptoCapResults();
}
function etfPage(){
 return cryptoEtfSection()+cryptoCapCalculator();
}
function orderBookPage(){
 return secHeader('Order Book Crypto','Profondità reale per mercati Spot verificati (USDT, USDC, USD, EUR, BTC o ETH), senza ordini simulati.')+
 '<div class="ob-layout"><aside class="ob-picker panel" aria-label="Seleziona una criptovaluta">'+
 '<div class="ob-picker-header"><strong>Tutte le criptovalute</strong><span id="orderBookCoverage">'+orderBookCoverageText()+'</span></div>'+
 '<label class="ob-search-label" for="orderBookSearch">Cerca crypto</label>'+
 '<input type="search" class="ob-search" id="orderBookSearch" placeholder="Nome o simbolo..." value="'+esc(orderBookState.search)+'" autocomplete="off">'+
 '<div class="ob-coin-list" id="orderBookAssetList">'+orderBookAssetList()+'</div></aside>'+
 '<section class="ob-detail panel" aria-label="Livelli BID e ASK della crypto selezionata">'+
 '<div class="ob-content" id="orderBookContent" aria-live="off">'+orderBookDisplay()+'</div>'+
 '</section></div>';
}
function orderBookNumber(v,price=false){
 const n=Number(v);if(!Number.isFinite(n))return '—';
 const decimals=price?(n>0?Math.min(12,Math.max(2,Math.ceil(-Math.log10(n))+5)):2):Math.min(8,n<.001?8:n<1?6:4);
 return n.toLocaleString('it-IT',{minimumFractionDigits:price&&n>=1?2:0,maximumFractionDigits:decimals});
}
function orderBookSide(orders,side,unit,quoteCurrency='USDT'){
 const quoteUnit=esc(quoteCurrency);
 const isBid=side==='bid',sideName=isBid?'BID · Acquisti':'ASK · Vendite';
 const maxCumulative=orders.reduce((sum,[price,qty])=>sum+price*qty,0);
 const quantityUnit=esc(unit);
 // ASK: higher asks first; best/lowest ask immediately ABOVE the center price.
 // BID: best/highest bid first; immediately BELOW the center price.
 let cumulative=0;
 const depthRows=orders.map(([price,qty])=>{
  const total=price*qty;cumulative+=total;
  return {price,qty,total,cumulative};
 });
 const displayRows=isBid?depthRows:depthRows.slice().reverse();
 return '<section class="ob-side ob-'+side+'" aria-label="'+sideName+'">'+
 '<div class="ob-side-title"><strong><span class="ob-side-dot" aria-hidden="true">●</span> '+sideName+'</strong>'+
 '<small>'+orders.length+' livelli · '+(isBid?'Miglior BID in alto':'Miglior ASK in basso, vicino al prezzo centrale')+'</small></div>'+
 '<div class="ob-table-scroll" role="region" tabindex="0" aria-label="'+sideName+': prezzi, quantità e totali">'+
 '<table class="ob-book-table"><thead><tr>'+
 '<th scope="col">Prezzo <small>'+quoteUnit+'</small></th>'+
 '<th scope="col">Quantità <small>'+quantityUnit+'</small></th>'+
 '<th scope="col">Totale <small>'+quoteUnit+'</small></th>'+
 '<th scope="col" class="ob-depth-th">Profondità</th>'+
 '</tr></thead><tbody>'+
 displayRows.map(({price,qty,total,cumulative})=>{
  // Real cumulative quote depth measured from the best offer on this same side.
  const depth=maxCumulative>0?Math.min(100,Math.max(0,cumulative/maxCumulative*100)):0;
  return '<tr class="ob-level" style="--depth:'+depth.toFixed(2)+'%" title="Livello '+(isBid?'BID':'ASK')+' · Totale cumulato dalla migliore offerta: '+orderBookNumber(cumulative)+' '+quoteUnit+'">'+
   '<td class="ob-level-price">'+orderBookNumber(price,true)+'</td>'+
   '<td class="ob-level-quantity">'+orderBookNumber(qty)+'</td>'+
   '<td class="ob-level-total">'+orderBookNumber(total)+'</td>'+
   '<td class="ob-level-depth" title="Profondità cumulata: '+orderBookNumber(cumulative)+' '+quoteUnit+' ('+depth.toFixed(1)+'%)">'+
    '<span class="ob-cumulative-track" aria-hidden="true"><span class="ob-cumulative-fill" style="width:'+depth.toFixed(2)+'%"></span></span></td></tr>';
 }).join('')+'</tbody></table></div>'+
 '<div class="ob-side-footer"><span>Totale '+orders.length+' livelli '+(isBid?'BID':'ASK')+'</span><strong>'+orderBookNumber(cumulative)+' '+quoteUnit+'</strong></div></section>';
}
// Balance is measured from genuine resting BID/ASK levels of the SAME Spot book.
// Compare quote notional (price * quantity); never synthesize missing depth.
function orderBookPressureStats(bids,asks){
 const value=levels=>Array.isArray(levels)?levels.reduce((sum,entry)=>{
  const price=Number(entry?.[0]),qty=Number(entry?.[1]),amount=price*qty;
  return Number.isFinite(amount)&&amount>0?sum+amount:sum;
 },0):0;
 const bidTotal=value(bids),askTotal=value(asks),total=bidTotal+askTotal;
 if(!Number.isFinite(total)||total<=0)return null;
 const bidShare=Math.round(bidTotal/total*1000)/10;
 return {bidShare,askShare:Math.round((100-bidShare)*10)/10,bidTotal,askTotal};
}
function orderBookPressureBar(bids,asks,quoteCurrency='USDT'){
 const quoteUnit=esc(quoteCurrency);
 const share=orderBookPressureStats(bids,asks);
 if(!share)return '<p class="ob-pressure-unavailable">Percentuali BID/ASK non disponibili.</p>';
 const percent=v=>v.toLocaleString('it-IT',{minimumFractionDigits:1,maximumFractionDigits:1})+'%';
 const buy=percent(share.bidShare),sell=percent(share.askShare);
 const description='Profondità dei livelli visibili in '+quoteUnit+' · BID '+buy+' · ASK '+sell;
 return '<div class="ob-pressure-meter" title="'+esc(description)+'" aria-label="'+esc(description)+'">'+
  '<span class="ob-pressure-label ob-pressure-bid">BID <strong>'+buy+'</strong></span>'+
  '<div class="ob-pressure-track" role="meter" aria-label="Quota BID della profondità visibile" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+share.bidShare+'" aria-valuetext="'+esc(description)+'">'+
  '<span class="ob-pressure-fill ob-pressure-fill-bid" style="width:'+share.bidShare+'%"></span>'+
  '<span class="ob-pressure-fill ob-pressure-fill-ask" style="width:'+share.askShare+'%"></span></div>'+
  '<span class="ob-pressure-label ob-pressure-ask">ASK <strong>'+sell+'</strong></span>'+
  '</div>';
}
function orderBookDisplay(){
 const src=orderBookActiveSource(orderBookState.id);
 if(!src&&orderBookState.id==='icx'){
  const message=orderBookState.error||'Nessun order book Spot ICX con livelli BID/ASK verificati e aggiornati. La rete ICON è in migrazione a SODA (scadenza 31 dicembre 2026). SODA è un asset distinto: non vengono mostrate le sue quotazioni al posto di ICX.';
  return '<div class="ob-status" role="status"><strong>'+
   (orderBookState.busy?'Verifica mercati ICON (ICX) in corso…':'ICON (ICX) · book Spot non verificato')+
   '</strong><p>'+esc(message)+'</p></div>';
 }
 if(!src)return '<div class="ob-status"><strong>'+(orderBookState.busy?'Verifica coppia Spot in corso…':'Order book Spot non disponibile')+'</strong><p>'+esc(orderBookState.error||'Nessuna coppia Spot verificata per questa crypto. Non vengono mostrati ordini di un token omonimo o dati stimati.')+'</p></div>';
 const book=orderBookState.data,stale=book&&Date.now()-orderBookState.updatedAt>30000;
 if(!book)return '<div class="ob-status"><strong>'+(orderBookState.busy?'Caricamento degli ordini reali…':'Dati non disponibili')+'</strong>'+
 '<p>'+esc(orderBookState.error||'Lettura del book Spot da '+src.venue+' in corso. Se la fonte non risponde, comparirà un avviso.')+'</p></div>';
 const bids=book.bids,asks=book.asks,bid=bids[0][0],ask=asks[0][0],mid=(ask+bid)/2;
 const quoteCurrency=(orderBookState.pair||src.pair).split('/')[1]||'USDT';
 const stamp=orderBookState.updatedAt?new Intl.DateTimeFormat('it-IT',{hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(new Date(orderBookState.updatedAt)):'—';
 const changed=orderBookState.error?'<div class="ob-inline-warning">'+esc(orderBookState.error)+'</div>':'';
 const snapshotAge=Math.max(0,Date.now()-orderBookState.updatedAt);
 const delayed=orderBookState.mode==='snapshot'&&snapshotAge>30*60*1000;
 const snapshotLabel=delayed?'⚠ BOOK NON IN TEMPO REALE · Ultima verifica '+Math.floor(snapshotAge/60000)+' min fa':'◌ Snapshot verificato · '+Math.floor(snapshotAge/60000)+' min fa';
 const mode=orderBookState.mode;
 const isStreaming=orderBookIsStreaming(),isPolling=orderBookIsFastPolling();
 const bookMode=isStreaming?'live':isPolling?'poll':mode==='live'||mode==='poll'?'stale':'snapshot';
 const sourceLabel=isStreaming?'● LIVE · WebSocket · dati aggiornati '+Math.floor(snapshotAge/1000)+' s fa':
  isPolling?'● AGGIORNAMENTO RAPIDO · REST ogni ~3 s · '+Math.floor(snapshotAge/1000)+' s fa':
  bookMode==='stale'?'⚠ Aggiornamento interrotto · ultima ricezione '+Math.floor(snapshotAge/1000)+' s fa':
  snapshotLabel+(orderBookLive.coin===orderBookState.id&&orderBookLive.transport==='ws'?' · Connessione live in corso':'');
 const traded=Number(orderBookState.lastTrade);
 const hasTrade=Number.isFinite(traded)&&traded>0&&orderBookState.lastTradeAt>=orderBookState.updatedAt-60000;
 const referencePrice=hasTrade?traded:mid;
 const priceTitle=hasTrade?'ULTIMO PREZZO SCAMBIATO':'PREZZO CENTRALE INDICATIVO';
 const previous=Number(orderBookState.previousTrade);
 const hasPrevious=hasTrade&&Number.isFinite(previous)&&previous>0;
 const priceTrend=hasPrevious?(traded>previous?'up':traded<previous?'down':'flat'):'unknown';
 const priceArrow=priceTrend==='up'?'↗':priceTrend==='down'?'↘':'→';
 const arrowHint=priceTrend==='up'?'Prezzo in rialzo rispetto alla rilevazione precedente':
  priceTrend==='down'?'Prezzo in ribasso rispetto alla rilevazione precedente':
  priceTrend==='flat'?'Prezzo invariato rispetto alla rilevazione precedente':'Direzione non disponibile: manca un prezzo precedente verificato';
 return '<div class="ob-market-status ob-market-'+bookMode+'" data-orderbook-connection="'+bookMode+'">'+sourceLabel+
 ' · '+esc(orderBookState.venue||src.venue)+' · '+stamp+'</div>'+changed+
 '<div class="ob-book-stack" aria-label="Order Book verticale: vendite, prezzo di scambio e acquisti">'+
 orderBookSide(asks,'ask',book.unit,quoteCurrency)+
 '<section class="ob-trade-price" aria-label="'+esc(priceTitle)+'">'+
 '<div class="ob-trade-value"><small>'+priceTitle+'</small>'+
 '<strong class="ob-trade-number">'+orderBookNumber(referencePrice,true)+
 ' <span class="ob-price-arrow ob-price-arrow-'+priceTrend+'" title="'+esc(arrowHint)+'" aria-label="'+esc(arrowHint)+'">'+priceArrow+'</span>'+
 ' <span class="ob-trade-currency">'+esc(quoteCurrency)+'</span></strong>'+
 '<small>Spread BID/ASK osservato: '+(orderBookSpreadText(bid,ask)||'—')+'</small></div>'+
 orderBookPressureBar(bids,asks,quoteCurrency)+
 '</section>'+
 orderBookSide(bids,'bid',book.unit,quoteCurrency)+
 '</div>';
}
function paintOrderBook(){
 const node=$('#orderBookContent');
 if(node&&state.page==='orderbook'){
  const label=$('#orderBookSourceLabel');
  if(label)label.textContent=orderBookSourceLabel(orderBookState.id);
  // Preserve horizontal/vertical scroll while real market data updates.
  const oldScroll=[...node.querySelectorAll('.ob-table-scroll')].map(el=>({x:el.scrollLeft,y:el.scrollTop}));
  node.innerHTML=orderBookDisplay();
  [...node.querySelectorAll('.ob-table-scroll')].forEach((el,i)=>{
   if(oldScroll[i]){el.scrollLeft=oldScroll[i].x;el.scrollTop=oldScroll[i].y}
  });
  if((orderBookIsStreaming()||orderBookIsFastPolling())&&orderBookState.data){
   const row=$('#orderBookAssetList [data-order-book-asset="'+orderBookState.id+'"]');
   const summary=row&&row.querySelector('.ob-coin-prices');
   if(summary&&orderBookState.data.bids.length&&orderBookState.data.asks.length){
    summary.innerHTML='<span class="color-up">BID '+orderBookNumber(orderBookState.data.bids[0][0],true)+
     '</span><span class="color-down">ASK '+orderBookNumber(orderBookState.data.asks[0][0],true)+'</span>'+
     '<span class="ob-coin-spread">SPREAD '+orderBookSpreadText(orderBookState.data.bids[0][0],orderBookState.data.asks[0][0])+'</span>';
   }
  }
 }
 if(state.page==='workspace'&&workspaceShown('orderbook')){
  const detail=$('#workspaceBookDetail');
  if(detail)detail.innerHTML=workspaceOrderBookLevels();
 }
}
function cancelOrderBookFetch(){
 orderBookState.serial++;
 if(orderBookState.abort){orderBookState.abort.abort();orderBookState.abort=null;}
 orderBookState.busy=false;
}
// REAL Spot streaming: one active pair only. Binance partial top-20 and Gate
// limited-level order-book messages are complete snapshots, NOT diff patches.
// LBank depth messages also contain complete bids/asks. MEXC currently sends
// Protobuf depth, so its REST fallback is explicitly marked fast POLLING.
function liveBookConfig(id){
 const snapshot=cryptoBookEntry(id,orderBookState.venueChoice||undefined),source=orderBookSource(id);
 if(!source&&!snapshot)return null;
 const venue=snapshot?snapshot.venue:source.venue;
 const pair=snapshot?snapshot.pair:source.pair;
 if(!pair||!/^[A-Z0-9]{1,20}\/(USDT|USDC|USD|EUR|BTC|ETH)$/.test(pair))return null;
 const symbol=pair.replace('/','');
 if(venue==='Binance Spot')return {venue,pair,symbol,kind:'binance',
  url:'wss://data-stream.binance.vision/stream?streams='+symbol.toLowerCase()+
   '@depth20@100ms/'+symbol.toLowerCase()+'@trade',
  restUrl:'https://data-api.binance.vision/api/v3/depth?symbol='+symbol+'&limit=50',
  priceUrl:'https://data-api.binance.vision/api/v3/ticker/price?symbol='+symbol};
 if(venue==='Gate Spot'||venue==='Gate.io Spot')return {venue:'Gate Spot',pair,
  symbol,pairCode:pair.replace('/','_'),kind:'gate',url:'wss://api.gateio.ws/ws/v4/'};
 if(venue==='LBank Spot')return {venue,pair,symbol,pairCode:pair.toLowerCase().replace('/','_'),
  kind:'lbank',url:'wss://api.lbank.info/ws/V2/'};
 if(venue==='MEXC Spot')return {venue,pair,symbol,kind:'poll',
  url:'https://api.mexc.com/api/v3/depth?symbol='+symbol+'&limit=50',
  priceUrl:'https://api.mexc.com/api/v3/ticker/price?symbol='+symbol};
 if(['Bybit Spot','OKX Spot','KuCoin Spot','Coinbase Exchange Spot','Kraken Spot','Bitget Spot','WhiteBIT Spot','BTSE Spot','HTX Spot','BitMart Spot','Bitrue Spot','Crypto.com Spot','Gemini Spot','BingX Spot','CoinEx Spot','Poloniex Spot','Bitstamp Spot','WEEX Spot','Bitunix Spot','XT Spot'].includes(venue)){
  const candidate=orderBookVerifiedVenues(id).find(x=>x.venue===venue);
  const source=orderBookVenueDescriptor({venue,pair,precision:candidate?.precision});
  if(source?.urls?.[0])return {venue,pair,symbol,kind:'poll',
   format:source.format,url:source.urls[0]};
 }
 return null;
}
/* Decode only documented public Spot depth fields. Venue identity was
   verified by the backend before these feeds became selectable. */
function decodeOrderBookDepth(payload,format){
 if(!payload||typeof payload!=='object')throw Error('Risposta book non valida');
 const freshExchangeMs=ts=>{
  const n=Number(ts),delay=Date.now()-n;
  return Number.isFinite(n)&&n>1e12&&delay>=0&&delay<600000;
 };
 if(format==='weex'){
  if(!Number.isInteger(payload.lastUpdateId)||!Array.isArray(payload.bids)||
     !Array.isArray(payload.asks))
   throw Error('WEEX Spot non disponibile');
  return {bids:payload.bids,asks:payload.asks,sequence:payload.lastUpdateId};
 }
 if(format==='bitunix'){
  const book=payload.data;
  if(String(payload.code)!=='0'||!book||!freshExchangeMs(book.ts)||
     !Array.isArray(book.bids)||!Array.isArray(book.asks)||
     ![...book.bids,...book.asks].every(row=>row&&
      row.price!=null&&row.volume!=null))
   throw Error('Bitunix Spot non disponibile o book scaduto');
  return {bids:book.bids.map(row=>[row.price,row.volume]),
   asks:book.asks.map(row=>[row.price,row.volume]),sequence:book.ts};
 }
 if(format==='xt'){
  const book=payload.result;
  if(String(payload.rc)!=='0'||!book||!freshExchangeMs(book.timestamp)||
     !Array.isArray(book.bids)||!Array.isArray(book.asks))
   throw Error('XT Spot non disponibile o book scaduto');
  return {bids:book.bids,asks:book.asks,sequence:book.lastUpdateId};
 }
 if(format==='poloniex'){
  if(!Array.isArray(payload.bids)||!Array.isArray(payload.asks)||
     !freshExchangeMs(payload.ts)||payload.bids.length%2||payload.asks.length%2)
   throw Error('Poloniex Spot non disponibile o book scaduto');
  const levels=rows=>{const result=[];for(let i=0;i<rows.length;i+=2)
    result.push([rows[i],rows[i+1]]);return result;};
  return {bids:levels(payload.bids),asks:levels(payload.asks),sequence:payload.ts};
 }
 if(format==='bitstamp'){
  const stamped=Number(payload.timestamp)*1000;
  if(!freshExchangeMs(stamped)||!Array.isArray(payload.bids)||!Array.isArray(payload.asks))
   throw Error('Bitstamp Spot non disponibile o book scaduto');
  return {bids:payload.bids,asks:payload.asks,sequence:stamped};
 }
 if(format==='bingx'){
  if(String(payload.code)!=='0'||!payload.data||
     !freshExchangeMs(payload.data.ts)||!Array.isArray(payload.data.bids)||
     !Array.isArray(payload.data.asks))
   throw Error('BingX Spot non disponibile o book scaduto');
  return {bids:payload.data.bids,asks:payload.data.asks,sequence:payload.data.ts};
 }
 if(format==='coinex'){
  const data=payload.data,depth=data?.depth;
  if(String(payload.code)!=='0'||!data||data.is_full!==true||!depth||
     !freshExchangeMs(depth.updated_at)||!Array.isArray(depth.bids)||
     !Array.isArray(depth.asks))
   throw Error('CoinEx Spot non disponibile o book scaduto');
  return {bids:depth.bids,asks:depth.asks,sequence:depth.updated_at};
 }
 if(format==='gemini'){
  if(!Array.isArray(payload.bids)||!Array.isArray(payload.asks)||
     ![...payload.bids,...payload.asks].every(row=>
       row&&typeof row==='object'&&row.price!=null&&row.amount!=null))
   throw Error('Gemini Spot non disponibile');
  return {bids:payload.bids.map(row=>[row.price,row.amount]),
   asks:payload.asks.map(row=>[row.price,row.amount])};
 }
 if(format==='cryptocom'){
  const data=payload?.result?.data;
  if(String(payload.code)!=='0'||!Array.isArray(data)||data.length!==1||
     !Array.isArray(data[0]?.bids)||!Array.isArray(data[0]?.asks))
   throw Error('Crypto.com Spot non disponibile');
  return {bids:data[0].bids,asks:data[0].asks};
 }
 if(format==='bitrue'){
  if(!Number.isInteger(payload.lastUpdateId)||!Array.isArray(payload.bids)||
     !Array.isArray(payload.asks))throw Error('Bitrue Spot non disponibile');
  return {bids:payload.bids,asks:payload.asks,sequence:payload.lastUpdateId};
 }
 if(format==='htx'){
  if(payload.status!=='ok'||!payload.tick||!freshExchangeMs(payload.tick.ts))
   throw Error('HTX Spot non disponibile o book scaduto');
  return {bids:payload.tick.bids,asks:payload.tick.asks,sequence:payload.tick.version};
 }
 if(format==='bitmart'){
  if(String(payload.code)!=='1000'||!payload.data||!freshExchangeMs(payload.data.ts))
   throw Error('BitMart Spot non disponibile o book scaduto');
  return {bids:payload.data.bids,asks:payload.data.asks,sequence:payload.data.ts};
 }
 if(format==='bybit'){
  if(payload.retCode!==0||!payload.result)throw Error('Bybit Spot non disponibile');
  return {bids:payload.result.b,asks:payload.result.a,
   sequence:payload.result.u};
 }
 if(format==='okx'){
  if(String(payload.code)!=='0'||!Array.isArray(payload.data)||!payload.data[0])
   throw Error('OKX Spot non disponibile');
  return {bids:payload.data[0].bids,asks:payload.data[0].asks,
   sequence:payload.data[0].seqId};
 }
 if(format==='kucoin'){
  if(String(payload.code)!=='200000'||!payload.data)
   throw Error('KuCoin Spot non disponibile');
  return {bids:payload.data.bids,asks:payload.data.asks,
   sequence:payload.data.sequence};
 }
 if(format==='btse'){
  if(payload.success!==true||!payload.data||!Array.isArray(payload.data.bids)||!Array.isArray(payload.data.asks))
   throw Error('BTSE Spot non disponibile');
  return payload.data;
 }
 if(format==='bitget'){
  if(String(payload.code)!=='00000'||!payload.data)
   throw Error('Bitget Spot non disponibile');
  return payload.data;
 }
 if(format==='kraken'){
  if(payload.error?.length||!payload.result||Object.keys(payload.result).length!==1)
   throw Error('Kraken Spot non disponibile');
  return Object.values(payload.result)[0];
 }
 if(format==='lbank'){
  if((payload.error_code!=null&&Number(payload.error_code)!==0)||
    (payload.result!=null&&payload.result!==true&&payload.result!=='true'))
   throw Error('LBank Spot non disponibile');
  return payload.data||payload;
 }
 return payload;
}
function normalizeLiveLevels(rawBids,rawAsks){
 const side=(rows,desc)=>Array.isArray(rows)?rows.map(row=>
   Array.isArray(row)&&row.length>1?[Number(row[0]),Number(row[1])]:[NaN,NaN])
  .filter(([price,qty])=>Number.isFinite(price)&&Number.isFinite(qty)&&price>0&&qty>0)
  .sort((a,b)=>desc?b[0]-a[0]:a[0]-b[0]).slice(0,50):[];
 const bids=side(rawBids,true),asks=side(rawAsks,false);
 return bids.length&&asks.length&&bids[0][0]<asks[0][0]?{bids,asks}:null;
}
function scheduleOrderBookLivePaint(){
 if(orderBookLive.paintTimer!==null)return;
 // Cap DOM table refreshes at ~4/sec, even for 100ms market-data streams.
 orderBookLive.paintTimer=setTimeout(()=>{
  orderBookLive.paintTimer=null;
  if(orderBookViewActive()&&!document.hidden)paintOrderBook();
 },250);
}
function receiveLiveBook(coin,config,rawBids,rawAsks,sequence){
 if(orderBookLive.coin!==coin||!orderBookViewActive()||document.hidden)return false;
 const validated=normalizeLiveLevels(rawBids,rawAsks);
 if(!validated)return false;
 const id=Number(sequence);
 if(Number.isFinite(id)&&id>0){
  if(orderBookLive.updateId&&id<=orderBookLive.updateId)return false;
  orderBookLive.updateId=id;
 }
 orderBookState.data={...validated,unit:config.pair.split('/')[0]};
 orderBookState.updatedAt=Date.now(); // last RECEIVED genuine Spot book update
 orderBookState.venue=config.venue;orderBookState.pair=config.pair;
 orderBookState.mode=config.kind==='poll'?'poll':'live';
 orderBookState.error=null;orderBookState.busy=false;
 orderBookLive.lastDepthAt=orderBookState.updatedAt;
 orderBookLive.connected=true;orderBookLive.attempt=0;orderBookLive.retryAt=0;
 scheduleOrderBookLivePaint();
 return true;
}
function receiveLiveTrade(coin,config,rawPrice){
 if(coin!==orderBookLive.coin||!orderBookViewActive()||document.hidden)return;
 const price=Number(rawPrice);
 if(!Number.isFinite(price)||price<=0)return;
 const old=Number(orderBookState.lastTrade);
 if(Number.isFinite(old)&&old>0&&old!==price)orderBookState.previousTrade=old;
 orderBookState.lastTrade=price;orderBookState.lastTradeAt=Date.now();
 scheduleOrderBookLivePaint();
}
function stopOrderBookLive(){
 ++orderBookLive.session;
 if(orderBookLive.paintTimer!==null){
  clearTimeout(orderBookLive.paintTimer);orderBookLive.paintTimer=null;
 }
 if(orderBookLive.pollTimer!==null){
  clearInterval(orderBookLive.pollTimer);orderBookLive.pollTimer=null;
 }
 if(orderBookLive.pollAbort){orderBookLive.pollAbort.abort();orderBookLive.pollAbort=null;}
 const ws=orderBookLive.socket;orderBookLive.socket=null;
 if(ws){ws.onopen=null;ws.onmessage=null;ws.onerror=null;ws.onclose=null;try{ws.close()}catch(_e){}}
 orderBookLive.coin=null;orderBookLive.transport='';orderBookLive.connected=false;
 orderBookLive.startedAt=0;orderBookLive.lastDepthAt=0;orderBookLive.updateId=0;
 orderBookLive.polling=false;
}
async function pollOrderBookOnce(coin,config,session){
 if(orderBookLive.polling||orderBookLive.session!==session||!orderBookViewActive()||
  document.hidden||!navigator.onLine)return;
 orderBookLive.polling=true;
 const controller=new AbortController();orderBookLive.pollAbort=controller;
 const abortTimer=setTimeout(()=>controller.abort(),4200);
 try{
  const response=await fetch(config.url,{cache:'no-store',signal:controller.signal});
  if(!response.ok)throw Error('HTTP '+response.status);
  const payload=await response.json();
  if(orderBookLive.session!==session)return;
  const depth=decodeOrderBookDepth(payload,config.format);
  if(!Array.isArray(depth.bids)||!Array.isArray(depth.asks))
   throw Error('Book non valido');
  if(receiveLiveBook(coin,config,depth.bids,depth.asks,
    depth.sequence||depth.lastUpdateId)){
   // A trade price is optional: never estimate it from bid/ask midpoint.
   if(config.priceUrl&&Date.now()-(orderBookLive.lastTradeRequestAt||0)>10000){
    orderBookLive.lastTradeRequestAt=Date.now();
    fetch(config.priceUrl,{cache:'no-store',signal:controller.signal})
     .then(res=>res.ok?res.json():null)
     .then(data=>{if(orderBookLive.session===session&&data)receiveLiveTrade(coin,config,data.price)})
     .catch(()=>{});
   }
  }
 }catch(_e){
  if(orderBookLive.session===session){
   orderBookLive.connected=false;
   scheduleOrderBookLivePaint();
  }
 }finally{
  clearTimeout(abortTimer);
  if(orderBookLive.pollAbort===controller)orderBookLive.pollAbort=null;
  orderBookLive.polling=false;
 }
}
function startOrderBookLive(force=false,fallback=false){
 if(!orderBookViewActive()||document.hidden||!navigator.onLine)return;
 const coin=orderBookState.id,baseConfig=liveBookConfig(coin);
 if(!baseConfig)return;
 // When Binance WebSocket is interrupted, keep real bids/asks refreshing
 // via its public REST endpoint while waiting to retry the stream.
 const config=fallback&&baseConfig.kind==='binance'?{
  ...baseConfig,kind:'poll',url:baseConfig.restUrl}:baseConfig;
 if(!force&&Date.now()<orderBookLive.retryAt)return;
 if(!force&&orderBookLive.coin===coin&&
   (orderBookLive.transport==='poll'||(orderBookLive.socket&&orderBookLive.socket.readyState<=1)))return;
 stopOrderBookLive();
 const session=orderBookLive.session;
 orderBookLive.coin=coin;orderBookLive.startedAt=Date.now();
 orderBookLive.transport=config.kind==='poll'?'poll':'ws';
 if(config.kind==='poll'){
  pollOrderBookOnce(coin,config,session);
  orderBookLive.pollTimer=setInterval(()=>pollOrderBookOnce(coin,config,session),3000);
  return;
 }
 if(typeof WebSocket!=='function'){
  if(config.kind==='binance'){
   orderBookLive.wsRetryAt=Date.now()+30000;
   startOrderBookLive(true,true);
  }else orderBookLive.retryAt=Date.now()+30000;
  return;
 }
 try{
  const endpoint=config.kind==='binance'&&orderBookLive.attempt%2===1?
   config.url.replace('wss://data-stream.binance.vision/','wss://stream.binance.com:9443/'):
   config.url;
  const ws=new WebSocket(endpoint);
  orderBookLive.socket=ws;
  ws.onopen=()=>{
   if(orderBookLive.session!==session)return;
   orderBookLive.wsRetryAt=0;
   if(config.kind==='gate'){
    const req=(channel,payload)=>ws.send(JSON.stringify({
     time:Math.floor(Date.now()/1000),channel,event:'subscribe',payload
    }));
    req('spot.order_book',[config.pairCode,'20','100ms']);
    req('spot.trades',[config.pairCode]);
   }else if(config.kind==='lbank'){
    ws.send(JSON.stringify({action:'subscribe',subscribe:'depth',depth:'50',pair:config.pairCode}));
    ws.send(JSON.stringify({action:'subscribe',subscribe:'trade',pair:config.pairCode}));
   }
  };
  ws.onmessage=event=>{
   if(orderBookLive.session!==session||orderBookLive.coin!==coin)return;
   let msg;
   try{msg=JSON.parse(event.data)}catch(_e){return}
   if(config.kind==='binance'){
    if(!msg||typeof msg!=='object')return;
    const d=msg.data||msg;
    if(msg.stream&&msg.stream.startsWith(config.symbol.toLowerCase()+'@depth20@')&&
       Array.isArray(d.bids)&&Array.isArray(d.asks))
     receiveLiveBook(coin,config,d.bids,d.asks,d.lastUpdateId);
    else if(d.e==='trade'&&d.s===config.symbol)receiveLiveTrade(coin,config,d.p);
   }else if(config.kind==='gate'){
    if(msg.event!=='update'||!msg.result)return;
    const d=msg.result;
    if(msg.channel==='spot.order_book'&&d.s===config.pairCode)
     receiveLiveBook(coin,config,d.bids,d.asks,d.lastUpdateId);
    else if(msg.channel==='spot.trades'&&d.currency_pair===config.pairCode)
     receiveLiveTrade(coin,config,d.price);
   }else if(config.kind==='lbank'){
    if(msg&&msg.ping&&(msg.action==='ping'||!msg.action)){
     if(ws.readyState===1)ws.send(JSON.stringify({action:'pong',pong:msg.ping}));
     return;
    }
    if(msg.pair!==config.pairCode)return;
    if(msg.type==='depth'&&msg.depth)receiveLiveBook(coin,config,msg.depth.bids,msg.depth.asks);
    else if(msg.type==='trade'&&msg.trade)receiveLiveTrade(coin,config,msg.trade.price);
   }
  };
  ws.onerror=()=>{if(orderBookLive.session===session)orderBookLive.connected=false};
  ws.onclose=()=>{
   if(orderBookLive.session!==session)return;
   orderBookLive.socket=null;orderBookLive.connected=false;
   orderBookLive.attempt+=1;
   orderBookLive.retryAt=Date.now()+Math.min(30000,2000*Math.pow(2,Math.min(4,orderBookLive.attempt)));
   if(config.kind==='binance'){
    orderBookLive.wsRetryAt=Date.now()+30000;
    startOrderBookLive(true,true);
   }
   scheduleOrderBookLivePaint();
  };
 }catch(_e){
  orderBookLive.socket=null;orderBookLive.connected=false;
  orderBookLive.retryAt=Date.now()+10000;
  if(config.kind==='binance'){
   orderBookLive.wsRetryAt=Date.now()+30000;
   startOrderBookLive(true,true);
  }
 }
}
function keepOrderBookLive(){
 if(!orderBookViewActive()||document.hidden||!navigator.onLine)return;
 if(orderBookLive.transport==='poll'&&orderBookLive.coin===orderBookState.id){
  if(liveBookConfig(orderBookState.id)?.kind==='binance'&&orderBookLive.wsRetryAt&&
     Date.now()>=orderBookLive.wsRetryAt){
   orderBookLive.wsRetryAt=0;
   startOrderBookLive(true);
  }
  return;
 }
 if(orderBookLive.coin===orderBookState.id&&orderBookLive.socket){
  // A socket may be OPEN but silent (invalid pair/subscription). Recover.
  const noDataFor=Date.now()-(orderBookLive.lastDepthAt||orderBookLive.startedAt);
  if(noDataFor<15000)return;
  stopOrderBookLive();
  orderBookLive.attempt+=1;
  orderBookLive.retryAt=Date.now()+5000;
  scheduleOrderBookLivePaint();
  return;
 }
 if(Date.now()>=orderBookLive.retryAt)startOrderBookLive();
}

function selectOrderBookAsset(id){
 if(!ASSET_BY_ID[id]||ASSET_BY_ID[id].group!=='crypto')return;
 workspaceBookCoin=id;
 if(id!==orderBookState.id){
  stopOrderBookLive();
  cancelOrderBookFetch();
  orderBookState.id=id;
  orderBookState.venueChoice='';
  orderBookState.data=null;orderBookState.error=null;
  orderBookState.lastTry=0;orderBookState.updatedAt=0;orderBookState.venue='';orderBookState.mode='';
   orderBookLive.wsRetryAt=0;orderBookLive.attempt=0;
  orderBookState.lastTrade=null;orderBookState.lastTradeAt=0;orderBookState.previousTrade=null;
  save('orderBookCoin',id);
 }
 if(state.page==='orderbook')render();
}
// GitHub Pages serves the last VERIFIED LBank depth snapshot when browser CORS blocks the API.
// GitHub Actions publishes real ORE/USDT Spot depth. Same-origin works online;
// raw.githubusercontent.com works when index.html is opened as file:// on any OS.
// Validate and display only actual LBank ORE/USDT orders; never invent levels.
// A verified, dated snapshot can survive a temporarily delayed GitHub Action.
function acceptOreBookSnapshot(payload,serial,coin){
 const src=orderBookSource('ore');
 if(!payload||payload.mint!==src.mint||payload.pair!=='ORE/USDT')
  throw Error('Mercato ORE non verificato');
 const updated=Date.parse(payload.capturedAt||'');
 const age=Date.now()-updated;
 if(!Number.isFinite(updated)||age< -60000||age>3*60*60*1000)
  throw Error('Ultimo snapshot oltre 3 ore: non più affidabile');
 const levels=(rows,descending)=>{
  if(!Array.isArray(rows))return [];
  return rows.map(row=>[Number(row[0]),Number(row[1])])
   .filter(([p,q])=>Number.isFinite(p)&&Number.isFinite(q)&&p>0&&q>0)
   .sort((x,y)=>descending?y[0]-x[0]:x[0]-y[0]).slice(0,50);
 };
 const bids=levels(payload.bids,true),asks=levels(payload.asks,false);
 if(!bids.length||!asks.length||bids[0][0]>=asks[0][0])throw Error('Book BID/ASK non valido');
 if(serial!==orderBookState.serial||coin!==orderBookState.id)return false;
 if(orderBookIsStreaming()||orderBookIsFastPolling())return true;
 // Do not overwrite a more recent real snapshot with an older CDN cache.
 if(orderBookState.data&&orderBookState.mode==='snapshot'&&orderBookState.updatedAt>=updated)
  return true;
 orderBookState.data={bids,asks,unit:'ORE'};
 orderBookState.updatedAt=updated;
 orderBookState.venue=payload.venue||'LBank Spot';
 orderBookState.lastTrade=null;orderBookState.lastTradeAt=0;orderBookState.previousTrade=null;
 orderBookState.mode='snapshot';
 orderBookState.error=null;
 paintOrderBook();
 return true;
}
async function loadOreBookSnapshot(serial,coin){
 if(coin!=='ore')return false;
 let hasVerifiedData=false;
 const errors=[];
 // Loaded as a classic script: also works from local file:// on Windows,
 // macOS and Linux, where browsers disallow fetch() of local JSON files.
 try{
  if(window.__VERTEX_ORE_BOOK__)
   hasVerifiedData=acceptOreBookSnapshot(window.__VERTEX_ORE_BOOK__,serial,coin);
 }catch(err){errors.push('File locale: '+(err.message||'non valido'));}
 if(serial!==orderBookState.serial)return false;
 const root='https://raw.githubusercontent.com/alerai1994/Dashboard-/main/ore-orderbook.json';
 const cdn='https://cdn.jsdelivr.net/gh/alerai1994/Dashboard-@main/ore-orderbook.json';
 const urls=location.protocol==='file:'?[root,cdn]:['ore-orderbook.json',root,cdn];
 for(const url of urls){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),3000);
  try{
   const response=await fetch(url+(url.includes('?')?'&':'?')+'t='+Date.now(),
    {cache:'no-store',signal:controller.signal});
   if(!response.ok)throw Error('HTTP '+response.status);
   const payload=await response.json();
   if(acceptOreBookSnapshot(payload,serial,coin))return true;
  }catch(err){errors.push(err&&err.name==='AbortError'?'timeout':(err.message||'connessione'));}
  finally{clearTimeout(timeout);}
  if(serial!==orderBookState.serial)return false;
 }
 if(hasVerifiedData)return true;
 throw Error('Snapshot verificato non raggiungibile: '+errors.join('; '));
}
async function refreshOrderBook(force=false){
 if(!orderBookViewActive()||document.hidden)return;
 if(!force&&(orderBookIsStreaming()||orderBookIsFastPolling()))return;
 if(orderBookState.busy&&!force)return;
 if(!force&&Date.now()-orderBookState.lastTry<14000)return;
 let src=orderBookSource(orderBookState.id);
 if(orderBookState.busy)cancelOrderBookFetch();
 const serial=++orderBookState.serial,coin=orderBookState.id;
 orderBookState.busy=true;orderBookState.lastTry=Date.now();orderBookState.error=null;
 paintOrderBook();
 if(ASSET_BY_ID[coin]?.extended){
  // The GitHub-hosted collector verifies coin identity on the SERVER, avoiding
  // the CORS/429 failures of unauthenticated browser-side CoinGecko calls.
  try{
   if(await loadAllCryptoBooks(serial,coin)){
    if(serial!==orderBookState.serial)return;
    orderBookState.busy=false;paintOrderBook();
    startOrderBookLive(true);
    return;
   }
  }catch(_error){/* If unavailable, check the selected coin directly below. */}
  if(serial!==orderBookState.serial||coin!==orderBookState.id)return;
  src=orderBookSource(coin);
  if(!src)src=await discoverOrderBookSource(coin,serial);
  if(serial!==orderBookState.serial||coin!==orderBookState.id)return;
  updateOrderBookAssetList();
  if(src)startOrderBookLive(true);
 }
 // Fetch the verified multi-exchange backup BEFORE refusing a missing
 // browser source; VRA/TAI must not be blocked by a discontinued listing.
 let backupFailure='';
 if(!ASSET_BY_ID[coin]?.extended){
  try{
   if(await loadAllCryptoBooks(serial,coin)){
    if(serial===orderBookState.serial){
     orderBookState.lastTry=Date.now();orderBookState.busy=false;paintOrderBook();
    }
    return;
   }
  }catch(err){backupFailure=err&&err.message?err.message:'Snapshot non raggiungibile';}
  if(serial!==orderBookState.serial)return;
  src=orderBookSource(coin);
  if(!src)src=await discoverOrderBookSource(coin,serial);
  if(serial!==orderBookState.serial||coin!==orderBookState.id)return;
  updateOrderBookAssetList();
  if(src)startOrderBookLive(true);
 }
 if(!src){
  orderBookState.error=backupFailure||
   'Nessuna coppia Spot verificata, oppure la verifica con la fonte è temporaneamente non raggiungibile.';
  orderBookState.data=null;orderBookState.busy=false;paintOrderBook();return;
 }
 if(serial!==orderBookState.serial)return;
 // Preserve existing dedicated ORE backup while the new 42-book feed starts.
 if(coin==='ore'){
  try{
   if(await loadOreBookSnapshot(serial,coin)){
    if(serial===orderBookState.serial){
     orderBookState.lastTry=Date.now();orderBookState.busy=false;paintOrderBook();
    }
    return;
   }
  }catch(err){backupFailure=err&&err.message?err.message:backupFailure;}
  if(serial!==orderBookState.serial)return;
 }
 let success=false,failure=backupFailure||'La fonte non risponde o blocca le richieste dal browser.';
 for(const url of src.urls){
  const controller=new AbortController();
  orderBookState.abort=controller;
  const timeout=setTimeout(()=>controller.abort(),8500);
  try{
   const response=await fetch(url,{cache:'no-store',signal:controller.signal,headers:{Accept:'application/json'}});
   if(!response.ok)throw Error('HTTP '+response.status);
   const data=await response.json();
   // Verified market formats are normalized without inventing price levels.
   const depth=decodeOrderBookDepth(data,src.format);
   if(!depth||!Array.isArray(depth.bids)||!Array.isArray(depth.asks))throw Error('Risposta book non valida');
   if(src.format==='lbank'){
    const marketTimestamp=Number(depth.timestamp||data.ts);
    if(Number.isFinite(marketTimestamp)&&marketTimestamp>0&&
       Math.abs(Date.now()-marketTimestamp)>180000)
      throw Error('Snapshot LBank non aggiornato');
   }
   const levels=rows=>rows.map(row=>[Number(row[0]),Number(row[1])]).filter(([p,q])=>Number.isFinite(p)&&Number.isFinite(q)&&p>0&&q>0).slice(0,50);
   const bids=levels(depth.bids).sort((a,b)=>b[0]-a[0]),asks=levels(depth.asks).sort((a,b)=>a[0]-b[0]);
   if(!bids.length||!asks.length||bids[0][0]>=asks[0][0])throw Error('Livelli bid/ask non validi');
   if(serial!==orderBookState.serial||coin!==orderBookState.id)return;
   orderBookState.data={bids,asks,unit:ASSET_BY_ID[coin].symbol.replace('-USD','')};
   orderBookState.updatedAt=Date.now();
   orderBookState.venue=src.venue;orderBookState.pair=src.pair;orderBookState.mode='snapshot';
   orderBookState.lastTrade=null;orderBookState.lastTradeAt=0;orderBookState.previousTrade=null;orderBookState.error=null;
   success=true;break;
  }catch(err){
   if(serial!==orderBookState.serial)return;
   failure=err&&err.name==='AbortError'?'Tempo di risposta scaduto.':'Ordini non disponibili ('+(err&&err.message?err.message:'errore di connessione')+').';
  }finally{
   clearTimeout(timeout);
   if(orderBookState.abort===controller)orderBookState.abort=null;
  }
 }
 if(serial===orderBookState.serial&&!success&&coin==='ore'&&(!orderBookState.data||Date.now()-orderBookState.updatedAt>90000)){
  try{success=await loadOreBookSnapshot(serial,coin);}catch(err){failure+=' · '+(err&&err.message?err.message:'backup non disponibile')+'.';}
 }
 if(serial===orderBookState.serial&&!success)orderBookState.error=failure;
 // Old direct books expire in 90s; verified ORE backup in 30m.
 const ttl=orderBookState.mode==='snapshot'?3*60*60*1000:90000;
 if(serial===orderBookState.serial&&orderBookState.data&&Date.now()-orderBookState.updatedAt>ttl)orderBookState.data=null;
 if(serial===orderBookState.serial)orderBookState.lastTry=Date.now();
 if(serial===orderBookState.serial){orderBookState.busy=false;paintOrderBook();}
}

// Crypto alerts are always managed from the upper-right bell, not a page.
const cryptoAutoBaselines=new Map();
// Each UPPER/LOWER price highlight expires 15 seconds after its own crossing.
const CRYPTO_PRICE_HIGHLIGHT_MS=15000;
const cryptoPriceBoundaryStates=new Map();
const cryptoAlertReached=new Map();
/* One Web Audio context for all feedback, unlocked from a real touch/click.
   iOS Safari can suspend or interrupt an older context after backgrounding. */
let vertexAudioContext=null;
let vertexAudioPrimed=false;
function unlockVertexAudio(userGesture=false){
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return null;
  if(!vertexAudioContext||vertexAudioContext.state==='closed'){
   vertexAudioContext=new Audio();
   vertexAudioPrimed=false;
  }
  const ctx=vertexAudioContext;
  if(ctx.state!=='running'&&typeof ctx.resume==='function'){
   const resumed=ctx.resume();
   if(resumed&&typeof resumed.catch==='function')resumed.catch(()=>{});
  }
  if(userGesture&&!vertexAudioPrimed){
   // A silent sound started on the user's gesture unlocks Safari's audio graph
   // without producing an audible click or requiring a sound file download.
   const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime;
   gain.gain.setValueAtTime(0,t);
   osc.connect(gain);gain.connect(ctx.destination);
   osc.start(t);osc.stop(t+.02);
   vertexAudioPrimed=true;
  }
  return ctx;
 }catch(_error){return null}
}
// The bell also returns to its usual color 15 seconds after the latest alert.
let cryptoAlertVisualDirection=null;
let cryptoAlertVisualAsset='';
let cryptoAlertVisualExpiresAt=0;
let cryptoAlertVisualTimer=null;
const cryptoAlertHistory=Array.isArray(load('cryptoAlertHistory',[]))?
 load('cryptoAlertHistory',[]).filter(x=>x&&typeof x.id==='string').slice(0,30):[];
function cryptoAlertKey(rule){
 return rule.id+'|'+rule.operator+'|'+Number(rule.value);
}
function alertState(rule){
 const value=quote(rule.id)?.value;
 if(!num(value)||value<=0)return 'Senza quotazione';
 const threshold=Number(rule.value);
 return (rule.operator==='above'?value>=threshold:value<=threshold)?
  'Soglia raggiunta':'In attesa';
}
function triggeredAlerts(){
 return state.alerts.filter(rule=>alertState(rule)==='Soglia raggiunta');
}
function updateCryptoAlertIndicator(){
 if(cryptoAlertVisualDirection&&Date.now()>=cryptoAlertVisualExpiresAt){
  cryptoAlertVisualDirection=null;
  cryptoAlertVisualAsset='';
  cryptoAlertVisualExpiresAt=0;
 }
 const bell=$('#notificationsButton'),dot=$('#notifDot');
 const count=triggeredAlerts().length;
 if(dot)dot.hidden=count===0&&!cryptoAlertVisualDirection;
 if(!bell)return;
 bell.classList.toggle('bell-audio-on',state.alertSound);
 bell.classList.toggle('bell-alert-upper',cryptoAlertVisualDirection==='above');
 bell.classList.toggle('bell-alert-lower',cryptoAlertVisualDirection==='below');
 bell.setAttribute('aria-pressed',String(state.alertSound));
 const status=state.alertSound?'Suono attivo':'Suono disattivato';
 const hint=state.alertSound?'Clicca per disattivare':'Clicca per attivare';
 const lastEvent=cryptoAlertVisualDirection?
  ' · '+(cryptoAlertVisualDirection==='above'?'UPPER raggiunto':'LOWER raggiunto')+
   (cryptoAlertVisualAsset?' · '+cryptoAlertVisualAsset:''):' ';
 const label='Campanella crypto · '+status+' · Monitoraggio '+ASSETS.filter(a=>a.group==='crypto').length+' crypto (±'+state.cryptoAutoPercent+'%)'+lastEvent+
  (count?' · '+count+' soglie raggiunte':'')+' · '+hint;
 bell.setAttribute('aria-label',label);
 bell.title=label;
}
// UPPER: rising chime; LOWER: falling chime. Preview does not change alerts.
function playCryptoAlertSound(direction='above',delay=0,preview=false){
 if(!state.alertSound&&!preview)return false;
 // Never queue old market alerts in a suspended context: Safari would replay
 // them all after the next tap. User-initiated previews may unlock the graph.
 if(!preview&&(!vertexAudioPrimed||!vertexAudioContext||
   vertexAudioContext.state!=='running'))return false;
 try{
  const ctx=unlockVertexAudio(preview);
  if(!ctx||ctx.state==='closed')return false;
  const notes=direction==='below'?[880,660,440]:
   direction==='enabled'?[660,880]:[660,880,1100];
  const startAt=ctx.currentTime+.025+delay;
  notes.forEach((frequency,i)=>{
   const start=startAt+i*.14,osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.type=direction==='below'?'triangle':'sine';
   osc.frequency.setValueAtTime(frequency,start);
   gain.gain.setValueAtTime(.0001,start);
   gain.gain.exponentialRampToValueAtTime(.105,start+.013);
   gain.gain.exponentialRampToValueAtTime(.0001,start+.19);
   osc.connect(gain);gain.connect(ctx.destination);
   osc.start(start);osc.stop(start+.20);
  });
  return true;
 }catch(_error){return false}
}
function cryptoBoundaryFor(id){
 if(ASSET_BY_ID[id]?.group!=='crypto')return null;
 const signal=cryptoPriceBoundaryStates.get(id);
 if(!signal)return null;
 if(Date.now()>=signal.expiresAt){
  cryptoPriceBoundaryStates.delete(id);
  return null;
 }
 return signal.direction;
}
/* Update only crypto prices with an active or just-expired threshold alert.
   Crypto streaming ticks must not walk hundreds of cards each time. */
const lastAlertPaintedIds=new Set();
function paintCryptoPriceHighlights(){
 const affected=new Set(lastAlertPaintedIds);
 for(const [id,signal] of cryptoPriceBoundaryStates){
  if(Date.now()<signal.expiresAt)affected.add(id);
  else cryptoPriceBoundaryStates.delete(id);
 }
 for(const id of affected){
  const boundary=cryptoBoundaryFor(id);
  if(boundary)lastAlertPaintedIds.add(id);
  else lastAlertPaintedIds.delete(id);
  const escaped=typeof CSS!=='undefined'&&CSS.escape?CSS.escape(id):id.replace(/[^a-z0-9_-]/gi,'');
  if(!escaped)continue;
  document.querySelectorAll('#pageContainer [data-asset="'+escaped+'"]').forEach(node=>{
   node.querySelectorAll('.asset-price,.mini-price,.tech-asset-value').forEach(price=>{
    price.classList.toggle('crypto-price-upper',boundary==='above');
    price.classList.toggle('crypto-price-lower',boundary==='below');
    // Every crypto in the Global list blinks only its price on a real crossing.
    if(node.closest('.crypto-market-panel')){
     price.classList.toggle('crypto-threshold-flash',ASSET_BY_ID[id]?.group==='crypto'&&!!boundary);
    }
   });
   if(node.matches('tr[data-asset]')){
    const cell=node.querySelector('td:nth-child(2)');
    if(cell){
     cell.classList.toggle('crypto-price-upper',boundary==='above');
     cell.classList.toggle('crypto-price-lower',boundary==='below');
    }
   }
  });
  const menu=document.querySelector('#searchMenu:not([hidden])');
  menu?.querySelectorAll('button[data-asset="'+escaped+'"]').forEach(node=>{
   const price=node.lastElementChild;
   if(!price)return;
   price.classList.toggle('crypto-price-upper',boundary==='above');
   price.classList.toggle('crypto-price-lower',boundary==='below');
  });
  if(state.dialogId===id){
   const price=document.querySelector('#dialogBody .dialog-stats strong');
   price?.classList.toggle('crypto-price-upper',boundary==='above');
   price?.classList.toggle('crypto-price-lower',boundary==='below');
  }
 }
 // The heatmap's dedicated renderer handles only the same affected IDs.
 window.VertexHeatmap?.paintAlertSignals?.(affected);
}
function evaluateCryptoAlerts(){
 const newHits=[];
 // Automatic thresholds are active for ALL cryptocurrencies listed in Vertex.
 // The first verified quote arms each instrument; a ±P% movement fires once
 // and resets that instrument's reference price. Never use the 24h percentage
 // or the prices in a static example as if they were real-time crossings.
 for(const asset of ASSETS){
  if(asset.group!=='crypto')continue;
  const id=asset.id,value=Number(quote(id)?.value);
  if(!Number.isFinite(value)||value<=0)continue;
  const baseline=cryptoAutoBaselines.get(id);
  if(!Number.isFinite(baseline)||baseline<=0){
   cryptoAutoBaselines.set(id,value);
   continue;
  }
  const percent=state.cryptoAutoPercent/100;
  if(value>=baseline*(1+percent)){
   newHits.push({rule:{id,operator:'above',value:baseline*(1+percent)},value,automatic:true});
   cryptoAutoBaselines.set(id,value);
  }else if(value<=baseline*(1-percent)){
   newHits.push({rule:{id,operator:'below',value:baseline*(1-percent)},value,automatic:true});
   cryptoAutoBaselines.set(id,value);
  }
 }
 const currentKeys=new Set(state.alerts.map(cryptoAlertKey));
 for(const key of cryptoAlertReached.keys())if(!currentKeys.has(key))cryptoAlertReached.delete(key);
 for(const rule of state.alerts){
  const value=quote(rule.id)?.value;
  if(!num(value)||value<=0)continue;
  const key=cryptoAlertKey(rule),hit=rule.operator==='above'?
   value>=Number(rule.value):value<=Number(rule.value);
  const prev=cryptoAlertReached.get(key);
  // Sound only on a new crossing, not every tick and not for initial snapshots.
  if(prev===false&&hit)newHits.push({rule,value});
  cryptoAlertReached.set(key,hit);
 }
 if(newHits.length){
  const expiresAt=Date.now()+CRYPTO_PRICE_HIGHLIGHT_MS;
  const newPriceColors=new Map();
  for(const {rule,value} of newHits){
   if(ASSET_BY_ID[rule.id]?.group==='crypto'){
    // When two rules for the same crypto trigger together, LOWER/red wins.
    if(newPriceColors.get(rule.id)!=='below')
     newPriceColors.set(rule.id,rule.operator);
   }
   cryptoAlertHistory.unshift({id:rule.id,operator:rule.operator,
    value:Number(rule.value),price:value,at:Date.now()});
  }
  for(const [id,direction] of newPriceColors){
   const signal={direction,expiresAt};
   cryptoPriceBoundaryStates.set(id,signal);
   window.setTimeout(()=>{
    // Do not erase a newer signal for the same crypto.
    if(cryptoPriceBoundaryStates.get(id)!==signal)return;
    if(Date.now()<signal.expiresAt)return;
    cryptoPriceBoundaryStates.delete(id);
    paintCryptoPriceHighlights();
   },CRYPTO_PRICE_HIGHLIGHT_MS+30);
  }
  cryptoAlertHistory.length=Math.min(30,cryptoAlertHistory.length);
  save('cryptoAlertHistory',cryptoAlertHistory);
  if(state.alertSound){
   // Play at most one of each direction per update; separate, not overlapping.
   const directions=[...new Set(newHits.map(({rule})=>rule.operator))];
   directions.forEach((direction,index)=>playCryptoAlertSound(direction,index*.54));
  }
  // Red takes priority if upper and lower thresholds are crossed in the same update.
  const visualHit=newHits.find(hit=>hit.rule.operator==='below')||newHits[0];
  cryptoAlertVisualDirection=visualHit.rule.operator;
  cryptoAlertVisualAsset=ASSET_BY_ID[visualHit.rule.id]?.name||visualHit.rule.id;
  cryptoAlertVisualExpiresAt=expiresAt;
  if(cryptoAlertVisualTimer!==null)window.clearTimeout(cryptoAlertVisualTimer);
  cryptoAlertVisualTimer=window.setTimeout(()=>{
   cryptoAlertVisualTimer=null;
   if(Date.now()<cryptoAlertVisualExpiresAt)return;
   cryptoAlertVisualDirection=null;
   cryptoAlertVisualAsset='';
   cryptoAlertVisualExpiresAt=0;
   updateCryptoAlertIndicator();
  },CRYPTO_PRICE_HIGHLIGHT_MS+30);
  const first=newHits[0];
  toast((newHits.length>1?newHits.length+' avvisi crypto: ':'Avviso crypto: ')+
   (ASSET_BY_ID[first.rule.id]?.name||first.rule.id)+' '+
   (first.rule.operator==='above'?'UPPER ↑':'LOWER ↓')+
   ' · '+formatValue(first.value,ASSET_BY_ID[first.rule.id]));
 }
 updateCryptoAlertIndicator();
 paintCryptoPriceHighlights();
}
function settingsPage(){
 const choices=[['light','☀','Chiaro','Grigio perla e azzurro tenue'],['dark','☾','Scuro','Blu ardesia riposante'],['ocean','◈','Oceano','Blu e turchese'],['emerald','❖','Smeraldo','Verde elegante'],['violet','✦','Viola','Viola moderno'],['sand','☼','Sabbia','Crema e terracotta'],['ice','❅','Ghiaccio','Bianco e azzurro ghiaccio'],['sunset','◒','Tramonto','Corallo e prugna'],['graphite','◆','Grafite','Grigio e oro'],['ruby','♦','Rubino','Bordeaux e rosa']];
 return secHeader('Impostazioni','Personalizza aspetto, icona e suoni della dashboard')+
 '<section class="content-card panel settings-preferences"><h3>Temi della dashboard</h3><p class="subnote">Scegli fra dieci stili. Il tema cambia subito in tutte le sezioni e la tua preferenza rimane salvata. <span class="theme-contrast-version">Light: testo nero morbido · Night: testo bianco morbido · v206</span></p>'+
 '<div class="settings-theme-options" role="group" aria-label="Scegli uno dei dieci temi">'+
 choices.map(([mode,icon,label,description])=>'<button type="button" data-theme-mode="'+mode+'" class="settings-theme-option'+(state.themeMode===mode?' is-selected':'')+'" aria-label="'+label+': '+description+'" aria-pressed="'+(state.themeMode===mode)+'"><span class="settings-theme-swatch theme-swatch-'+mode+'" aria-hidden="true"><span>'+icon+'</span></span><span class="settings-theme-caption"><strong>'+label+'</strong><small>'+description+'</small></span></button>').join('')+
 '</div>'+
 '<button type="button" data-theme-mode="auto" class="settings-auto-theme'+(state.themeMode==='auto'?' is-selected':'')+'" aria-pressed="'+(state.themeMode==='auto')+'"><span class="settings-choice-icon" aria-hidden="true">◐</span><span><strong>Automatico</strong><small>Segue il tema chiaro/scuro del dispositivo</small></span><span class="settings-auto-state">'+(state.themeMode==='auto'?'Attivo':'Seleziona')+'</span></button>'+
 '<div class="settings-volume settings-brightness">'+
 '<div class="settings-sound-row settings-adaptive-row"><div><h3>Luminosità adattiva</h3><p class="subnote">Giorno 07:00–18:00: luminosa · Sera 18:00–22:00: attenuata · Notte 22:00–07:00: più soffusa. Cambi graduali automatici, secondo l’ora del dispositivo.</p></div>'+
 '<button type="button" data-adaptive-brightness="1" class="settings-sound-toggle'+(state.adaptiveBrightness?' is-on':'')+'" role="switch" aria-checked="'+state.adaptiveBrightness+'" aria-label="Luminosità adattiva">'+(state.adaptiveBrightness?'Attiva':'Disattiva')+'</button></div>'+
 '<div class="settings-volume-heading"><label for="brightnessSlider">Luminosità della dashboard</label><output id="brightnessValue" for="brightnessSlider">'+brightnessOutput()+'</output></div>'+
 '<input type="range" id="brightnessSlider" min="0" max="100" step="1" value="'+effectiveBrightness()+'" style="--volume-progress:'+effectiveBrightness()+'%" aria-label="Luminosità della dashboard" '+(state.adaptiveBrightness?'disabled':'')+'>'+
 '<div class="settings-volume-scale"><span>0%</span><span>100%</span></div>'+
 '<p class="subnote">'+(state.adaptiveBrightness?'Luminosità adattiva attiva: la pagina cambia automaticamente tra giorno, sera e notte. Disattivala per riprendere il controllo manuale.':'Regola la luminosità della pagina, non quella fisica dello schermo. Al minimo resta leggibile per poterla aumentare di nuovo.')+'</p></div></section>'+

 '<section class="content-card panel settings-preferences settings-font-section" aria-label="Carattere della dashboard">'+
 '<h3>Caratteri dei testi e dei numeri</h3><p class="subnote">Tocca un font: lettere, numeri, prezzi e percentuali cambiano in tutta la dashboard.</p>'+
 '<div class="settings-font-grid" role="group" aria-label="Scegli il font dei testi">'+
 Object.entries(VERTEX_FONTS).map(([id,info])=>
  '<button type="button" data-font-style="'+id+'" class="settings-font-option font-preview-'+id+(state.fontStyle===id?' is-selected':'')+'" aria-pressed="'+(state.fontStyle===id)+'" aria-label="'+info.name+': '+info.description+'">'+
  '<span class="settings-font-option-head"><strong>'+info.name+'</strong><span class="settings-font-check" aria-hidden="true">'+(state.fontStyle===id?'✓':'')+'</span></span>'+
  '<span class="settings-font-demo" aria-hidden="true">Aa Bb Cc XYZ · 0123456789 · 123,45 €</span>'+
  '<small>'+info.description+'</small></button>').join('')+
 '</div><p class="subnote settings-font-footnote">Se un font non è disponibile offline, il sistema utilizza un carattere alternativo leggibile.</p></section>'+
 '<section class="content-card panel settings-preferences settings-app-icon-section">'+
 '<div class="settings-app-icon-heading"><div><h3>Icona app · Vertex</h3><p class="subnote">Personalizza il logo dell’app. Scegli lo stile da utilizzare per l’icona e per le nuove installazioni.</p></div>'+
 '<img class="settings-app-icon-current" src="'+vertexIconPath('192')+'" alt="Anteprima icona Vertex selezionata"></div>'+
 '<div class="settings-app-icon-grid" role="group" aria-label="Scegli icona dell’app Vertex">'+
 Object.entries(VERTEX_APP_ICONS).map(([id,info])=>
  '<button type="button" data-vertex-icon="'+id+'" class="settings-app-icon-option'+(selectedVertexIcon===id?' is-selected':'')+'" aria-pressed="'+(selectedVertexIcon===id)+'">'+
  '<img src="icons/vertex-'+id+'-192.png" alt="" loading="lazy"><span class="settings-app-icon-label"><strong>'+info.label+'</strong><small>'+info.description+'</small></span>'+
  '<span class="settings-app-icon-dot" aria-hidden="true"></span></button>').join('')+
 '</div><p class="settings-app-icon-note">La favicon cambia subito. Su Android, per aggiornare l’icona nella schermata Home, apri la pagina in Chrome e installa nuovamente l’app: le icone già installate non si aggiornano automaticamente.</p>'+
 '<button type="button" class="btn btn-small settings-app-icon-copy" data-copy-vertex-install="1">Copia link per installare questa icona in Chrome</button></section>'+
 '<section class="content-card panel settings-preferences"><div class="settings-sound-row"><div><h3>Suono al clic</h3><p class="subnote">Un breve suono quando premi i pulsanti. Puoi disattivarlo quando vuoi.</p></div>'+
 '<button type="button" data-sound-toggle="1" class="settings-sound-toggle'+(state.clickSound?' is-on':'')+'" role="switch" aria-checked="'+state.clickSound+'" aria-label="Suono al clic">'+(state.clickSound?'Attivo':'Disattivo')+'</button></div>'+
 '<div class="settings-audio-tests" role="group" aria-label="Prova il suono al clic"><button type="button" class="outline-button" data-test-click-sound="1">▶ Prova suono clic</button></div>'+
 '<div class="settings-volume"><div class="settings-volume-heading"><label for="clickVolumeSlider">Volume dei clic</label><output id="clickVolumeValue" for="clickVolumeSlider">'+state.clickVolume+'%</output></div>'+
 '<input type="range" id="clickVolumeSlider" min="0" max="100" step="1" value="'+state.clickVolume+'" style="--volume-progress:'+state.clickVolume+'%" aria-label="Volume del suono al clic">'+
 '<div class="settings-volume-scale"><span>0%</span><span>100%</span></div></div></section>';
}

/* Workspace: all main Vertex modules in one customizable, locally saved canvas.
   Keeps sources honest: opening a widget's full view uses the original feature. */
const WORKSPACE_WIDGETS=[
 {id:'summary',label:'Panoramica',about:'Copertura e sentiment dei mercati',page:'home',wide:false},
 {id:'global',label:'Mappa mondiale',about:'Regioni, orari e mercati geografici',page:'global',wide:true},
 {id:'markets',label:'Indici mondiali',about:'Quotazioni e variazioni',page:'markets',wide:true},
 {id:'crypto',label:'Criptovalute',about:'Prezzi crypto e feed verificati',page:'markets',wide:true},
 {id:'tech',label:'Settore Tech',about:'Indici ed ETF tecnologici',page:'markets',wide:false},
 {id:'bigtech',label:'Big Tech',about:'Principali società tecnologiche',page:'markets',wide:false},
 {id:'forex',label:'Forex',about:'Cambi valutari',page:'markets',wide:false},
 {id:'commodities',label:'Materie prime',about:'Oro, petrolio e altri mercati',page:'markets',wide:false},
 {id:'charts',label:'Grafici a candele',about:'Apri EMA, RSI, Stoch RSI e MACD',page:'markets',wide:true},
 {id:'watchlist',label:'Watchlist',about:'Strumenti preferiti',page:'watchlist',wide:false},
 {id:'portfolio',label:'Portfolio',about:'Posizioni e risultato stimato',page:'portfolio',wide:false},
 {id:'analytics',label:'Analytics',about:'Andamento e ampiezza dei mercati',page:'analytics',wide:false},
 {id:'orderbook',label:'Order Book',about:'Livelli BID e ASK reali',page:'orderbook',wide:true},
 {id:'etf',label:'ETF / ETP',about:'Strumenti quotati sulle criptovalute',page:'etf',wide:false},
 {id:'news',label:'News SEC',about:'Ultimi aggiornamenti ufficiali',page:'news',wide:false},
 {id:'settings',label:'Impostazioni rapide',about:'Temi, font e personalizzazione',page:'settings',wide:false}
];
const WORKSPACE_BY_ID=Object.fromEntries(WORKSPACE_WIDGETS.map(w=>[w.id,w]));
const WORKSPACE_DEFAULT_ORDER=WORKSPACE_WIDGETS.map(w=>w.id);
function workspaceReadLayout(){
 const raw=load('workspaceLayout',null),valid=items=>Array.isArray(items)?
  [...new Set(items.filter(id=>typeof id==='string'&&Object.hasOwn(WORKSPACE_BY_ID,id)))]:[];
 const order=[...valid(raw?.order),...WORKSPACE_DEFAULT_ORDER.filter(id=>!valid(raw?.order).includes(id))];
 return {order,hidden:valid(raw?.hidden),wide:raw&&Array.isArray(raw.wide)?
   valid(raw.wide):WORKSPACE_WIDGETS.filter(w=>w.wide).map(w=>w.id)};
}
let workspaceLayout=workspaceReadLayout();
let workspaceEditMode=false;
let workspaceBookCoin=orderBookState.id;
let workspaceBookSearch='';
function workspaceShown(id){return !workspaceLayout.hidden.includes(id)}
function orderBookViewActive(){return state.page==='orderbook'||(state.page==='workspace'&&workspaceShown('orderbook'))}
function workspaceSave(){save('workspaceLayout',workspaceLayout)}
function workspaceChange(action,id){
 if(action==='edit'){workspaceEditMode=!workspaceEditMode;render();return}
 if(action==='reset'){
  workspaceLayout={order:[...WORKSPACE_DEFAULT_ORDER],hidden:[],
   wide:WORKSPACE_WIDGETS.filter(w=>w.wide).map(w=>w.id)};
  workspaceEditMode=false;workspaceSave();render();toast('Workspace ripristinato.');return;
 }
 if(!Object.hasOwn(WORKSPACE_BY_ID,id))return;
 const order=workspaceLayout.order;
 if(action==='toggle'){
  workspaceLayout.hidden=workspaceShown(id)?[...workspaceLayout.hidden,id]:
   workspaceLayout.hidden.filter(x=>x!==id);
 }else if(action==='size'){
  workspaceLayout.wide=workspaceLayout.wide.includes(id)?
   workspaceLayout.wide.filter(x=>x!==id):[...workspaceLayout.wide,id];
 }else if(action==='up'||action==='down'){
  const visible=order.filter(workspaceShown),at=visible.indexOf(id),next=at+(action==='up'?-1:1);
  if(at<0||next<0||next>=visible.length)return;
  const i=order.indexOf(id),j=order.indexOf(visible[next]);
  [order[i],order[j]]=[order[j],order[i]];
 }else return;
 if(state.page==='workspace'&&!workspaceShown('orderbook')){stopOrderBookLive();cancelOrderBookFetch()}
 workspaceSave();render();
}
function workspaceAssets(ids){return '<div class="ws-asset-grid">'+ids.filter(id=>ASSET_BY_ID[id]).map(indexCard).join('')+'</div>'}
function workspaceOrderBookChoices(){
 const term=workspaceBookSearch.trim().toLowerCase();
 const matches=ORDER_BOOK_COINS.filter(a=>(a.name+' '+a.short+' '+a.symbol).toLowerCase().includes(term));
 if(!matches.length)return '<p class="ws-empty">Nessuna criptovaluta trovata.</p>';
 return matches.map(a=>{
  const selected=a.id===workspaceBookCoin,book=cryptoBookEntry(a.id),src=orderBookSource(a.id);
  const hasData=selected&&!!orderBookState.data&&Date.now()-orderBookState.updatedAt<
  (orderBookState.mode==='snapshot'?3*60*60*1000:90000);
  const live=selected&&(orderBookIsStreaming()||orderBookIsFastPolling());
  return '<button type="button" class="ws-book-choice'+(selected?' is-selected':'')+
   '" data-ws-book="'+esc(a.id)+'" aria-pressed="'+selected+'">'+
   '<span class="ws-book-choice-logo">'+assetLogo(a)+'</span>'+
   '<span class="ws-book-choice-info"><strong>'+esc(a.short||a.name)+'</strong>'+
   '<small>'+esc(a.symbol.replace('-USD',''))+' · '+esc(book?.venue||src?.venue||'Nessuna fonte')+'</small></span>'+
   '<span class="ws-book-choice-indicator'+(book||hasData?' has-book':'')+'" title="'+(live?'Feed attivo':book||hasData?'Book presente':'Book in attesa')+'">'+(book||hasData?'●':'○')+'</span></button>';
 }).join('');
}
function workspaceOrderBookLevels(){
 const coin=ASSET_BY_ID[workspaceBookCoin]||ORDER_BOOK_COINS[0],snapshot=cryptoBookEntry(coin.id);
 const elapsed=Date.now()-orderBookState.updatedAt;
 const current=coin.id===orderBookState.id&&!!orderBookState.data&&elapsed>=0&&
  elapsed<=(orderBookState.mode==='snapshot'?3*60*60*1000:90000);
 const book=current?{bids:orderBookState.data.bids,asks:orderBookState.data.asks,
  venue:orderBookState.venue,pair:orderBookState.pair,time:orderBookState.updatedAt}:snapshot;
 const src=orderBookSource(coin.id),venue=book?.venue||src?.venue||'Fonte non verificata';
 const pair=book?.pair||src?.pair||'Coppia non verificata';
 const quoteCurrency=pair.includes('/')?pair.split('/')[1]:'—';
 const live=coin.id===orderBookState.id&&orderBookIsStreaming();
 const poll=coin.id===orderBookState.id&&orderBookIsFastPolling();
 const status=live?'● LIVE · WebSocket':
  poll?'● AGGIORNAMENTO RAPIDO · REST ogni ~3 s':
  current&&orderBookState.mode!=='snapshot'?'⚠ Aggiornamento interrotto · ultimi livelli ricevuti':
  book?'Snapshot verificato · non in streaming':
  orderBookState.busy?'Caricamento dei livelli BID/ASK…':'Book non disponibile: dati verificati assenti';
 const side=(rows,bid)=>'<div class="ws-book-side '+(bid?'ws-book-bid':'ws-book-ask')+'">'+
  '<strong>'+(bid?'BID · Acquisti':'ASK · Vendite')+'</strong>'+
  '<div class="ws-book-headers"><span>Prezzo</span><span>Quantità</span><span>Totale ('+esc(quoteCurrency)+')</span></div>'+
  rows.slice(0,10).map(([price,qty])=>'<div class="ws-book-row"><span>'+orderBookNumber(price,true)+'</span>'+
   '<span>'+orderBookNumber(qty)+'</span><span>'+orderBookNumber(price*qty)+'</span></div>').join('')+'</div>';
 const time=book?.time?' · '+esc(localeDate(book.time,{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'})):'';
 return '<div class="ws-book-active-head">'+assetLogo(coin)+'<div><strong>'+esc(coin.name)+
  '</strong><small>'+esc(venue+' · '+pair)+'</small></div></div>'+

  '<p class="ws-subnote ws-book-status" role="status">'+esc(status)+time+'</p>'+
  (book&&Array.isArray(book.bids)&&Array.isArray(book.asks)?
   '<div class="ws-book-grid">'+side(book.asks,false)+side(book.bids,true)+'</div>':
   '<p class="ws-empty">Livelli BID/ASK non disponibili. Apri l’Order Book completo per riprovare.</p>');
}
function workspaceWidgetBody(id){
 if(id==='summary'){
  const s=countMarketMood();
  return '<div class="ws-kpis">'+
   overviewCard('Prezzi disponibili',dataCount()+'/'+ASSETS.length,'Fonti verificate')+
   overviewCard('In rialzo',String(s.up),'Variazioni disponibili','color-up')+
   overviewCard('In ribasso',String(s.down),'Ultimo periodo','color-down')+
   overviewCard('Preferiti',String(state.watch.length),'Nella watchlist')+'</div>'+
   marketStatusStrip();
 }
 if(id==='global')return '<div class="ws-map-layout">'+mapPanel()+regionList()+'</div>';
 if(id==='markets')return workspaceAssets(ASSETS.filter(a=>a.group==='markets').map(a=>a.id));
 if(id==='crypto')return '<p class="ws-subnote">'+ASSETS.filter(a=>a.group==='crypto').length+
  ' criptovalute nel terminale · storico OHLC dalla fonte verificata quando disponibile; apertura del grafico completo con un tocco.</p>'+
  workspaceAssets(ASSETS.filter(a=>a.group==='crypto').map(a=>a.id));
 if(id==='tech')return workspaceAssets(TECH_IDS);
 if(id==='bigtech')return workspaceAssets(BIGTECH_IDS);
 if(id==='forex')return workspaceAssets(ASSETS.filter(a=>a.group==='forex').map(a=>a.id));
 if(id==='commodities')return workspaceAssets(ASSETS.filter(a=>a.group==='commodities').map(a=>a.id));
 if(id==='charts'){
  const picks=['btc','eth','sol','sp500','nvda','eurusd'].map(id=>ASSET_BY_ID[id]).filter(Boolean);
  return '<p class="ws-subnote">Anteprime solo da candele OHLC verificabili. Tocca un grafico per indicatori e storico.</p>'+
   '<div class="ws-chart-grid">'+picks.map(marketChartCard).join('')+'</div>';
 }
 if(id==='watchlist'){
  const rows=state.watch.map(id=>ASSET_BY_ID[id]).filter(Boolean);
  return '<p class="ws-subnote">'+rows.length+' strumenti salvati su questo dispositivo.</p>'+
   (rows.length?tableForAssets(rows,'Nessun preferito'):'<p class="ws-empty">Nessun preferito: apri un grafico e aggiungilo alla Watchlist.</p>');
 }
 if(id==='portfolio'){
  const p=portfolioTotals();
  const holdings=state.holdings.map(portfolioRow).filter(r=>r.valid).slice(0,8);
  return '<div class="ws-kpis">'+
   overviewCard('Valore',p.priced?portfolioUsd(p.value):'—',p.priced+' valutate')+
   overviewCard('Investito',p.costed?portfolioUsd(p.invested):'—',p.costed+' con costo')+
   overviewCard('P/L stimato',p.pnlCount?portfolioUsd(p.pnl):'—',p.pnlCount+' posizioni',p.pnlCount?trendClass(p.pnl):'')+
   overviewCard('Posizioni',String(p.count),'Memorizzate nel browser')+'</div>'+
   (holdings.length?'<div class="ws-holding-list">'+holdings.map(r=>'<div class="ws-holding">'+
    '<span>'+esc(r.a?.short||r.h.id)+' · '+portfolioQuantity(r.qty)+'</span>'+
    '<strong class="'+(r.pnl!==null?trendClass(r.pnl):'')+'">'+portfolioUsd(r.value)+'</strong></div>').join('')+'</div>':
    '<p class="ws-empty">Non hai ancora aggiunto posizioni. Apri Portfolio per inserirle.</p>');
 }
 if(id==='analytics'){
  const s=countMarketMood(),n=s.up+s.down;
  return '<div class="ws-kpis">'+overviewCard('Rialzi',String(s.up),'Variazioni positive','color-up')+
   overviewCard('Ribassi',String(s.down),'Variazioni negative','color-down')+
   overviewCard('Invariati',String(s.flat),'Variazione 0%')+
   overviewCard('Copertura',s.total+'/'+ASSETS.length,'Strumenti disponibili')+'</div>'+
   '<div class="ws-region-bars">'+REGIONS.map(r=>'<div class="ws-region-row"><span>'+esc(r.italian)+'</span>'+
    '<div class="bar-track"><div class="bar-fill'+(meanRegion(r)<0?' down':'')+
    '" style="width:'+(num(meanRegion(r))?Math.min(100,Math.abs(meanRegion(r))*20+3):0)+'%"></div></div>'+
    '<strong class="'+trendClass(meanRegion(r))+'">'+pct(meanRegion(r))+'</strong></div>').join('')+'</div>';
 }
 if(id==='orderbook')return '<div class="ws-book-layout">'+
  '<div class="ws-book-picker">'+
  '<div class="ws-book-picker-topbar">'+
  '<div class="ws-book-picker-heading"><strong>Tutte le criptovalute</strong><span>'+ORDER_BOOK_COINS.length+' asset</span></div>'+
  '<label class="ws-book-search-label" for="workspaceBookSearch">Cerca crypto</label>'+
  '<input type="search" id="workspaceBookSearch" class="ws-book-search" autocomplete="off" '+
  'placeholder="Nome o simbolo..." value="'+esc(workspaceBookSearch)+'"></div>'+
  '<div class="ws-book-scrollbar">'+
  '<button type="button" class="ws-book-scroll-control" data-ws-book-scroll="prev" aria-label="Scorri criptovalute verso sinistra" title="Scorri a sinistra">‹</button>'+
  '<div class="ws-book-choice-list" id="workspaceBookChoiceList" role="group" tabindex="0" '+
  'aria-label="Criptovalute scorrevoli in orizzontale">'+workspaceOrderBookChoices()+'</div>'+
  '<button type="button" class="ws-book-scroll-control" data-ws-book-scroll="next" aria-label="Scorri criptovalute verso destra" title="Scorri a destra">›</button></div>'+
  '<p class="ws-book-scroll-hint">Scorri lateralmente per vedere tutte le crypto, poi seleziona quella da analizzare.</p>'+
  '</div><div class="ws-book-detail" id="workspaceBookDetail">'+workspaceOrderBookLevels()+'</div></div>';
 if(id==='etf')return '<div class="ws-etf-grid">'+CRYPTO_ETF_PRIMARY.map(product=>{
  const a=ASSET_BY_ID[product.crypto];
  return '<article class="ws-etf-item"><strong>'+esc(product.ticker)+'</strong>'+
   '<span>'+esc(product.name)+'</span><small>'+esc(product.kind+' · '+product.issuer)+'</small>'+
   '<div class="ws-etf-share" data-etf-quote-id="'+esc(product.quoteId)+'">'+cryptoEtfQuoteMarkup(product)+'</div>'+
   '<p>Crypto sottostante: '+(a?assetValue(a):'—')+' (non prezzo della quota)</p>'+
   '<a href="'+esc(product.url)+'" target="_blank" rel="noopener noreferrer">Scheda ufficiale ↗</a></article>';
 }).join('')+'</div>';
 if(id==='news'){
  const items=secNewsState.items.filter(x=>secNewsSafeLink(x.url)).slice(0,4);
  return (secNewsState.error?'<p class="ws-subnote">'+esc(secNewsState.error)+'</p>':'')+
   (items?items.length?'<div class="ws-news-list">'+secNewsCards(items)+'</div>':
     '<p class="ws-empty">Caricamento notizie ufficiali SEC…</p>':'');
 }
 if(id==='settings')return '<div class="ws-settings"><p class="ws-subnote">Tema: <strong>'+
   esc(THEME_NAMES[state.theme]||state.theme)+'</strong> · Font: <strong>'+
   esc(VERTEX_FONTS[state.fontStyle]?.name||'Inter')+'</strong></p>'+
   '<div class="ws-quick-options" role="group" aria-label="Seleziona tema">'+
   Object.entries(THEME_NAMES).map(([key,name])=>'<button type="button" class="ws-chip'+
    (state.themeMode===key?' is-selected':'')+'" data-theme-mode="'+key+'" aria-pressed="'+
    (state.themeMode===key)+'">'+esc(name)+'</button>').join('')+'</div>'+
   '<div class="ws-quick-options" role="group" aria-label="Seleziona font">'+
   Object.entries(VERTEX_FONTS).map(([key,item])=>'<button type="button" class="ws-chip'+
    (state.fontStyle===key?' is-selected':'')+'" data-font-style="'+key+'" aria-pressed="'+
    (state.fontStyle===key)+'">'+esc(item.name)+'</button>').join('')+'</div></div>';
 return '<p class="ws-empty">Modulo non disponibile.</p>';
}
function workspacePage(){
 const visible=workspaceLayout.order.filter(workspaceShown);
 const renderWidget=id=>{
  const w=WORKSPACE_BY_ID[id],wide=workspaceLayout.wide.includes(id),position=visible.indexOf(id);
  return '<section class="ws-widget panel'+(wide?' ws-wide':'')+'" data-workspace-widget="'+id+'" aria-label="'+esc(w.label)+'">'+
   '<div class="ws-widget-header"><div><h3>'+esc(w.label)+'</h3><p>'+esc(w.about)+'</p></div>'+
   '<div class="ws-widget-actions">'+(workspaceEditMode?
    '<button type="button" data-ws-action="up" data-ws-id="'+id+'" aria-label="Sposta '+esc(w.label)+' sopra"'+
    (position===0?' disabled':'')+' title="Sposta sopra">↑</button>'+
    '<button type="button" data-ws-action="down" data-ws-id="'+id+'" aria-label="Sposta '+esc(w.label)+' sotto"'+
    (position===visible.length-1?' disabled':'')+' title="Sposta sotto">↓</button>'+
    '<button type="button" data-ws-action="size" data-ws-id="'+id+'" aria-label="'+(wide?'Riduci':'Allarga')+' '+esc(w.label)+'" title="'+(wide?'Riduci':'Allarga')+'">'+(wide?'↘':'⤢')+'</button>'+
    '<button type="button" data-ws-action="toggle" data-ws-id="'+id+'" aria-label="Nascondi '+esc(w.label)+'" title="Nascondi">×</button>':'')+
   '<button type="button" class="ws-open" data-page="'+w.page+'"'+
    (w.page==='markets'?' data-category="'+
      (['crypto','tech','bigtech','forex','commodities'].includes(id)?id:id==='markets'?'markets':'all')+'"':'')+
    ' aria-label="Apri la sezione '+esc(w.label)+'">Apri ↗</button></div></div>'+
   '<div class="ws-widget-content" data-ws-content="'+id+'">'+workspaceWidgetBody(id)+'</div></section>';
 };
 return secHeader('Workspace','La tua postazione modulare, con tutte le aree di Vertex in un unico posto')+
 '<section class="ws-shell"><div class="ws-toolbar"><div class="ws-toolbar-copy"><strong>'+visible.length+
 '/'+WORKSPACE_WIDGETS.length+' moduli visibili</strong><span>Trascorri e consulta i dati. Personalizza ordine, dimensione e visibilità.</span></div>'+
 '<div class="ws-toolbar-buttons"><button type="button" class="btn btn-small" data-ws-action="edit" aria-expanded="'+
  workspaceEditMode+'">'+(workspaceEditMode?'✓ Fine modifica':'⚙ Personalizza')+'</button>'+
 '<button type="button" class="outline-button" data-ws-action="reset">Ripristina layout</button></div></div>'+
 (workspaceEditMode?'<div class="ws-catalog panel"><h3>Mostra o nascondi moduli</h3>'+
  '<div class="ws-catalog-list">'+WORKSPACE_WIDGETS.map(w=>'<button type="button" data-ws-action="toggle" data-ws-id="'+w.id+
   '" class="ws-chip'+(workspaceShown(w.id)?' is-selected':'')+'" aria-pressed="'+workspaceShown(w.id)+'">'+
   (workspaceShown(w.id)?'✓ ':'+ ')+esc(w.label)+'</button>').join('')+'</div>'+
  '<p>Usa ↑ e ↓ per cambiare l’ordine; ⤢ per allargare; × per nascondere. Le modifiche si salvano automaticamente su questo dispositivo.</p></div>':'')+
 (visible.length?'<div class="ws-grid" id="workspaceGrid">'+visible.map(renderWidget).join('')+'</div>':
  '<div class="ws-empty-workspace panel"><p>Nessun modulo visibile.</p>'+
  '<button type="button" class="btn btn-primary" data-ws-action="reset">Ripristina tutti i moduli</button></div>')+
 feedStatus()+'</section>';
}

window.__vertexPriceBoardBackend=Object.freeze({assets:ASSETS,getQuote:quote,formatValue,getStatus:instrumentQuoteStatus,pct,getAlertBoundary:cryptoBoundaryFor});
const PAGE_RENDERERS={home:homePage,global:globalPage,marketforce:marketForcePage,markets:marketsPage,watchlist:watchlistPage,portfolio:portfolioPage,wallet:()=>{window.VertexWalletRewards?.configure({assets:ASSETS.filter(a=>a.group==='crypto'),quote:portfolioScenarioMarketQuote});return window.VertexWalletRewards?.page()||'<section class="panel">Wallet non disponibile.</section>'},news:newsPage,analytics:analyticsPage,orderbook:orderBookPage,workspace:workspacePage,etf:etfPage,priceboard:()=>window.VertexPriceBoard?.page()||'<section class="panel">Display non disponibile.</section>',settings:settingsPage};
function updateNav(){
 $$('.side-link[data-page]').forEach(b=>{const sel=b.dataset.page===state.page;b.classList.toggle('active',sel);if(sel)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 updateCryptoAlertIndicator();
}
function render(){
 applyFontStyle(); // Preserve the selected font after every page redraw.
 // The Rome clock precedes the two fixed rightmost controls on every page.
 // Re-append the pair together after any responsive/page-specific redraw.
 const bell=$('#notificationsButton'),profile=$('#profileButton');
 const actions=$('.top-actions'),quickActions=$('#headerQuickActions');
 const clock=actions?.querySelector('.live-clock');
 document.body.classList.toggle('page-global',state.page==='global');
 if(actions&&bell&&profile&&quickActions){
  if(clock)actions.appendChild(clock);
  quickActions.appendChild(bell);
  quickActions.appendChild(profile);
  actions.appendChild(quickActions);
 }
 const page=SECTIONS[state.page]||SECTIONS.global;
 $('#pageTitle').textContent=page[0];$('#pageSubtitle').textContent=page[1];
 // Render the actual page BEFORE fetching market data. An external feed must never
 // leave the entire application trapped on the initial loading placeholder.
 const main=$('#pageContainer');
 try { main.innerHTML=PAGE_RENDERERS[state.page](); }
 catch(err){
  console.error('Vertex page render failed:',err);
  main.innerHTML='<section class="panel" style="padding:24px"><h2>Impossibile mostrare questa sezione</h2><p>Riprova a ricaricare la pagina. I servizi dati sono indipendenti dalla dashboard.</p></section>';
 }
 if(state.page==='priceboard')window.VertexPriceBoard?.paint();
 if(state.page==='wallet')window.VertexWalletRewards?.activate();
 if(state.page==='portfolio'){patchPortfolioScenario();void loadPortfolioScenarioHistory();}
 if(state.page==='markets')window.VertexHeatmap?.activate();
 if(['markets','workspace'].includes(state.page))
  requestAnimationFrame(observeMarketCryptoHistoryPreviews);
 else{
  marketCryptoHistoryObserver?.disconnect();
  marketCryptoHistoryObserver=null;
 }
 // Start each visible force circle at zero, then animate the verified percentage.
 if(state.page==='global'||state.page==='marketforce')
  requestAnimationFrame(()=>requestAnimationFrame(()=>patchMarketForce()));
 // Rows are re-created during navigation; apply the saved font to fresh quotes.
 syncVertexPriceTypography(main);
 const globalCapHeader=$('#globalCryptoCaps');
 if(globalCapHeader){
  globalCapHeader.hidden=state.page!=='global';
  if(state.page==='global'){
   // Never allow optional charts or remote APIs to interrupt the main interface.
   try{paintGlobalCryptoCaps()}catch(err){console.error('Cap pills:',err)}
   try{refreshGlobalCryptoCaps()}catch(err){console.error('Cap refresh:',err)}
   try{loadGlobalCapArchivedPills()}catch(err){console.error('Cap archive:',err)}
   try{if(typeof updateExtraGlobalPillData==='function')updateExtraGlobalPillData()}catch(err){console.error('Special pill data:',err)}
   try{if(typeof loadExtraGlobalCharts==='function')loadExtraGlobalCharts()}catch(err){console.error('Special charts:',err)}
  }
 }
 const hideSearch=['global','marketforce','portfolio','wallet','settings','analytics','orderbook','workspace','etf','news'].includes(state.page);
 const searchWrap=$('.search-wrap');
 if(searchWrap)searchWrap.hidden=hideSearch;
 if(hideSearch){
  const searchMenu=$('#searchMenu');
  if(searchMenu)searchMenu.hidden=true;
  const searchInput=$('#searchInput');
  if(searchInput)searchInput.setAttribute('aria-expanded','false');
 }
 try{paintGlobalCapChart()}catch(err){console.error('Cap chart:',err)}
  updateNav();
 paintCryptoPriceHighlights();
 if(state.page==='etf'){loadCryptoCapData();loadCryptoEtfHistory();}
 if(state.page==='news')void loadNewsCalendar();
 if(state.page==='global'||(state.page==='workspace'&&workspaceShown('global'))){
  if(!state.land)loadWorldShape();
  updateWorldSunlight(true);
 }
 if(state.page==='workspace'&&workspaceShown('news')&&!secNewsState.loaded&&!secNewsState.loading)loadSecNews();
 if(orderBookViewActive()){
  refreshOrderBook();
  startOrderBookLive();
 }
}
function navigate(page){
 if(!SECTIONS[page])page='global';
 if(page!=='priceboard')window.VertexPriceBoard?.closeFullscreen();
 if(orderBookViewActive()&&page!=='orderbook'&&!(page==='workspace'&&workspaceShown('orderbook'))){stopOrderBookLive();cancelOrderBookFetch()}
 state.page=page;
 if(location.hash!=='#'+page)history.replaceState(null,'','#'+page);
 $('#sidebar').classList.remove('open');
 render();
 window.scrollTo({top:0,behavior:'auto'});
}
function adaptiveBrightnessPhase(now=new Date()){
 const minute=now.getHours()*60+now.getMinutes();
 return minute>=7*60&&minute<18*60?'Giorno':minute>=18*60&&minute<22*60?'Sera':'Notte';
}
function adaptiveBrightnessLevel(now=new Date()){
 // Browser-local clock, never the camera or light sensor; three clear brightness zones.
 // Blend around the transitions so brightness never jumps suddenly at 07, 18 or 22.
 const minute=now.getHours()*60+now.getMinutes();
 const blend=(value,from,to)=>{const t=Math.max(0,Math.min(1,value));return Math.round(from+(to-from)*t*t*(3-2*t));};
 if(minute<6*60+30)return 62;                        // Notte (00:00-06:30)
 if(minute<7*60+30)return blend((minute-390)/60,62,100); // Alba: 06:30-07:30
 if(minute<17*60+30)return 100;                      // Giorno pieno
 if(minute<18*60+30)return blend((minute-1050)/60,100,82); // Tramonto: 17:30-18:30
 if(minute<21*60+30)return 82;                       // Sera
 if(minute<22*60+30)return blend((minute-1290)/60,82,62); // Sera -> notte
 return 62;                                          // Notte (22:30-24:00)
}
function effectiveBrightness(){
 return state.adaptiveBrightness?adaptiveBrightnessLevel():state.brightness;
}
function brightnessOutput(){
 return effectiveBrightness()+'%'+(state.adaptiveBrightness?' · '+adaptiveBrightnessPhase():'');
}
function applyBrightness(){
 // Dims only the dashboard overlay; the physical device brightness is unchanged.
 const level=effectiveBrightness();
 document.documentElement.style.setProperty('--dashboard-dim-opacity',String((1-level/100)*0.82));
 const slider=$('#brightnessSlider'),output=$('#brightnessValue');
 if(slider){
  slider.value=String(level);
  slider.disabled=state.adaptiveBrightness;
  slider.style.setProperty('--volume-progress',level+'%');
 }
 if(output)output.textContent=brightnessOutput();
}
function applyTheme(){
 state.theme=resolvedTheme(state.themeMode);
 for(const theme of Object.keys(THEME_NAMES))document.body.classList.toggle('theme-'+theme,state.theme===theme);
 // Consistent on every screen: inline text-color tokens win over obsolete
 // component palettes. Remove overrides on all other eight themes.
 document.documentElement.dataset.vertexActiveTheme=state.theme;
 const accessibleText=state.theme==='dark'?'#e9edf0':
  state.theme==='light'?'#1f2427':null;
 const secondaryText=state.theme==='dark'?'#b4c1c7':
  state.theme==='light'?'#515b60':null;
 if(accessibleText){
  document.body.style.setProperty('--text',accessibleText);
  document.body.style.setProperty('--muted',secondaryText);
  document.body.style.color=accessibleText;
 }else{
  document.body.style.removeProperty('--text');
  document.body.style.removeProperty('--muted');
  document.body.style.removeProperty('color');
 }
 if(state.adaptiveBrightness)applyBrightness();
 document.querySelectorAll('.sidebar-theme-button[data-fixed-theme]').forEach(button=>{
  const selected=state.theme===button.dataset.fixedTheme;
  button.classList.toggle('is-selected',selected);
  button.setAttribute('aria-pressed',String(selected));
 });
}
const VERTEX_FONT_FAMILIES=Object.freeze({
 inter:'"Inter",Arial,sans-serif',
 roboto:'"Roboto",Arial,sans-serif',
 poppins:'"Poppins",Arial,sans-serif',
 montserrat:'"Montserrat",Arial,sans-serif',
 lora:'"Lora",Georgia,serif',
 nunito:'"Nunito Sans",Arial,sans-serif'
});
const VERTEX_PRICE_FONT_SELECTOR=[
 '.watchlist-data-table .watchlist-price-cell',
 '.watchlist-data-table .watchlist-change-cell',
 '.watchlist-data-table .watchlist-price-number',
 '.watchlist-data-table .watchlist-change-number',
 '.asset-price','.asset-change','.mini-price','.mini-change',
 '.tech-asset-value','.tech-asset-change',
 '.quote-price','.market-chart-values','.region-change',
 '[data-portfolio-price]','[data-portfolio-value]','#dialogPrice'
].join(',');
function syncVertexPriceTypography(root=document){
 if(!root?.querySelectorAll)return;
 const font=Object.hasOwn(VERTEX_FONT_FAMILIES,state.fontStyle)?state.fontStyle:'inter';
 const family=VERTEX_FONT_FAMILIES[font];
 // Keep the visible Watchlist (including Workspace) in sync with Settings.
 root.querySelectorAll('.watchlist-data-table').forEach(table=>{
  table.dataset.watchlistFont=font;
 });
 root.querySelectorAll(VERTEX_PRICE_FONT_SELECTOR).forEach(node=>{
  // Explicitly style the numbers, not only the label or their parent table.
  node.style.setProperty('font-family',family,'important');
  // The number glyphs use the selected 600-weight face, just like the Settings sample.
  if(node.classList.contains('watchlist-price-number')||node.classList.contains('watchlist-change-number'))
   node.style.setProperty('font-weight','600','important');
  node.style.setProperty('font-variant-numeric','normal','important');
  node.style.setProperty('font-feature-settings','normal','important');
 });
}
function applyFontStyle(){
 const font=Object.hasOwn(VERTEX_FONT_FAMILIES,state.fontStyle)?
  state.fontStyle:'inter';
 const family=VERTEX_FONT_FAMILIES[font];
 // Apply the chosen family explicitly, not only via a CSS custom property:
 // page transitions, dialog overlays and embedded browsers keep the same font.
 document.documentElement.dataset.vertexFont=font;
 document.documentElement.style.setProperty('--vertex-font',family);
 document.documentElement.style.fontFamily=family;
 if(document.body){
  document.body.dataset.vertexFont=font;
  document.body.style.fontFamily=family;
 }
 syncVertexPriceTypography();
}
function vertexCanvasFont(size=11,weight='normal'){
 const family=VERTEX_FONT_FAMILIES[state.fontStyle]||VERTEX_FONT_FAMILIES.inter;
 return weight+' '+size+'px '+family;
}
function setFontStyle(id){
 if(!Object.hasOwn(VERTEX_FONTS,id))return;
 state.fontStyle=id;
 applyFontStyle();
 save('fontStyle',id);
 document.querySelectorAll('[data-font-style]').forEach(button=>{
  const selected=button.dataset.fontStyle===id;
  button.classList.toggle('is-selected',selected);
  button.setAttribute('aria-pressed',String(selected));
  const check=button.querySelector('.settings-font-check');
  if(check)check.textContent=selected?'✓':'';
 });
 if(state.page==='settings'||(state.page==='workspace'&&workspaceShown('settings')))render();
 const redraw=()=>{
  if(state.fontStyle!==id)return;
  applyFontStyle();
  if(state.dialogId)scheduleDetailChartDraw();
  if(state.page==='global')paintGlobalCapChart();
  if(state.page==='markets'||state.page==='workspace')
   updateMarketsSnapshotCharts();
 };
 redraw();

 // Request glyphs from the chosen family, including every digit.
 // A named fallback must not be silently represented as the exact selected face.
 if(document.fonts&&typeof document.fonts.load==='function'){
  const family=VERTEX_FONTS[id].name;
  Promise.all(['400','600'].map(weight=>document.fonts.load(
   weight+' 16px "'+family+'"',
   'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 €%.,+-')))
   .then(()=>{
    if(state.fontStyle!==id)return;
    redraw();
   })
   .catch(()=>{
    redraw();
   });
 }else redraw();
}

function setTheme(mode){
 state.themeMode=(mode==='auto'||Object.hasOwn(THEME_NAMES,mode))?mode:'dark';
 applyTheme();
 save('themeMode',state.themeMode);
 save('theme',state.theme);
 if(state.dialogId)scheduleDetailChartDraw();
 if(state.page==='settings'||(state.page==='workspace'&&workspaceShown('settings')))render();
}
function playClickSound(preview=false){
 if((!state.clickSound&&!preview)||state.clickVolume===0)return false;
 try{
  const ctx=unlockVertexAudio(preview);
  if(!ctx||ctx.state==='closed')return false;
  const t=ctx.currentTime,tone=ctx.createOscillator(),volume=ctx.createGain();
  tone.type='sine';
  tone.frequency.setValueAtTime(790,t);
  tone.frequency.exponentialRampToValueAtTime(520,t+.075);
  volume.gain.setValueAtTime(.0001,t);
  volume.gain.exponentialRampToValueAtTime(.095*state.clickVolume/100,t+.008);
  volume.gain.exponentialRampToValueAtTime(.0001,t+.105);
  tone.connect(volume);volume.connect(ctx.destination);
  tone.start(t);tone.stop(t+.11);
  return true;
 }catch(_error){return false}
}
function toast(message){
 const el=$('#toast');el.textContent=String(message);el.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.hidden=true,3400);
}
const VERTEX_ROME_DATE=new Intl.DateTimeFormat('it-IT',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Rome'});
const VERTEX_ROME_TIME=new Intl.DateTimeFormat('it-IT',{hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZone:'Europe/Rome'});
const VERTEX_ROME_ISO_DATE=new Intl.DateTimeFormat('en-GB',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Europe/Rome'});
function updateClock(){
 const now=new Date();
 const dateNode=$('#localDate'),timeNode=$('#localTime');
 if(dateNode){
  dateNode.textContent=VERTEX_ROME_DATE.format(now);
  const parts=VERTEX_ROME_ISO_DATE.formatToParts(now);
  const part=key=>parts.find(piece=>piece.type===key)?.value||'';
  dateNode.dateTime=part('year')+'-'+part('month')+'-'+part('day');
 }
 if(timeNode)timeNode.textContent=VERTEX_ROME_TIME.format(now);
}
/* GitHub Pages serves static snapshots. A cheap HEAD check avoids downloading
   the 2MB historic-data file every minute when the snapshot has not changed. */
const snapshotFetch={busy:false,etag:null,age:null,fullAt:0,lightAt:0,fastRetryAfter:0,fullRetryAfter:0};
// GitHub Actions creates a new verified market snapshot every ~5 minutes.
// The compact feed is polled frequently; long OHLC history is refreshed less often.
const FULL_FEED_INTERVAL=30*60*1000;
/* Enrich the full 288-coin catalog with exact-ID snapshots.
   This source is delayed, never declared streaming/LIVE. */
const catalogQuoteFeed={loadedAt:0,items:new Map(),busy:null};
async function loadCatalogQuoteFeed(){
 if(Date.now()-catalogQuoteFeed.loadedAt<5*60000)return catalogQuoteFeed.items;
 if(catalogQuoteFeed.busy)return catalogQuoteFeed.busy;
 catalogQuoteFeed.busy=(async()=>{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
  try{
   const response=await fetch('./crypto-heatmap-data.json?v='+Math.floor(Date.now()/120000),
    {cache:'no-store',signal:controller.signal});
   if(!response.ok)throw Error('catalog HTTP '+response.status);
   const body=await response.json();
   if(body?.catalogSize!==288||!Array.isArray(body.coins))throw Error('catalog invalid');
   const items=new Map();
   for(const row of body.coins){
    const asset=ASSET_BY_ID[row?.localId];
    if(asset?.group!=='crypto'||asset.coingeckoId!==row.id)continue;
    const stamp=Date.parse(row.observedAt||'');
    const age=Date.now()-stamp;
    const price=Number(row.price);
    // Keep the last independently verified value even after a snapshot
    // schedule delay. The original observation timestamp is preserved so the
    // interface cannot call an old quote live. Reject missing/future dates.
    if(!Number.isFinite(stamp)||age< -300000||
       !Number.isFinite(price)||price<=0)continue;
    const percentage=row.change==null?null:Number(row.change);
    const icon=coinLogoUrl(row.image);
    const delayed=age>2*3600000;
    items.set(asset.id,{id:asset.id,value:price,
     change:Number.isFinite(percentage)?percentage:null,
     time:new Date(stamp).toISOString(),currency:'USD',
     source:delayed?'CoinGecko · ultima rilevazione verificata (non live)':
      'CoinGecko · rilevazione periodica',logo:icon||undefined,
     live:false,delayed});
   }
   catalogQuoteFeed.items=items;catalogQuoteFeed.loadedAt=Date.now();
  }catch(_error){
   // A failed refresh must not erase the last source-verified catalog.
   // Retain original timestamps and mark data delayed when necessary.
   catalogQuoteFeed.items=new Map([...catalogQuoteFeed.items].map(([id,row])=>{
    const age=Date.now()-Date.parse(row.time||'');
    return [id,{...row,delayed:age>2*3600000,
     source:age>2*3600000?'CoinGecko · ultima rilevazione verificata (non live)':row.source}];
   }));
   catalogQuoteFeed.loadedAt=Date.now();
  }finally{clearTimeout(timer)}
  return catalogQuoteFeed.items;
 })().finally(()=>{catalogQuoteFeed.busy=null});
 return catalogQuoteFeed.busy;
}

/* Frequent exact-ID CoinGecko quotes for non-streamed crypto.
   This is provider-cached REST, NOT per-trade streaming. If throttled or
   unavailable, preserve the last verified price and its original timestamp. */
const catalogLivePoll={busy:false,lastAttempt:0,retryAt:0,failures:0};
async function pollCatalogPrices(){
 if(document.hidden||!navigator.onLine||catalogLivePoll.busy||
    Date.now()<catalogLivePoll.retryAt)return;
 const ids=new Map();
 for(const asset of ASSETS){
  if(asset.group!=='crypto'||!asset.coingeckoId)continue;
  const coinId=String(asset.coingeckoId).trim();
  if(coinId)ids.set(coinId,asset.id);
 }
 if(!ids.size)return;
 catalogLivePoll.busy=true;catalogLivePoll.lastAttempt=Date.now();
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),12000);
 try{
  const allIds=[...ids.keys()],chunks=[];
  for(let i=0;i<allIds.length;i+=95)chunks.push(allIds.slice(i,i+95));
  const results=await Promise.all(chunks.map(async chunk=>{
   const url='https://api.coingecko.com/api/v3/simple/price?ids='+
    encodeURIComponent(chunk.join(','))+
    '&vs_currencies=usd&include_24hr_change=true&include_last_updated_at=true';
   const response=await fetch(url,{cache:'no-store',signal:controller.signal});
   if(!response.ok)throw Error('CoinGecko HTTP '+response.status);
   const json=await response.json();
   if(!json||typeof json!=='object'||Array.isArray(json))throw Error('Invalid provider quote');
   return json;
  }));
  const now=Date.now(),changed=[];
  for(const prices of results){
   for(const [coinId,row] of Object.entries(prices)){
    const id=ids.get(coinId),asset=id&&ASSET_BY_ID[id];
    if(asset?.group!=='crypto')continue;
    const price=Number(row?.usd),stamp=Number(row?.last_updated_at)*1000;
    if(!Number.isFinite(price)||price<=0||!Number.isFinite(stamp)||
       stamp<now-15*60000||stamp>now+60000)continue;
    const previous=state.quotes[id];
    const previousTime=Date.parse(previous?.time||'');
    // A recent exchange tick or newer verified snapshot always wins.
    if(Number.isFinite(previousTime)&&previousTime>=stamp)continue;
    const daily=Number(row?.usd_24h_change);
    const incoming={...(previous||{id,history:[],candles:[]}),value:price,
     change:Number.isFinite(daily)?daily:null,
     currency:'USD',source:'CoinGecko · aggiornamento periodico (non streaming)',
     time:new Date(stamp).toISOString(),live:false,polled:false,
     delayed:false,received:now};
    recordQuotePriceDirection(id,previous,incoming);
    state.quotes[id]=incoming;
    streamStatus.dirty.add(id);changed.push(id);
    observeChartQuote(id,incoming);scheduleMarketMiniPaint();
  }}
  catalogLivePoll.failures=0;
  catalogLivePoll.retryAt=Date.now()+120000;
  if(changed.length)scheduleLivePaint();
 }catch(_error){
  catalogLivePoll.failures++;
  // Respect public rate limits; never fabricate a moving price.
  catalogLivePoll.retryAt=Date.now()+Math.min(15*60000,
   120000*Math.pow(2,Math.min(3,catalogLivePoll.failures-1)));
 }finally{clearTimeout(timeout);catalogLivePoll.busy=false}
}

/* Focused refresh for the cryptocurrency currently opened in the chart.
   CoinGecko public responses are provider-cached snapshots, never trade-stream
   data; requests are throttled and stale values cannot overwrite newer ticks. */
const focusedCryptoPoll={busy:false,retryAt:0,lastById:new Map()};
async function pollFocusedCryptoQuote(){
 const id=state.dialogId,asset=ASSET_BY_ID[id];
 if(!asset||asset.group!=='crypto'||id==='ore'||STREAM_PAIRS[id]||
    document.hidden||!navigator.onLine||focusedCryptoPoll.busy||
    Date.now()<focusedCryptoPoll.retryAt||!asset.coingeckoId)return;
 const last=focusedCryptoPoll.lastById.get(id)||0;
 if(Date.now()-last<60000)return;
 if(!/^[a-z0-9-]{1,100}$/.test(asset.coingeckoId))return;
 focusedCryptoPoll.busy=true;focusedCryptoPoll.lastById.set(id,Date.now());
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),9000);
 try{
  const url='https://api.coingecko.com/api/v3/simple/price?ids='+
   encodeURIComponent(asset.coingeckoId)+
   '&vs_currencies=usd&include_24hr_change=true&include_last_updated_at=true';
  const response=await fetch(url,{signal:controller.signal,cache:'no-store'});
  if(!response.ok)throw Error('CoinGecko HTTP '+response.status);
  const body=await response.json(),data=body?.[asset.coingeckoId];
  const value=Number(data?.usd),stamp=Number(data?.last_updated_at)*1000,now=Date.now();
  if(state.dialogId!==id||!Number.isFinite(value)||value<=0||
     !Number.isFinite(stamp)||stamp>now+60000||stamp<now-15*60000)return;
  const old=quote(id),oldStamp=Date.parse(old?.time||'');
  if(Number.isFinite(oldStamp)&&oldStamp>=stamp)return;
  const daily=Number(data?.usd_24h_change);
  const next={...(old||{id}),id,value,
   change:Number.isFinite(daily)?daily:null,
   time:new Date(stamp).toISOString(),currency:'USD',
   source:'CoinGecko · aggiornamento periodico (non streaming)',
   live:false,polled:false,delayed:false,received:now};
  recordQuotePriceDirection(id,old,next);
  state.quotes[id]=next;
  observeChartQuote(id,next);streamStatus.dirty.add(id);scheduleLivePaint();
  syncDetailVerifiedPrice();updateChartLiveQuoteStatus();scheduleDetailChartDraw();
  focusedCryptoPoll.retryAt=0;
 }catch(_error){
  focusedCryptoPoll.retryAt=Date.now()+120000;
 }finally{clearTimeout(timeout);focusedCryptoPoll.busy=false}
}

async function fetchQuotes(isManual=false,forceFull=false){
 if(snapshotFetch.busy)return;
 snapshotFetch.busy=true;
 const wasLoading=state.loading,wasError=state.feedError;
 try{
  let full=(forceFull||isManual||!state.feedTime||Date.now()-snapshotFetch.fullAt>=FULL_FEED_INTERVAL)&&
   (forceFull||isManual||Date.now()>=snapshotFetch.fullRetryAfter);
  if(!full&&Date.now()<snapshotFetch.fastRetryAfter){
   updateLiveBadges();return;
  }
  const requestFeed=async(useFull)=>{
   const file=useFull?'market-data.json':'market-quotes.json';
   const response=await fetch('./'+file+'?v='+Math.floor(Date.now()/30000),
    {cache:'no-store'});
   if(!response.ok)throw new Error('Feed HTTP '+response.status+' · '+file);
   const payload=await response.json();
   if(!payload||!Array.isArray(payload.markets)||!Array.isArray(payload.crypto))
    throw new Error('Invalid '+file);
   return {payload,response};
  };
  // Start fetching the supplementary catalog concurrently, so a slow
  // 288-asset snapshot does not add its latency after the primary market feed.
  const catalogPromise=loadCatalogQuoteFeed();
  let answer;
  try{answer=await requestFeed(full)}
  catch(error){
   if(full){
    // Avoid retrying a failing multi-megabyte history download on every 30s poll.
    snapshotFetch.fullRetryAfter=Date.now()+5*60*1000;
    // Load compact prices even when the large historical feed is unavailable.
    full=false;answer=await requestFeed(false);
   }else{
    snapshotFetch.fastRetryAfter=Date.now()+60000;
    if(snapshotFetch.fullAt&&Date.now()-snapshotFetch.fullAt<5*60*1000){
     updateLiveBadges();return;
    }
    full=true;answer=await requestFeed(true);
   }
  }
  snapshotFetch.fastRetryAfter=0;
  const {payload:data,response}=answer;
  const etfQuotesChanged=ingestCryptoEtfQuotes(data.etfs);
  const catalog=await catalogPromise;
  const all=[...(data.markets||[]),...(data.bigtech||[]),...(data.commodities||[]),
   ...(data.forex||[]),...(data.crypto||[])];
  const already=new Map(all.map((row,index)=>[row.id,index]));
  for(const [id,candidate] of catalog){
   const index=already.get(id);
   if(index===undefined){already.set(id,all.length);all.push(candidate);continue;}
   const original=all[index];
   const oldTime=Date.parse(original?.time||''),catalogTime=Date.parse(candidate.time);
   if(!Number.isFinite(Number(original?.value))||Number(original.value)<=0||
      Number.isFinite(oldTime)&&catalogTime>oldTime){
    // Preserve full-feed candle history, replacing only quote fields.
    all[index]={...original,...candidate,logo:candidate.logo||original.logo};
   }else if(!coinLogoUrl(original?.logo)&&candidate.logo){
    all[index]={...original,logo:candidate.logo};
   }
  }
  if(!all.some(x=>x&&x.id&&Number.isFinite(Number(x.value))&&Number(x.value)>0))
   throw new Error('No verified quotes');
  const base=Object.fromEntries(all.filter(x=>x&&x.id&&ASSET_BY_ID[x.id]).map(x=>{
   // CoinGecko's ranked response identifies the exact asset; never infer
   // an ambiguous ID from a screenshot ticker when no source is available.
   const asset=ASSET_BY_ID[x.id];
   if(asset?.extended&&x.coingeckoId&&typeof x.coingeckoId==='string'){
    asset.coingeckoId=x.coingeckoId;
    if(typeof x.name==='string'&&x.name.trim().length<100){
     asset.name=x.name+' ('+x.symbol+')';asset.short=x.name;
    }
   }
   const prev=state.quotes[x.id]||{};
   // Full snapshots include OHLC, price-only snapshots preserve it.
   // A slower 30-minute historical feed must never overwrite a newer quote.
   const previousTime=Date.parse(prev.time||''),incomingTime=Date.parse(x.time||'');
   const newerPrevious=Number.isFinite(previousTime)&&
    (!Number.isFinite(incomingTime)||previousTime>incomingTime);
   const latest=newerPrevious?{
    value:prev.value,change:prev.change,currency:prev.currency,
    time:prev.time,source:prev.source,logo:prev.logo,
    marketState:prev.marketState,delayMinutes:prev.delayMinutes
   }:{};
   return [x.id,{...(full?{}:prev),...x,...latest,live:false,received:null}];
  }));
  const next=preserveForexQuotes(preserveStreamingQuotes(base));
  const changed=[];
  for(const [id,value] of Object.entries(next)){
   const old=state.quotes[id];
   recordQuotePriceDirection(id,old,value);
   if(!old||old.value!==value.value||old.change!==value.change||old.time!==value.time||
      old.logo!==value.logo||old.live!==value.live||old.source!==value.source)changed.push(id);
  }
  for(const id of Object.keys(state.quotes)){
   if(!next[id]){changed.push(id);quotePriceDirections.delete(id)}
  }
  state.quotes=next;
  for(const id of changed)if(next[id])observeChartQuote(id,next[id]);
  if(state.page==='markets'||state.page==='workspace'){
    if(full)for(const x of all)if(x?.id)marketMiniDirty.add(x.id);
    for(const id of changed)marketMiniDirty.add(id);
    if(marketMiniDirty.size)scheduleMarketMiniPaint();
   }
  evaluateCryptoAlerts();
  const incomingFeedTime=Date.parse(data.generatedAt||'');
  const oldFeedTime=Date.parse(state.feedTime||'');
  if(Number.isFinite(incomingFeedTime)&&
     (!Number.isFinite(oldFeedTime)||incomingFeedTime>oldFeedTime))
   state.feedTime=data.generatedAt;
  state.feedError=false;state.loading=false;
  snapshotFetch.etag=response.headers.get('etag')||response.headers.get('last-modified')||null;
  snapshotFetch.age=Date.now();
  if(full){snapshotFetch.fullAt=Date.now();snapshotFetch.fullRetryAfter=0;}
  else snapshotFetch.lightAt=Date.now();
  if(wasLoading&&state.page!=='portfolio')render();
  else{
   changed.forEach(id=>streamStatus.dirty.add(id));
   if(changed.length)updatePriceDom();
   else updateLiveBadges();
   // Also refresh the Middle East mini-chart when history changes but
   // price/percentage stays the same between market-data snapshots.
   if(state.page==='global'||state.page==='workspace')patchRegions();
   updateMarketsSnapshotCharts();
  }
  updateCryptoEtfQuoteDom();
  // Prices and curves advance together on fresh, source-timestamped ETF quotes.
  // Real traded volumes remain attached only to verified historical bars.
  if(etfQuotesChanged&&state.page==='etf')paintCryptoEtfCharts();
  if(isManual)toast(changed.length?'Ultime quotazioni verificate caricate. LIVE solo dai feed streaming attivi.':'Feed verificato: la fonte non ha ancora pubblicato nuovi prezzi.');
 }catch(e){
  state.feedError=true;state.loading=false;
  if(wasLoading&&state.page!=='portfolio')render();
  else updateLiveBadges();
  if(isManual)toast('Feed non raggiungibile. Gli ultimi prezzi verificati restano visibili.');
 }finally{
  snapshotFetch.busy=false;
  if(wasError!==state.feedError)updateLiveBadges();
 }
}

function findAssets(term){
 const needle=term.trim().toLowerCase();
 if(needle.length<1)return [];
 return ASSETS.filter(a=>(a.name+' '+a.symbol+' '+a.short+' '+(a.country||'')).toLowerCase().includes(needle)).slice(0,9);
}
function updateSearch(){
 const input=$('#searchInput'),menu=$('#searchMenu'),matches=findAssets(input.value);
 state.searchResults=matches;
 if(!matches.length){menu.hidden=true;input.setAttribute('aria-expanded','false');return}
 menu.innerHTML=matches.map(a=>'<button type="button" data-asset="'+a.id+'"><span class="search-asset-label">'+(showAssetLogo(a)?assetLogo(a):'')+'<span><strong>'+esc(a.name)+'</strong><small>'+esc(a.group.toUpperCase()+' · '+a.symbol)+'</small></span></span><span class="'+quotePriceClass(a.id)+' '+(cryptoBoundaryFor(a.id)==='above'?'crypto-price-upper':cryptoBoundaryFor(a.id)==='below'?'crypto-price-lower':'')+'">'+assetValue(a)+'</span></button>').join('');
 menu.hidden=false;input.setAttribute('aria-expanded','true');
}
function loadWorldShape(){
 if(loadWorldShape.started)return;loadWorldShape.started=true;
 fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json',{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('topo');return r.json()}).then(data=>{
  if(!data.arcs||!data.objects||!data.objects.land||!data.transform){loadWorldShape.started=false;return;}
  const tr=data.transform;
  const resolveArc=n=>{
   let x=0,y=0;
   const raw=data.arcs[n>=0?n:~n]||[];
   const coords=raw.map(v=>{x+=v[0];y+=v[1];return [x*tr.scale[0]+tr.translate[0],y*tr.scale[1]+tr.translate[1]]});
   return n>=0?coords:coords.reverse();
  };
  const pathRing=ring=>{
   let pts=[];ring.forEach((idx,i)=>{const line=resolveArc(idx);pts.push(...(i?line.slice(1):line))});
   if(pts.length<3)return '';
   return pts.map(([lon,lat],i)=>{const p=coord(lon,lat);return (i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}).join(' ')+'Z';
  };
  const out=[];
  const poly=p=>p.map(pathRing).join(' ');
  const geom=g=>{if(g.type==='Polygon')out.push(poly(g.arcs));else if(g.type==='MultiPolygon')g.arcs.forEach(p=>out.push(poly(p)));else if(g.type==='GeometryCollection')g.geometries.forEach(geom)};
  geom(data.objects.land);
  if(out.length){state.land=out.map(d=>'<path class="land" d="'+d+'"/>').join('');const land=$('#landGroup');if(land)land.innerHTML=state.land;}
 }).catch(()=>{loadWorldShape.started=false;});
}
function externalUrl(a){
 if(a.group==='crypto' && a.coingeckoId)return 'https://www.coingecko.com/en/coins/'+encodeURIComponent(a.coingeckoId);
 return 'https://finance.yahoo.com/quote/'+encodeURIComponent(a.symbol)+'/';
}
// Historical ranges represent the visible window, not a made-up candle interval.
// Choose a compatible exchange granularity to keep OHLC, EMA, RSI and MACD meaningful.
const CHART_PERIODS=[
 {id:'1s',ms:120000,seconds:1,step:1000},
 {id:'5s',ms:600000,seconds:5,step:5000},
 {id:'15s',ms:1800000,seconds:15,step:15000},
 {id:'30s',ms:3600000,seconds:30,step:30000},
 {id:'1h',label:'1H',ms:3600000,interval:'1m',lbank:'minute1',step:60000},
 {id:'2h',ms:7200000,interval:'1m',lbank:'minute1',step:60000},
 {id:'3h',ms:10800000,interval:'1m',lbank:'minute1',step:60000},
 {id:'4h',ms:14400000,interval:'1m',lbank:'minute1',step:60000},
 {id:'5h',ms:18000000,interval:'1m',lbank:'minute1',step:60000},
 {id:'12h',ms:43200000,interval:'5m',lbank:'minute5',step:300000},
 {id:'1D',ms:86400000,interval:'5m',lbank:'minute5',step:300000},
 {id:'2D',ms:172800000,interval:'15m',lbank:'minute15',step:900000},
 {id:'3D',ms:259200000,interval:'15m',lbank:'minute15',step:900000},
 {id:'1W',ms:604800000,interval:'1h',lbank:'hour1',step:3600000},
 {id:'2W',ms:1209600000,interval:'1h',lbank:'hour1',step:3600000},
 {id:'1M',months:1,interval:'4h',lbank:'hour4',step:14400000},
 {id:'2M',months:2,interval:'4h',lbank:'hour4',step:14400000},
 {id:'3M',months:3,interval:'8h',lbank:'hour8',step:28800000},
 {id:'MAX',all:true,label:'Tutto'}
];
const CHART_PERIOD_BY_ID=Object.fromEntries(CHART_PERIODS.map(p=>[p.id,p]));
let chartRange='1D';
let chartSeries={id:null,range:null,candles:[],source:'',loading:false,error:'',partial:false};

/* Native Fibonacci retracement on the real detail candlestick chart.
   All chosen levels are calculated from actual candles or two user-picked
   chart points. Nothing is added to, or interpolated into, OHLC history. */
const FIB_LEVELS=Object.freeze([0,.236,.382,.5,.618,.786,1,1.272,1.618,2.618,3.618,4.236]);
const FIB_DEFAULT_LEVELS=[0,.236,.382,.5,.618,.786,1,1.618,2.618,3.618,4.236];
const fibStored=load('chartFibonacciV1',{});
const fibSettings=fibStored&&typeof fibStored==='object'?fibStored:{};
const chartFib={
 enabled:fibSettings.enabled===true,
 palette:fibSettings.palette!==false,
 bands:fibSettings.bands!==false,
 // v192: migrate the old full-extension scale to a readable price-focused
 // view. Users can explicitly re-enable full extension scaling afterwards.
 fitExtensions:fibSettings.styleV3===true&&fibSettings.fitExtensions===true,
 logarithmic:fibSettings.logarithmic!==false,
 color:/^#[0-9a-f]{6}$/i.test(fibSettings.color||'')?fibSettings.color:'#c99bff',
 opacity:Number.isFinite(Number(fibSettings.opacity))?Math.max(15,Math.min(100,Number(fibSettings.opacity))):78,
 extend:fibSettings.extend!==false,
 labels:fibSettings.labels!==false,
 reverse:fibSettings.reverse===true,
 levels:Array.isArray(fibSettings.levels)?
  FIB_LEVELS.filter(n=>fibSettings.levels.includes(n)||(!fibSettings.styleV2&&[1.618,2.618,3.618,4.236].includes(n))):FIB_DEFAULT_LEVELS.slice(),
 anchors:fibSettings.anchors&&typeof fibSettings.anchors==='object'?fibSettings.anchors:{},
 mode:'idle',draft:null,view:null,manualView:null
};
function fibKey(){return (state.dialogId||'')+'|'+chartRange;}
function fibEntry(){return Object.hasOwn(chartFib.anchors,fibKey())?chartFib.anchors[fibKey()]:null;}
function fibSave(){
 save('chartFibonacciV1',{
  styleV2:true,styleV3:true,enabled:chartFib.enabled,palette:chartFib.palette,bands:chartFib.bands,
  fitExtensions:chartFib.fitExtensions,logarithmic:chartFib.logarithmic,
  color:chartFib.color,opacity:chartFib.opacity,
  extend:chartFib.extend,labels:chartFib.labels,reverse:chartFib.reverse,
  levels:chartFib.levels,anchors:chartFib.anchors
 });
}
// Manual Fibonacci is strictly an overlay: no automatic zoom, scale fit,
// timeframe changes, candle window changes, or chart-height reflow.
function fibNativeViewport(){
 // Preserve the horizontal candle window throughout manual Fibonacci.
 return chartFib.enabled&&(chartFib.mode==='picking'||fibEntry()?.method==='manual');
}
function fibCompleteLevels(){
 // All classic levels and extensions must be visible after manual selection,
 // including 1.272, 1.618, 2.618, 3.618 and 4.236.
 return chartFib.enabled&&fibEntry()?.method==='manual'&&chartFib.mode!=='picking'?
  FIB_LEVELS:chartFib.levels;
}
function fibSetScale(mode){
 if(mode!=='normal'&&mode!=='logarithmic')return;
 const useLog=mode==='logarithmic';
 if(chartFib.logarithmic===useLog)return;
 // The anchors, timeframe, horizontal candle window and selected history
 // stay untouched; only the Fibonacci price interpolation is recalculated.
 chartFib.logarithmic=useLog;
 fibSave();
 fibRefreshSelection();
}
function fibRefreshSelection(){
 const node=document.querySelector('#assetDialog .chart-fib-tools');
 if(node)node.outerHTML=fibControls();
 const frame=document.querySelector('#assetDialog .chart-frame');
 if(frame){
  frame.classList.toggle('fib-picking',chartFib.mode==='picking');
  frame.classList.toggle('fib-gradual',chartFib.enabled&&chartFib.mode!=='picking');
 }
 scheduleDetailChartDraw();
}
function fibEnable(){
 chartFib.manualView=null;
 chartFib.enabled=!chartFib.enabled;
 chartFib.mode='idle';chartFib.draft=null;
 if(chartFib.enabled&&!fibEntry())chartFib.anchors[fibKey()]={method:'auto'};
 fibSave();refreshDialog();
}
function fibAuto(){
 chartFib.manualView=null;
 chartFib.enabled=true;chartFib.mode='idle';chartFib.draft=null;
 chartFib.anchors[fibKey()]={method:'auto'};
 fibSave();refreshDialog();
}
function fibPick(){
 // Snapshot the currently displayed historical candle window BEFORE
 // enabling the tool. Changing the tool must not zoom the time axis.
 const canvas=document.querySelector('#detailChart');
 const rect=canvas?.getBoundingClientRect();
 const width=Math.max(360,Math.floor(rect?.width||360));
 const candles=getCandles(state.dialogId);
 chartFib.manualView={
  key:fibKey(),visible:chartVisibleCandleCount(candles,width),
  shift:state.chartShift
 };
 chartFib.enabled=true;chartFib.mode='picking';chartFib.draft=null;
 fibSave();fibRefreshSelection();
}
function fibClear(){
 chartFib.manualView=null;
 delete chartFib.anchors[fibKey()];
 chartFib.mode='idle';chartFib.draft=null;chartFib.enabled=false;
 fibSave();refreshDialog();
}
function fibCurrentAnchors(candles,start,end){
 if(chartFib.mode==='picking')return chartFib.draft?{a:chartFib.draft,b:null}:null;
 const entry=fibEntry();
 if(!entry||!chartFib.enabled)return null;
 if(entry.method==='manual'){
  const a=entry.a,b=entry.b;
  if(a&&b&&Number.isFinite(a.p)&&Number.isFinite(b.p)&&Number.isFinite(a.t)&&Number.isFinite(b.t))
   return {a,b};
  return null;
 }
 if(entry.method==='auto'){
  const rows=candles.slice(start,end);
  if(rows.length<2)return null;
  let low=0,high=0;
  for(let i=1;i<rows.length;i++){
   if(rows[i].l<rows[low].l)low=i;
   if(rows[i].h>rows[high].h)high=i;
  }
  const lower={t:rows[low].t,p:rows[low].l};
  const upper={t:rows[high].t,p:rows[high].h};
  return {a:lower,b:upper}; // 0 = minimo, 1 = massimo, estensioni sopra il massimo
 }
 return null;
}
function fibControls(){
 const entry=fibEntry(),manual=entry?.method==='manual';
 const active=chartFib.enabled,picking=chartFib.mode==='picking';
 const pickText=picking?(chartFib.draft?'Seleziona il secondo punto sul grafico':'Seleziona il primo punto sul grafico'):
  manual?'Fibonacci manuale · selezione salvata':entry?.method==='auto'?'Fibonacci automatico · massimo/minimo visibile':
  'Attiva Fibonacci o scegli due punti sul grafico.';
 return '<section class="chart-fib-tools" aria-label="Strumento Fibonacci">'+
  '<div class="chart-fib-buttons">'+
  '<button type="button" data-fib-toggle="1" class="chart-fib-button'+(active?' is-active':'')+
   '" aria-pressed="'+active+'">◈ Fibonacci '+(active?'ON':'OFF')+'</button>'+
  '<button type="button" data-fib-auto="1" class="chart-fib-button">Auto · Max/Min</button>'+
  '<button type="button" data-fib-pick="1" class="chart-fib-button'+(picking?' is-active':'')+
   '" aria-pressed="'+picking+'">✎ Seleziona 2 punti</button>'+
  '<button type="button" data-fib-clear="1" class="chart-fib-button">Cancella</button>'+
  '</div>'+
  '<div class="chart-fib-scale" role="group" aria-label="Scala Fibonacci">'+
   '<span class="chart-fib-scale-label">Scala Fibonacci</span>'+
   '<button type="button" data-fib-scale="normal" class="chart-fib-button chart-fib-scale-button'+
    (!chartFib.logarithmic?' is-active':'')+
    '" aria-pressed="'+!chartFib.logarithmic+'">Normale</button>'+
   '<button type="button" data-fib-scale="logarithmic" class="chart-fib-button chart-fib-scale-button'+
    (chartFib.logarithmic?' is-active':'')+
    '" aria-pressed="'+chartFib.logarithmic+'">Logaritmica</button>'+
  '</div>'+
  '<p id="chartFibStatus" class="chart-fib-status" role="status" aria-live="polite">'+esc(pickText)+
  (active?(picking?' · Selezione punti senza zoom.':manual?
   ' · Livelli 0–4,236 completi · stessa finestra storica.':
   ' · Livelli Fibonacci completi.'):'')+
  ' <span class="chart-fib-build" title="Versione del grafico">· Layout v202</span></p></section>';
}
/* Image-matched Fibonacci: colored levels, left-side price labels, translucent
   bands and logarithmic extensions. This is a visual overlay; source OHLC is
   never modified. */
const FIB_LEVEL_COLORS=Object.freeze({
 '0':'#7e838f','0.236':'#ff8294','0.382':'#eadb00','0.5':'#36aa57',
 '0.618':'#19c285','0.786':'#2acddd','1':'#858995',
 '1.272':'#6797ff','1.618':'#316dff','2.618':'#ff414f',
 '3.618':'#b837d4','4.236':'#ff7783'
});
function fibLevelPrice(pair,ratio){
 if(!pair?.a||!pair?.b)return NaN;
 const a=chartFib.reverse?pair.b:pair.a;
 const b=chartFib.reverse?pair.a:pair.b;
 const p=Number(a.p),q=Number(b.p);
 if(!Number.isFinite(p)||!Number.isFinite(q))return NaN;
 if(chartFib.logarithmic&&p>0&&q>0){
  const exponent=Math.log(q/p)*ratio;
  if(exponent>680||exponent< -680)return NaN;
  return p*Math.exp(exponent);
 }
 return p+(q-p)*ratio;
}
function fibPriceGutter(width){
 // Fibonacci labels are drawn OVER the plot; no reserved left column.
 return chartFib.enabled&&!fibNativeViewport()?10:19;
}
function fibScaleExtent(candles,start,end,low,high){
 if(!chartFib.enabled||!chartFib.fitExtensions)return {low,high};
 const pair=fibCurrentAnchors(candles,start,end);
 if(!pair?.b)return {low,high};
 let lo=low,hi=high;
 for(const level of chartFib.levels){
  const price=fibLevelPrice(pair,level);
  if(Number.isFinite(price)&&price>0){lo=Math.min(lo,price);hi=Math.max(hi,price)}
 }
 return {low:lo,high:hi};
}
/* Adaptive focus-and-context mapping. All Fibonacci price levels remain
   visible, while the real OHLC price region gets most of the vertical area.
   This is intentionally a NON-LINEAR chart scale and is labelled as such.
   The inverse is used for accurate two-point manual placement. */
function fibGradualScale(candles,start,end,focusLow,focusHigh,top,bottom){
 if(!chartFib.enabled||!(focusHigh>focusLow)||!(bottom>top+80))return null;
 const pair=fibCurrentAnchors(candles,start,end);
 if(!pair?.b)return null;
 // Each Fibonacci line gets its own vertical breathing room. The longer
 // extension intervals receive a larger share of the pane, as in the
 // reference chart. Price values stay exact; only visual spacing is nonlinear.
 const selected=fibCompleteLevels()
  .map(level=>({level,price:fibLevelPrice(pair,level)}))
  .filter(row=>Number.isFinite(row.price)&&row.price>0)
  .sort((a,b)=>a.price-b.price);
 if(selected.length<2)return null;
 const dataRange=focusHigh-focusLow;
 const nearLow=Math.max(1e-12,focusLow-dataRange*.045);
 const nearHigh=focusHigh+dataRange*.045;
 const epsilon=(a,b)=>Math.abs(a-b)<=Math.max(1e-18,Math.abs(a)*1e-12,Math.abs(b)*1e-12);
 const stops=[nearLow,nearHigh,...selected.map(row=>row.price)].sort((a,b)=>a-b)
  .filter((value,i,arr)=>i===0||!epsilon(value,arr[i-1]));
 if(stops.length<2)return null;
 const transform=chartFib.logarithmic?x=>Math.log(x):x=>x;
 const length=bottom-top,edgePadding=13;
 const usable=Math.max(60,length-2*edgePadding);
 // Minimum spacing remains readable on smaller screens. Between 1.618,
 // 2.618, 3.618 and 4.236, give the colored lines progressively wider gaps.
 const levelWeight=(index)=>{
  if(index<=0)return 1;
  const prior=selected[index-1].level,current=selected[index].level;
  const larger=Math.max(prior,current),delta=Math.abs(current-prior);
  if(larger<=1)return 1;
  if(larger<=1.272)return 2;
  if(larger<=1.618)return 2.5;
  if(larger<=2.618)return 3.4;
  if(larger<=3.618)return 3.4;
  return Math.max(2.5,Math.min(3.4,delta*4.5));
 };
 const weightAtPrice=price=>{
  const index=selected.findIndex(row=>epsilon(row.price,price));
  return index<0?0:levelWeight(index);
 };
 const weightSum=selected.reduce((sum,_,index)=>sum+levelWeight(index),0);
 // Reserve up to 68% of the price pane for clearly separated Fibonacci
 // levels. The remaining space retains genuine candle movements/EMA shape.
 const gapUnit=Math.min(22,usable*.68/Math.max(1,weightSum));
 const segments=[];
 let sumFocus=0,sumOuter=0,sumGap=0;
 for(let i=0;i<stops.length-1;i++){
  const a=stops[i],b=stops[i+1];
  const lengthT=transform(b)-transform(a);
  if(!(lengthT>0))continue;
  const lo=Math.max(a,nearLow),hi=Math.min(b,nearHigh);
  const inside=hi>lo?Math.max(0,transform(hi)-transform(lo)):0;
  const outer=Math.max(0,lengthT-inside);
  const marker=gapUnit*weightAtPrice(b);
  segments.push({a,b,inside,outer,marker});
  sumFocus+=inside;sumOuter+=outer;sumGap+=marker;
 }
 if(!segments.length)return null;
 const extra=Math.max(5,length-edgePadding*2-sumGap);
 const focusBudget=sumOuter>0?extra*.74:extra;
 const outerBudget=sumOuter>0?extra-focusBudget:0;
 let pixels=0;
 for(const segment of segments){
  segment.start=pixels;
  segment.size=segment.marker+
   (sumFocus?focusBudget*segment.inside/sumFocus:0)+
   (sumOuter?outerBudget*segment.outer/sumOuter:0);
  pixels+=segment.size;
 }
 const distanceFromLow=value=>{
  if(value<=stops[0])return 0;
  if(value>=stops[stops.length-1])return pixels;
  for(const segment of segments){
   if(value<=segment.b){
    const fraction=(transform(value)-transform(segment.a))/
      (transform(segment.b)-transform(segment.a));
    return segment.start+Math.max(0,Math.min(1,fraction))*segment.size;
   }
  }
  return pixels;
 };
 const priceAtDistance=distance=>{
  const target=Math.max(0,Math.min(pixels,distance));
  for(const segment of segments){
   if(target<=segment.start+segment.size){
    const f=segment.size>0?Math.max(0,Math.min(1,(target-segment.start)/segment.size)):0;
    const a=transform(segment.a),b=transform(segment.b);
    return chartFib.logarithmic?Math.exp(a+(b-a)*f):segment.a+(segment.b-segment.a)*f;
   }
  }
  return stops[stops.length-1];
 };
 return {
  yPrice:value=>bottom-edgePadding-distanceFromLow(value),
  priceAtY:y=>priceAtDistance(bottom-edgePadding-y),
  low:stops[0],high:stops[stops.length-1],nonlinear:true,
  focusLow:nearLow,focusHigh:nearHigh
 };
}
function fibDraw(ctx,candles,start,end,layout,phase='lines'){
 chartFib.view=layout;
 if(!chartFib.enabled||!candles.length)return;
 const pair=fibCurrentAnchors(candles,start,end);
 if(!pair?.a)return;
 const {left,right,width,top,bottom,min,max}=layout;
 // Candle coordinates retain their exact plot geometry. Fibonacci shading
 // and horizontal rules cover the ENTIRE canvas, including side axis areas.
 const xMax=width-right,plotW=xMax-left;
 const overlayLeft=2,overlayRight=width-2,overlayWidth=overlayRight-overlayLeft;
 if(plotW<=0||overlayWidth<=0||!(max>min))return;
 const pointX=p=>{
  const i=candles.findIndex(c=>c.t===p.t);
  return i<0?NaN:left+(i-start+.5)*plotW/Math.max(1,end-start);
 };
 const yPrice=layout.yPrice || (p=>bottom-(p-min)/(max-min)*(bottom-top));
 const coords=fibCompleteLevels()
  .map(ratio=>({ratio,price:fibLevelPrice(pair,ratio)}))
  .filter(p=>Number.isFinite(p.price)&&p.price>0)
  .map(p=>({...p,y:yPrice(p.price),color:chartFib.palette?
   (FIB_LEVEL_COLORS[String(p.ratio)]||chartFib.color):chartFib.color}))
  .filter(p=>Number.isFinite(p.y))
  .sort((a,b)=>a.y-b.y);
 if(phase==='bands'){
  if(!chartFib.bands||coords.length<2||!pair.b)return;
  ctx.save();ctx.beginPath();ctx.rect(overlayLeft,top,overlayWidth,bottom-top);ctx.clip();
  for(let i=0;i<coords.length-1;i++){
   const upper=coords[i],lower=coords[i+1];
   const y1=Math.max(top,upper.y),y2=Math.min(bottom,lower.y);
   if(y2<=y1)continue;
   // Gentle colored translucent regions as on the supplied reference.
   ctx.globalAlpha=Math.min(.19,(chartFib.opacity/100)*.15);
   ctx.fillStyle=chartFib.palette?(i%2?'#8392a9':'#99a0b6'):chartFib.color;
   ctx.fillRect(left,y1,plotW,y2-y1);
  }
  ctx.restore();return;
 }
 if(phase!=='lines')return;
 const xa=pointX(pair.a),xb=pair.b?pointX(pair.b):NaN;
 const labelSize=width<550?10:width<860?11:12;
 const priceDigits=value=>Math.abs(value)>=100?0:Math.abs(value)>=1?4:Math.abs(value)>=.001?7:10;
 const fmtFibPrice=value=>value.toLocaleString('it-IT',{maximumFractionDigits:priceDigits(value)});
 const fmtFibLevel=ratio=>ratio.toLocaleString('it-IT',{
  minimumFractionDigits:ratio%1===0?0:3,maximumFractionDigits:3
 });
 const fmtFibLabel=p=>fmtFibLevel(p.ratio)+' ('+fmtFibPrice(p.price)+')';
 ctx.save();ctx.beginPath();ctx.rect(overlayLeft,top,overlayWidth,bottom-top);ctx.clip();
 if(pair.b){
  ctx.font=vertexCanvasFont(labelSize,'700');
  for(const p of coords){
   if(p.y<top||p.y>bottom)continue;
   // Leave only a text-width gap at each edge, not a shaded label rectangle.
   const lineStart=chartFib.labels?Math.min(width*.46,ctx.measureText(fmtFibLabel(p)).width+16):overlayLeft;
   // Fibonacci lines stop at the OHLC axis, not at a duplicate Fib-price label.
   const lineEnd=xMax-4;
   if(lineEnd<=lineStart)continue;
   ctx.globalAlpha=chartFib.opacity/100;
   ctx.strokeStyle=p.color;ctx.lineWidth=p.ratio>=1.618?2.15:1.7;
   ctx.setLineDash([]);
   ctx.beginPath();ctx.moveTo(lineStart,p.y);ctx.lineTo(lineEnd,p.y);ctx.stroke();
  }
 }
 // Keep manual anchors visible even when the lines extend across the plot.
 for(const a of [pair.a,pair.b].filter(Boolean)){
  const x=pointX(a),y=yPrice(a.p);
  if(!Number.isFinite(x)||!Number.isFinite(y)||x<left||x>xMax||y<top||y>bottom)continue;
  ctx.globalAlpha=.95;ctx.strokeStyle=chartFib.color;ctx.fillStyle='#fff';
  ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x,y,3.5,0,Math.PI*2);ctx.fill();ctx.stroke();
 }
 ctx.restore();
 if(!chartFib.labels||!pair.b)return;
 // Fibonacci ratios and prices stay on the LEFT. The RIGHT axis is
 // reserved for the real OHLC market-price scale, not Fibonacci extensions.
 ctx.save();ctx.textAlign='left';ctx.textBaseline='middle';
 ctx.font=vertexCanvasFont(labelSize,'700');
 ctx.globalAlpha=1;
 for(const p of coords){
  if(p.y<top+labelSize/2+1||p.y>bottom-labelSize/2-1)continue;
  ctx.fillStyle=p.color;
  ctx.fillText(fmtFibLabel(p),8,p.y,Math.max(20,width*.46-15));
 }
 ctx.restore();
}
function fibTap(event,canvas){
 const view=chartFib.view,candles=getCandles(state.dialogId);
 if(!view||!candles.length)return;
 const rect=canvas.getBoundingClientRect();
 if(!rect.width||!rect.height)return;
 const x=(event.clientX-rect.left)*view.width/rect.width;
 const y=(event.clientY-rect.top)*view.height/rect.height;
 if(x<view.left||x>view.width-view.right||y<view.top||y>view.bottom){
  const status=$('#chartFibStatus');
  if(status)status.textContent='Tocca o clicca all’interno della zona PREZZO del grafico.';
  return;
 }
 const count=Math.max(1,view.end-view.start);
 const offset=Math.min(count-1,Math.max(0,Math.floor((x-view.left)/(view.width-view.left-view.right)*count)));
 const candle=candles[view.start+offset];
 if(!candle)return;
 const amount=(view.bottom-y)/(view.bottom-view.top);
 const p=typeof view.priceAtY==='function'?view.priceAtY(y):
  view.useLog?view.min*Math.pow(view.max/view.min,amount):view.min+amount*(view.max-view.min);
 if(!Number.isFinite(p)||p<=0)return;
 const picked={t:candle.t,p:Number(p.toPrecision(12))};
 if(!chartFib.draft){
  chartFib.draft=picked;
  const status=$('#chartFibStatus');
  if(status)status.textContent='Primo punto salvato. Scegli il secondo punto sul grafico.';
  scheduleDetailChartDraw();return;
 }
 chartFib.anchors[fibKey()]={method:'manual',a:chartFib.draft,b:picked};
 chartFib.draft=null;chartFib.mode='idle';fibSave();fibRefreshSelection();
}

/* Keep observed prices separate from verified historical OHLC. A current candle
   built from quotes is partial, and no missing ticks/bars are fabricated. */
const chartObservedQuotes=new Map();
const chartObservedVersions=new Map();
let observedCandlesCache={id:null,range:null,base:null,version:-1,epoch:-1,result:null};
let chartLivePaintTimer=null,marketMiniPaintTimer=null,chartFrameRequest=0;
function scheduleDetailChartDraw(){
 if(chartFrameRequest||!state.dialogId||document.hidden)return;
 chartFrameRequest=requestAnimationFrame(()=>{
  chartFrameRequest=0;
  if(state.dialogId&&!document.hidden)drawChart();
 });
}
function chartQuoteVenue(q){
 const source=String(q&&q.source||'').toLowerCase();
 if(source.includes('binance'))return 'binance';
 if(source.includes('lbank'))return 'lbank';
 if(source.includes('coingecko'))return 'coingecko';
 if(source.includes('yahoo'))return 'yahoo';
 if(source.includes('biquote')||source.includes('mt5'))return 'mt5';
 return '';
}
function chartQuoteCompatible(id,venue,source){
 const asset=ASSET_BY_ID[id],history=String(source||'').toLowerCase();
 if(!asset||!venue)return false;
 if(venue==='yahoo')return asset.group!=='crypto'&&history.includes('yahoo');
 if(venue==='binance')return asset.group==='crypto'&&history.includes('binance');
 if(venue==='lbank')return asset.group==='crypto'&&history.includes('lbank');
 // CoinGecko observations may extend only an explicitly sampled CoinGecko
 // price-series. They never become exchange OHLC candles.
 if(venue==='coingecko')return asset.group==='crypto'&&
  chartSeries.sampled===true&&history.includes('coingecko');
 // Do not merge broker MT5 indicative prices with Yahoo historical candles.
 return false;
}
function observeChartQuote(id,q){
 if(!ASSET_BY_ID[id]||!q)return;
 const price=Number(q.value),ts=Date.parse(q.time||''),now=Date.now(),venue=chartQuoteVenue(q);
 if(!Number.isFinite(price)||price<=0||!Number.isFinite(ts)||!venue||
    ts>now+60000||ts<now-4*3600000)return;
 let values=chartObservedQuotes.get(id);
 if(!values){values=[];chartObservedQuotes.set(id,values);}
 const last=values[values.length-1];
 if(last&&(ts<last.ts||(ts===last.ts&&price===last.price)))return;
 values.push({ts,price,venue});
 if(values.length>850)values.splice(0,values.length-850);
 chartObservedVersions.set(id,(chartObservedVersions.get(id)||0)+1);
 if(state.page==='markets'||state.page==='workspace'){marketMiniDirty.add(id);scheduleMarketMiniPaint()}
 if(state.dialogId===id)scheduleChartLivePaint();
}
function scheduleChartLivePaint(){
 if(chartLivePaintTimer!==null||document.hidden||!state.dialogId)return;
 chartLivePaintTimer=setTimeout(()=>{
  chartLivePaintTimer=null;
  if(!state.dialogId||document.hidden)return;
  updateChartLiveQuoteStatus();scheduleDetailChartDraw();
 },240);
}
function chartCandleStepMs(id){
 const period=CHART_PERIOD_BY_ID[chartRange],source=String(chartSeries.source||'').toLowerCase();
 if(chartRange==='MAX')return ASSET_BY_ID[id]?.group==='crypto'?86400000:0;
 if(period?.seconds){
  if(source.includes('1m')||source.includes('minute1'))return 60000;
  if(source.includes('5m')||source.includes('minute5'))return 300000;
  return period.step;
 }
 if(ASSET_BY_ID[id]?.group==='crypto')return period?.step||60000;
 const interval=period?.months?'1d':chartMarketInterval(period);
 return interval==='1m'?60000:interval==='5m'?300000:
  interval==='60m'?3600000:86400000;
}
function chartBucket(time,step){
 if(step===0){
  const date=new Date(time);
  return Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),1);
 }
 return Math.floor(time/step)*step;
}
function chartWithObservedQuotes(id,base){
 if(base.length<2||chartSeries.id!==id||chartSeries.range!==chartRange)return base;
 const observations=chartObservedQuotes.get(id);
 if(!observations?.length)return base;
 const step=chartCandleStepMs(id),now=Date.now(),out=base.slice();
 const historicalEnd=base[base.length-1].t*1000;
 let latestBucket=chartBucket(historicalEnd,step),lastTime=historicalEnd,changed=false;
 for(const tick of observations){
  if(!chartQuoteCompatible(id,tick.venue,chartSeries.source)||tick.ts<historicalEnd||
     tick.ts>now+60000||tick.ts<now-4*3600000)continue;
  const bucket=chartBucket(tick.ts,step);
  if(bucket<latestBucket||tick.ts<lastTime)continue;
  if(bucket>latestBucket){
   out.push({t:bucket/1000,o:tick.price,h:tick.price,
    l:tick.price,c:tick.price,observed:true,
    ...(tick.venue==='coingecko'?{sampled:true}:{})});
   latestBucket=bucket;changed=true;
  }else{
   const index=out.length-1,prev=out[index];
   out[index]={...prev,h:Math.max(prev.h,tick.price),
    l:Math.min(prev.l,tick.price),c:tick.price,observed:true,
    ...(tick.venue==='coingecko'?{sampled:true}:{})};
   changed=true;
  }
  lastTime=tick.ts;
 }
 return changed?out:base;
}
/* Independent indicative broker mid-price candle. The Yahoo OHLC history
   and all technical indicators stay untouched by the broker source. */
function forexBrokerObservedCandle(id){
 if(ASSET_BY_ID[id]?.group!=='forex'||!fxConnected())return null;
 const current=quote(id),ticks=chartObservedQuotes.get(id),now=Date.now();
 if(!current?.live||!ticks?.length||!Number.isFinite(current.received)||
    now-current.received>45000)return null;
 const recent=ticks.filter(x=>x.venue==='mt5'&&now-x.ts>=0&&now-x.ts<60000);
 if(!recent.length)return null;
 const step=chartCandleStepMs(id)||60000,last=recent[recent.length-1];
 const bucket=chartBucket(last.ts,step);
 const selected=recent.filter(x=>chartBucket(x.ts,step)===bucket);
 if(!selected.length)return null;
 return {t:bucket/1000,o:selected[0].price,
  h:Math.max(...selected.map(x=>x.price)),
  l:Math.min(...selected.map(x=>x.price)),c:last.price,
  observed:true,venue:'mt5'};
}
/* Asset detail header: an actual OHLC close is a usable last-known
   historical price when live/snapshot quote coverage is missing. Do not
   present that historical close as a current streaming quote. */
function detailVerifiedPrice(id){
 const q=quote(id),liveValue=Number(q?.value);
 if(Number.isFinite(liveValue)&&liveValue>0)
  return {value:liveValue,kind:'quote',time:q.time,change:q.change};
 const series=[];
 if(chartSeries.id===id)series.push(chartSeries);
 for(const [key,entry] of chartFetchState.cache)
  if(key.startsWith(id+':')&&entry!==chartSeries)series.push(entry);
 if(Array.isArray(q?.candles))series.push({candles:q.candles});
 let best=null;
 for(const item of series){
  for(const [records,field] of [[item?.candles,'c'],[item?.pricePoints,'p']]){
   if(!Array.isArray(records)||!records.length)continue;
   const last=records[records.length-1];
   const value=Number(last?.[field]),time=Number(last?.t);
   if(!Number.isFinite(value)||value<=0||!Number.isFinite(time)||
      time<946684800||time*1000>Date.now()+300000)continue;
   if(!best||time>best.time)best={value,time,kind:'history'};
  }
 }
 return best;
}
function detailVerifiedPriceStatus(id){
 const selected=detailVerifiedPrice(id);
 if(!selected)return 'Quotazione non disponibile';
 if(selected.kind==='quote')return instrumentQuoteStatus(id);
 return 'Ultima chiusura storica verificata · '+localeDate(selected.time*1000,{
  day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',
  timeZone:'UTC'})+' UTC · non live';
}
function syncDetailVerifiedPrice(){
 const id=state.dialogId,asset=ASSET_BY_ID[id];
 if(!asset)return;
 const item=detailVerifiedPrice(id);
 const price=document.querySelector('#dialogBody .dialog-stats strong');
 const change=document.querySelector('#dialogBody .dialog-stats .change');
 const meta=document.querySelector('#dialogBody .dialog-meta');
 if(!price)return;
 const value=item?formatValue(item.value,asset):'—';
 if(price.textContent!==value)price.textContent=value;
 if(item?.kind==='history'){
  price.classList.remove('quote-price-up','quote-price-down');
  price.classList.add('quote-price-neutral');
  if(change){change.textContent='—';setMovementClass(change,null);}
 }else if(item?.kind==='quote'){
  setQuotePriceMovement(price,id);
  if(change){
   const label=pct(item.change);
   if(change.textContent!==label)change.textContent=label;
   setMovementClass(change,item.change);
  }
 }
 const status=detailVerifiedPriceStatus(id);
 if(meta&&meta.textContent!==status)meta.textContent=status;
}
function updateChartLiveQuoteStatus(){
 const el=$('#chartLiveQuoteStatus');
 if(!el||!state.dialogId)return;
 const id=state.dialogId,q=quote(id),label=detailVerifiedPriceStatus(id);
 const venue=chartQuoteVenue(q),compatible=chartQuoteCompatible(id,venue,chartSeries.source);
 const visible=getCandles(id),updated=compatible&&visible.length>=2&&visible[visible.length-1].observed===true;
 const line=chartLiveObservedPricePoints(id,chartSeries.pricePoints);
 const updatedLine=Array.isArray(line)&&line.length>=2&&line.at(-1).observed===true;
 const brokerBar=venue==='mt5'?forexBrokerObservedCandle(id):null;
 const bars=visible.length,spotMarker=bars>=2?
  detailChartPriceMarker(id,visible,bars,brokerBar):null;
 el.textContent=label+(brokerBar?' · candela MT5 MID indicativa a destra, separata dallo storico Yahoo':
  updated?' · candela parziale aggiornata con tick dello stesso mercato':
  updatedLine?' · linea aggiornata con prezzi osservati (non OHLC)':
  spotMarker?.separate?' · prezzo rilevato separatamente dallo storico OHLC':'');
 el.classList.toggle('live-online',label.startsWith('● LIVE'));
}
function scheduleMarketMiniPaint(){
 if(marketMiniPaintTimer!==null||!['markets','workspace'].includes(state.page)||document.hidden||
    !marketMiniDirty.size)return;
 marketMiniPaintTimer=setTimeout(()=>{
  marketMiniPaintTimer=null;
  if(['markets','workspace'].includes(state.page)&&!document.hidden)updateMarketsSnapshotCharts();
 },1100);
}
const chartFetchState={sequence:0,abort:null,cache:new Map()};
function chartStartTime(period,now){
 if(period.all)return 0;
 if(!period.months)return now-period.ms;
 const date=new Date(now);
 date.setUTCMonth(date.getUTCMonth()-period.months);
 return date.getTime();
}
function chartNormalizeCandles(raw,venue,from,to,step){
 if(!Array.isArray(raw))return [];
 const parsed=[];
 for(const row of raw){
  if(!Array.isArray(row)||row.length<5)continue;
  const t=Number(row[0])/(venue==='Binance'?1000:1);
  const o=Number(row[1]),h=Number(row[2]),l=Number(row[3]),cl=Number(row[4]);
  if(![t,o,h,l,cl].every(Number.isFinite)||o<=0||h<=0||l<=0||cl<=0||
    h<Math.max(o,cl)||l>Math.min(o,cl)||
    t*1000<from-step||t*1000>to+step)continue;
  parsed.push({t,o,h,l,c:cl});
 }
 parsed.sort((a,b)=>a.t-b.t);
 return parsed.filter((row,i)=>i===0||row.t!==parsed[i-1].t);
}
/* Approved spot pairs mirror the manually verified catalog in
   .github/scripts/market-force-ohlc.py. A random ticker match is never
   enough to identify a cryptocurrency on an exchange. */
const CHART_APPROVED_BINANCE_SPOT=Object.freeze({"btc":"BTCUSDT","eth":"ETHUSDT","sol":"SOLUSDT","bnb":"BNBUSDT","xrp":"XRPUSDT","hype":"HYPEUSDT","ada":"ADAUSDT","doge":"DOGEUSDT","link":"LINKUSDT","avax":"AVAXUSDT","dot":"DOTUSDT","sui":"SUIUSDT","trx":"TRXUSDT","ltc":"LTCUSDT","xmr":"XMRUSDT","aave":"AAVEUSDT","shib":"SHIBUSDT","pepe":"PEPEUSDT","inj":"INJUSDT","lunc":"LUNCUSDT","ton":"TONUSDT","hbar":"HBARUSDT","xlm":"XLMUSDT","uni":"UNIUSDT","arb":"ARBUSDT","apt":"APTUSDT","near":"NEARUSDT","fil":"FILUSDT","atom":"ATOMUSDT","op":"OPUSDT","render":"RENDERUSDT","fet":"FETUSDT","wld":"WLDUSDT","tao":"TAOUSDT","jup":"JUPUSDT","ray":"RAYUSDT","crv":"CRVUSDT","ens":"ENSUSDT","sand":"SANDUSDT","mana":"MANAUSDT","bonk":"BONKUSDT","floki":"FLOKIUSDT","bch":"BCHUSDT","etc":"ETCUSDT","eos":"EOSUSDT","grt":"GRTUSDT","stx":"STXUSDT","cake":"CAKEUSDT","algo":"ALGOUSDT","icp":"ICPUSDT","kava":"KAVAUSDT","ena":"ENAUSDT","ethfi":"ETHFIUSDT","pyth":"PYTHUSDT","gala":"GALAUSDT","ftm":"FTMUSDT","sei":"SEIUSDT"});

/* A dedicated WebSocket for the currently opened catalog coin, only where
   our verified asset-to-Binance-Spot mapping identifies its exact market.
   This never guesses exchange pairs from ticker names. */
const focusedChartStream={socket:null,id:null,pair:null,connected:false,
 last:0,retryAt:0};
function closeFocusedCryptoStream(){
 const ws=focusedChartStream.socket;
 focusedChartStream.socket=null;focusedChartStream.connected=false;
 focusedChartStream.id=null;focusedChartStream.pair=null;
 if(ws){ws.onopen=null;ws.onmessage=null;ws.onerror=null;ws.onclose=null;
  try{ws.close()}catch(_error){}}
}
function connectFocusedCryptoStream(){
 const id=state.dialogId,asset=ASSET_BY_ID[id];
 const pair=asset?.group==='crypto'?CHART_APPROVED_BINANCE_SPOT[id]:null;
 // The shared stream already covers its selected assets.
 if(!pair||STREAM_PAIRS[id]||document.hidden||!navigator.onLine||
    typeof WebSocket==='undefined'){
  if(focusedChartStream.socket)closeFocusedCryptoStream();
  return;
 }
 if(focusedChartStream.id===id&&focusedChartStream.pair===pair&&
    focusedChartStream.socket&&
    [WebSocket.CONNECTING,WebSocket.OPEN].includes(focusedChartStream.socket.readyState))
  return;
 if(Date.now()<focusedChartStream.retryAt)return;
 closeFocusedCryptoStream();
 let ws;
 try{ws=new WebSocket('wss://data-stream.binance.vision/ws/'+
  pair.toLowerCase()+'@miniTicker')}
 catch(_error){focusedChartStream.retryAt=Date.now()+15000;return}
 focusedChartStream.socket=ws;focusedChartStream.id=id;focusedChartStream.pair=pair;
 ws.onopen=()=>{if(focusedChartStream.socket===ws){
  focusedChartStream.connected=true;focusedChartStream.last=0;
  focusedChartStream.retryAt=0;updateLiveBadges();
 }};
 ws.onmessage=event=>{
  if(focusedChartStream.socket!==ws||state.dialogId!==id)return;
  try{
   const msg=JSON.parse(event.data),d=msg?.data||msg;
   const value=Number(d?.c),open=Number(d?.o);
   const received=Date.now(),stamp=Number(d?.E);
   if(d?.e!=='24hrMiniTicker'||d.s!==pair||
      !Number.isFinite(value)||value<=0||
      !Number.isFinite(stamp)||stamp>received+60000||stamp<received-120000)return;
   const previous=state.quotes[id],prior=Date.parse(previous?.time||'');
   if(Number.isFinite(prior)&&stamp<prior)return;
   const incoming={...(previous||{id}),id,value,
    change:Number.isFinite(open)&&open>0?(value/open-1)*100:null,
    currency:'USDT',source:'Binance Spot · WebSocket '+pair,
    time:new Date(stamp).toISOString(),live:true,polled:false,received};
   recordQuotePriceDirection(id,previous,incoming);
   STREAM_OVERLAY.set(id,incoming);state.quotes[id]=incoming;
   focusedChartStream.last=received;
   observeChartQuote(id,incoming);
   streamStatus.dirty.add(id);scheduleLivePaint();
   syncDetailVerifiedPrice();updateChartLiveQuoteStatus();scheduleDetailChartDraw();
  }catch(_error){}
 };
 ws.onerror=()=>{if(focusedChartStream.socket===ws)
  focusedChartStream.connected=false};
 ws.onclose=()=>{
  if(focusedChartStream.socket!==ws)return;
  closeFocusedCryptoStream();
  focusedChartStream.retryAt=Date.now()+15000;
 };
}
function chartMarketUrls(asset,period,from,to){
 // A verified listing, not merely a matching ticker, authorizes Binance
 // requests for catalog coins. Remaining extended coins use CoinGecko ID.
 const approved=CHART_APPROVED_BINANCE_SPOT[asset.id];
 if(asset.extended&&!approved)return [];
 const count=Math.min(750,Math.max(32,Math.ceil((to-from)/period.step)+4));
 const symbol=asset.id==='ore'?'ore_usdt':asset.id.toUpperCase()+'_usdt';
 const params='symbol='+encodeURIComponent(symbol)+'&type='+period.lbank+
  '&size='+count+'&time='+Math.floor((from-period.step)/1000);
 if(asset.id==='ore'){
  return ['https://api.lbank.info','https://api.lbkex.com'].map(domain=>({
   venue:'LBank',source:'LBank Spot · ORE/USDT',url:domain+'/v2/kline.do?'+params
  }));
 }
 const binanceSymbol=approved||asset.id.toUpperCase()+'USDT';
 const binanceParams='symbol='+encodeURIComponent(binanceSymbol)+'&interval='+period.interval+
  '&startTime='+Math.max(0,from-period.step)+'&endTime='+to+'&limit='+Math.min(1000,count);
 const first=['https://data-api.binance.vision','https://api.binance.com'].map(domain=>({
  venue:'Binance',source:'Binance Spot · '+binanceSymbol,url:domain+'/api/v3/klines?'+binanceParams
 }));
 const second=(asset.extended?[]:['https://api.lbank.info']).map(domain=>({
  venue:'LBank',source:'LBank Spot · '+symbol.toUpperCase(),url:domain+'/v2/kline.do?'+params
 }));
 return [...first,...second];
}
function updateChartHistoryStatus(){
 syncDetailVerifiedPrice();
 updateChartLiveQuoteStatus();
 const badge=$('#chartHistoryBadge'),source=$('#chartHistorySource');
 const dates=$('#chartHistoryDates');
 if(!badge&&!source&&!dates)return;
 const same=chartSeries.id===state.dialogId&&chartSeries.range===chartRange;
 const info=same?chartSeries:null;
 const all=chartRange==='MAX',rangeLabel=all?'Tutto lo storico':chartRange;
 if(badge){
  badge.textContent=info&&info.loading&&(!info.candles||!info.candles.length)&&!info.pricePoints?.length?
   'Caricamento '+rangeLabel+'…':
   info&&info.candles.length?rangeLabel+' · '+(info.visibleCount||info.candles.length)+
    (info.sampled?' candele campionate':' candele OHLC')+
    (info.resolutionFallback?' · risoluzione alternativa '+info.resolutionFallback:'')+
    (info.partial?' (parziale)':''):
   info&&info.pricePoints?.length>=2?rangeLabel+' · '+info.pricePoints.length+' prezzi reali (linea)':
   rangeLabel+' · dati non disponibili';
 }
 if(source){
  source.textContent=info&&info.loading?'Ricerca candele reali: '+rangeLabel+'…':
   info&&info.candles.length?(info.sampled?'Candele da prezzi osservati (non OHLC intraday): ':'Candele OHLC: ')+info.source+
    (info.partial?(all?' · copertura limitata alla fonte disponibile':
       ' · granularità o copertura parziale della fonte'):'')+
    ' · periodo '+rangeLabel:
   info&&info.pricePoints?.length>=2?
    'Prezzi storici osservati: '+info.source+' · grafico a linea, NON candele OHLC':
   info&&info.error?info.error:'Dati storici non ancora disponibili per '+rangeLabel;
 }
 if(dates){
  dates.hidden=!all;
  if(all){
   if(info&&(info.candles.length>=2||info.pricePoints?.length>=2)){
    const series=info.candles.length>=2?info.candles:info.pricePoints;
    const first=series[0],last=series[series.length-1];
    const formatter=new Intl.DateTimeFormat('it-IT',{
     day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'
    });
    dates.textContent='Prima quotazione disponibile: '+formatter.format(new Date(first.t*1000))+
     '  ·  Ultima quotazione: '+formatter.format(new Date(last.t*1000))+
     '  ·  '+series.length+(info.pricePoints?.length>=2?' prezzi osservati (linea)':info.sampled?' candele campionate':' candele reali OHLC')+
     (info.partial?' · archivio incompleto':'');
   }else dates.textContent=info&&info.loading?
    'Caricamento delle prime e ultime quotazioni disponibili…':
    'Date storiche non disponibili da questa fonte.';
  }
 }
}
function chartSupportsRanges(asset){
 return !!asset&&['markets','bigtech','commodities','forex','crypto'].includes(asset.group);
}
function selectChartRange(range){
 const a=ASSET_BY_ID[state.dialogId];
 if(!chartSupportsRanges(a)||!CHART_PERIOD_BY_ID[range])return;
 chartFib.mode='idle';chartFib.draft=null;chartFib.view=null;chartFib.manualView=null;
 chartRange=range;
 if(chartFib.enabled&&!fibEntry()){chartFib.anchors[fibKey()]={method:'auto'};fibSave();}
 state.chartShift=0;state.chartHover=null;
 document.querySelectorAll('#assetDialog [data-chart-range]').forEach(button=>{
  const active=button.dataset.chartRange===range;
  button.classList.toggle('active',active);
  button.setAttribute('aria-pressed',String(active));
 });
 loadChartHistory();
 scheduleChartLiveRefresh();
}
// Build genuine second-resolution OHLC from actual Binance aggregate trades.
// No interpolation: periods without transactions remain absent.
// Use actual tick trades for second OHLC where the exchange exposes them.
// Otherwise retain an honest, labelled lower-resolution chart rather than an empty one.
/* Exact native Binance 1-second candles, paginated to cover the entire
   selected 2/10/30/60-minute window. Never fill absent exchange bars. */
async function chartBinanceSecondOHLC(symbol,period,controller,now){
 if(!/^[A-Z0-9]{3,24}$/.test(symbol)||!period?.seconds)return null;
 const start=Math.floor((now-period.ms)/1000)*1000;
 const requests=[];
 for(let t=start;t<=now;t+=950000){
  requests.push({from:t,to:Math.min(now,t+949999)});
  if(requests.length>=5)break;
 }
 for(const host of ['https://data-api.binance.vision','https://api.binance.com']){
  try{
   const pages=await Promise.all(requests.map(async window=>{
    const url=host+'/api/v3/klines?symbol='+encodeURIComponent(symbol)+
     '&interval=1s&startTime='+window.from+'&endTime='+window.to+'&limit=1000';
    const response=await fetch(url,{signal:controller.signal,cache:'no-store'});
    if(!response.ok)throw Error('Binance 1s HTTP '+response.status);
    const raw=await response.json();
    if(!Array.isArray(raw))throw Error('Formato Binance 1s non valido');
    return raw;
   }));
   const actual=chartNormalizeCandles(pages.flat(),'Binance',start,now,1000);
   if(actual.length<2)throw Error('Candele 1s insufficienti');
   const grouped=new Map();
   for(const tick of actual){
    const t=Math.floor(tick.t*1000/period.step)*period.step/1000;
    const bar=grouped.get(t);
    if(bar){
     bar.h=Math.max(bar.h,tick.h);bar.l=Math.min(bar.l,tick.l);bar.c=tick.c;
    }else grouped.set(t,{t,o:tick.o,h:tick.h,l:tick.l,c:tick.c});
   }
   const candles=[...grouped.values()].sort((a,b)=>a.t-b.t);
   if(candles.length<2)throw Error('Intervalli con scambi insufficienti');
   const partial=candles[0].t*1000>start+period.step*2||
    candles.at(-1).t*1000<now-period.step*3;
   return {candles,source:'Binance Spot · '+symbol+' · OHLC '+period.seconds+
    's da candele native reali a 1s · copertura effettiva della fonte',
    partial,visibleCount:Math.min(140,candles.length)};
  }catch(_error){if(controller.signal.aborted)break;}
 }
 return null;
}
async function loadSecondChartHistory(force=false){
 const asset=ASSET_BY_ID[state.dialogId],selected=chartRange;
 const period=CHART_PERIOD_BY_ID[selected];
 if(!asset||!period||!period.seconds)return;
 const seq=++chartFetchState.sequence;
 if(chartFetchState.abort)chartFetchState.abort.abort();
 chartFetchState.abort=null;
 const key=asset.id+':'+selected,cached=chartFetchState.cache.get(key);
 if(!force&&cached&&Date.now()-cached.loadedAt<15000){
  chartSeries={...cached,id:asset.id,range:selected,loading:false};
  updateChartHistoryStatus();scheduleDetailChartDraw();return;
 }
 chartSeries=chartSeries.id===asset.id&&chartSeries.range===selected&&chartSeries.candles.length>=2?
  {...chartSeries,loading:true,error:''}:
  {id:asset.id,range:selected,candles:[],source:'',loading:true,error:'',partial:false};
 updateChartHistoryStatus();scheduleDetailChartDraw();
 const controller=new AbortController();chartFetchState.abort=controller;
 const timer=setTimeout(()=>controller.abort(),8500);
 const now=Date.now();
 let candles=[],source='',partial=true,visibleCount=0,error='',sampled=false,resolutionFallback='';
 try{
  if(asset.group==='crypto'){
   const isOre=asset.id==='ore',symbol=isOre?'ore_usdt':asset.id.toUpperCase()+'USDT';
   // Binance publishes native 1-second OHLC. Aggregate *complete real bars*
   // into 5s/15s/30s rather than inferring prices from minute bars.
   if(!isOre){
    const verified=CHART_APPROVED_BINANCE_SPOT[asset.id];
    if(verified){
     const resolved=await chartBinanceSecondOHLC(verified,period,controller,now);
     if(resolved){
      candles=resolved.candles;source=resolved.source;
      visibleCount=resolved.visibleCount;partial=resolved.partial;
     }
    }
   }else{
    const paths=[
     'https://api.lbank.info/v2/supplement/trades.do?symbol=ore_usdt&size=500',
     'https://api.lbkex.com/v2/trades.do?symbol=ore_usdt&size=500'
    ];
    for(const url of paths){
     try{
      const response=await fetch(url,{signal:controller.signal,cache:'no-store'});
      if(!response.ok)throw Error('HTTP '+response.status);
      const payload=await response.json();
      if(!Array.isArray(payload)&&Number(payload.error_code||0)!==0)throw Error('Exchange error');
      const rows=Array.isArray(payload)?payload:Array.isArray(payload.data)?payload.data:[];
      const ticks=rows.map(trade=>{
       const raw=Number(trade.time??trade.date_ms);
       return {t:raw<1e11?raw*1000:raw,p:Number(trade.price)};
      }).filter(x=>Number.isFinite(x.t)&&Number.isFinite(x.p)&&x.p>0)
       .sort((a,b)=>a.t-b.t);
      if(ticks.length<2)throw Error('Insufficient trades');
      const grouped=new Map();
      for(const trade of ticks){
       const t=Math.floor(trade.t/period.step)*period.step/1000;
       const bar=grouped.get(t);
       if(bar){bar.h=Math.max(bar.h,trade.p);bar.l=Math.min(bar.l,trade.p);bar.c=trade.p;}
       else grouped.set(t,{t,o:trade.p,h:trade.p,l:trade.p,c:trade.p});
      }
      candles=[...grouped.values()].sort((a,b)=>a.t-b.t);
      if(candles.length<2)throw Error('Insufficient second candles');
      source='LBank Spot · ORE/USDT · OHLC '+selected+
       ' da operazioni reali (storico recente e parziale)';
      visibleCount=Math.min(120,candles.length);
      break;
     }catch(err){if(controller.signal.aborted)break;}
    }
   }
  }
  if(candles.length<2){
   // Index, technology, big-tech, commodity and FX snapshots provide verified
   // 1-minute OHLC but not tick trades. Preserve the original timestamps and
   // label the resolution: never split one 1m bar into fictitious second bars.
   const crypto=asset.group==='crypto';
   const fallbackUrls=crypto?
    (asset.id==='ore'?
     ['./ore-chart-history.json?v='+Math.floor(now/60000)]:
     CHART_APPROVED_BINANCE_SPOT[asset.id]?
      chartMarketUrls(asset,{interval:'1m',lbank:'minute1',step:60000},now-3600000,now)
       .filter(endpoint=>endpoint.venue==='Binance').map(endpoint=>endpoint.url):[]):
    ['./chart-history/'+encodeURIComponent(asset.id)+'.json?v='+Math.floor(now/120000)];
   for(const url of fallbackUrls){
    try{
     const response=await fetch(url,{signal:controller.signal,cache:'no-store'});
     if(!response.ok)throw Error('HTTP '+response.status);
     const data=await response.json();
     let raw=[],venue='Yahoo';
     if(!crypto){
      if(data.id!==asset.id||data.symbol!==asset.symbol||!data.sets)throw Error('Wrong instrument');
      raw=data.sets['1m']?.candles||data.sets['5m']?.candles||[];
      source='Yahoo Finance · '+(data.sets['1m']?'1m':'5m')+
       ' reali · feed al secondo non disponibile ('+selected+' selezionato)';
     }else if(asset.id==='ore'){
      if(data.pair!=='ORE/USDT'||!data.sets)throw Error('Wrong market');
      raw=data.sets.minute1?.candles||data.sets.minute5?.candles||[];
      venue='LBank';source='LBank Spot · ORE/USDT · '+
       (data.sets.minute1?'1m':'5m')+' reali · feed al secondo non disponibile ('+selected+' selezionato)';
     }else{
      venue=url.includes('binance')?'Binance':'LBank';
      raw=venue==='Binance'?data:(Array.isArray(data)?data:data.data);
      source=venue+' Spot · '+asset.id.toUpperCase()+
       ' · 1m reale · feed al secondo non disponibile ('+selected+' selezionato)';
     }
     candles=chartNormalizeCandles(raw,venue,0,now,60000);
     if(candles.length<2){candles=[];continue;}
     visibleCount=Math.min(120,candles.length);
     partial=true;
     // The selected seconds cannot be reconstructed from real minute OHLC.
     source+=' · vista alternativa: ultime 1H, non '+selected;
     break;
    }catch(err){
     if(controller.signal.aborted)break;
    }
   }
  }
  if(candles.length<2&&asset.group==='crypto'&&asset.id!=='ore'){
   // Missing seconds data: a truthfully labelled longer window is better
   // than a blank plot, but must never masquerade as native 1s/5s/15s/30s.
   const fallback=await chartCryptoIntradayResolution(
    asset,CHART_PERIOD_BY_ID['1h'],now-3600000,now);
   if(fallback?.candles?.length>=2){
    candles=fallback.candles.slice(-80);
    visibleCount=Math.min(80,candles.length);
    source='Vista alternativa 1H (non '+selected+') · '+fallback.source;
    partial=true;
    sampled=fallback.sampled===true;
    resolutionFallback='1H';
   }
  }
 }catch(err){error=String(err?.message||err);}
 finally{clearTimeout(timer);}
 if(seq!==chartFetchState.sequence)return;
 if(candles.length>=2){
  const result={id:asset.id,range:selected,candles,source,loading:false,
   error:'',partial,sampled,visibleCount,
   resolutionFallback:resolutionFallback||(source.includes('vista alternativa')?'1H':''),
   loadedAt:Date.now()};
  chartSeries=result;chartFetchState.cache.set(key,result);
  if(chartFetchState.cache.size>100)
   chartFetchState.cache.delete(chartFetchState.cache.keys().next().value);
 }else{
  chartSeries={id:asset.id,range:selected,candles:[],source:'',loading:false,
   error:'Nessun dato OHLC verificato disponibile per '+asset.name+
    '. Il feed al secondo non è disponibile; riprova con Aggiorna o 1H.'+
    (error?' '+error:''),partial:false};
 }
 updateChartHistoryStatus();scheduleDetailChartDraw();
}


// CoinGecko OHLC uses the *exact coin ID* from the 220-coin catalog.
// Free endpoints return 30-minute / 4-hour / 4-day candles depending on
// the time window. Preserve that true resolution; no synthetic bars.
async function chartCoinGeckoCandles(asset,days,controller){
 const token=asset?.coingeckoId;
 if(typeof token!=='string'||!/^[a-z0-9-]{1,100}$/.test(token))return [];
 const url='https://api.coingecko.com/api/v3/coins/'+encodeURIComponent(token)+
  '/ohlc?vs_currency=usd&days='+days+'&precision=full';
 const response=await fetch(url,{signal:controller.signal,cache:'no-store'});
 if(!response.ok)throw Error('CoinGecko OHLC HTTP '+response.status);
 const raw=await response.json();
 if(!Array.isArray(raw))throw Error('OHLC CoinGecko non validi');
 return chartReadAllCandles(raw.filter(row=>Array.isArray(row)&&row.length>=5).map(row=>[
  Math.floor(Number(row[0])/1000),row[1],row[2],row[3],row[4]
 ]));
}
// Same-origin archives avoid mobile CORS/429 problems. A live CoinGecko call
// is a genuine fallback when the CI archive has not yet published the coin.
async function chartExtendedCryptoHistory(asset,period,from,now,force=false){
 const controller=new AbortController();
 chartFetchState.abort=controller;
 const timer=setTimeout(()=>controller.abort(),13000);
 const isLong=!!period.months&&period.months>1;
 const useArchive=period.months||period.ms>=86400000;
 let saved=null;
 const keep=rows=>chartReadAllCandles(rows)
  .filter(c=>c.t*1000>=from&&c.t*1000<=now+60000);
 const describe=(rows,resolution,origin)=>({
  candles:rows,source:origin+' · OHLC '+resolution+
   ' reali in USD · risoluzione effettiva della fonte',
  partial:true
 });
 const savedResult=()=>{
  if(!saved||saved.id!==asset.id||saved.coingeckoId!==asset.coingeckoId)return null;
  const origin=String(saved.source||'').startsWith('Yahoo Finance')?
   'Archivio Yahoo Finance':String(saved.source||'').startsWith('CryptoCompare')?
   'Archivio CryptoCompare':'Archivio CoinGecko';
  const resolution=saved.timeframe==='1mo'?'1 mese':saved.timeframe==='1d'?'1 giorno':'4 giorni';
  const order=isLong?[
   ['candles',resolution],['recentCandles','4 ore']
  ]:[
   ['recentCandles','4 ore'],['candles',resolution]
  ];
  for(const [key,res] of order){
   const rows=keep(saved[key]);
   if(rows.length>=2)return describe(rows,res,key==='recentCandles'?'Archivio CoinGecko':origin);
  }
  return null;
 };
 try{
  if(useArchive){
   try{
    const path='./chart-history/crypto/'+encodeURIComponent(asset.id)+
     '.json?v='+Math.floor(Date.now()/300000);
    const response=await fetch(path,{cache:'no-store',signal:controller.signal});
    if(response.ok)saved=await response.json();
   }catch(error){if(controller.signal.aborted)throw error;}
  }
  const archive=savedResult();
  // A tiny number of monthly OHLC candles is too coarse for a detail chart.
  // Where a licensed source publishes daily observed prices, close-to-close
  // daily candles are a truthful, denser alternative (explicitly sampled).
  if(period.months&&(!archive||archive.candles.length<14)){
   try{
    const savedPrices=await chartLoadObservedPriceArchive(asset,controller.signal);
    const within=savedPrices?.points.filter(p=>
     p.t*1000>=from-86400000&&p.t*1000<=now+60000)||[];
    const sampled=chartSampledMoves(within,86400);
    if(sampled.length>=8)return {
     candles:sampled,source:savedPrices.source+
      ' · variazioni giornaliere campionate (non OHLC exchange)',
     sampled:true,partial:true,visibleCount:sampled.length
    };
   }catch(_error){/* Restore the real monthly OHLC archive if available. */}
  }
  if(period.months&&(!archive||archive.candles.length<14)){
   try{
    // For tokens without 30–90 days of exchange OHLC, the real hourly
    // observations from the last two weeks are a clearly partial fallback.
    const snapshot=await chartCryptoIntradayResolution(
     asset,CHART_PERIOD_BY_ID['2W'],now-14*86400000,now);
    if(snapshot?.candles?.length>=8&&
       (!archive||snapshot.candles.length>archive.candles.length*1.6)){
     return {...snapshot,partial:true,
      source:snapshot.source+' · ultime settimane disponibili, non tutto il periodo '+
       period.months+'M'};
    }
   }catch(_error){/* A genuine monthly OHLC archive remains preferred. */}
  }
  if(archive&&!force)return archive;
  // When OHLC is unavailable, a daily sampled-price LINE can still show
  // genuine historical movement over 2D/1W/1M, never synthetic candles.
  if(!archive&&(period.months||period.ms>=86400000)){
   try{
    const savedPrices=await chartLoadObservedPriceArchive(asset,controller.signal);
    const pricePoints=savedPrices?.points.filter(p=>p.t*1000>=from&&p.t*1000<=now+60000)||[];
    if(pricePoints.length>=2)return {
     kind:'price-line',candles:[],pricePoints,source:savedPrices.source,partial:true
    };
   }catch(_error){/* Some assets only have exchange OHLC, not sampled prices. */}
  }
  const days=period.months?(period.months===1?30:365):
   period.ms<=43200000?1:period.ms<=604800000?7:30;
  try{
   const rows=keep(await chartCoinGeckoCandles(asset,days,controller));
   if(rows.length>=2){
    const resolution=days===1?'30 minuti':days<=30?'4 ore':'4 giorni';
    return describe(rows,resolution,'CoinGecko');
   }
  }catch(_error){}
  return archive;
 }finally{clearTimeout(timer);}
}
/* Common verified intraday history for Markets and Forza mercato.
   A sampled body spans two actual recorded prices; no OHLC is invented. */
function chartSampledMoves(points,seconds){
 if(!Array.isArray(points)||points.length<2||!Number.isFinite(seconds)||seconds<60)return [];
 const buckets=new Map();
 for(const p of points){
  const t=Number(p?.t),v=Number(p?.v??p?.p);
  if(!Number.isFinite(t)||!Number.isFinite(v)||v<=0||t<946684800)continue;
  buckets.set(Math.floor(t/seconds)*seconds,v);
 }
 const samples=[...buckets.entries()].sort((a,b)=>a[0]-b[0]),bars=[];
 for(let i=1;i<samples.length;i++){
  const [t,c]=samples[i],[prev,o]=samples[i-1];
  if(t-prev>seconds*2)continue;
  bars.push({t,o,h:Math.max(o,c),l:Math.min(o,c),c,sampled:true});
 }
 return bars;
}
async function chartCryptoIntradayResolution(asset,period,from,now){
 if(asset?.group!=='crypto'||!asset.coingeckoId||asset.id==='ore'||
  !period||period.months||period.all||!period.ms)return null;
 const choice=period.ms<=3600000?'1H':period.ms<=18000000?'4H':
  period.ms<=86400000?'1D':period.ms<=604800000?'1W':'2W';
 const seconds=choice==='1H'?300:choice==='4H'?600:
  choice==='1D'?1800:3600;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6500);
 const read=async path=>{
  try{
   const response=await fetch('./chart-history/crypto/'+path+'/'+
    encodeURIComponent(asset.id)+'.json?v='+Math.floor(now/3600000),
    {signal:controller.signal,cache:'force-cache'});
   if(!response.ok)return null;
   const data=await response.json();
   if(data?.id!==asset.id||data.coingeckoId!==asset.coingeckoId)return null;
   return data;
  }catch(_error){return null}
 };
 try{
  const [ohlc,observations]=await Promise.all([read('ohlc'),read('intraday')]);
  let bars=[],origin='',resolution='';
  if(ohlc?.kind==='verified-ohlc'){
   const set=period.ms<=86400000?ohlc.sets?.short:ohlc.sets?.week;
   bars=chartReadAllCandles(set?.candles).filter(
    c=>c.t*1000>=from-period.step&&c.t*1000<=now+60000);
   if(bars.length>=2){
    origin=set?.source||ohlc.source||'Archivio OHLC verificato';
    resolution=set?.interval||'OHLC';
   }
  }
  let sampled=[];
  if(observations?.kind==='observed-price-line'){
   const points=choice==='2W'?
    chartReadHistoricalPricePoints(observations.periods?.['2W']||
     observations.periods?.['1W']):
    forceMarketPricePoints(observations.periods?.[choice],choice,now);
   sampled=chartSampledMoves(points,seconds).filter(
    c=>c.t*1000>=from-seconds*1000&&c.t*1000<=now+60000);
  }
  if(sampled.length>=8&&(bars.length<8||sampled.length>bars.length*1.6)){
   return {candles:sampled,sampled:true,partial:true,
    source:String(observations.source||'Prezzi osservati reali').slice(0,120)+
     ' · campionamento '+seconds/60+' min (non OHLC exchange)',
    visibleCount:sampled.length};
  }
  if(bars.length>=2)return {candles:bars,sampled:false,partial:
   bars.at(-1).t*1000<now-14400000||bars[0].t*1000>from+period.ms*.35,
   source:origin+' · OHLC '+resolution+' reale',visibleCount:bars.length};
  if(sampled.length>=2)return {candles:sampled,sampled:true,partial:true,
   source:String(observations.source||'Prezzi osservati reali').slice(0,120)+
    ' · campionamento '+seconds/60+' min (non OHLC exchange)',
   visibleCount:sampled.length};
  if(!CHART_APPROVED_BINANCE_SPOT[asset.id]){
   // Last resort for small tokens with no published intraday archive.
   // Both providers use the exact CoinGecko ID; their values are observed
   // prices only, so the bars remain visibly marked as sampled.
   const remotePeriod=choice==='2W'?'1W':choice;
   const responses=await Promise.all([
    forceMarketObservedDirect(asset,remotePeriod,now).catch(()=>null),
    forceMarketObservedCoinGecko(asset,remotePeriod,now).catch(()=>null)
   ]);
   for(const found of responses){
    if(!found?.points?.length)continue;
    const genuine=chartSampledMoves(found.points,seconds).filter(
     c=>c.t*1000>=from-seconds*1000&&c.t*1000<=now+60000);
    if(genuine.length>=2)return {
     candles:genuine,sampled:true,partial:true,visibleCount:genuine.length,
     source:String(found.source||'Prezzi verificati').slice(0,120)+
      ' · movimenti campionati, non OHLC · storico parziale '+choice
    };
   }
  }
  return null;
 }finally{clearTimeout(timer)}
}
async function loadCryptoChartHistory(force=false){
 const asset=ASSET_BY_ID[state.dialogId];
 if(!asset||asset.group!=='crypto')return;
 // ORE/USDT is only on LBank; same-site verified candles survive CORS blocks.
 if(asset.id==='ore')return loadOreChartHistory(force);
 const selected=chartRange,period=CHART_PERIOD_BY_ID[selected];
 const seq=++chartFetchState.sequence;
 if(chartFetchState.abort)chartFetchState.abort.abort();
 chartFetchState.abort=null;
 const key=asset.id+':'+selected,cached=chartFetchState.cache.get(key);
 if(!force&&cached&&Date.now()-cached.loadedAt<60000){
  chartSeries={...cached,id:asset.id,range:selected,loading:false,error:''};
  updateChartHistoryStatus();
  scheduleDetailChartDraw();
  return;
 }
 chartSeries=chartSeries.id===asset.id&&chartSeries.range===selected&&chartSeries.candles.length>=2?
  {...chartSeries,loading:true,error:''}:
  {id:asset.id,range:selected,candles:[],source:'',loading:true,error:'',partial:false};
 updateChartHistoryStatus();
 scheduleDetailChartDraw();
 const now=Date.now(),from=chartStartTime(period,now);
 let failure='Impossibile ricevere le candele OHLC per '+selected+' dalle fonti disponibili.';
 // Real same-site OHLC or sampled observed prices for every listed crypto.
 // Without this, extended coins often show only two 30-minute candles on 1H.
 let firstParty=null;
 try{firstParty=await chartCryptoIntradayResolution(asset,period,from,now)}
 catch(_error){/* Some assets still have no verified history. */}
 if(seq!==chartFetchState.sequence)return;
 // Verified 1m / 15m exchange OHLC has substantially more candles than
 // published 5m / 1h archives on these ranges. Try it first, retaining
 // the trusted same-origin archive when direct requests fail or are blocked.
 const preferExchange=!!CHART_APPROVED_BINANCE_SPOT[asset.id]&&
  (period.ms<=86400000||period.ms>=172800000&&period.ms<=259200000||
   period.ms>=1209600000);
 if(firstParty?.candles?.length>=2&&!preferExchange){
  const output={id:asset.id,range:selected,...firstParty,loading:false,error:'',
   loadedAt:Date.now()};
  chartSeries=output;chartFetchState.cache.set(key,output);
  if(chartFetchState.cache.size>100)
   chartFetchState.cache.delete(chartFetchState.cache.keys().next().value);
  updateChartHistoryStatus();scheduleDetailChartDraw();return;
 }
 for(const endpoint of chartMarketUrls(asset,period,from,now)){
  if(seq!==chartFetchState.sequence)return;
  const controller=new AbortController();
  chartFetchState.abort=controller;
  const timeout=setTimeout(()=>controller.abort(),6500);
  try{
   const response=await fetch(endpoint.url,{signal:controller.signal,cache:'no-store'});
   if(!response.ok)throw new Error('HTTP '+response.status);
   const payload=await response.json();
   if(endpoint.venue==='LBank'&&payload&&!Array.isArray(payload)&&
       payload.error_code!==undefined&&Number(payload.error_code)!==0){
    throw new Error('Mercato LBank non disponibile');
   }
   const raw=endpoint.venue==='Binance'?payload:
    (Array.isArray(payload)?payload:payload&&payload.data);
   const candles=chartNormalizeCandles(raw,endpoint.venue,from,now,period.step);
   if(candles.length<2)throw new Error('Candele insufficienti');
   if(seq!==chartFetchState.sequence)return;
   const result={id:asset.id,range:selected,candles,source:endpoint.source,
    loading:false,error:'',partial:false,loadedAt:Date.now()};
   chartSeries=result;
   chartFetchState.cache.set(key,result);
   if(chartFetchState.cache.size>35)chartFetchState.cache.delete(chartFetchState.cache.keys().next().value);
   updateChartHistoryStatus();
   scheduleDetailChartDraw();
   return;
  }catch(err){
   failure='Impossibile caricare '+selected+' da Binance/LBank. Verifica rete o disponibilità del mercato.';
  }finally{clearTimeout(timeout)}
 }
 // If Binance cannot be reached, restore the finer-grained verified
 // archive instead of returning a blank chart or coarse CoinGecko result.
 if(firstParty?.candles?.length>=2){
  const output={id:asset.id,range:selected,...firstParty,loading:false,error:'',
   loadedAt:Date.now()};
  chartSeries=output;chartFetchState.cache.set(key,output);
  if(chartFetchState.cache.size>100)
   chartFetchState.cache.delete(chartFetchState.cache.keys().next().value);
  updateChartHistoryStatus();scheduleDetailChartDraw();return;
 }
 // If a verified Binance pair has no usable candles, resolve the asset by
 // its exact CoinGecko identity. Other extended coins go straight here.
 // New crypto are resolved by CoinGecko ID: ticker-only exchange pairs
 // are ambiguous and may refer to an entirely different project.
 if(asset.extended){
  let result=null;
  try{result=await chartExtendedCryptoHistory(asset,period,from,now,force);}
  catch(_error){/* Missing or rate-limited upstream history stays unavailable. */}
  if(seq!==chartFetchState.sequence)return;
  if(result?.candles?.length>=2||result?.pricePoints?.length>=2){
   const output={id:asset.id,range:selected,candles:[],...result,loading:false,error:'',
    loadedAt:Date.now()};
   chartSeries=output;chartFetchState.cache.set(key,output);
   if(chartFetchState.cache.size>100)
    chartFetchState.cache.delete(chartFetchState.cache.keys().next().value);
   updateChartHistoryStatus();scheduleDetailChartDraw();return;
  }
  failure='CoinGecko non ha restituito candele OHLC verificate per '+asset.name+
   ' e il periodo '+selected+'. Prova TUTTO o un intervallo più ampio.';
 }
 if(seq!==chartFetchState.sequence)return;
 // Only use authenticated snapshot OHLC timestamps falling inside the chosen
 // period; never stretch daily prices into fictitious minute candles.
 const q=quote(asset.id),fallback=Array.isArray(q&&q.candles)?q.candles:[];
 const snapshot=period.ms>=604800000||period.months?
  fallback.map(x=>({t:Number(x.t),o:Number(x.o),h:Number(x.h),l:Number(x.l),c:Number(x.c)}))
   .filter(x=>[x.t,x.o,x.h,x.l,x.c].every(Number.isFinite)&&x.o>0&&x.h>=Math.max(x.o,x.c)&&
    x.l>0&&x.l<=Math.min(x.o,x.c)&&x.t*1000>=from&&x.t*1000<=now):[];
 chartSeries={id:asset.id,range:selected,candles:snapshot,source:q&&q.candleSource||'Snapshot di mercato',
  loading:false,error:snapshot.length>=2?'':failure,partial:snapshot.length>=2};
 if(snapshot.length<2)chartSeries.candles=[];
 updateChartHistoryStatus();
 scheduleDetailChartDraw();
}
async function loadOreChartHistory(force=false){
 const asset=ASSET_BY_ID[state.dialogId];
 if(!asset||asset.id!=='ore')return;
 const selected=chartRange,period=CHART_PERIOD_BY_ID[selected];
 if(!period)return;
 const seq=++chartFetchState.sequence;
 if(chartFetchState.abort)chartFetchState.abort.abort();
 chartFetchState.abort=null;
 const key='ore:'+selected,cached=chartFetchState.cache.get(key);
 if(!force&&cached&&Date.now()-cached.loadedAt<60000){
  chartSeries={...cached,id:'ore',range:selected,loading:false,error:''};
  updateChartHistoryStatus();
  scheduleDetailChartDraw();
  return;
 }
 chartSeries=chartSeries.id==='ore'&&chartSeries.range===selected&&chartSeries.candles.length>=2?
  {...chartSeries,loading:true,error:''}:
  {id:'ore',range:selected,candles:[],source:'',loading:true,error:'',partial:false};
 updateChartHistoryStatus();
 scheduleDetailChartDraw();
 const now=Date.now();
 const endpoints=chartMarketUrls(asset,period,now-period.step*750,now);
 const methods=force?['live','snapshot']:['snapshot','live'];
 let error='Candele ORE/USDT non disponibili dalle fonti LBank.';
 for(const method of methods){
  if(seq!==chartFetchState.sequence)return;
  const candidates=method==='snapshot'?
   [{source:'',url:'./ore-chart-history.json?v='+Math.floor(now/60000)}]:
   endpoints;
  for(const candidate of candidates){
   if(seq!==chartFetchState.sequence)return;
   const controller=new AbortController();
   chartFetchState.abort=controller;
   const timeout=setTimeout(()=>controller.abort(),method==='snapshot'?6000:6500);
   try{
    const response=await fetch(candidate.url,{signal:controller.signal,cache:'no-store'});
    if(!response.ok)throw Error('HTTP '+response.status);
    const payload=await response.json();
    let raw,source;
    if(method==='snapshot'){
     if(!payload||payload.mint!=='oreoU2P8bN6jkk3jbaiVxYnG1dCXcYxwhwyK9jSybcp'||
      payload.pair!=='ORE/USDT'||!payload.sets)throw Error('Snapshot ORE non presente');
     // LBank may intermittently omit 8-hour bars. Genuine 4-hour OHLC
     // is an exact, finer-grained fallback for the three-month view.
     const resolution=payload.sets[period.lbank]?period.lbank:
      (period.lbank==='hour8'&&payload.sets.hour4?'hour4':period.lbank);
     const set=payload.sets[resolution];
     if(!set)throw Error('Candele ORE '+resolution+' non disponibili');
     raw=set.candles;
     source='LBank Spot · ORE/USDT · '+resolution+' · dati verificati';
    }else{
     if(!payload||typeof payload!=='object'&& !Array.isArray(payload))throw Error('Risposta LBank non valida');
     if(!Array.isArray(payload)&&
        (Number(payload.error_code||0)!==0||
         String(payload.result??'true').toLowerCase()==='false'))throw Error('Errore LBank');
     raw=Array.isArray(payload)?payload:payload.data;
     source=candidate.source+' · '+period.lbank;
    }
    const bars=chartNormalizeCandles(raw,'LBank',0,now,period.step);
    if(bars.length<2)throw Error('Candele OHLC insufficienti');
    const last=bars[bars.length-1].t*1000;
    const from=chartStartTime(period,last);
    const visibleCount=bars.filter(bar=>bar.t*1000>=from&&bar.t*1000<=now).length;
    if(visibleCount<2)throw Error('Candele insufficienti per '+selected);
    if(seq!==chartFetchState.sequence)return;
    const delayed=now-last>Math.max(900000,period.step*2);
    const lastText=new Intl.DateTimeFormat('it-IT',{
     day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'
    }).format(new Date(last));
    const result={id:'ore',range:selected,candles:bars,visibleCount,
     source:source+' · '+(delayed?'ultima candela storica ':'ultima candela ')+lastText,
     loading:false,error:'',partial:false,loadedAt:Date.now()};
    chartSeries=result;
    chartFetchState.cache.set(key,result);
    if(chartFetchState.cache.size>90)chartFetchState.cache.delete(chartFetchState.cache.keys().next().value);
    updateChartHistoryStatus();
    scheduleDetailChartDraw();
    return;
   }catch(err){
    error='Storico ORE/USDT '+selected+' non disponibile (LBank). Verifica la connessione o riprova.';
   }finally{clearTimeout(timeout)}
  }
 }
 if(seq!==chartFetchState.sequence)return;
 // A genuine daily snapshot may still exist while LBank is unreachable.
 // Never stretch daily candles into invented hourly candles.
 const q=quote('ore'),old=Array.isArray(q&&q.candles)?q.candles:[];
 const daily=(period.months||period.ms>=604800000)?
  old.map(bar=>({t:Number(bar.t),o:Number(bar.o),h:Number(bar.h),
   l:Number(bar.l),c:Number(bar.c)})).filter(bar=>
    [bar.t,bar.o,bar.h,bar.l,bar.c].every(Number.isFinite)&&
    bar.t>946684800&&bar.o>0&&bar.l>0&&
    bar.h>=Math.max(bar.o,bar.c)&&bar.l<=Math.min(bar.o,bar.c)
   ).sort((a,b)=>a.t-b.t):[];
 if(daily.length>=2){
  const latest=daily[daily.length-1].t*1000;
  const from=chartStartTime(period,latest);
  const count=daily.filter(bar=>bar.t*1000>=from&&bar.t*1000<=now).length;
  if(count>=2){
   chartSeries={id:'ore',range:selected,candles:daily,visibleCount:count,
    source:'Candele giornaliere '+(q&&q.candleSource||'della fonte quotazioni'),
    loading:false,error:'',partial:true,loadedAt:Date.now()};
   updateChartHistoryStatus();
   scheduleDetailChartDraw();
   return;
  }
 }
 chartSeries={id:'ore',range:selected,candles:[],source:'',loading:false,error,partial:false};
 updateChartHistoryStatus();
 scheduleDetailChartDraw();
}
// Shared timeframe controls for every asset class; crypto continues to use
// its Binance/LBank route, while other markets use verified Yahoo snapshots.
function chartReadAllCandles(raw){
 if(!Array.isArray(raw))return [];
 const seen=new Map();
 const latest=Math.floor(Date.now()/1000)+86400*32;
 for(const item of raw){
  if(!Array.isArray(item)||item.length<5)continue;
  const t=Number(item[0]),o=Number(item[1]),h=Number(item[2]),
   l=Number(item[3]),close=Number(item[4]);
  // Supports indices with genuine pre-1970 timestamps, down to 1900.
  if(![t,o,h,l,close].every(Number.isFinite)||
   t < -2208988800||t > latest||o<=0||h<=0||l<=0||close<=0||
   h<Math.max(o,close)||l>Math.min(o,close))continue;
  seen.set(t,{t,o,h,l,c:close});
 }
 return [...seen.values()].sort((a,b)=>a.t-b.t);
}

// Real historical price observations are a line series, never fabricated OHLC.
function chartReadHistoricalPricePoints(raw){
 if(!Array.isArray(raw))return [];
 const seen=new Map(),latest=Math.floor(Date.now()/1000)+86400;
 for(const row of raw){
  if(!Array.isArray(row)||row.length<2)continue;
  const t=Number(row[0]),p=Number(row[1]);
  if(!Number.isFinite(t)||!Number.isFinite(p)||t<946684800||t>latest||p<=0)continue;
  seen.set(t,{t,p});
 }
 return [...seen.values()].sort((a,b)=>a.t-b.t);
}
/* Verified price observations are not exchange OHLC. When OHLC is absent,
   a weekly sampled candlestick shows FIRST/MAX/MIN/LAST *observed prices*
   from that week. It never claims a trade-based intraday high/low. */
function chartSampledCandlesFromPrices(points,days=7){
 if(!Array.isArray(points)||points.length<2)return [];
 const size=Math.max(1,Math.round(days))*86400;
 const buckets=new Map();
 const valid=points.filter(p=>p&&Number.isFinite(Number(p.t))&&
  Number.isFinite(Number(p.p))&&Number(p.p)>0)
  .slice().sort((a,b)=>Number(a.t)-Number(b.t));
 for(const point of valid){
  const t=Number(point.t),value=Number(point.p);
  const bucket=Math.floor((t+259200)/size)*size-259200;
  let group=buckets.get(bucket);
  if(!group){group={t,o:value,h:value,l:value,c:value,observations:0,sampled:true};buckets.set(bucket,group);}
  group.h=Math.max(group.h,value);
  group.l=Math.min(group.l,value);
  group.c=value;group.observations++;
 }
 return [...buckets.values()].filter(c=>c.observations>=2).sort((a,b)=>a.t-b.t);
}
/* Genuine observed price history fallback for coins without published OHLC.
   Never reconstruct exchange OHLC from one observed daily price. */
const chartObservedHistoryDirectCache=new Map();
const sharedCryptoObservedSnapshot={expiresAt:0,promise:null};
async function chartReadCatalogObservedSnapshots(asset,signal){
 // Same-origin verified price observations, gathered periodically for all
 // 288 assets. This is a price line and never exchange OHLC.
 if(!sharedCryptoObservedSnapshot.promise||Date.now()>sharedCryptoObservedSnapshot.expiresAt){
  sharedCryptoObservedSnapshot.expiresAt=Date.now()+5*60000;
  sharedCryptoObservedSnapshot.promise=fetch(
   './crypto-heatmap-data.json?v='+Math.floor(Date.now()/120000),
   {cache:'force-cache'}
  ).then(response=>response.ok?response.json():null)
   .catch(()=>null);
 }
 const payload=await sharedCryptoObservedSnapshot.promise;
 if(signal?.aborted||!Array.isArray(payload?.coins)||payload.catalogSize!==288)return null;
 const row=payload.coins.find(item=>item.localId===asset.id&&item.id===asset.coingeckoId);
 if(!row||!Array.isArray(row.priceObservations))return null;
 const points=chartReadHistoricalPricePoints(row.priceObservations);
 return points.length>=2?{points,
  source:'CoinGecko · rilevazioni osservate in USD (non OHLC exchange)'}:null;
}

async function chartLoadObservedPriceArchive(asset,signal){
 if(!asset||asset.group!=='crypto'||asset.id==='ore')return null;
 const url='./chart-history/crypto/prices/'+encodeURIComponent(asset.id)+
  '.json?v='+Math.floor(Date.now()/3600000);
 try{
  const response=await fetch(url,{signal,cache:'force-cache'});
  if(response.ok){
   const data=await response.json();
   if(data?.id===asset.id&&data.kind==='observed-price-line'&&
     (!asset.coingeckoId||data.coingeckoId===asset.coingeckoId)){
    const points=chartReadHistoricalPricePoints(data.points);
    if(points.length>=2)return {points,
     source:String(data.source||'Prezzi storici osservati').slice(0,180)};
   }
  }
 }catch(_error){/* Try the exact-ID price-history provider below. */}
 const coin=asset.coingeckoId;
 if(typeof coin!=='string'||!/^[a-z0-9-]{1,100}$/.test(coin))return null;
 const cached=chartObservedHistoryDirectCache.get(coin);
 if(cached&&Date.now()-cached.at<15*60000)return cached.result;
 const local=await chartReadCatalogObservedSnapshots(asset,signal);
 if(local?.points?.length>=2){
  chartObservedHistoryDirectCache.set(coin,{result:local,at:Date.now()});
  return local;
 }
 const key='coingecko:'+coin,now=Math.floor(Date.now()/1000);
 const params='?start='+(now-365*86400)+'&span=365&period=1d';
 try{
  const response=await fetch('https://coins.llama.fi/chart/'+encodeURIComponent(key)+params,
   {signal,cache:'no-store'});
  if(!response.ok)return null;
  const payload=await response.json(),entries=payload?.coins?.[key]?.prices;
  if(!Array.isArray(entries))return null;
  const points=chartReadHistoricalPricePoints(entries.map(row=>
   [row?.timestamp,row?.price]));
  const result=points.length>=2?
   {points,source:'DefiLlama · prezzi giornalieri osservati (non OHLC exchange)'}:null;
  if(result)chartObservedHistoryDirectCache.set(coin,{result,at:Date.now()});
  return result;
 }catch(_error){return null}
}
async function loadAllChartHistory(force=false){
 const asset=ASSET_BY_ID[state.dialogId];
 if(!chartSupportsRanges(asset)||chartRange!=='MAX')return;
 const id=asset.id;
 const seq=++chartFetchState.sequence;
 if(chartFetchState.abort)chartFetchState.abort.abort();
 chartFetchState.abort=null;
 const key=id+':MAX',cached=chartFetchState.cache.get(key);
 if(!force&&cached&&Date.now()-cached.loadedAt<300000){
  chartSeries={...cached,id,range:'MAX',loading:false,error:''};
  updateChartHistoryStatus();
  scheduleDetailChartDraw();
  return;
 }
 chartSeries={id,range:'MAX',candles:[],source:'',loading:true,error:'',partial:false};
 updateChartHistoryStatus();
 scheduleDetailChartDraw();
 const isOre=id==='ore',isCrypto=asset.group==='crypto';
 const path=isOre?'./ore-chart-history.json':
  isCrypto?'./chart-history/crypto/'+encodeURIComponent(id)+'.json':
  './chart-history/'+encodeURIComponent(id)+'.json';
 const controller=new AbortController();
 chartFetchState.abort=controller;
 const timeout=setTimeout(()=>controller.abort(),10500);
 let candles=[],source='',partial=false,archived=null,archivedPrices=null;
 let failure='Lo storico completo disponibile non è stato ancora pubblicato per '+asset.name+'.';
 try{
  const url=path+'?v='+Math.floor(Date.now()/300000);
  const response=await fetch(url,{cache:'no-store',signal:controller.signal});
  if(!response.ok)throw Error('Archivio storico HTTP '+response.status);
  const data=await response.json();
  let rows;
  if(isOre){
   if(!data||data.pair!=='ORE/USDT'||data.mint!=='oreoU2P8bN6jkk3jbaiVxYnG1dCXcYxwhwyK9jSybcp')throw Error('Identità ORE non verificata');
   const resolution=data.sets&&data.sets.day1?'day1':'hour4';
   rows=data.sets&&data.sets[resolution]&&data.sets[resolution].candles;
   source='LBank Spot · ORE/USDT · OHLC '+(resolution==='day1'?'giornaliero':'4 ore');
   partial=resolution!=='day1';
  }else if(isCrypto){
   if(!data||data.id!==id||
      (asset.coingeckoId&&data.coingeckoId&&data.coingeckoId!==asset.coingeckoId))
    throw Error('Identità CoinGecko diversa dalla crypto selezionata');
   archived=data;
   rows=data.candles;
   source=data.source||'Storico crypto verificato';
   partial=data.partial===true;
   if(partial&&data.historyDays)
    source+=' · storico disponibile fino a '+data.historyDays+' giorni';
  }else{
   if(!data||data.id!==id||data.symbol!==asset.symbol)throw Error('Storico diverso dallo strumento');
   rows=data.sets&&data.sets['1mo']&&data.sets['1mo'].candles;
   source='Yahoo Finance · OHLC storico · frequenza secondo la fonte';
  }
  candles=chartReadAllCandles(rows);
  if(candles.length<2)throw Error('Candele storiche insufficienti');
 }catch(error){
  candles=[];
  failure='Storico MAX di '+asset.name+' non disponibile o ancora in preparazione. Aggiorna più tardi.';
  if(isCrypto&&Array.isArray(archived?.recentCandles)){
   candles=chartReadAllCandles(archived.recentCandles);
   if(candles.length>=2){
    source='Archivio CoinGecko · OHLC 4 ore · ultimi 30 giorni disponibili';
    partial=true;failure='';
   }
  }
  // Use already-published, genuine observed prices BEFORE hitting the
  // rate-limited public OHLC endpoint. This keeps 228 market charts responsive.
  if(isCrypto&&candles.length<2&&id!=='ore'&&!controller.signal.aborted){
   try{archivedPrices=await chartLoadObservedPriceArchive(asset,controller.signal);}
   catch(_error){/* No sampled-price history indexed for this token. */}
  }
  // Only use CoinGecko when neither OHLC nor archived price lines exist.
  if(isCrypto&&candles.length<2&&!archivedPrices&&asset.coingeckoId&&!controller.signal.aborted){
   for(const days of [365,30]){
    try{
     const fetched=await chartCoinGeckoCandles(asset,days,controller);
     if(fetched.length>=2){
      candles=fetched;source='CoinGecko · OHLC '+
       (days===365?'4 giorni · ultimi 365 giorni':'4 ore · ultimi 30 giorni')+
       ' disponibili';
      partial=true;failure='';
      break;
     }
    }catch(_error){/* Missing history stays unavailable, not simulated. */}
    if(controller.signal.aborted)break;
   }
  }
 }finally{clearTimeout(timeout)}
 if(seq!==chartFetchState.sequence)return;
 if(candles.length<2){
  // Explicitly labelled partial fallback: a recent quote archive is never
  // presented as the entire lifetime of the selected financial instrument.
  const q=quote(id);
  candles=chartReadAllCandles(
   (Array.isArray(q&&q.candles)?q.candles:[]).map(row=>[
    row.t,row.o,row.h,row.l,row.c
   ])
  );
  source='Ultime candele disponibili · '+(q&&q.candleSource||'feed quotazioni');
  partial=true;
 }
 if(candles.length<2&&isCrypto&&id!=='ore'){
  const priceController=new AbortController(),timer=setTimeout(()=>priceController.abort(),9000);
  chartFetchState.abort=priceController;
  let observed=archivedPrices;
  if(!observed){
   try{observed=await chartLoadObservedPriceArchive(asset,priceController.signal);}
   catch(_error){/* The archive is absent for some tokens; don't invent a chart. */}
  }
  clearTimeout(timer);
  if(seq!==chartFetchState.sequence)return;
  if(observed?.points?.length>=2){
   const candles=chartSampledCandlesFromPrices(observed.points,7);
   if(candles.length>=2){
    const result={id,range:'MAX',candles,kind:'sampled-price-candles',sampled:true,
     source:observed.source+' · candele settimanali da prezzi osservati (non OHLC exchange)',
     partial:true,loading:false,error:'',loadedAt:Date.now()};
    chartSeries=result;
    chartFetchState.cache.set(key,result);
    if(chartFetchState.cache.size>100)
     chartFetchState.cache.delete(chartFetchState.cache.keys().next().value);
    updateChartHistoryStatus();scheduleDetailChartDraw();return;
   }
  }
 }
 // When a young asset has just a few monthly OHLC candles, verified
 // daily observed prices can produce a denser but explicitly partial chart.
 // No extra days, extrema or artificial prices are inserted.
 let sampledMax=false;
 if(isCrypto&&id!=='ore'&&candles.length>=2&&candles.length<16){
  try{
   const observed=archivedPrices||await chartLoadObservedPriceArchive(asset,controller.signal);
   const sampled=chartSampledMoves(observed?.points,86400);
   if(sampled.length>=8&&sampled.length>candles.length*1.6){
    candles=sampled;sampledMax=true;partial=true;failure='';
    source=observed.source+' · movimenti giornalieri campionati (non OHLC exchange) · storico parziale';
   }
  }catch(_error){/* Keep valid genuine monthly OHLC if prices are unavailable. */}
 }
 if(candles.length>=2){
  const result={id,range:'MAX',candles,visibleCount:candles.length,
   sampled:sampledMax,source,partial,loading:false,error:partial?failure:'',
   loadedAt:Date.now()};
  chartSeries=result;
  chartFetchState.cache.set(key,result);
  if(chartFetchState.cache.size>100)
   chartFetchState.cache.delete(chartFetchState.cache.keys().next().value);
 }else{
  chartSeries={id,range:'MAX',candles:[],source:'',loading:false,error:failure,partial:false};
 }
 updateChartHistoryStatus();
 scheduleDetailChartDraw();
}
function loadChartHistory(force=false){
 const asset=ASSET_BY_ID[state.dialogId];
 if(!chartSupportsRanges(asset))return;
 if(CHART_PERIOD_BY_ID[chartRange]?.seconds)return loadSecondChartHistory(force);
 if(chartRange==='MAX')return loadAllChartHistory(force);
 return asset.group==='crypto'?loadCryptoChartHistory(force):loadMarketChartHistory(force);
}
function chartMarketInterval(period){
 if(period.months)return '1d';
 if(period.ms<=18000000)return '1m';
 if(period.ms<=259200000)return '5m';
 return '60m';
}
function chartDailyCandles(asset){
 const q=quote(asset.id);
 const source=Array.isArray(q&&q.candles)?q.candles:[];
 return source.map(row=>({
  t:Number(row.t),o:Number(row.o),h:Number(row.h),
  l:Number(row.l),c:Number(row.c)
 })).filter(row=>
  [row.t,row.o,row.h,row.l,row.c].every(Number.isFinite)&&
  row.t>946684800&&row.o>0&&row.h>0&&row.l>0&&row.c>0&&
  row.h>=Math.max(row.o,row.c)&&row.l<=Math.min(row.o,row.c)
 ).sort((a,b)=>a.t-b.t);
}
async function loadMarketChartHistory(force=false){
 const asset=ASSET_BY_ID[state.dialogId];
 if(!asset||asset.group==='crypto'||!chartSupportsRanges(asset))return;
 const selected=chartRange,period=CHART_PERIOD_BY_ID[selected];
 if(!period)return;
 const seq=++chartFetchState.sequence;
 if(chartFetchState.abort)chartFetchState.abort.abort();
 chartFetchState.abort=null;
 const key=asset.id+':'+selected,cached=chartFetchState.cache.get(key);
 if(!force&&cached&&Date.now()-cached.loadedAt<120000){
  chartSeries={...cached,id:asset.id,range:selected,loading:false,error:''};
  updateChartHistoryStatus();
  scheduleDetailChartDraw();
  return;
 }
 chartSeries=chartSeries.id===asset.id&&chartSeries.range===selected&&chartSeries.candles.length>=2?
  {...chartSeries,loading:true,error:''}:
  {id:asset.id,range:selected,candles:[],source:'',loading:true,error:'',partial:false};
 updateChartHistoryStatus();
 scheduleDetailChartDraw();
 let candles=[],source='',failure='',visibleCount=0;
 const now=Date.now();
 if(period.months){
  // The main dashboard already publishes a complete, verified daily OHLC
  // series. Filtering actual daily candles avoids fictitious hourly prices.
  const daily=chartDailyCandles(asset);
  const newest=daily.length?daily[daily.length-1].t*1000:now;
  const from=chartStartTime(period,newest);
  const within=daily.filter(row=>row.t*1000>=from&&row.t*1000<=now);
  visibleCount=within.length;
  candles=within.length>=2?daily:[];
  source='Yahoo Finance · candele giornaliere';
  if(candles.length<2)failure='Candele giornaliere non disponibili per '+selected+'.';
 }else{
  const interval=chartMarketInterval(period);
  const controller=new AbortController();
  chartFetchState.abort=controller;
  const timer=setTimeout(()=>controller.abort(),9500);
  try{
   const url='./chart-history/'+encodeURIComponent(asset.id)+'.json?v='+
    Math.floor(now/120000);
   const response=await fetch(url,{cache:'no-store',signal:controller.signal});
   if(!response.ok)throw Error('Snapshot storico HTTP '+response.status);
   const payload=await response.json();
   if(!payload||payload.id!==asset.id||payload.symbol!==asset.symbol||
      !payload.sets||!payload.sets[interval])throw Error('Nessuno storico verificato');
   const entry=payload.sets[interval];
   const bars=chartNormalizeCandles(entry.candles,'Yahoo',0,now,period.step);
   if(bars.length<2)throw Error('Candele OHLC insufficienti');
   const latest=bars[bars.length-1].t*1000;
   const from=chartStartTime(period,latest);
   const within=bars.filter(row=>row.t*1000>=from&&row.t*1000<=now);
   if(within.length<2)throw Error('Nessuna candela nel periodo '+selected);
   visibleCount=within.length;
   candles=bars;
   const delayed=now-latest>4*3600000;
   const date=new Intl.DateTimeFormat('it-IT',{
    day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'
   }).format(new Date(latest));
   source='Yahoo Finance · '+interval+' · '+(delayed?'ultima sessione':'ultima candela')+' '+date;
  }catch(error){
   failure='Storico '+interval+' non disponibile per '+asset.name+
    '. Controlla il feed Yahoo Finance o riprova più tardi.';
  }finally{clearTimeout(timer)}
 }
 if(seq!==chartFetchState.sequence)return;
 if(candles.length<2){
  chartSeries={id:asset.id,range:selected,candles:[],source:'',
   loading:false,error:failure||'Storico OHLC non disponibile',partial:false};
 }else{
  const result={id:asset.id,range:selected,candles,source,visibleCount,
   loading:false,error:'',partial:false,loadedAt:Date.now()};
  chartSeries=result;
  chartFetchState.cache.set(key,result);
  if(chartFetchState.cache.size>90){
   chartFetchState.cache.delete(chartFetchState.cache.keys().next().value);
  }
 }
 updateChartHistoryStatus();
 scheduleDetailChartDraw();
}
// Refresh the visible instrument while the detail dialog is open; actual
// freshness depends on the exchange and snapshot provider.
let chartLiveTimer=null;
let chartLiveBusy=false;
function stopChartLiveRefresh(){
 if(chartLiveTimer!==null){clearTimeout(chartLiveTimer);chartLiveTimer=null;}
}
function scheduleChartLiveRefresh(){
 stopChartLiveRefresh();
 if(!state.dialogId)return;
 const seconds=!!CHART_PERIOD_BY_ID[chartRange]?.seconds;
 const asset=ASSET_BY_ID[state.dialogId];
 // Streaming quotes already redraw the chart without refetching history;
 // refresh OHLC sources periodically rather than every 15 seconds.
 const delay=seconds?5000:60000;
 chartLiveTimer=setTimeout(()=>{
  chartLiveTimer=null;
  if(!state.dialogId)return;
  if(document.hidden){scheduleChartLiveRefresh();return;}
  if(!chartLiveBusy){
   chartLiveBusy=true;
   Promise.resolve(loadChartHistory(true)).catch(()=>{}).finally(()=>{
    chartLiveBusy=false;
    if(state.dialogId)scheduleChartLiveRefresh();
   });
  }else scheduleChartLiveRefresh();
 },delay);
}
function openAsset(id){
 const a=ASSET_BY_ID[id];if(!a)return;
 chartFetchState.sequence++;
 if(chartFetchState.abort)chartFetchState.abort.abort();
 // Opening a crypto from Markets or Workspace uses MAX to match the full-history preview.
 // Other pages retain their existing live 1D default.
 chartRange=a.group==='crypto'&&['markets','workspace'].includes(state.page)?'MAX':'1D';
 chartHoverForex=false;
 chartSeries={id:null,range:null,candles:[],source:'',loading:false,error:'',partial:false};
 state.dialogId=id;state.chartShift=0;state.chartHover=null;
 chartFib.mode='idle';chartFib.draft=null;chartFib.view=null;chartFib.manualView=null;
 if(chartFib.enabled&&!fibEntry()){chartFib.anchors[fibKey()]={method:'auto'};fibSave();}
 const dlg=$('#assetDialog');
 dlg.classList.toggle('market-fullscreen',chartSupportsRanges(a));
 refreshDialog();
 if(!dlg.open)dlg.showModal();
 if(chartSupportsRanges(a)){
  // Seed the graph from an already verified market quote immediately.
  if(a.group==='crypto')observeChartQuote(id,quote(id));
  loadChartHistory();
  scheduleChartLiveRefresh();
  if(a.group==='crypto'){pollFocusedCryptoQuote();connectFocusedCryptoStream();}
  // Native fullscreen when permitted by the browser; viewport-filling CSS
  // remains the reliable fallback on mobile and restricted browsers.
  if(typeof dlg.requestFullscreen==='function'){
   try{const request=dlg.requestFullscreen({navigationUI:'hide'});if(request&&request.catch)request.catch(()=>{});}
   catch(_error){}
  }
 }
 scheduleDetailChartDraw();
}
function closeAsset(){
 stopChartLiveRefresh();
 closeFocusedCryptoStream();
 if(chartLivePaintTimer!==null){clearTimeout(chartLivePaintTimer);chartLivePaintTimer=null;}
 const dlg=$('#assetDialog');
 if(dlg.open)dlg.close();
 chartFetchState.sequence++;
 if(chartFetchState.abort)chartFetchState.abort.abort();
 if(document.fullscreenElement===dlg&&typeof document.exitFullscreen==='function'){
  try{const request=document.exitFullscreen();if(request&&request.catch)request.catch(()=>{});}catch(_error){}
 }
 dlg.classList.remove('market-fullscreen');
 state.dialogId=null;state.chartHover=null;chartHoverForex=false;
}
function refreshDialog(){
 const a=ASSET_BY_ID[state.dialogId];if(!a)return;
 const q=quote(a.id),isWatch=state.watch.includes(a.id);
 $('#dialogTitle').textContent=a.name;
 if(showAssetLogo(a))$('#dialogTitle').insertAdjacentHTML('afterbegin',assetLogo(a));
 $('#dialogCategory').textContent=a.group.toUpperCase()+' · '+a.symbol;
 $('#dialogSubtitle').textContent=a.where||'Quotazione di mercato';
 $('#dialogWatch').textContent=(isWatch?'★ Rimuovi dalla Watchlist':'☆ Aggiungi alla Watchlist');
 const isCrypto=chartSupportsRanges(a);
 const candleAvailable=isCrypto?
  (chartSeries.id===a.id&&chartSeries.range===chartRange&&chartSeries.candles.length>=2):
  (q&&Array.isArray(q.candles)&&q.candles.length>=2);
 $('#dialogBody').innerHTML='<div class="dialog-stats"><strong class="'+quotePriceClass(a.id)+'">'+assetValue(a)+'</strong><span class="change '+classArrow(a.id)+'">'+pct(q&&q.change)+'</span><span class="dialog-meta">Ultima quotazione: '+esc(refTime(a.id))+'</span></div>'+
 '<div class="chart-toolbar"><div class="chart-legend"><span><i style="background:#74b2ff"></i>EMA 12</span><span><i style="background:#f1ba55"></i>EMA 26</span><span><i style="background:#b382ee"></i>EMA 50</span><span><i style="background:#ef7192"></i>EMA 200</span></div><span class="badge"'+(isCrypto?' id="chartHistoryBadge" role="status"':'')+'>'+(isCrypto?'Periodo '+chartRange:(candleAvailable?'Candele OHLC · storico':'Candele OHLC non disponibili'))+'</span></div>'+
 '<div class="chart-coverage" id="chartHistoryDates" role="status" aria-live="polite" hidden></div>'+ 
  '<div class="chart-live-quote-status" id="chartLiveQuoteStatus" role="status" aria-live="off"></div>'+
 fibControls()+
 '<div class="chart-frame'+(chartFib.enabled&&chartFib.mode!=='picking'?' fib-gradual':'')+(chartFib.mode==='picking'?' fib-picking':'')+'"><canvas id="detailChart" width="900" height="470" role="img" aria-label="Grafico di '+esc(a.name)+', medie mobili e indicatori" tabindex="0"></canvas>'+ 
  '<div class="chart-candle-tooltip" id="chartCandleTooltip" role="status" aria-live="off" hidden></div></div>'+
 '<div class="chart-toolbar chart-time-toolbar"><div class="chart-legend"><span>RSI (14)</span><span>Stochastic RSI (14/14/3/3)</span><span>MACD (12/26/9)</span></div>'+
 (isCrypto?'<div class="chart-periods" role="group" aria-label="Periodo storico del grafico">'+
  CHART_PERIODS.map(period=>'<button class="chart-period'+(period.id===chartRange?' active':'')+
   '" type="button" data-chart-range="'+period.id+'" aria-pressed="'+(period.id===chartRange?'true':'false')+
   '">'+(period.label||period.id)+'</button>').join('')+
  '<button class="chart-period chart-period-refresh" type="button" data-chart-refresh="1" title="Aggiorna le candele del periodo selezionato">↻ Aggiorna</button></div>':
  '<div><button class="btn btn-small" type="button" data-pan="-20">◀ Storico</button> <button class="btn btn-small" type="button" data-pan="20">Recenti ▶</button> <button class="btn btn-small" type="button" data-pan="reset">Oggi</button></div>')+'</div>'+
 '<div class="chart-help">'+(isCrypto?(a.id==='ore'?
 'ORE/USDT: candele al secondo ricavate dai trade LBank quando disponibili; altrimenti vengono mostrate candele reali a 1m e la risoluzione è dichiarata. ':
 'I timeframe 1s, 5s, 15s e 30s mostrano trade aggregati reali se disponibili; altrimenti mantengono le candele originali a 1m/5m, con risoluzione effettiva indicata sotto il grafico. Fuori orario di mercato appare l’ultima sessione disponibile. '):'')+'Passa il mouse o trascina il dito sulle candele per vedere HIGH, LOW, giorno e ora nella fascia trasparente. Trascina in orizzontale per scorrere lo storico. Nessuno zoom. Le medie e gli indicatori sono mostrati solo quando le serie contengono dati sufficienti. La candela più recente può essere parziale: usa soltanto prezzi effettivamente osservati, senza inventare movimenti mancanti.</div>'+
 '<div class="chart-source"><span'+(isCrypto?' id="chartHistorySource" role="status" aria-live="polite"':'')+'>'+(isCrypto?'Caricamento delle candele del periodo '+chartRange+'…':
  'Prezzi: Yahoo Finance. Candele OHLC: '+esc(q&&q.candleSource||'Yahoo Finance, se disponibile')+'. Storico non necessariamente in tempo reale.')+'</span>'+
 '<a href="'+esc(externalUrl(a))+'" target="_blank" rel="noopener noreferrer">Apri fonte '+sym('external')+'</a></div>';
 if(isCrypto)updateChartHistoryStatus();
 syncDetailVerifiedPrice();
 updateChartLiveQuoteStatus();
 paintCryptoPriceHighlights();
 scheduleDetailChartDraw();
}
function toggleWatch(id){
 if(!ASSET_BY_ID[id])return;
 const i=state.watch.indexOf(id);
 if(i<0){state.watch.push(id);toast('Aggiunto alla watchlist.');}else{state.watch.splice(i,1);toast('Rimosso dalla watchlist.');}
 save('watch',state.watch);
 if(state.dialogId)refreshDialog();
 if(state.page==='watchlist'||state.page==='home')render();
}
/* Directly extend an observed CoinGecko price LINE, not OHLC bars. The
   exact crypto ID, USD denomination and timestamp are checked elsewhere. */
function chartLiveObservedPricePoints(id,base){
 const asset=ASSET_BY_ID[id],q=quote(id),venue=chartQuoteVenue(q),now=Date.now();
 if(asset?.group!=='crypto'||chartSeries.id!==id||
    chartSeries.range!==chartRange)return base;
 // Accept verified source-specific observations for the same crypto only.
 if(!['coingecko','binance','lbank'].includes(venue))return base;
 const currency=String(q?.currency||'').toUpperCase();
 if(venue==='coingecko'&&currency!=='USD')return base;
 if((venue==='binance'||venue==='lbank')&&currency!=='USDT')return base;
 const source=String(chartSeries.source||'').toLowerCase();
 const hasHistory=Array.isArray(base)&&base.length>=2;
 // Never append CoinGecko to unrelated DefiLlama or exchange price lines.
 if(hasHistory&&(!source.includes(venue)||chartSeries.kind!=='price-line'))
  return base;
 // When no OHLC/price history exists, two genuine observed quotes provide
 // a live-updating PRICE LINE, never fabricated historical candles.
 if(!hasHistory&&chartSeries.candles?.length>=2)return base;
 const out=hasHistory?base.slice():[],ticks=chartObservedQuotes.get(id)||[];
 let last=out.length?Number(out[out.length-1].t)*1000:0;
 for(const tick of ticks){
  if(tick.venue!==venue||!Number.isFinite(tick.price)||tick.price<=0||
     tick.ts<=last||tick.ts>now+60000||now-tick.ts>15*60000)continue;
  out.push({t:Math.floor(tick.ts/1000),p:tick.price,observed:true});
  last=tick.ts;
 }
 return out.length>=2?out:base;
}
function getCandles(id){
 if(chartSupportsRanges(ASSET_BY_ID[id])){
  const raw=chartSeries.id===id&&chartSeries.range===chartRange?chartSeries.candles:[];
  const version=chartObservedVersions.get(id)||0,epoch=Math.floor(Date.now()/60000);
  const cached=observedCandlesCache;
  if(cached.id===id&&cached.range===chartRange&&cached.base===raw&&
     cached.version===version&&cached.epoch===epoch)return cached.result;
  const result=chartWithObservedQuotes(id,raw);
  observedCandlesCache={id,range:chartRange,base:raw,version,epoch,result};
  return result;
 }
 const q=quote(id);
 if(!q||!Array.isArray(q.candles))return [];
 return q.candles.map(x=>({t:Number(x.t),o:Number(x.o),h:Number(x.h),l:Number(x.l),c:Number(x.c)}))
  .filter(x=>[x.o,x.h,x.l,x.c].every(num)&&x.o>0&&x.h>0&&x.l>0&&x.c>0&&
   x.h>=Math.max(x.o,x.c)&&x.l<=Math.min(x.o,x.c));
}

function ema(values,length){
 const arr=Array(values.length).fill(null);if(values.length<length)return arr;
 let start=0;
 while(start<values.length&&!num(values[start]))start++;
 let sum=0;
 for(let i=start;i<start+length&&i<values.length;i++){if(!num(values[i]))return arr;sum+=values[i];}
 if(start+length>values.length)return arr;
 let last=sum/length;arr[start+length-1]=last;
 const k=2/(length+1);
 for(let i=start+length;i<values.length;i++){if(!num(values[i]))continue;last=values[i]*k+last*(1-k);arr[i]=last;}
 return arr;
}
function sma(values,n){
 return values.map((_,i)=>{
  if(i+1<n)return null;
  const slice=values.slice(i-n+1,i+1);
  return slice.every(num)?slice.reduce((a,b)=>a+b,0)/n:null;
 });
}
function rsi(values,n=14){
 const out=Array(values.length).fill(null);if(values.length<n+1)return out;
 let gain=0,loss=0;
 for(let i=1;i<=n;i++){const diff=values[i]-values[i-1];gain+=Math.max(diff,0);loss+=Math.max(-diff,0);}
 gain/=n;loss/=n;
 out[n]=loss===0?100:100-100/(1+gain/loss);
 for(let i=n+1;i<values.length;i++){
  const diff=values[i]-values[i-1];
  gain=(gain*(n-1)+Math.max(diff,0))/n;
  loss=(loss*(n-1)+Math.max(-diff,0))/n;
  out[i]=loss===0?100:100-100/(1+gain/loss);
 }
 return out;
}
function stochRsi(rsiSeries,window=14,smoothK=3,smoothD=3){
 const base=rsiSeries.map((v,i)=>{
  if(i<window-1||!num(v))return null;
  const lookback=rsiSeries.slice(i-window+1,i+1);
  if(!lookback.every(num))return null;
  const lo=Math.min(...lookback),hi=Math.max(...lookback);
  return hi===lo?50:(v-lo)/(hi-lo)*100;
 });
 const k=sma(base,smoothK),d=sma(k,smoothD);return {k,d};
}
function macd(values){
 const f=ema(values,12),s=ema(values,26);
 const line=values.map((_,i)=>num(f[i])&&num(s[i])?f[i]-s[i]:null);
 const signal=ema(line,9);
 return {line,signal,hist:line.map((v,i)=>num(v)&&num(signal[i])?v-signal[i]:null)};
}
// Math depends on the candle series, not on cursor/pan movements.
let chartMathCache={candles:null,values:null};
function chartPreparedIndicators(candles){
 if(chartMathCache.candles===candles)return chartMathCache.values;
 const closes=candles.map(c=>c.c);
 const emaSets=[{values:ema(closes,12),color:'#6fb2ff'},
  {values:ema(closes,26),color:'#f1b954'},
  {values:ema(closes,50),color:'#b18aff'},
  {values:ema(closes,200),color:'#e96798'}];
 const rsiValues=rsi(closes,14);
 const st=stochRsi(rsiValues),m=macd(closes);
 const values={closes,emaSets,rsiValues,st,m};
 chartMathCache={candles,values};
 return values;
}
const round=(x,n=2)=>x.toFixed(n);
const candleDateFormatter=new Intl.DateTimeFormat('it-IT',{
 timeZone:'Europe/Rome',day:'2-digit',month:'2-digit',year:'numeric',
 hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'
});
let chartHoverForex=false;
function candleTooltipMarkup(c){
 const timestamp=Number(c&&c.t)*1000;
 const date=Number.isFinite(timestamp)?
  candleDateFormatter.format(new Date(timestamp)):'Data non disponibile';
 const formatPrice=value=>{
  const x=Number(value);
  if(!Number.isFinite(x))return '—';
  const n=Math.abs(x),digits=n<0.00001?12:n<0.001?10:n<0.1?8:n<10?6:n<100?5:n<1000?4:2;
  return x.toLocaleString('it-IT',{maximumFractionDigits:digits});
 };
 return '<span class="candle-tooltip-date">'+esc(date)+' <small>ora italiana</small></span>'+
  '<span class="candle-tooltip-price">PREZZO <strong>'+formatPrice(c.c)+'</strong> <small>(chiusura)</small></span>'+
  '<span class="candle-tooltip-high">HIGH <strong>'+formatPrice(c.h)+'</strong></span>'+
  '<span class="candle-tooltip-low">LOW <strong>'+formatPrice(c.l)+'</strong></span>'+
  (c.observed?'<span class="candle-tooltip-partial">Candela parziale</span>':'');
}
// Anchor a small transparent price card precisely at the selected wick's LOW.
// Coordinates are chart-local; clamping keeps the card on screen on mobile.
function positionCandleTooltip(el,container,x,lowY){
 if(!el||!container||!Number.isFinite(x)||!Number.isFinite(lowY))return;
 const width=container.clientWidth,height=container.clientHeight;
 const cardWidth=el.offsetWidth,cardHeight=el.offsetHeight;
 const clamp=(value,lower,upper)=>Math.min(Math.max(lower,upper),Math.max(lower,value));
 const left=clamp(x-cardWidth/2,6,width-cardWidth-6);
 // The bottom of the compact rectangle meets the LOW wick when space permits.
 const above=lowY-cardHeight;
 const top=above>=6?above:clamp(lowY+5,6,height-cardHeight-6);
 el.style.left=Math.round(left)+'px';
 el.style.top=Math.round(top)+'px';
 el.dataset.lowAnchor=above>=6?'above':'below';
}
function updateDetailCandleTooltip(candles,start,end,fxCandle,anchor){
 const el=$('#chartCandleTooltip');
 if(!el)return;
 const selected=chartHoverForex&&fxCandle?fxCandle:
  Number.isInteger(state.chartHover)&&state.chartHover>=start&&state.chartHover<end?
   candles[state.chartHover]:null;
 if(!selected){el.hidden=true;return;}
 const key=[state.dialogId,selected.t,selected.h,selected.l,selected.observed||false].join(':');
 if(el.dataset.candleKey!==key){
  el.innerHTML=candleTooltipMarkup(selected);
  el.dataset.candleKey=key;
 }
 el.hidden=false;
 if(anchor){
  const container=el.closest('.chart-frame');
  if(container){
   const width=container.clientWidth,height=container.clientHeight;
   const positionKey=[key,anchor.x,anchor.lowY,anchor.canvasWidth,anchor.canvasHeight,width,height].join(':');
   if(el.dataset.anchorKey!==positionKey){
    const localX=anchor.x*width/anchor.canvasWidth;
    const localY=anchor.lowY*height/anchor.canvasHeight;
    positionCandleTooltip(el,container,localX,localY);
    el.dataset.anchorKey=positionKey;
   }
  }
 }
}
function chartVisibleCandleCount(candles,width){
 const frozen=chartFib.manualView;
 if(fibNativeViewport()&&frozen?.key===fibKey()&&
    Number.isFinite(frozen.visible)&&frozen.visible>=2)
  return Math.min(candles.length,Math.max(2,Math.round(frozen.visible)));
 const same=chartSeries.id===state.dialogId&&chartSeries.range===chartRange;
 const count=same?Number(chartSeries.visibleCount):NaN;
 if(Number.isFinite(count)&&count>=2){
  // Keep full history for panning; draw only a manageable window per frame.
  const maxVisible=Math.max(28,Math.min(280,Math.floor((Math.max(360,width)-86)/5.8)));
  return Math.max(2,Math.min(candles.length,Math.ceil(count),maxVisible));
 }
 return Math.max(25,Math.min(280,Math.floor((Math.max(360,width)-86)/8)));
}

/* Right-edge current-price marker for full charts (crypto and all markets).
   Uses the last shown genuine candle; newer quotes only from compatible venues. */
function detailChartRightMargin(broker){return broker?110:67;}
function detailChartPriceMarker(id,candles,end,broker){
 const last=candles[end-1],previous=candles[end-2],asset=ASSET_BY_ID[id];
 if(!last||!asset)return null;
 let price=Number(broker?broker.c:last.c);
 let baseline=Number(broker?broker.o:last.o);
 const q=quote(id),time=Date.parse(q?.time||''),incoming=Number(q?.value);
 const compatible=!broker&&end===candles.length&&
  chartQuoteCompatible(id,chartQuoteVenue(q),chartSeries.source);
 // The real quote can be plotted separately from the older OHLC market.
 // It is never appended as a fake exchange candle.
 const separateSpot=!broker&&end===candles.length&&asset.group==='crypto'&&
  ['coingecko','binance','lbank'].includes(chartQuoteVenue(q))&&
  ['USD','USDT'].includes(String(q?.currency||'').toUpperCase())&&
  !compatible;
 const fresh=(compatible||separateSpot)&&Number.isFinite(incoming)&&incoming>0&&
  Number.isFinite(time)&&time>=Number(last.t)*1000&&
  time<=Date.now()+60000&&Date.now()-time<=(asset.group==='crypto'?15*60000:36*3600000);
 if(fresh){
  price=incoming;
  const ticks=chartObservedQuotes.get(id);
  const previousTick=ticks?.length>=2?ticks[ticks.length-2]:null;
  const lastTick=ticks?.length?ticks[ticks.length-1]:null;
  if(previousTick&&lastTick&&previousTick.venue===lastTick.venue&&
     lastTick.ts<=time&&Math.abs(time-lastTick.ts)<120000&&
     Number.isFinite(previousTick.price)&&previousTick.price>0&&
     previousTick.price!==price)baseline=previousTick.price;
 }
 if(!Number.isFinite(price)||price<=0)return null;
 if(!Number.isFinite(baseline)||baseline<=0)baseline=Number(previous?.c)||price;
 return {price,direction:price>baseline?1:price<baseline?-1:0,
  label:formatValue(price,asset),fresh,separate:!!(fresh&&separateSpot)};
}

/* Real OHLC scale beside the Fibonacci plot. Values come exclusively from
   the visible market high/low and the exact candle y mapping. Do not label
   Fibonacci projections as market price ticks. */
function drawDetailMarketPriceAxis(ctx,options){
 const {width,left,right,top,bottom,low,high,yPrice,priceAtY,markerPrice,dark}=options;
 if(!(Number.isFinite(low)&&Number.isFinite(high)&&high>low))return;
 const topY=yPrice(high),bottomY=yPrice(low);
 if(!Number.isFinite(topY)||!Number.isFinite(bottomY))return;
 const upper=Math.max(top+10,Math.min(topY,bottomY)+1);
 const lower=Math.min(bottom-10,Math.max(topY,bottomY)-1);
 if(lower-upper<35)return;
 const axisX=width-right+3;
 const fontSize=width<550?10:11;
 const format=v=>{
  const n=Math.abs(v);
  const digits=n>=1000?1:n>=1?2:n>=.01?4:n>=.0001?6:10;
  return v.toLocaleString('it-IT',{maximumFractionDigits:digits});
 };
 const labelColor=getComputedStyle(document.body).getPropertyValue('--text').trim()||
  (dark?'#dbe5f1':'#3d4a5c');
 const tickColor=getComputedStyle(document.body).getPropertyValue('--line').trim()||
  (dark?'#456071':'#c8d3db');
 ctx.save();
 ctx.font=vertexCanvasFont(fontSize,'500');
 ctx.textAlign='right';ctx.textBaseline='middle';
 ctx.strokeStyle=tickColor;ctx.lineWidth=.85;ctx.globalAlpha=.7;
 ctx.beginPath();ctx.moveTo(axisX,top);ctx.lineTo(axisX,bottom);ctx.stroke();
 const count=Math.max(3,Math.min(6,Math.floor((lower-upper)/37)+1));
 let lastY=-Infinity;
 for(let i=0;i<count;i++){
  const y=upper+(lower-upper)*i/(count-1);
  if(y-lastY<28)continue;
  if(Number.isFinite(markerPrice)&&Math.abs(y-yPrice(markerPrice))<21)continue;
  const value=typeof priceAtY==='function'?
   priceAtY(y):
   low+(high-low)*(1-(y-topY)/(bottomY-topY));
  if(!Number.isFinite(value)||value<low-1e-8||value>high+1e-8)continue;
  ctx.globalAlpha=.8;ctx.strokeStyle=tickColor;
  ctx.beginPath();ctx.moveTo(axisX,y);ctx.lineTo(axisX+5,y);ctx.stroke();
  ctx.globalAlpha=1;ctx.fillStyle=labelColor;
  ctx.fillText(format(value),width-6,y,Math.max(35,right-15));
  lastY=y;
 }
 ctx.restore();
}
function drawDetailRightPriceMarker(ctx,marker,layout){
 if(!marker||!Number.isFinite(marker.price))return;
 const {width,left,right,top,bottom,y,broker}=layout;
 const up=marker.direction>=0,fill=up?'#119d68':'#d4475a';
 const guide=up?'rgba(17,157,104,.46)':'rgba(212,71,90,.46)';
 const tagHeight=19;
 const centerY=Math.max(top+tagHeight/2+2,Math.min(bottom-tagHeight/2-2,y));
 const label=marker.label; // Compact: price only, no arrows or redundant labels.
 ctx.save();
 ctx.font=vertexCanvasFont(10,'700');
 const measured=Math.ceil(ctx.measureText(label).width);
 const tagWidth=Math.max(43,measured+10);
 // Place the badge over the axis's existing price text, not in an extra gutter.
 // Long decimals may extend left into the price plot rather than shrink candles.
 const axisX=width-right+(broker?32:7);
 const x=Math.max(2,Math.min(width-tagWidth-3,axisX-4));
 ctx.setLineDash([3,4]);ctx.lineWidth=.85;ctx.strokeStyle=guide;
 ctx.beginPath();ctx.moveTo(left,centerY);ctx.lineTo(x,centerY);ctx.stroke();
 ctx.setLineDash([]);
 ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,centerY-tagHeight/2,tagWidth,tagHeight,4);ctx.fill();
 ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText(label,x+tagWidth/2,centerY+.25,tagWidth-6);
 ctx.restore();
}
function drawObservedHistoricalPrices(ctx,points,width,right,left,chartW,priceRegion,color){
 if(!Array.isArray(points)||points.length<2)return;
 const values=points.map(point=>point.p);
 const lowest=Math.min(...values),highest=Math.max(...values);
 const pad=Math.max((highest-lowest)*.06,highest*.002);
 const lower=lowest-pad,upper=highest+pad;
 const top=priceRegion.top+21,bottom=priceRegion.bottom-24;
 const x=index=>left+chartW*index/(points.length-1);
 const y=price=>bottom-(price-lower)/(upper-lower)*(bottom-top);
 ctx.beginPath();
 points.forEach((point,i)=>i?ctx.lineTo(x(i),y(point.p)):
  ctx.moveTo(x(i),y(point.p)));
 ctx.strokeStyle=points[points.length-1].p>=points[0].p?'#19c5a0':'#ed6a9e';
 ctx.lineWidth=2;ctx.stroke();
 const date=t=>new Date(t*1000).toLocaleDateString('it-IT',{month:'short',year:'numeric',timeZone:'UTC'});
 const valueText=p=>p>=1?"$"+p.toLocaleString('en-US',{maximumSignificantDigits:5}):"$"+p.toPrecision(4);
 ctx.fillStyle=color;ctx.font='10px sans-serif';
 ctx.fillText('Prezzi osservati · non candele OHLC',left+7,priceRegion.top+15);
 ctx.fillText(date(points[0].t),left+5,priceRegion.bottom-6);
 const last=date(points[points.length-1].t);
 ctx.fillText(last,Math.max(left+8,width-right-ctx.measureText(last).width-3),priceRegion.bottom-6);
 ctx.fillText(valueText(upper),width-right+4,priceRegion.top+21);
 ctx.fillText(valueText(lower),width-right+4,priceRegion.bottom-25);
}
function drawChart(){
 if(!state.dialogId)return;
 const canvas=$('#detailChart');if(!canvas||!canvas.isConnected)return;
 const candles=getCandles(state.dialogId),ctx=canvas.getContext('2d');if(!ctx)return;
 const fxCandle=forexBrokerObservedCandle(state.dialogId);
 // Force the canvas to follow the actual chart frame; otherwise old CSS and
 // cached inline canvas dimensions can leave large blank side gutters.
 const frame=canvas.closest('.chart-frame');
 if(chartFib.enabled&&frame){
  canvas.style.setProperty('width','100%','important');
  canvas.style.setProperty('max-width','none','important');
  canvas.style.setProperty('margin','0','important');
  frame.dataset.chartLayout='fullwidth-v196';
 }
 const rect=canvas.getBoundingClientRect();
 const width=Math.max(320,Math.floor(rect.width||frame?.clientWidth||360)),height=Math.max(470,Math.floor(rect.height||470)),dpr=Math.min(2,window.devicePixelRatio||1);
 const pixelWidth=Math.floor(width*dpr),pixelHeight=Math.floor(height*dpr);
 if(canvas.width!==pixelWidth)canvas.width=pixelWidth;
 if(canvas.height!==pixelHeight)canvas.height=pixelHeight;
 ctx.setTransform(dpr,0,0,dpr,0,0);
 ctx.clearRect(0,0,width,height);
 const chartColors=getComputedStyle(document.body);
 const color=chartColors.getPropertyValue('--muted').trim()||'#9db4c8';
 const grid=chartColors.getPropertyValue('--line-soft').trim()||'#173149';
 // Theme-aware highlighted candle; avoids undefined dark on pointer hover.
 const dark=!['light','sand','ice'].includes(state.theme);
 ctx.fillStyle=chartColors.getPropertyValue('--panel').trim()||'#071523';ctx.fillRect(0,0,width,height);
 // Full-width Fibonacci candles. Keep space only for the isolated MT5 broker
 // candle when forex data requires it; no empty left/right chart gutters.
 const left=fibPriceGutter(width);
 // Reserve a slim genuine market-price axis on the far right, as on normal charts.
 const right=chartFib.enabled&&!fxCandle&&!fibNativeViewport()?
  Math.min(105,Math.max(70,Math.round(width*.115))):
  detailChartRightMargin(!!fxCandle);
 const chartW=width-left-right,visible=chartVisibleCandleCount(candles,width);
 const maxShift=Math.max(0,candles.length-visible);
 state.chartShift=Math.max(0,Math.min(maxShift,state.chartShift));
 const start=Math.max(0,candles.length-visible-state.chartShift),end=Math.min(candles.length,start+visible),sample=candles.slice(start,end);
 const extra=height-470;
 const regions=chartFib.enabled&&chartFib.mode!=='picking'?(()=>{
  // Allocate a generous price canvas; preserve three real indicator panes.
  const priceBottom=Math.max(300,Math.round(height*.70));
  const gap=11,last=height-17;
  const each=Math.max(33,(last-priceBottom-3*gap)/3);
  const rsiTop=priceBottom+gap,stochTop=rsiTop+each+gap,macdTop=stochTop+each+gap;
  return [
   {top:13,bottom:priceBottom,label:'PRICE'},
   {top:rsiTop,bottom:rsiTop+each,label:'RSI (14)'},
   {top:stochTop,bottom:stochTop+each,label:'STOCH RSI'},
   {top:macdTop,bottom:last,label:'MACD'}
  ];
 })():[
  {top:13,bottom:221+extra*.55,label:'PRICE'},
  {top:237+extra*.55,bottom:305+extra*.7,label:'RSI (14)'},
  {top:317+extra*.7,bottom:385+extra*.85,label:'STOCH RSI'},
  {top:397+extra*.85,bottom:453+extra,label:'MACD'}
 ];
 function line(x1,y1,x2,y2,stroke,width=1){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
 const detailChartFont=getComputedStyle(document.documentElement).fontFamily;
 function text(value,x,y,align='left',size=10){ctx.fillStyle=color;ctx.font=size+'px '+detailChartFont;ctx.textAlign=align;ctx.fillText(value,x,y);}
 for(const p of regions){
  for(let k=0;k<=3;k++){const y=p.top+(p.bottom-p.top)*k/3;line(left,y,width-right+4,y,grid,.6)}
  text(p.label,chartFib.enabled&&p.label==='PRICE'?width/2:left+3,p.top+11,
   chartFib.enabled&&p.label==='PRICE'?'center':'left',9);
 }
 if(!sample.length){
  chartFib.view=null;
  const basePoints=chartSeries.id===state.dialogId&&chartSeries.range===chartRange?
   chartSeries.pricePoints:null;
  const observations=chartLiveObservedPricePoints(state.dialogId,basePoints);
  if(Array.isArray(observations)&&observations.length>=2){
   drawObservedHistoricalPrices(ctx,observations,width,right,left,chartW,regions[0],color);
   for(const pane of regions.slice(1))
    text('Indicatori OHLC non disponibili',left+6,pane.top+28,'left',10);
  }else{
   const message=chartSeries.loading&&chartSeries.id===state.dialogId?
    'Caricamento storico '+chartRange+'…':'Storico non disponibile dalla fonte.';
   text(message,width/2,Math.min(130,height/3),'center',13);
  }
  const tooltip=$('#chartCandleTooltip');if(tooltip)tooltip.hidden=true;
  return;
 }
 const ix=i=>left+(i-start+.5)*chartW/sample.length;
 const priceMarker=detailChartPriceMarker(state.dialogId,candles,end,fxCandle);
 const {closes,emaSets,rsiValues,st,m}=chartPreparedIndicators(candles);
 const lows=sample.map(x=>x.l),highs=sample.map(x=>x.h);
 if(fxCandle){lows.push(fxCandle.l);highs.push(fxCandle.h)}
 if(priceMarker?.fresh){lows.push(priceMarker.price);highs.push(priceMarker.price)}
 emaSets.forEach(a=>a.values.slice(start,end).forEach(v=>{if(num(v)){lows.push(v);highs.push(v)}}));
 const lo=Math.min(...lows),hi=Math.max(...highs);
 const manualOverlay=fibNativeViewport();
 // Picking uses the untouched native price map; after the second point,
 // gently expand the VERTICAL axis to fit all Fibonacci levels. Horizontal
 // candle count, chartShift and historical timeframe stay unchanged.
 const gradual=chartFib.enabled&&chartFib.mode!=='picking'?
  fibGradualScale(candles,start,end,lo,hi,regions[0].top,regions[0].bottom):null;
 const fit=gradual||manualOverlay?{low:lo,high:hi}:fibScaleExtent(candles,start,end,lo,hi);
 const useLog=!gradual&&!manualOverlay&&chartFib.enabled&&chartFib.logarithmic&&fit.low>0&&fit.high>0;
 let min,max;
 if(useLog){
  const low=Math.max(1e-15,fit.low),high=Math.max(low*1.000001,fit.high);
  const logSpan=Math.log(high/low)||.15;
  // Leave visible room for 0 and 4,236 labels at the top/bottom edges.
  min=low*Math.exp(-logSpan*.048);
  max=high*Math.exp(logSpan*.048);
 }else{
  const pad=(fit.high-fit.low||Math.max(fit.high*.03,1))*.07;
  min=fit.low-pad;max=fit.high+pad;
 }
 const normalYPrice=v=>regions[0].bottom-
  (useLog&&v>0?Math.log(v/min)/Math.log(max/min):(v-min)/(max-min))*
  (regions[0].bottom-regions[0].top);
 const yPrice=gradual?gradual.yPrice:normalYPrice;
 const fibLayout={width,height,left,right,top:regions[0].top,bottom:regions[0].bottom,
  min,max,start,end,yPrice,useLog,priceAtY:gradual?.priceAtY,gradual:!!gradual};
 fibDraw(ctx,candles,start,end,fibLayout,'bands');
 const step=chartW/sample.length;
  const cw=Math.max(chartRange==='MAX'?.65:1.7,
   Math.min(sample.length<32?26:14,step*.80));
 sample.forEach((c,i)=>{
   const x=ix(start+i),up=c.c>=c.o;
   const colorC=up?'#18df9d':'#f75d72';
   line(x,yPrice(c.h),x,yPrice(c.l),colorC,chartRange==='MAX'?.7:1);
   ctx.fillStyle=colorC;const top=yPrice(Math.max(c.o,c.c)),bottom=yPrice(Math.min(c.o,c.c));
   const bodyHeight=Math.max(1,bottom-top);
   const radius=Math.min(2.2,cw*.22,bodyHeight*.45);
   ctx.beginPath();ctx.roundRect(x-cw/2,top,cw,bodyHeight,radius);ctx.fill();
  });
 if(fxCandle){
  // Broker candle is isolated on the right. No artificial Yahoo OHLC merging.
  const x=width-right+14,colorC=fxCandle.c>=fxCandle.o?'#18df9d':'#f75d72';
  ctx.save();ctx.setLineDash([2,4]);
  line(width-right+1,regions[0].top,width-right+1,regions[0].bottom,'#7c9faf',.9);
  ctx.restore();
  line(x,yPrice(fxCandle.h),x,yPrice(fxCandle.l),colorC,1.5);
  const top=yPrice(Math.max(fxCandle.o,fxCandle.c));
  const bottom=yPrice(Math.min(fxCandle.o,fxCandle.c));
  ctx.fillStyle=colorC;
  ctx.fillRect(x-4,top,8,Math.max(2,bottom-top));
  text('MT5 MID',x,regions[0].top+12,'center',8);
 }
 emaSets.forEach(a=>{
  ctx.beginPath();let started=false;
  for(let i=start;i<end;i++){
   const v=a.values[i];if(!num(v)){started=false;continue}
   const x=ix(i),y=yPrice(v);
   if(!started){ctx.moveTo(x,y);started=true}else ctx.lineTo(x,y);
  }
  ctx.strokeStyle=a.color;ctx.lineWidth=1.6;ctx.stroke();
 });
 fibDraw(ctx,candles,start,end,fibLayout,'lines');
 if(chartFib.enabled&&!fxCandle){
  drawDetailMarketPriceAxis(ctx,{
   width,left,right,top:regions[0].top,bottom:regions[0].bottom,
   low:lo,high:hi,yPrice,
   priceAtY:gradual?.priceAtY,
   markerPrice:priceMarker?.price,dark
  });
 }else{
  for(let i=0;i<=4;i++){
   const y=regions[0].bottom-i*(regions[0].bottom-regions[0].top)/4;
   const v=gradual?gradual.priceAtY(y):
    useLog?min*Math.pow(max/min,i/4):min+(max-min)*i/4;
   text(v.toLocaleString('it-IT',{maximumFractionDigits:Math.abs(v)>=10?1:3}),
    width-right+(fxCandle?32:7),y+4,'left',10);
  }
 }
 const drawIndicator=(values,yMap,stroke,widthLine=1.35)=>{
  ctx.beginPath();let started=false;
  for(let i=start;i<end;i++){
   const v=values[i];if(!num(v)){started=false;continue}
   const x=ix(i),y=yMap(v);
   if(!started){ctx.moveTo(x,y);started=true}else ctx.lineTo(x,y);
  }
  ctx.strokeStyle=stroke;ctx.lineWidth=widthLine;ctx.stroke();
 };
 const mapOsc=(v,p)=>p.bottom-(Math.max(0,Math.min(100,v))/100)*(p.bottom-p.top-6)-3;
 drawIndicator(rsiValues,v=>mapOsc(v,regions[1]),'#c68ef0');
 drawIndicator(st.k,v=>mapOsc(v,regions[2]),'#56b8fa');
 drawIndicator(st.d,v=>mapOsc(v,regions[2]),'#f0c264');
 const macdVals=[...m.line.slice(start,end),...m.signal.slice(start,end),...m.hist.slice(start,end)].filter(num);
 const maxMacd=Math.max(0.001,...macdVals.map(Math.abs));
 const yMac=v=>(regions[3].top+regions[3].bottom)/2-v/maxMacd*(regions[3].bottom-regions[3].top)*.42;
 line(left,yMac(0),width-right,yMac(0),grid,1);
 for(let i=start;i<end;i++){
  const v=m.hist[i];if(!num(v))continue;
  const x=ix(i),y=yMac(v),zero=yMac(0);
  ctx.fillStyle=v>=0?'#13866e':'#b34c60';ctx.fillRect(x-cw/2,Math.min(y,zero),cw,Math.max(1,Math.abs(y-zero)));
 }
 drawIndicator(m.line,yMac,'#7bb9ff');
 drawIndicator(m.signal,yMac,'#efb55e');
 line(left,mapOsc(70,regions[1]),width-right,mapOsc(70,regions[1]),'#a2686c',.6);
 line(left,mapOsc(30,regions[1]),width-right,mapOsc(30,regions[1]),'#597c80',.6);
 line(left,mapOsc(80,regions[2]),width-right,mapOsc(80,regions[2]),'#a2686c',.6);
 line(left,mapOsc(20,regions[2]),width-right,mapOsc(20,regions[2]),'#597c80',.6);
 for(let i=0;i<=4;i++){
  const idx=Math.floor(start+(Math.max(0,sample.length-1))*i/4),c=candles[idx];if(!c)continue;
  const date=new Date(c.t*1000);
  const spec=CHART_PERIOD_BY_ID[chartRange];
  const d=Number.isFinite(date.getTime())?
   (spec&&spec.all?
    new Intl.DateTimeFormat('it-IT',{year:'numeric',month:'short',timeZone:'UTC'}).format(date):
    ASSET_BY_ID[state.dialogId]?.group==='crypto'?
     new Intl.DateTimeFormat('it-IT',spec&&(spec.months||spec.ms>=604800000)?
      {day:'2-digit',month:'short'}:{day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(date):
     (chartRange==='MAX'||(spec&&spec.months))?
      localeDate(c.t*1000,{month:'short',day:'2-digit'}):
      localeDate(c.t*1000,{day:'2-digit',hour:'2-digit',minute:'2-digit'})):
   '−'+(candles.length-idx)+'g';
  text(d,chartRange==='MAX'&&i===0?left+4:chartRange==='MAX'&&i===4?width-right-4:ix(idx),
   height-5,chartRange==='MAX'&&i===0?'left':chartRange==='MAX'&&i===4?'right':'center',9);
 }
 if(Number.isInteger(state.chartHover)&&state.chartHover>=start&&state.chartHover<end&&!chartHoverForex){
  const x=ix(state.chartHover);
  ctx.fillStyle=dark?'rgba(96,169,216,.14)':'rgba(32,113,179,.11)';
  ctx.fillRect(x-step/2,regions[0].top,step,regions[0].bottom-regions[0].top);
  line(x,regions[0].top,x,regions[3].bottom,'#a0c7d2',.9);
 }
 if(chartHoverForex&&fxCandle){
  const x=width-right+14;
  line(x,regions[0].top,x,regions[3].bottom,'#a0c7d2',.9);
 }
 const selectedIndex=Number.isInteger(state.chartHover)&&state.chartHover>=start&&state.chartHover<end?
  state.chartHover:null;
 const selectedCandle=chartHoverForex&&fxCandle?fxCandle:
  selectedIndex!==null?candles[selectedIndex]:null;
 const lowAnchor=selectedCandle?{
  x:chartHoverForex&&fxCandle?width-right+14:ix(selectedIndex),
  lowY:yPrice(selectedCandle.l),canvasWidth:width,canvasHeight:height
 }:null;
 if(lowAnchor){
  ctx.beginPath();ctx.arc(lowAnchor.x,lowAnchor.lowY,3.2,0,Math.PI*2);
  ctx.fillStyle=dark?'#a7eecf':'#007b56';ctx.fill();
 }
 updateDetailCandleTooltip(candles,start,end,fxCandle,lowAnchor);
 if(priceMarker)drawDetailRightPriceMarker(ctx,priceMarker,{
  width,left,right,broker:!!fxCandle,top:regions[0].top,bottom:regions[0].bottom,y:yPrice(priceMarker.price)
 });
 if(closes.length<205){text('EMA 200: storico insufficiente',width-right-9,26,'right',9)}
}
function setupCanvasInteractions(){
 const dlg=$('#assetDialog');
 function inspectAtPointer(canvas,event){
  if(!state.dialogId)return;
  const bounds=canvas.getBoundingClientRect();
  if(!bounds.width)return;
  // Canvas uses a 360px minimum logical width even on narrower phones.
  const width=Math.max(360,Math.floor(bounds.width));
  const px=(event.clientX-bounds.left)*width/bounds.width;
  const candles=getCandles(state.dialogId);
  if(!candles.length){state.chartHover=null;chartHoverForex=false;scheduleDetailChartDraw();return;}
  const fx=forexBrokerObservedCandle(state.dialogId);
  const right=detailChartRightMargin(!!fx);
  if(fx&&px>=width-right+1&&px<width-right+34){
   chartHoverForex=true;state.chartHover=null;scheduleDetailChartDraw();return;
  }
  chartHoverForex=false;
  const count=chartVisibleCandleCount(candles,width),size=Math.min(count,candles.length);
  const start=Math.max(0,candles.length-count-state.chartShift);
  const left=fibPriceGutter(width);
  const scaled=(px-left)/(width-left-right);
  const offset=Math.max(0,Math.min(size-1,Math.floor(scaled*size)));
  state.chartHover=start+offset;
  scheduleDetailChartDraw();
 }
 dlg.addEventListener('pointerdown',e=>{
  if(e.target.id!=='detailChart')return;
  const canvas=e.target;
  if(chartFib.mode==='picking'){
   if(e.pointerType==='touch')e.preventDefault();
   canvas.dataset.fibDownX=String(e.clientX);
   canvas.dataset.fibDownY=String(e.clientY);
   try{canvas.setPointerCapture(e.pointerId)}catch(_err){}
   return;
  }
  if(e.pointerType==='touch')e.preventDefault();
  try{canvas.setPointerCapture(e.pointerId)}catch(_err){}
  canvas.dataset.downX=String(e.clientX);
  canvas.dataset.startShift=String(state.chartShift);
  inspectAtPointer(canvas,e);
 });
 dlg.addEventListener('pointermove',e=>{
  if(e.target.id!=='detailChart')return;
  const canvas=e.target;
  if(chartFib.mode==='picking')return;
  if(canvas.hasPointerCapture?.(e.pointerId)&&canvas.dataset.downX!==undefined){
   const rect=canvas.getBoundingClientRect(),candles=getCandles(state.dialogId);
   const width=Math.max(360,Math.floor(rect.width));
   const size=chartVisibleCandleCount(candles,width);
   const physicalStep=Math.max(5,rect.width/Math.max(1,Math.min(size,candles.length)));
   const delta=e.clientX-Number(canvas.dataset.downX);
   const begin=Number(canvas.dataset.startShift)||0;
   state.chartShift=Math.max(0,Math.min(Math.max(0,candles.length-size),
    Math.round(begin+delta/physicalStep)));
  }
  inspectAtPointer(canvas,e);
 });
 dlg.addEventListener('pointerup',e=>{
  if(e.target.id!=='detailChart')return;
  if(chartFib.mode==='picking'){
   const x=Number(e.target.dataset.fibDownX),y=Number(e.target.dataset.fibDownY);
   delete e.target.dataset.fibDownX;delete e.target.dataset.fibDownY;
   if(Number.isFinite(x)&&Number.isFinite(y)&&Math.hypot(e.clientX-x,e.clientY-y)<12)
    fibTap(e,e.target);
   return;
  }
  delete e.target.dataset.downX;
  delete e.target.dataset.startShift;
  // Releasing a finger or mouse button clears the floating candle box.
  state.chartHover=null;chartHoverForex=false;scheduleDetailChartDraw();
 });
 dlg.addEventListener('pointercancel',e=>{
  if(e.target.id!=='detailChart')return;
  if(chartFib.mode==='picking'){
   delete e.target.dataset.fibDownX;delete e.target.dataset.fibDownY;return;
  }
  delete e.target.dataset.downX;
  delete e.target.dataset.startShift;
  state.chartHover=null;chartHoverForex=false;scheduleDetailChartDraw();
 });
 dlg.addEventListener('pointerleave',e=>{
  if(e.target.id!=='detailChart')return;
  if(chartFib.mode==='picking')return;
  // No lingering box after the cursor leaves the candle area.
  if(e.target.hasPointerCapture?.(e.pointerId))return;
  state.chartHover=null;chartHoverForex=false;scheduleDetailChartDraw();
 },true);
 dlg.addEventListener('keydown',e=>{
  if(e.target.id!=='detailChart'||!['ArrowLeft','ArrowRight','Escape'].includes(e.key))return;
  e.preventDefault();
  if(e.key==='Escape'){
   state.chartHover=null;chartHoverForex=false;scheduleDetailChartDraw();return;
  }
  const candles=getCandles(state.dialogId);
  if(!candles.length)return;
  const delta=e.key==='ArrowLeft'?-1:1;
  const current=Number.isInteger(state.chartHover)?state.chartHover:candles.length-1;
  state.chartHover=Math.max(0,Math.min(candles.length-1,current+delta));
  chartHoverForex=false;
  const canvas=$('#detailChart'),width=Math.max(360,Math.floor(canvas.getBoundingClientRect().width));
  const size=chartVisibleCandleCount(candles,width);
  const start=Math.max(0,candles.length-size-state.chartShift);
  if(state.chartHover<start)state.chartShift=Math.min(candles.length-size,state.chartShift+(start-state.chartHover));
  if(state.chartHover>=start+size)state.chartShift=Math.max(0,state.chartShift-(state.chartHover-start-size+1));
  scheduleDetailChartDraw();
 });
 dlg.addEventListener('wheel',e=>{if(e.target.id==='detailChart')e.preventDefault()},{passive:false});
}
// Quantity, average buy price and total invested form a single cost basis.
// The user's most recently edited cost field is authoritative.
function syncPortfolioCostFields(changedId){
 const form=$('#portfolioForm'),qtyInput=$('#holdingQty');
 const avgInput=$('#holdingAverageBuyPrice'),investedInput=$('#holdingInvestedUsd');
 if(!form||!qtyInput||!avgInput||!investedInput)return;
 let source=form.dataset.costSource||'';
 if(changedId==='holdingAverageBuyPrice')source='average';
 if(changedId==='holdingInvestedUsd')source='invested';
 form.dataset.costSource=source;
 if(!source)return;
 const sourceInput=source==='average'?avgInput:investedInput;
 const destInput=source==='average'?investedInput:avgInput;
 if(!sourceInput.value.trim()){destInput.value='';return}
 const qty=parsePortfolioNumber(qtyInput.value),amount=parsePortfolioNumber(sourceInput.value);
 if(!Number.isFinite(qty)||qty<=0||!Number.isFinite(amount)||amount<0){
  destInput.value='';return;
 }
 const derived=source==='average'?qty*amount:amount/qty;
 destInput.value=Number.isFinite(derived)&&derived>=0?String(derived):'';
}
function savePortfolioForm(formElement){
 if(!formElement)return;
   const form=new FormData(formElement),id=String(form.get('id')||'');
   const qty=parsePortfolioNumber(form.get('qty'));
   const idx=portfolioEditIndex;
   const editing=Number.isInteger(idx)&&idx>=0&&idx<state.holdings.length;
   const prev=editing?state.holdings[idx]:null;
   const investedRaw=String(form.get('investedUsd')??'').trim();
   const investedUsd=investedRaw?parsePortfolioNumber(investedRaw):null;
   const averageRaw=String(form.get('avgBuyPrice')??'').trim();
   const averageBuyPrice=averageRaw?parsePortfolioNumber(averageRaw):null;
   const costSource=formElement.dataset.costSource||'';
   const manualField=form.get('manualPrice');
   const manualRaw=manualField===null?'':String(manualField).trim();
   const manualPrice=manualField===null?
    (prev&&prev.id===id&&prev.manualPrice!==undefined?prev.manualPrice:null):
    (manualRaw?parsePortfolioNumber(manualRaw):null);
   if(!portfolioEligible(id)){
    portfolioFormError('Seleziona una criptovaluta o uno strumento valido.','holdingAsset');return;
   }
   if(!Number.isFinite(qty)||qty<=0){
    portfolioFormError('Inserisci una quantità valida e maggiore di zero. Puoi usare virgola o punto.','holdingQty');return;
   }
   if(investedRaw&&(!Number.isFinite(investedUsd)||investedUsd<0||
      !Number.isFinite(investedUsd/qty))){
    portfolioFormError('Inserisci un importo investito valido in dollari (USD), uguale o superiore a zero.','holdingInvestedUsd');return;
   }
   if(averageRaw&&(!Number.isFinite(averageBuyPrice)||averageBuyPrice<0||
      !Number.isFinite(averageBuyPrice*qty))){
    portfolioFormError('Inserisci un prezzo medio di acquisto valido in USD, uguale o superiore a zero.','holdingAverageBuyPrice');return;
   }
   if(manualRaw&&(!Number.isFinite(manualPrice)||manualPrice<=0||
      !Number.isFinite(qty*manualPrice))){
    portfolioFormError('Il prezzo attuale manuale deve essere maggiore di zero. Oppure lascia il campo vuoto.','holdingManualPrice');return;
   }
   const manualUpdatedAt=manualPrice===null?null:
    prev&&prev.id===id&&Number(prev.manualPrice)===manualPrice&&prev.manualUpdatedAt?
     prev.manualUpdatedAt:new Date().toISOString();
   // Prefer the last actively edited cost field; fall back to a populated
   // field for autofill and pre-existing records. Do not round crypto prices.
   const useAverage=averageRaw&&(costSource==='average'||!investedRaw);
   const effectiveInvested=useAverage?averageBuyPrice*qty:
    investedRaw?investedUsd:averageRaw?averageBuyPrice*qty:null;
   const cost=effectiveInvested===null?null:(useAverage?averageBuyPrice:effectiveInvested/qty);
   const holding={...(prev||{}),id,qty,investedUsd:effectiveInvested,
    avgBuyPrice:cost,cost,manualPrice,manualUpdatedAt};
   const next=state.holdings.slice();
   if(editing)next[idx]=holding;else next.push(holding);
   if(!persistPortfolio(next))return;
   const temporary=portfolioStorageTemporary();
   portfolioEditIndex=-1;
   render();
   toast(portfolioMemoryOnly?
    (editing?'Posizione aggiornata':'Posizione aggiunta')+' solo finché la pagina resta aperta: abilita il salvataggio dei dati dei siti.':
    temporary?
    (editing?'Posizione aggiornata':'Posizione aggiunta')+' solo per questa sessione: abilita il salvataggio permanente nel browser.':
    editing?'Posizione aggiornata e salvata.':'Posizione aggiunta e salvata.');
}
function setupEvents(){
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&bullishCategoryMenuOpen){
   bullishCategoryMenuOpen=false;
   const menu=$('#bullishCategoryList'),trigger=$('#bullishGroup');
   if(menu)menu.hidden=true;
   if(trigger)trigger.setAttribute('aria-expanded','false');
   trigger?.focus();
  }
 });
 window.addEventListener('resize',()=>{if(state.page==='global'&&currentGlobalCapChart)drawNativeCapChart();});

 $('#globalCryptoCaps').addEventListener('click',e=>{
  const button=e.target.closest('[data-global-cap-chart]');
  if(button)toggleGlobalCapChart(button.dataset.globalCapChart);
 });
 $('#pageContainer').addEventListener('click',e=>{
  if(bullishCategoryMenuOpen&&!e.target.closest('.bullish-detail-category-picker')){
   bullishCategoryMenuOpen=false;
   const menu=$('#bullishCategoryList'),trigger=$('#bullishGroup');
   if(menu)menu.hidden=true;
   if(trigger)trigger.setAttribute('aria-expanded','false');
  }
  if(e.target.closest('[data-close-global-cap-chart]')){currentGlobalCapChart=null;paintGlobalCapChart();return;}
  const range=e.target.closest('[data-cap-range]');
  if(range&&['1D','1W','1M','30D','90D','1Y','ALL'].includes(range.dataset.capRange)){
   nativeCapChart.range=range.dataset.capRange;
   nativeCapChart.timeframe='1D';
   nativeCapChart.visibleCount=null;nativeCapChart.shift=0;nativeCapChart.hover=null;
   paintGlobalCapChart();return;
  }
  const zoom=e.target.closest('[data-cap-zoom]');
  if(zoom){
   const count=nativeCapWindow().all.length;
   nativeCapChart.visibleCount=Math.min(count,Math.max(5,Math.round((nativeCapChart.visibleCount||count)*(zoom.dataset.capZoom==='in'?.7:1.4))));
   nativeCapChart.hover=null;paintGlobalCapChart();return;
  }
  if(e.target.closest('[data-cap-reset]')){
   nativeCapChart.range='ALL';nativeCapChart.visibleCount=null;nativeCapChart.shift=0;nativeCapChart.hover=null;
   paintGlobalCapChart();return;
  }
 });
 // User gestures are required to unlock Web Audio on Safari/iOS and Chromium.
 const unlockFromGesture=()=>{if(state.clickSound||state.alertSound)unlockVertexAudio(true)};
 document.addEventListener('pointerdown',unlockFromGesture,true);
 document.addEventListener('touchstart',unlockFromGesture,{capture:true,passive:true});
 document.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' ')unlockFromGesture();
 },true);
 // A single delegated handler also covers buttons added when pages are rendered.
 document.addEventListener('click',e=>{
  const target=e.target instanceof Element?e.target.closest('button,a[href],tr[data-asset]'):null;
  if(target&&target.id!=='notificationsButton'&&!target.disabled&&
    target.dataset.testClickSound===undefined&&
    target.dataset.testCryptoAlertSound===undefined&&
    target.getAttribute('aria-disabled')!=='true'){
   if(state.clickSound){unlockVertexAudio(true);playClickSound();}
  }
 },true);
 if(deviceThemeQuery){
  const updateAutoTheme=()=>{if(state.themeMode==='auto'){applyTheme();if(state.page==='settings')render();}};
  if(deviceThemeQuery.addEventListener)deviceThemeQuery.addEventListener('change',updateAutoTheme);
  else if(deviceThemeQuery.addListener)deviceThemeQuery.addListener(updateAutoTheme);
 }
 document.addEventListener('error',e=>{
  const img=e.target;
  if(img&&img.tagName==='IMG'&&img.classList.contains('crypto-logo-image')&&img.dataset.logoAlternate){const next=img.dataset.logoAlternate;delete img.dataset.logoAlternate;img.src=next;return;}
  if(img&&img.tagName==='IMG'&&(img.classList.contains('crypto-logo-image')||img.classList.contains('forex-flag-image')||img.classList.contains('bigtech-logo-image')||img.classList.contains('market-index-logo-image')))img.remove();
 },true);
 $$('.side-link[data-page]').forEach(btn=>btn.addEventListener('click',()=>navigate(btn.dataset.page)));
 $('#menuToggle').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
 // Mobile side drawer: horizontal gestures on the exposed right-hand strip.
 // Right swipe from the left edge opens it; right swipe on the visible right strip
 // (as requested) or left swipe on the drawer closes it. Never hijack vertical scroll.
 (function setupSidebarSwipe(){
  const sidebar=$('#sidebar');
  const mobile=window.matchMedia('(max-width:600px)');
  const LEFT_EDGE_PX=44;
  const MIN_SWIPE_PX=64;
  let gesture=null;
  let suppressSwipeClickUntil=0;

  // Bound to document, not #pageContainer: survives every section redraw.
  // Outside the open sidebar, the exposed right-hand strip always has priority
  // even over charts, carousels and horizontal scrollers on the current page.
  document.addEventListener('touchstart',e=>{
   gesture=null;
   if(!mobile.matches||e.touches.length!==1||document.fullscreenElement)return;
   const target=e.target;
   if(!(target instanceof Element))return;
   if(target.closest('dialog[open],[role="dialog"],.vertex-frost-select-popover'))return;
   const touch=e.touches[0];
   const open=sidebar.classList.contains('open');
   const outsideRight=open&&!sidebar.contains(target)&&
    touch.clientX>=sidebar.getBoundingClientRect().right;
   const inSidebar=open&&sidebar.contains(target);
   const leftEdge=!open&&touch.clientX<=LEFT_EDGE_PX;
   if(!outsideRight&&!inSidebar&&!leftEdge)return;

   // Dragging a chart inside the first few pixels remains a chart interaction.
   // Opening the drawer is reserved for a deliberate edge gesture in all sections.
   if(leftEdge&&target.closest('canvas,.chart-frame,.market-mini-chart,.price-board-stage'))return;
   gesture={id:touch.identifier,x:touch.clientX,y:touch.clientY,open,
    zone:outsideRight?'right-strip':inSidebar?'sidebar':'left-edge'};
  },{capture:true,passive:true});

  document.addEventListener('touchmove',e=>{
   if(!gesture||!mobile.matches)return;
   const touch=Array.from(e.touches).find(t=>t.identifier===gesture.id);
   if(!touch){gesture=null;return;}
   const dx=touch.clientX-gesture.x,dy=touch.clientY-gesture.y;
   // Never capture vertical page scrolling or scrolling inside the sidebar.
   if(Math.abs(dy)>18&&Math.abs(dy)>Math.abs(dx)*1.15){gesture=null;return;}
   if(Math.abs(dx)<20||Math.abs(dx)<Math.abs(dy)*1.3)return;
   const validDirection=(!gesture.open&&dx>0)||
    (gesture.open&&(gesture.zone==='right-strip'||dx<0));
   if(!validDirection){gesture=null;return;}
   // Prevent a chart or carousel from stealing an intentional strip swipe.
   if(e.cancelable)e.preventDefault();
  },{capture:true,passive:false});

  document.addEventListener('touchend',e=>{
   const start=gesture;
   gesture=null;
   if(!start||!mobile.matches)return;
   const touch=Array.from(e.changedTouches).find(t=>t.identifier===start.id);
   if(!touch)return;
   const dx=touch.clientX-start.x,dy=touch.clientY-start.y;
   if(Math.abs(dx)<MIN_SWIPE_PX||Math.abs(dx)<Math.abs(dy)*1.3)return;
   const open=!start.open&&start.zone==='left-edge'&&dx>0;
   const close=start.open&&
    ((start.zone==='right-strip'&&dx>0)||
     (start.zone==='right-strip'&&dx<0)||
     (start.zone==='sidebar'&&dx<0));
   if(!open&&!close)return;
   sidebar.classList.toggle('open',open);
   suppressSwipeClickUntil=Date.now()+350;
  },{capture:true,passive:true});

  document.addEventListener('touchcancel',()=>{gesture=null},{capture:true,passive:true});
  document.addEventListener('click',e=>{
   if(Date.now()>=suppressSwipeClickUntil)return;
   e.preventDefault();
   e.stopImmediatePropagation();
  },true);
  window.addEventListener('resize',()=>{
   gesture=null;
   if(!mobile.matches)sidebar.classList.remove('open');
  });
 })();
 $$('.sidebar-theme-button[data-fixed-theme]').forEach(button=>button.addEventListener('click',()=>setTheme(button.dataset.fixedTheme)));
 $('#profileButton').addEventListener('click',()=>navigate('settings'));
 // Keep the bell visible and enable alert audio without opening a page or popup.
 $('#notificationsButton').addEventListener('click',()=>{
  // Clicking the bell acknowledges its current alert and toggles the sound.
  cryptoAlertVisualDirection=null;
  cryptoAlertVisualAsset='';
  cryptoAlertVisualExpiresAt=0;
  if(cryptoAlertVisualTimer!==null){
   window.clearTimeout(cryptoAlertVisualTimer);
   cryptoAlertVisualTimer=null;
  }
  state.alertSound=!state.alertSound;
  save('cryptoAlertSound',state.alertSound);
  if(state.alertSound){
   const ctx=unlockVertexAudio(true);
   if(!ctx||!playCryptoAlertSound('enabled',0,true))toast('Il browser non supporta la riproduzione audio.');
  }
  updateCryptoAlertIndicator();
 });
 $('#searchInput').addEventListener('input',updateSearch);
 $('#searchInput').addEventListener('keydown',e=>{
  if(e.key==='Escape'){$('#searchMenu').hidden=true;$('#searchInput').setAttribute('aria-expanded','false')}
  if(e.key==='Enter'&&state.searchResults.length){e.preventDefault();openAsset(state.searchResults[0].id);$('#searchMenu').hidden=true}
 });
 document.addEventListener('click',e=>{
  const searchItem=e.target.closest('#searchMenu [data-asset]');
  if(searchItem){openAsset(searchItem.dataset.asset);$('#searchMenu').hidden=true;$('#searchInput').value='';return;}
  if(!e.target.closest('.search-wrap'))$('#searchMenu').hidden=true;
  if(e.target.closest('#sidebar')||e.target.closest('#menuToggle'))return;
  if($('#sidebar').classList.contains('open'))$('#sidebar').classList.remove('open');
 });
 $('#pageContainer').addEventListener('click',e=>{
  if(Date.now()<miniCandleSuppressClickUntil&&e.target.closest('.market-chart-card')){
   e.preventDefault();e.stopPropagation();return;
  }
  const btn=e.target.closest('button,a,tr[data-asset]');
  if(!btn)return;
                   if(btn.dataset.bullishCategoryToggle!==undefined){
    bullishCategoryMenuOpen=!bullishCategoryMenuOpen;
    const trigger=$('#bullishGroup'),menu=$('#bullishCategoryList');
    if(trigger)trigger.setAttribute('aria-expanded',String(bullishCategoryMenuOpen));
    if(menu)menu.hidden=!bullishCategoryMenuOpen;
    return;
   }
   if(btn.dataset.bullishCategory){setMarketForceFilter(btn.dataset.bullishCategory);return;}
   if(btn.dataset.bullishPeriod){marketForceSetBullishPeriod(btn.dataset.bullishPeriod);return;}
   if(btn.dataset.forceFilter){setMarketForceFilter(btn.dataset.forceFilter);return;}
   if(btn.dataset.forceStep){marketForceStepAsset(Number(btn.dataset.forceStep));return;}
   if(btn.dataset.newsRefresh!==undefined){void loadNewsCalendar(true);return;}
   if(btn.dataset.newsEvent){openNewsEvent(btn.dataset.newsEvent);return;}
   if(btn.dataset.newsClose!==undefined){closeNewsEvent();return;}
   if(btn.dataset.secCategory){secNewsState.selected=btn.dataset.secCategory;secNewsState.visible=20;render();return;}
  if(btn.dataset.secMore){secNewsState.visible+=20;render();return;}
  if(btn.dataset.secRefresh){loadSecNews(true);return;}
  if(btn.dataset.adaptiveBrightness){
   state.adaptiveBrightness=!state.adaptiveBrightness;
   save('adaptiveBrightness',state.adaptiveBrightness);
   applyBrightness();
   if(state.page==='settings')render();
   return;
  }
  if(btn.dataset.etfChartPeriod&&btn.dataset.etfId&&state.page==='etf'){
   if(ETF_CHART_PERIODS.includes(btn.dataset.etfChartPeriod)&&
      CRYPTO_ETF_PRODUCTS.some(p=>p.quoteId===btn.dataset.etfId)){
    etfPeriods[btn.dataset.etfId]=btn.dataset.etfChartPeriod;
    paintCryptoEtfCharts();
   }
   return;
  }
  if(btn.dataset.capSwap!==undefined&&state.page==='etf'){
   [cryptoCapState.a,cryptoCapState.b]=[cryptoCapState.b,cryptoCapState.a];
   const inputA=$('#cryptoCapA'),inputB=$('#cryptoCapB');
   if(inputA)inputA.value=cryptoCapState.a;
   if(inputB)inputB.value=cryptoCapState.b;
   updateCryptoCapResults();
   return;
  }
  if(btn.dataset.capRefresh!==undefined&&state.page==='etf'){
   loadCryptoCapData(true);return;
  }
  if(btn.dataset.orderBookAsset){selectOrderBookAsset(btn.dataset.orderBookAsset);return;}
  if(btn.dataset.orderBookRefresh){startOrderBookLive(true);refreshOrderBook(true);return;}
  if(btn.dataset.vertexIcon){setVertexAppIcon(btn.dataset.vertexIcon);return;}
  if(btn.dataset.copyVertexInstall){
   const link=vertexInstallLink();
   if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(link).then(()=>toast('Link copiato: aprilo in Chrome e installa l’app.'),()=>window.prompt('Copia questo link e aprilo in Chrome:',link));
   }else window.prompt('Copia questo link e aprilo in Chrome:',link);
   return;
  }
  if(btn.dataset.testClickSound!==undefined){
   if(state.clickVolume===0){toast('Aumenta il volume dei clic sopra 0% per ascoltare la prova.');return;}
   if(!playClickSound(true))toast('Audio non disponibile nel browser. Verifica volume e audio del dispositivo.');
   return;
  }
  if(btn.dataset.testCryptoAlertSound!==undefined){
   if(!playCryptoAlertSound(btn.dataset.testCryptoAlertSound,0,true))
    toast('Audio non disponibile nel browser. Verifica volume e audio del dispositivo.');
   return;
  }
  if(btn.dataset.wsAction){
   workspaceChange(btn.dataset.wsAction,btn.dataset.wsId||'');
   return;
  }
  if(btn.dataset.wsBookScroll){
   const list=$('#workspaceBookChoiceList');
   if(list){
    const direction=btn.dataset.wsBookScroll==='prev'?-1:1;
    const distance=Math.max(180,Math.floor(list.clientWidth*.75))*direction;
    list.scrollBy({left:distance,behavior:'smooth'});
   }
   return;
  }
  if(btn.dataset.wsBook){
   if(!ORDER_BOOK_COINS.some(a=>a.id===btn.dataset.wsBook))return;
   const list=$('#workspaceBookChoiceList'),scroll=list?.scrollLeft||0;
   workspaceBookCoin=btn.dataset.wsBook;
   selectOrderBookAsset(workspaceBookCoin);
   const slot=document.querySelector('[data-ws-content="orderbook"]');
   if(slot){slot.innerHTML=workspaceWidgetBody('orderbook');const next=$('#workspaceBookChoiceList');if(next)next.scrollLeft=scroll;}
   refreshOrderBook(true);startOrderBookLive(true);
   return;
  }
  if(btn.dataset.themeMode){setTheme(btn.dataset.themeMode);return;}
  if(btn.dataset.fontStyle){setFontStyle(btn.dataset.fontStyle);return;}
  if(btn.dataset.soundToggle){
   const previous=state.clickSound;
   state.clickSound=!state.clickSound;
   save('clickSound',state.clickSound);
   if(!previous&&state.clickSound)playClickSound();
   render();return;
  }
  if(btn.dataset.cryptoBellReset!==undefined){
   cryptoAutoBaselines.clear();
   cryptoPriceBoundaryStates.clear();
   evaluateCryptoAlerts();
   if(state.page==='settings')render();
   toast('Soglie automatiche ricalibrate sui prezzi ricevuti.');
   return;
  }
  if(btn.dataset.cryptoExpand){state.cryptoExpanded=!state.cryptoExpanded;render();return;}
  if(btn.dataset.asset){openAsset(btn.dataset.asset);return;}
  if(btn.dataset.region){selectRegion(btn.dataset.region);return;}
  if(btn.dataset.page){if(btn.dataset.category)state.marketFilter=btn.dataset.category;navigate(btn.dataset.page);return;}
  if(btn.dataset.filter){state.marketFilter=btn.dataset.filter;render();return;}
  if(btn.dataset.refresh){fetchQuotes(true);return;}
  if(btn.dataset.toggleTheme){setTheme(state.theme==='light'?'dark':'light');return;}
  if(btn.dataset.portfolioSave){
   // Direct button handler also supports embedded/mobile browsers where a
   // delegated form submit is sometimes not dispatched as expected.
   e.preventDefault();
   savePortfolioForm($('#portfolioForm'));
   return;
  }
  if(btn.dataset.portfolioScenarioRefresh){void loadPortfolioScenarioHistory(true);return;}
   if(btn.dataset.portfolioScenarioAsset){portfolioScenarioAsset=btn.dataset.portfolioScenarioAsset;portfolioScenarioQuantity='';render();$('#portfolioScenario')?.scrollIntoView({block:'start',behavior:'smooth'});return;}
   if(btn.dataset.portfolioRefresh){fetchQuotes(true);return;}
  if(btn.dataset.portfolioCancel){
   portfolioEditIndex=-1;render();return;
  }
  if(btn.dataset.editHolding!==undefined){
   const idx=Number(btn.dataset.editHolding);
   if(!Number.isInteger(idx)||idx<0||idx>=state.holdings.length)return;
   portfolioEditIndex=idx;render();
   const form=$('#portfolioEditor');
   if(form&&form.scrollIntoView)form.scrollIntoView({behavior:'smooth',block:'start'});
   const input=$('#holdingQty');if(input)input.focus({preventScroll:true});
   return;
  }
  if(btn.dataset.deleteHolding!==undefined){
   const idx=Number(btn.dataset.deleteHolding);
   if(!Number.isInteger(idx)||idx<0||idx>=state.holdings.length)return;
   if(!window.confirm('Vuoi rimuovere questa posizione dal portafoglio?'))return;
   const next=state.holdings.slice();next.splice(idx,1);
   if(!persistPortfolio(next))return;
   portfolioEditIndex=-1;render();toast('Posizione rimossa dal portafoglio.');
   return;
  }
 });
 $('#pageContainer').addEventListener('pointerdown',etfVolumePointer);
 $('#pageContainer').addEventListener('pointermove',etfVolumePointer);
 $('#pageContainer').addEventListener('click',etfVolumePointer);
 $('#pageContainer').addEventListener('keydown',etfVolumeKeyboard);
 $('#pageContainer').addEventListener('keydown',e=>{if(e.key==='Enter'){const tr=e.target.closest('tr[data-asset]');if(tr)openAsset(tr.dataset.asset)}});
 $('#pageContainer').addEventListener('change',e=>{
  if(e.target.dataset.newsFilter==='period'){nc.period=e.target.value;save('newsCalendarPeriod',nc.period);paintNewsCalendar();return;}
  if(e.target.dataset.newsFilter==='currency'){nc.currency=e.target.value;save('newsCalendarCurrency',nc.currency);paintNewsCalendar();return;}
  if(e.target.dataset.newsAlert!==undefined){nc.alerts=e.target.checked;save('newsCalendarAlerts',nc.alerts);if(nc.alerts)tickNewsCalendar();return;}
  if(e.target.id==='orderBookVenueSelect'&&state.page==='orderbook'){
   const chosen=String(e.target.value||'');
   if(chosen&&!orderBookVerifiedVenues(orderBookState.id).some(row=>row.venue===chosen)){
    e.target.value=orderBookState.venueChoice;return;
   }
   stopOrderBookLive();
   cancelOrderBookFetch();
   orderBookState.venueChoice=chosen;
   orderBookState.data=null;orderBookState.error=null;orderBookState.lastTry=0;
   orderBookState.updatedAt=0;orderBookState.venue='';orderBookState.pair='';orderBookState.mode='';
   orderBookState.lastTrade=null;orderBookState.lastTradeAt=0;orderBookState.previousTrade=null;
   render();
   refreshOrderBook(true);
   startOrderBookLive(true);
   return;
  }
  if(e.target.id==='bullishGroup'){setMarketForceFilter(e.target.value);return;}
  if(e.target.id==='bullishAsset'){marketForceChooseAsset(e.target.value);return;}
  if(e.target.id==='marketForceAssetSelect'){marketForceChooseAsset(e.target.value);return;}
  if(state.page==='etf'&&(e.target.id==='cryptoCapA'||e.target.id==='cryptoCapB')){
   const id=e.target.value;
   if(cryptoCapCoins.some(coin=>coin.id===id)){
    cryptoCapState[e.target.id==='cryptoCapA'?'a':'b']=id;
    updateCryptoCapResults();
    loadCryptoCapData();
   }
   return;
  }
  if(e.target.id==='portfolioScenarioAsset'){portfolioScenarioAsset=e.target.value;portfolioScenarioQuantity='';render();return;}
  if(e.target.dataset?.portfolioPreset){applyPortfolioScenarioPreset(e.target);return;}
  if(e.target.dataset?.portfolioTarget){setPortfolioScenarioTarget(e.target);return;}
  if(e.target.id==='holdingAsset'){
   e.target.removeAttribute('aria-invalid');
   const message=$('#portfolioFormFeedback');
   if(message){message.hidden=true;message.textContent='';message.classList.remove('is-error')}
   const target=$('#holdingAssetLogo'),asset=ASSET_BY_ID[e.target.value];
   if(target&&asset)target.innerHTML=assetLogo(asset,{eager:true});
  }
 });
 $('#pageContainer').addEventListener('input',e=>{
  if(e.target.id==='portfolioScenarioQty'){portfolioScenarioQuantity=e.target.value;patchPortfolioScenario();return;}
  if(e.target.dataset?.portfolioTarget){patchPortfolioScenario();return;}
  if(e.target.closest('#portfolioForm')){
   e.target.removeAttribute('aria-invalid');
   const message=$('#portfolioFormFeedback');
   if(message){message.hidden=true;message.textContent='';message.classList.remove('is-error')}
   if(['holdingQty','holdingAverageBuyPrice','holdingInvestedUsd'].includes(e.target.id))
    syncPortfolioCostFields(e.target.id);
  }
  if(e.target.id==='orderBookSearch'){
   orderBookState.search=e.target.value;
   const list=$('#orderBookAssetList');if(list)list.innerHTML=orderBookAssetList();
   return;
  }
  if(e.target.id==='workspaceBookSearch'){
   workspaceBookSearch=e.target.value;
   const list=$('#workspaceBookChoiceList');if(list){list.innerHTML=workspaceOrderBookChoices();list.scrollLeft=0;}
   return;
  }
  if(e.target.id==='cryptoAutoPercentSlider'){
   const percent=Number(e.target.value);
   if(!Number.isFinite(percent))return;
   state.cryptoAutoPercent=Math.min(5,Math.max(.1,Math.round(percent*10)/10));
   save('cryptoAutoPercent',state.cryptoAutoPercent);
   cryptoAutoBaselines.clear();
   cryptoPriceBoundaryStates.clear();
   evaluateCryptoAlerts();
   const output=$('#cryptoAutoPercentValue');
   if(output)output.textContent='±'+state.cryptoAutoPercent.toLocaleString('it-IT',{maximumFractionDigits:1})+'%';
   e.target.style.setProperty('--volume-progress',(state.cryptoAutoPercent/5*100)+'%');
   return;
  }
  if(e.target.id==='brightnessSlider'){
   if(state.adaptiveBrightness)return;
   state.brightness=Math.min(100,Math.max(0,Math.round(Number(e.target.value)||0)));
   const output=$('#brightnessValue');
   if(output)output.textContent=state.brightness+'%';
   e.target.style.setProperty('--volume-progress',state.brightness+'%');
   applyBrightness();
   save('brightness',state.brightness);
   return;
  }
  if(e.target.id==='clickVolumeSlider'){
   state.clickVolume=Math.min(100,Math.max(0,Math.round(Number(e.target.value)||0)));
   const value=$('#clickVolumeValue');
   if(value)value.textContent=state.clickVolume+'%';
   e.target.style.setProperty('--volume-progress',state.clickVolume+'%');
   save('clickVolume',state.clickVolume);
   return;
  }
  if(e.target.id==='marketSearch'){
   const target=e.target,cursor=target.selectionStart;
   state.marketSearch=target.value;
   const rows=$('#marketRows');
   if(rows)rows.innerHTML=marketsCards(ASSETS.filter(a=>marketFilterMatch(a)&&
    (a.name+' '+a.symbol+' '+(a.country||'')).toLowerCase().includes(state.marketSearch.trim().toLowerCase())),'Nessun risultato');
   observeMarketCryptoHistoryPreviews();
   paintCryptoPriceHighlights();
   try{target.setSelectionRange(cursor,cursor)}catch(err){}
  }
 });
 $('#pageContainer').addEventListener('change',e=>{
  if(e.target.id==='clickVolumeSlider')playClickSound();
 });
 $('#pageContainer').addEventListener('submit',e=>{
  if(e.target.id==='portfolioForm'){
   e.preventDefault();savePortfolioForm(e.target);return;
  }
 });
 $('#closeDialog').addEventListener('click',closeAsset);
 $('#assetDialog').addEventListener('click',e=>{
  if(e.target===$('#assetDialog')){closeAsset();return;}
  const btn=e.target.closest('button');
  if(!btn)return;
  if(btn.dataset.fibToggle!==undefined){fibEnable();return;}
  if(btn.dataset.fibAuto!==undefined){fibAuto();return;}
  if(btn.dataset.fibPick!==undefined){fibPick();return;}
  if(btn.dataset.fibClear!==undefined){fibClear();return;}
  if(btn.dataset.fibScale!==undefined){fibSetScale(btn.dataset.fibScale);return;}
  if(btn.dataset.chartRange){selectChartRange(btn.dataset.chartRange);return;}
  if(btn.dataset.chartRefresh){loadChartHistory(true);return;}
  if(btn.dataset.pan){
   if(btn.dataset.pan==='reset')state.chartShift=0;else state.chartShift+=Number(btn.dataset.pan);
   drawChart();
  }
 });
 $('#assetDialog').addEventListener('close',()=>{
  chartFetchState.sequence++;
  if(chartFetchState.abort)chartFetchState.abort.abort();
  if(document.fullscreenElement===$('#assetDialog')&&document.exitFullscreen){
   try{const request=document.exitFullscreen();if(request&&request.catch)request.catch(()=>{});}catch(_error){}
  }
  $('#assetDialog').classList.remove('market-fullscreen');
  state.dialogId=null;state.chartHover=null;
  chartFib.mode='idle';chartFib.draft=null;chartFib.view=null;
 });

 $('#dialogWatch').addEventListener('click',()=>state.dialogId&&toggleWatch(state.dialogId));
 setupCanvasInteractions();setupMiniCandleInteractions();
 window.addEventListener('scroll',()=>scheduleMarketMiniPaint(),{passive:true});
 window.addEventListener('resize',()=>{if(state.dialogId)scheduleDetailChartDraw()});
 window.addEventListener('hashchange',()=>navigate(location.hash.slice(1)));
}
function dismissVertexBoot(){
 const screen=$('#vertexBootScreen');
 if(!screen)return;
 const finish=()=>{
  if(!screen.isConnected)return;
  clearTimeout(window.__vertexBootFailsafe);
  screen.classList.add('is-dismissing');
  window.setTimeout(()=>{if(screen.isConnected)screen.remove()},550);
 };
 const started=Number(window.__vertexBootStartedAt)||Date.now();
 const minimumVisibleMs=600; // Prefer immediate responsiveness over a long splash.
 const wait=Math.max(0,minimumVisibleMs-(Date.now()-started));
 // First paint the functional dashboard, then fade the loading logo out.
 const afterPaint=()=>window.setTimeout(finish,wait);
 if(typeof requestAnimationFrame==='function'){
  requestAnimationFrame(()=>requestAnimationFrame(afterPaint));
 }else afterPaint();
}
/* Europe/Rome midnight rollover: never mark a closed or stale market as LIVE.
   Every day change refreshes each active data source and redraws the open charts.
   The daily key also detects a wake-up after browser timers were suspended. */
let vertexRomeMarketDay=null;
function vertexRomeDayKey(now=new Date()){
 const parts=VERTEX_ROME_ISO_DATE.formatToParts(now);
 const part=id=>parts.find(x=>x.type===id)?.value||'';
 return part('year')+'-'+part('month')+'-'+part('day');
}
function checkVertexRomeMidnight(){
 const next=vertexRomeDayKey();
 if(!vertexRomeMarketDay){vertexRomeMarketDay=next;return;}
 if(next===vertexRomeMarketDay||document.hidden)return;
 vertexRomeMarketDay=next;
 refreshVertexMarketDay();
}
function refreshVertexMarketDay(){
 if(document.hidden)return;
 // Fast feed continues polling all day; at midnight request full genuine history.
 fetchQuotes(false,true);
 pollCryptoPrices();
 connectCryptoStream();connectForexStream();
 refreshVisibleQuoteFreshness();
 if(state.page==='markets'||state.page==='workspace'){
  for(const asset of ASSETS)marketMiniDirty.add(asset.id);
  updateMarketsSnapshotCharts();
 }
 if(state.dialogId){
  chartFetchState.cache.clear();
  loadChartHistory(true);
  scheduleDetailChartDraw();
 }
 // Make every cached Global series eligible for fresh source observations.
 capArchivePromise=null;
 for(const id of ['TOTAL','TOTAL2','TOTAL3'])
  nativeCapChart.indexRequested[id]=false;
 if(state.page==='global'){
  loadGlobalCapArchivedPills();
  loadNativeCapHistory(true);
  refreshGlobalCryptoCaps(true);
 }else nativeCapChart.loaded=false; // Fetch current history when Global next opens.
 if(typeof window.__vertexRefreshSpecialGlobal==='function')
  window.__vertexRefreshSpecialGlobal(state.page==='global');
 if(state.page==='etf'){
  etfHistory.lastFetch=0;
  loadCryptoEtfHistory();
 }
 if(orderBookViewActive()){refreshOrderBook(true);startOrderBookLive(true)}
}

function startVertexApp(){
 if(vertexAppStarted)return;
 vertexAppStarted=true;
 if('serviceWorker' in navigator){
  navigator.serviceWorker.register('./vertex-widget-sw.js').then(reg=>{
   if(reg.active)reg.active.postMessage({type:'VERTEX_WIDGETS_REFRESH'});
  }).catch(()=>{});
 }
 setupEvents();updateVertexAppIcon();applyTheme();applyFontStyle();applyBrightness();updateClock();
 vertexRomeMarketDay=vertexRomeDayKey();
 setInterval(()=>{updateClock();checkVertexRomeMidnight();tickNewsCalendar()},1000);
 setInterval(()=>{if(state.page==='wallet')window.VertexWalletRewards?.tick()},5000);
 setInterval(()=>{if(state.adaptiveBrightness&&!document.hidden)applyBrightness()},60000);
 setInterval(updateWorldSunlight,1000);
 setInterval(()=>{
  if(orderBookViewActive()&&!document.hidden){
   keepOrderBookLive();
   if(!orderBookIsStreaming()&&!orderBookIsFastPolling())refreshOrderBook();
  }
 },5000);
 // Keep the 288-asset catalog current even while the selected pair streams.
 // Refresh authenticated, venue-specific snapshots without changing live levels.
 setInterval(()=>{
  if(state.page==='orderbook'&&!document.hidden&&navigator.onLine!==false)
   loadAllCryptoBooks(orderBookState.serial,orderBookState.id).catch(()=>{});
 },2*60000);
 try{render()}finally{dismissVertexBoot()}
 // Repaint live numbers and canvas labels when the user's saved font finishes loading.
 // Without this, a cached chart can retain the fallback font until manually refreshed.
 if(document.fonts&&typeof document.fonts.load==='function'){
  const savedFont=state.fontStyle;
  Promise.all(['400','600'].map(weight=>document.fonts.load(
   weight+' 16px "'+VERTEX_FONTS[savedFont].name+'"',
   'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 €%.,+-')))
   .then(()=>{
    if(state.fontStyle!==savedFont)return;
    applyFontStyle();
    if(state.page==='global')paintGlobalCapChart();
    if(state.page==='markets'||state.page==='workspace')updateMarketsSnapshotCharts();
    if(state.dialogId)scheduleDetailChartDraw();
   }).catch(()=>{});
 }
 fetchQuotes().then(()=>pollCatalogPrices());
 connectCryptoStream();
 const fxLibrary=$('#fxSignalrLibrary');
 if(fxLibrary)fxLibrary.addEventListener('load',()=>{
  if(!document.hidden)connectForexStream();
 },{once:true});
 connectForexStream();
 setInterval(()=>{if(!document.hidden)fetchQuotes()},15000);
 setInterval(refreshVisibleQuoteFreshness,5000);
 setInterval(()=>{if(!document.hidden&&state.page==='global')refreshGlobalCryptoCaps()},GLOBAL_CRYPTO_CAP_POLL_MS);
 setInterval(pollCryptoPrices,15000);
 setInterval(pollCatalogPrices,120000);
 setInterval(()=>{if(state.dialogId)pollFocusedCryptoQuote()},60000);
 setInterval(()=>{if(state.dialogId)connectFocusedCryptoStream()},15000);
 // Source-verified ETF share prices and volume charts, never fictitious live ticks.
 setInterval(()=>{if(state.page==='etf'&&!document.hidden)loadCryptoEtfHistory()},60000);
 // Retry charts which were previously unavailable when their real data
 // archives are published; don't repeatedly hit providers on every tick.
 setInterval(()=>{
  if(document.hidden||!['markets','workspace'].includes(state.page))return;
  observeMarketCryptoHistoryPreviews();
 },5*60000);
 setInterval(keepStreamAlive,15000);
 setInterval(()=>{if(!document.hidden)connectForexStream();updateLiveBadges()},15000);
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&navigator.serviceWorker?.controller)
   navigator.serviceWorker.controller.postMessage({type:'VERTEX_WIDGETS_REFRESH'});
  if(document.hidden){closeStream();closeFocusedCryptoStream();disconnectForexStream();stopOrderBookLive()}
  else {
   checkVertexRomeMidnight();
   connectCryptoStream();connectForexStream();fetchQuotes().then(()=>pollCatalogPrices());pollCryptoPrices();refreshVisibleQuoteFreshness();updateWorldSunlight(true);applyBrightness();
   if(state.page==='etf')loadCryptoEtfHistory();
   if(state.dialogId){pollFocusedCryptoQuote();connectFocusedCryptoStream();}
   if(orderBookViewActive()){startOrderBookLive();refreshOrderBook()}
    if(state.dialogId){scheduleDetailChartDraw();scheduleChartLiveRefresh()}
  }
 });
 window.addEventListener('online',()=>{
  checkVertexRomeMidnight();connectCryptoStream();connectForexStream();fetchQuotes().then(()=>pollCatalogPrices());pollCryptoPrices();
  if(state.page==='etf')loadCryptoEtfHistory();
  if(state.dialogId){pollFocusedCryptoQuote();connectFocusedCryptoStream();}
  if(orderBookViewActive()){startOrderBookLive(true);refreshOrderBook(true)}
 });
 window.addEventListener('offline',()=>{
  closeStream();closeFocusedCryptoStream();disconnectForexStream();stopOrderBookLive();updateLiveBadges();
  if(orderBookViewActive())paintOrderBook();
 });
}
function init(){
 startVertexApp();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();

/* Public, read-only chart integration bridge. Chart failures cannot prevent the main app from starting. */
window.__vertexGlobalChartScope=Object.freeze({
 state,nativeCapChart,nativeCapUsd,nativeCapDate,nativeCapPalette,nativeCapWindow,paintGlobalCapChart,
 get currentGlobalCapChart(){return currentGlobalCapChart;}
});
})();