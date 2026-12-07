/* Wallet & Rewards: public-address read-only monitoring. */
(function(){
'use strict';
const KEY='vertex-global-v2-wallet-rewards-v1';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const valid=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
const number=x=>x!==null&&x!==undefined&&String(x).trim()!==''&&Number.isFinite(Number(x))&&Number(x)>=0?Number(x):null;
const fmt=(x,d=8)=>valid(x)?x.toLocaleString('it-IT',{maximumFractionDigits:d}):'—';
const usd=x=>valid(x)?x.toLocaleString('it-IT',{style:'currency',currency:'USD',maximumFractionDigits:2}):'—';
const networks={
 inj:{label:'Injective',kind:'cosmos',native:'inj',prefix:'inj',denom:'inj',decimals:18,urls:['https://lcd.injective.network','https://sentry.lcd.injective.network']},
 lunc:{label:'Terra Classic',kind:'cosmos',native:'lunc',prefix:'terra',denom:'uluna',decimals:6,urls:['https://terra-classic-lcd.publicnode.com']},
 luna:{label:'Terra 2.0',kind:'cosmos',native:'luna',prefix:'terra',denom:'uluna',decimals:6,urls:['https://lcd-terra.tfl.foundation','https://terra-rest.publicnode.com']},
 atom:{label:'Cosmos Hub',kind:'cosmos',native:'atom',prefix:'cosmos',denom:'uatom',decimals:6,urls:['https://cosmos-rest.publicnode.com','https://rest.cosmos.directory/cosmoshub']},
 osmo:{label:'Osmosis',kind:'cosmos',native:'osmo',prefix:'osmo',denom:'uosmo',decimals:6,urls:['https://osmosis-rest.publicnode.com']},
 sol:{label:'Solana',kind:'solana',native:'sol',urls:['https://api.mainnet-beta.solana.com','https://solana-rpc.publicnode.com']},
 btc:{label:'Bitcoin',kind:'btc',native:'btc',urls:['https://blockstream.info/api','https://mempool.space/api']},
 eth:{label:'Ethereum',kind:'evm',native:'eth',chain:1,urls:['https://ethereum-rpc.publicnode.com']},
 bnb:{label:'BNB Smart Chain',kind:'evm',native:'bnb',chain:56,urls:['https://bsc-rpc.publicnode.com']},
 avax:{label:'Avalanche C-Chain',kind:'evm',native:'avax',chain:43114,urls:['https://avalanche-c-chain-rpc.publicnode.com']},
 arb:{label:'Arbitrum One',kind:'evm',native:'eth',chain:42161,urls:['https://arbitrum-one-rpc.publicnode.com']},
 op:{label:'Optimism',kind:'evm',native:'eth',chain:10,urls:['https://optimism-rpc.publicnode.com']},
 base:{label:'Base',kind:'evm',native:'eth',chain:8453,urls:['https://base-rpc.publicnode.com']},
 polygon:{label:'Polygon PoS',kind:'evm',native:'pol',chain:137,urls:['https://polygon-bor-rpc.publicnode.com']},
 manual:{label:'Altra rete / inserimento manuale',kind:'manual'}
};
const defaults={ore:'sol',ray:'sol',tai:'sol',render:'sol',link:'eth',aave:'eth',uni:'eth',shib:'eth',pepe:'eth',arb:'arb',op:'op',pol:'polygon'};
let cfg={assets:[],quote:()=>null},accounts=[],selected='',draft=null,error='',storageError='',results=new Map(),busy=new Set(),lastTry=new Map();
try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');accounts=Array.isArray(s.accounts)?s.accounts.filter(a=>a&&typeof a.id==='string'&&typeof a.address==='string'&&Object.prototype.hasOwnProperty.call(networks,a.network)):[];selected=s.selected||''}catch(_e){}
const net=a=>networks[a.network]||networks.manual;
const asset=id=>cfg.assets.find(a=>a.id===id);
const symbol=id=>String(asset(id)?.symbol||id).replace(/-USD$/i,'').toUpperCase();
const active=()=>accounts.find(a=>a.id===selected)||accounts[0]||null;
const defaultNetwork=id=>defaults[id]||(networks[id]?.native===id?id:'manual');
function save(){try{localStorage.setItem(KEY,JSON.stringify({accounts,selected}));storageError=''}catch(_e){storageError='Salvataggio locale non riuscito.'}}
function addrOK(n,a,assetId){if(n.kind==='evm')return /^0x[0-9a-f]{40}$/i.test(a);if(n.kind==='cosmos')return new RegExp('^'+n.prefix+'1[023456789acdefghjklmnpqrstuvwxyz]{38,64}$').test(a);if(n.kind==='solana')return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a);if(n.kind==='btc')return /^(?:bc1[ac-hj-np-z02-9]{11,87}|[13][1-9A-HJ-NP-Za-km-z]{25,34})$/.test(a);return (['sui','apt'].includes(assetId)&&/^0x[0-9a-f]{1,64}$/i.test(a))||(/^[a-zA-Z0-9:._-]{8,160}$/.test(a)&&!/^0x[0-9a-f]{64}$/i.test(a)&&!/^[0-9a-f]{64}$/i.test(a))}
function units(x,d){if(!/^\d+(?:\.\d+)?$/.test(String(x))||!Number.isInteger(d)||d<0||d>36)throw Error('Quantità non valida');const v=Number(x)/10**d;if(!valid(v))throw Error('Quantità non valida');return v}
async function request(url,body){const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),10000);try{const r=await fetch(url,{signal:ctrl.signal,cache:'no-store',...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});if(!r.ok)throw Error('HTTP '+r.status);const data=await r.json();if(data?.error)throw Error('RPC');return data}finally{clearTimeout(timer)}}
async function fetchChain(n,path='',body){for(const base of n.urls){try{return {data:await request(base+path,body),source:new URL(base).hostname}}catch(_e){}}throw Error('Fonte non disponibile')}
async function rpc(n,method,params){const r=await fetchChain(n,'',{jsonrpc:'2.0',id:1,method,params});if(r.data.result==null)throw Error('Risposta incompleta');return {data:r.data.result,source:r.source}}
function amount(rows,n){if(!Array.isArray(rows))throw Error('Dati incompleti');return rows.filter(x=>x.denom===n.denom).reduce((s,x)=>s+units(x.amount,n.decimals),0)}
async function list(n,path,key){let next='',rows=[],source;for(let i=0;i<20;i++){const r=await fetchChain(n,path+'?pagination.limit=100'+(next?'&pagination.key='+encodeURIComponent(next):''));if(!Array.isArray(r.data[key]))throw Error('Dati incompleti');rows.push(...r.data[key]);source=r.source;next=r.data.pagination?.next_key;if(!next)return {rows,source}}throw Error('Paginazione incompleta')}
async function cosmos(n,a){
 const address=encodeURIComponent(a.address),root='/cosmos/';
 const res=await Promise.allSettled([list(n,root+'bank/v1beta1/balances/'+address,'balances'),list(n,root+'staking/v1beta1/delegations/'+address,'delegation_responses'),fetchChain(n,root+'distribution/v1beta1/delegators/'+address+'/rewards'),list(n,root+'staking/v1beta1/delegators/'+address+'/unbonding_delegations','unbonding_responses')]);
 const v=i=>res[i].status==='fulfilled'?res[i].value:null;
 let liquid=null,staked=null,rewards=null,unbonding=null,delegations=[];
 try{if(v(0))liquid=amount(v(0).rows,n)}catch(_e){}
 try{if(v(1)){delegations=v(1).rows.map(d=>({address:d.delegation?.validator_address||'',amount:amount([d.balance],n)}));staked=delegations.reduce((s,d)=>s+d.amount,0)}}catch(_e){delegations=[]}
 try{if(v(2))rewards=amount(v(2).data.total,n)}catch(_e){}
 try{if(v(3))unbonding=v(3).rows.reduce((s,d)=>s+(d.entries||[]).reduce((t,e)=>t+units(e.balance,n.decimals),0),0)}catch(_e){}
 if([liquid,staked,rewards,unbonding].every(x=>x===null))throw Error('Fonte non disponibile');
 await Promise.all(delegations.slice(0,12).map(async d=>{try{const r=await fetchChain(n,root+'staking/v1beta1/validators/'+encodeURIComponent(d.address));const v=r.data.validator;d.name=v.description?.moniker;const c=number(v.commission?.commission_rates?.rate);d.commission=c===null?null:c*100;d.status=v.jailed?'Sospeso':v.status==='BOND_STATUS_BONDED'?'Attivo':'Non attivo'}catch(_e){}}));
 return {liquid,staked,rewards,unbonding,delegations,source:[...new Set(res.filter(x=>x.status==='fulfilled').map(x=>x.value.source))].join(' · '),scope:'Saldo e staking nativi. Premi maturati non ancora riscossi; eventuali token IBC e DeFi esclusi.',pending:true};
}
async function solana(n,a){
 if(a.asset!==n.native){const r=await rpc(n,'getTokenAccountsByOwner',[a.address,{mint:a.contract},{encoding:'jsonParsed',commitment:'finalized'}]);if(!Array.isArray(r.data.value))throw Error('Token non disponibile');return {liquid:r.data.value.reduce((s,x)=>{const t=x.account?.data?.parsed?.info?.tokenAmount;return s+units(t?.amount,t?.decimals)},0),source:r.source,scope:'Saldo del mint inserito. Rewards del protocollo non integrati; identità del token non verificata.'}}
 const r=await rpc(n,'getBalance',[a.address,{commitment:'finalized'}]);const out={liquid:units(r.data.value,9),source:r.source,scope:'Saldo SOL; deleghe con autorità di prelievo corrispondente. Non comprende liquid staking.'};
 try{const p=await rpc(n,'getProgramAccounts',['Stake11111111111111111111111111111111111111',{encoding:'jsonParsed',commitment:'finalized',filters:[{memcmp:{offset:44,bytes:a.address}}]}]);if(!Array.isArray(p.data))throw Error('Stake non disponibile');
 out.delegations=p.data.filter(x=>x.account?.data?.parsed?.info?.stake?.delegation).map(x=>({address:x.account.data.parsed.info.stake.delegation.voter,stakeAddress:x.pubkey,amount:units(x.account.data.parsed.info.stake.delegation.stake,9),status:'Delegato · attivazione non verificata'}));out.staked=out.delegations.reduce((s,d)=>s+d.amount,0);
 if(out.delegations.length&&out.delegations.length<=100){const e=await rpc(n,'getInflationReward',[out.delegations.map(d=>d.stakeAddress),{commitment:'finalized'}]);if(Array.isArray(e.data)&&e.data.length===out.delegations.length&&e.data.every(x=>x&&valid(x.amount)))out.epochReward=e.data.reduce((s,d)=>s+d.amount/1e9,0)}
 }catch(_e){}return out;
}
async function evm(n,a){const c=await rpc(n,'eth_chainId',[]);if(Number(c.data)!==n.chain)throw Error('Rete errata');if(a.asset===n.native&&!a.contract){const r=await rpc(n,'eth_getBalance',[a.address,'latest']);return {liquid:Number(BigInt(r.data))/1e18,source:r.source,scope:'Saldo nativo; staking e DeFi non integrati.'}}
 const [d,b]=await Promise.all([rpc(n,'eth_call',[{to:a.contract,data:'0x313ce567'},'latest']),rpc(n,'eth_call',[{to:a.contract,data:'0x70a08231'+a.address.slice(2).toLowerCase().padStart(64,'0')},'latest'])]);const dec=Number(BigInt(d.data));if(!Number.isInteger(dec)||dec<0||dec>36)throw Error('Decimali non validi');return {liquid:Number(BigInt(b.data))/10**dec,source:b.source,scope:'Saldo del contratto inserito. Identità e rewards del token non verificati.'}}
async function btc(n,a){const r=await fetchChain(n,'/address/'+encodeURIComponent(a.address));const c=r.data.chain_stats;if(!c||!valid(c.funded_txo_sum)||!valid(c.spent_txo_sum)||c.funded_txo_sum<c.spent_txo_sum)throw Error('Saldo non valido');return {liquid:(c.funded_txo_sum-c.spent_txo_sum)/1e8,staked:0,rewards:0,unbonding:0,source:r.source,scope:'Saldo confermato del singolo indirizzo. Bitcoin non prevede staking nativo.'}}
async function read(a){const n=net(a);const r=await ({cosmos,solana,evm,btc}[n.kind])(n,a);return {...r,at:Date.now()}}
function observe(a,r){if(!r.pending||!valid(r.rewards)||!valid(r.staked)||r.staked<=0)return;const old=a.observation;if(!old||old.staked!==r.staked||r.rewards<old.rewards){a.observation={at:r.at,staked:r.staked,rewards:r.rewards};delete a.observedApr}else if(r.at-old.at>=1800000){const annual=(r.rewards-old.rewards)/r.staked*365*86400000/(r.at-old.at)*100;if(valid(annual)&&annual<=1000)a.observedApr=annual;else delete a.observedApr;a.observation={at:r.at,staked:r.staked,rewards:r.rewards}}}
async function refresh(force=false){const a=active();if(!a||net(a).kind==='manual'||busy.has(a.id)||(!force&&Date.now()-(lastTry.get(a.id)||0)<60000))return;lastTry.set(a.id,Date.now());busy.add(a.id);paint();try{const r=await read(a);if(accounts.includes(a)){observe(a,r);results.set(a.id,r);save()}}catch(_e){if(accounts.includes(a))results.set(a.id,{...results.get(a.id),error:true})}finally{busy.delete(a.id);paint()}}
function price(a){if(a.contract||net(a).kind!=='manual'&&net(a).native!==a.asset)return null;const q=cfg.quote(a.asset);return q&&valid(q.value)&&q.value>0&&['USD','USDT'].includes(String(q.currency).toUpperCase())?q.value:null}
function total(r){return ['liquid','staked','rewards','unbonding'].every(k=>valid(r[k]))?r.liquid+r.staked+r.rewards+r.unbonding:null}
function pct(v,t){return valid(v)&&valid(t)&&t>0?Math.min(100,v/t*100):null}
function bar(p){return '<div class="wr-track" role="progressbar" aria-valuemin="0" aria-valuemax="100"'+(p===null?' aria-valuetext="Non disponibile"':' aria-valuenow="'+p+'"')+'><i style="width:'+(p||0)+'%"></i></div>'}
function tile(k,v,sub=''){return '<div class="wr-card wr-metric"><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong>'+(sub?'<span>'+esc(sub)+'</span>':'')+'</div>'}
function view(a){const raw=results.get(a.id)||{},manual=net(a).kind==='manual',r=manual?{liquid:a.liquid,staked:a.staked,rewards:a.rewards,unbonding:0}:raw;
 const u=symbol(a.asset),p=price(a),unit=v=>valid(v)?fmt(v)+' '+u:'—',value=v=>valid(v)&&valid(p)?usd(v*p):'';
 const t=total(r),tracked=valid(t)?t:valid(r.liquid)?r.liquid+(valid(r.staked)?r.staked:0)+(valid(r.rewards)?r.rewards:0)+(valid(r.unbonding)?r.unbonding:0):null,apr=valid(a.apr)?a.apr:valid(a.observedApr)&&raw.at&&!raw.error?a.observedApr:null,day=valid(r.staked)&&valid(apr)?r.staked*apr/36500:null;
 const target=a.target,remain=valid(tracked)&&valid(target)&&target>0?Math.max(0,target-tracked):null,eta=valid(remain)&&valid(day)&&day>0?remain/day:null,rt=a.rewardTarget>0?a.rewardTarget:1,rp=pct(r.rewards,rt),gp=pct(tracked,target);
 const stakePct=valid(tracked)&&tracked>0&&valid(r.staked)?r.staked/tracked*100:null;
 const status=manual?'Dati manuali':busy.has(a.id)?'Aggiornamento…':raw.error?(raw.at?'Ultima lettura · aggiornamento fallito':'Fonte non disponibile'):raw.at?'Letto on-chain':'In attesa di dati';
 const validators=(r.delegations||[]).map(d=>'<div class="wr-validator"><div><strong>'+esc(d.name||d.address||'Validatore')+'</strong><small>'+esc(d.status||'Stato non disponibile')+'</small></div><div><strong>'+esc(unit(d.amount))+'</strong><small>Commissione: '+(valid(d.commission)?fmt(d.commission,2)+'%':'—')+'</small></div></div>').join('');
 return '<div class="wr-status"><span>'+esc(status)+'</span><span>'+esc(raw.at?new Date(raw.at).toLocaleString('it-IT'):'')+'</span></div>'+
 '<section class="wr-card wr-hero"><div class="wr-kicker"><span>'+esc(u)+' / USD</span><span>'+esc(net(a).label)+'</span></div><strong>'+esc(valid(p)?'$'+fmt(p,p<0.01?10:p<1?6:4):'—')+'</strong><small>Ultima quotazione disponibile · USD/USDT</small></section>'+
 '<section class="wr-card wr-hero"><div class="wr-kicker"><span>PORTAFOGLIO ACCOUNT</span><span>'+esc(a.label)+'</span></div><strong>'+esc(value(tracked)||'—')+'</strong><span>'+esc(unit(tracked))+'</span><small>'+esc(valid(t)?'Saldo, deleghe, premi maturati e sblocco':'Saldo rilevato (parziale): componenti non verificate escluse')+'</small>'+bar(stakePct)+'<div class="wr-kicker"><span>Staking '+(stakePct===null?'—':fmt(stakePct,2)+'%')+'</span><span>Disponibile '+esc(unit(r.liquid))+'</span></div></section>'+
 '<div class="wr-grid">'+tile('Disponibile',unit(r.liquid),value(r.liquid))+tile(valid(t)?'Totale attivo':'Saldo rilevato (parziale)',unit(tracked),value(tracked))+tile('In staking / delegato',unit(r.staked),value(r.staked))+tile('Premi maturati',unit(r.rewards),value(r.rewards))+tile('In fase di sblocco',unit(r.unbonding),value(r.unbonding))+tile('APR netto personale',apr===null?'—':fmt(apr,3)+'%',valid(a.apr)?'Inserito manualmente':apr!==null?'Stima osservata su almeno 30 minuti':'Non disponibile')+(valid(r.epochReward)?tile('Premi ultima epoca',unit(r.epochReward),'Accreditati nello stake, non aggiunti al totale'):'')+'</div>'+
 '<section class="wr-card"><div class="wr-kicker"><span>TRACKER PREMI</span><span>Stima APR semplice</span></div><h3>Tasso di produzione</h3><div class="wr-rates">'+[['1 ora',1/24],['1 giorno',1],['1 settimana',7],['30 giorni',30],['1 anno',365]].map(([k,d])=>{const x=day===null?null:day*d;return '<div><span>'+k+'</span><strong>'+esc(unit(x))+'</strong><small>'+esc(value(x)||'—')+'</small></div>'}).join('')+'</div><small>Stime senza capitalizzazione, non garantite.</small>'+
 '<div class="wr-inset"><div class="wr-kicker"><span>ACCUMULO PREMI</span><span>'+esc(unit(rt))+'</span></div>'+bar(rp)+'<div class="wr-grid">'+tile('Premi ora',unit(r.rewards))+tile('Rimanenti',unit(valid(r.rewards)?Math.max(0,rt-r.rewards):null))+tile('Progresso',rp===null?'—':fmt(rp,2)+'%')+'</div></div></section>'+
 '<section class="wr-card"><div class="wr-kicker"><span>TRACKER OBIETTIVO</span><span>'+esc(unit(target))+'</span></div><h3>'+esc(unit(tracked))+' / '+esc(unit(target))+'</h3>'+bar(gp)+'<div class="wr-grid">'+tile('Rimanenti da raggiungere',unit(remain))+tile('Completato',gp===null?'—':fmt(gp,2)+'%')+tile('Completamento stimato',eta===null?'—':fmt(eta,1)+' giorni','Sul saldo rilevato, senza nuovi versamenti o compounding')+'</div></section>'+
 '<section class="wr-card"><div class="wr-kicker"><span>DELEGHE</span><span>'+esc(Array.isArray(r.delegations)?r.delegations.length:'—')+'</span></div><h3>Validatori</h3>'+(validators||'<p class="wr-note">'+(r.staked===0?'Nessuna delega rilevata.':'Dettagli non disponibili per questa rete o protocollo.')+'</p>')+'</section>'+
 '<p class="wr-note">'+esc(manual?'Dati inseriti da te, non verificati on-chain.':r.scope||'Lettura dipendente dalle API pubbliche.')+'</p><p class="wr-note">Fonte: '+esc(manual?'Inserimento manuale':r.source||'—')+'</p>';
}
function blank(){const id=cfg.assets.some(a=>a.id==='inj')?'inj':cfg.assets[0]?.id||'';return {asset:id,network:defaultNetwork(id),label:'',address:'',contract:'',apr:'',target:'',rewardTarget:1,liquid:'',staked:'',rewards:''}}
function form(){if(!draft)draft=blank();const d=draft,n=net(d),token=['evm','solana'].includes(n.kind)&&d.asset!==n.native;
 const field=(k,l,type='text',extra='')=>'<label>'+esc(l)+'<input name="'+k+'" type="'+type+'" value="'+esc(d[k]??'')+'" '+extra+' autocomplete="off"></label>';
 const numeric=(k,l)=>field(k,l,'number','min="0" step="any"');
 return '<form id="wr-form" class="wr-card wr-form"><h3>'+(d.id?'Modifica wallet':'Aggiungi wallet')+'</h3><div class="wr-form-grid">'+field('label','Nome del portafoglio','text','required maxlength="60"')+'<label>Criptovaluta<select name="asset">'+cfg.assets.map(a=>'<option value="'+esc(a.id)+'"'+(d.asset===a.id?' selected':'')+'>'+esc(a.name)+'</option>').join('')+'</select></label><label>Rete<select name="network">'+Object.entries(networks).map(([k,v])=>'<option value="'+k+'"'+(d.network===k?' selected':'')+'>'+esc(v.label)+'</option>').join('')+'</select></label>'+field('address','Indirizzo pubblico del wallet','text','required maxlength="160" spellcheck="false" autocapitalize="off"')+(token?field('contract',n.kind==='solana'?'Mint del token':'Contratto ERC-20','text','required maxlength="64" spellcheck="false"'):'')+field('apr','APR netto % (facoltativo)','number','min="0" max="1000" step="any"')+numeric('target','Obiettivo quantità')+numeric('rewardTarget','Obiettivo premi')+(n.kind==='manual'?numeric('liquid','Saldo disponibile')+numeric('staked','Quantità in staking')+numeric('rewards','Premi maturati'):'')+'</div><p class="wr-note">Solo indirizzi pubblici. Mai seed phrase o chiavi private. L’indirizzo viene inviato ai provider della rete selezionata. Le reti non integrate utilizzano dati manuali.</p>'+(error?'<p role="alert" class="wr-note">'+esc(error)+'</p>':'')+'<div class="wr-actions"><button type="submit" class="btn btn-primary">Salva wallet</button>'+(active()?'<button type="button" class="btn" data-wr-action="cancel">Annulla</button>':'')+'</div></form>'}
function page(){const a=active();return '<div id="wr-root" class="wr-root"><section class="wr-card"><div class="wr-kicker"><span>PORTAFOGLI SALVATI</span><span>'+accounts.length+'</span></div><div class="wr-accounts">'+accounts.map(w=>'<button type="button" data-wr-select="'+esc(w.id)+'" aria-pressed="'+(a?.id===w.id)+'"><strong>'+esc(w.label)+'</strong><small>'+esc(symbol(w.asset)+' · '+net(w).label+' · '+w.address.slice(0,11)+'…'+w.address.slice(-5))+'</small></button>').join('')+'</div>'+(a?'<div class="wr-actions"><button class="btn" type="button" data-wr-action="add">+ Wallet</button><button class="btn" type="button" data-wr-action="refresh">↻ Aggiorna</button><button class="btn" type="button" data-wr-action="edit">Modifica</button><button class="btn" type="button" data-wr-action="remove">Rimuovi</button></div>':'<p class="wr-note">Aggiungi il tuo primo portafoglio.</p>')+'</section><div id="wr-form-host">'+(!a||draft?form():'')+'</div><p id="wr-storage" role="status">'+esc(storageError)+'</p><div id="wr-data">'+(a?view(a):'')+'</div></div>'}
function root(){return document.getElementById('wr-root')}
function paint(){if(!root())return;const a=active(),node=document.getElementById('wr-data');if(node)node.innerHTML=a?view(a):'';const storage=document.getElementById('wr-storage');if(storage)storage.textContent=storageError}
function repaint(){if(root())root().outerHTML=page();void refresh()}
function sync(f){if(draft)for(const [k,v] of new FormData(f))draft[k]=String(v)}
function submit(f){sync(f);const d=draft,n=net(d);d.label=d.label.trim();d.address=d.address.trim();d.contract=String(d.contract||'').trim();
 if(!asset(d.asset)||!d.label||!addrOK(n,d.address,d.asset)){error='Controlla nome, criptovaluta e formato dell’indirizzo pubblico.';return repaint()}
 if(['cosmos','btc'].includes(n.kind)&&d.asset!==n.native){error='Questa rete supporta soltanto il suo asset nativo. Seleziona un’altra rete oppure la modalità manuale.';return repaint()}
 if(['evm','solana'].includes(n.kind)&&d.asset!==n.native){if(!addrOK(n,d.contract)){error='Inserisci un contratto o mint valido.';return repaint()}}else d.contract='';
 const old=accounts.find(a=>a.id===d.id),same=old&&['asset','network','address','contract'].every(k=>old[k]===d[k]);
 const a={id:d.id||Date.now().toString(36)+Math.random().toString(36).slice(2,8),label:d.label.slice(0,60),asset:d.asset,network:d.network,address:d.address,contract:d.contract};
 for(const k of ['apr','target','rewardTarget','liquid','staked','rewards'])a[k]=number(d[k]);
 if(same){a.observation=old.observation;a.observedApr=old.observedApr}else{results.delete(a.id);lastTry.delete(a.id)}
 accounts=old?accounts.map(x=>x.id===a.id?a:x):[...accounts,a];selected=a.id;draft=null;error='';save();repaint();
}
document.addEventListener('submit',e=>{if(e.target.id==='wr-form'){e.preventDefault();submit(e.target)}});
document.addEventListener('change',e=>{const f=e.target.closest?.('#wr-form');if(!f||!draft)return;sync(f);if(e.target.name==='asset'){draft.network=defaultNetwork(draft.asset);draft.contract='';draft.liquid='';draft.staked='';draft.rewards='';draft.apr='';draft.target='';error='';repaint()}else if(e.target.name==='network'){draft.contract='';error='';repaint()}});
document.addEventListener('click',e=>{const b=e.target.closest?.('#wr-root button');if(!b)return;
 if(b.dataset.wrSelect){selected=b.dataset.wrSelect;draft=null;error='';save();repaint();return}
 const a=active();switch(b.dataset.wrAction){case 'add':draft=blank();error='';repaint();break;case 'edit':if(a){draft={...a};error='';repaint()}break;case 'cancel':draft=null;error='';repaint();break;case 'refresh':void refresh(true);break;case 'remove':if(a&&confirm('Rimuovere il portafoglio '+a.label+'?')){accounts=accounts.filter(x=>x.id!==a.id);results.delete(a.id);lastTry.delete(a.id);selected=accounts[0]?.id||'';draft=null;save();repaint()}break}
});
window.VertexWalletRewards={configure(o){cfg=o},page,activate(){void refresh()},tick(){if(root()&&!document.hidden){void refresh();paint()}}};
})();
