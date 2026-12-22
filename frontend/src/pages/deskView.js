import {bands,matchesBand,money} from "@/lib/valuations";
export function mountDesk(root,market,logos=()=>[]){
 let data,disposed=false,loading=false,error=false,term='',country='',region='',band='',sort=market?'cap':'d5',limit=9,only=false;
 const home=r=>({'HO.PA':'France','SAF.PA':'France','AM.PA':'France','EXENS.PA':'France','ETL.PA':'France','PARRO.PA':'France','AIR.PA':'Netherlands','HAG.DE':'Germany','RHM.DE':'Germany','LDO.MI':'Italy','FCT.MI':'Italy','BITTI.HE':'Finland'}[r.symbol]||{USD:'United States',GBP:'United Kingdom',NOK:'Norway',SEK:'Sweden'}[r.ccy]||'Other');
 const dropdown=(label,arr,current)=>'<select aria-label="'+label+'">'+arr.map(([k,v])=>'<option value="'+e(k)+'" '+(current===k?'selected':'')+'>'+e(v)+'</option>').join('')+'</select>';
 let stars=new Set();
 try{stars=new Set(JSON.parse(localStorage.getItem('di-symbols')||'[]'));}catch{}
 const e=v=>String(v??'').replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
 const href=s=>/^https?:\/\//i.test(s)?e(s):'#';
 const date=s=>s?new Date(s).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'—';
 const num=(v,n=2)=>Number.isFinite(v)?v.toLocaleString('en-GB',{minimumFractionDigits:n,maximumFractionDigits:n}):'—';
 const pct=v=>v==null?'—':'<b class="'+(v<0?'down':'up')+'">'+(v>0?'+':'')+num(v)+'%</b>';
 const button=(key,value,label,on)=>'<button data-k="'+key+'" data-v="'+e(value)+'" class="'+(on?'on':'')+'" aria-pressed="'+!!on+'">'+e(label)+'</button>';
 const chart=a=>{
  if(!a||a.length<2)return '—';
  const low=Math.min(...a),span=Math.max(...a)-low;
  const xy=a.map((v,i)=>[i*76/(a.length-1)+1,span?25-(v-low)/span*22:14].join(',')).join(' ');
  return '<svg class="chart" viewBox="0 0 78 28" aria-label="Recent closing prices"><polyline fill="none" stroke="'+(a[a.length-1]>=a[0]?'#00846d':'#b14543')+'" stroke-width="1.7" points="'+xy+'"/></svg>';
 };
 function rows(){
  const q=term.toLowerCase();
  return data.rows.filter(r=>(!country||country===home(r))&&matchesBand(r.usd,band)&&(!only||stars.has(r.symbol))&&(!region||r.ccy===region)&&(!market||(r.name+' '+r.symbol).toLowerCase().includes(q))).sort((a,b)=>{
    if(sort==='cap')return (b.usd||0)-(a.usd||0)||a.name.localeCompare(b.name);
    if(sort==='low')return (a.usd||Infinity)-(b.usd||Infinity)||a.name.localeCompare(b.name);
    if(sort==='country')return home(a).localeCompare(home(b))||(b.usd||0)-(a.usd||0);
    if(sort==='day'||sort==='down'){const v=r=>r.failed||r.stale||r.d1==null?-Infinity:r.d1*(sort==='day'?1:-1);return v(b)-v(a)||a.name.localeCompare(b.name)}
    if(sort==='name')return a.name.localeCompare(b.name);
    const val=r=>r.stale||r.failed||r.d5==null?-Infinity:r.d5*(sort==='losers'?-1:1);
    return val(b)-val(a)||a.name.localeCompare(b.name);
  });
 }
 function prices(){
  const list=rows().filter(r=>market||(!r.stale&&!r.failed&&Number.isFinite(r.d5)));
  const head='<tr><th>Issuer</th>'+(market?'<th>Est. cap · USD</th>':'')+'<th>Close</th><th>1D</th><th>5D</th><th class="wide">22 sessions</th>'+(market?'<th>Est. cap · bn</th><th>Shares · m</th><th>Shares dated</th>':'')+'</tr>';
  const body=list.slice(0,market?list.length:5).map(r=>{
   const marked=stars.has(r.symbol),state=r.failed?'Last fetch failed':!r.asof?'Awaiting data':r.stale?'Stale':'';
   const usable=!r.failed&&!r.stale;
   return '<tr><td><div class="issuer"><button class="star" data-k="star" data-v="'+e(r.symbol)+'" aria-label="Watch '+e(r.name)+'" aria-pressed="'+marked+'">'+(marked?'★':'☆')+'</button>'+brand(r.name)+'<div><a target="_blank" rel="noreferrer" href="https://finance.yahoo.com/quote/'+encodeURIComponent(r.symbol)+'/"><b>'+e(r.name)+'</b></a><span class="meta">'+e(r.symbol)+(market?' · '+home(r):'')+'</span></div></div></td>'+(market?'<td><b>'+money(r.usd)+'</b></td>':'')+'<td>'+num(r.price)+' '+e(r.ccy)+'<div class="meta">'+date(r.asof)+'</div>'+(state?'<div class="down">'+state+'</div>':'')+'</td><td>'+pct(usable?r.d1:null)+'</td><td>'+pct(usable?r.d5:null)+'</td><td class="wide">'+chart(r.series)+'</td>'+(market?'<td>'+(usable&&r.cap?num(r.cap/1e9,3)+' '+e(r.ccy):'—')+'</td><td>'+num(r.shares? r.shares/1e6:null,3)+'</td><td>'+date(r.sharesDate)+'</td>':'')+'</tr>';
  }).join('');
  return (market?'<p class="foot">'+list.length+' of '+data.rows.length+' issuers · Country of incorporation</p>':'')+'<div class="table prices '+(market?'full':'compact')+'"><table><thead>'+head+'</thead><tbody>'+body+'</tbody></table></div>'+(body?'':'<p class="pad">No match. Clear filters or change your watchlist.</p>');
 }
 const failedImages=new Set();
 const sources=name=>logos(name).filter(u=>typeof u==='string' && /^(https:\/\/|\/static\/|data:image\/)/.test(u) && !failedImages.has(u));
 function brand(name){
  const label=String(name||'').trim();
  if(!label)return '';
  const initials=label.split(/\s+/).slice(0,2).map(word=>word[0]).join('').toUpperCase();
  const url=sources(label)[0];
  return '<span class="brand" aria-hidden="true">'+e(initials)+(url?'<img alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-brand="'+e(label)+'" src="'+e(url)+'">':'')+'</span>';
 }
 const hideBroken=ev=>{
  const img=ev.target;
  if(img.tagName!=='IMG')return;
  if(img.dataset.brand){
   failedImages.add(img.getAttribute('src'));
   const next=sources(img.dataset.brand)[0];
   if(next){img.src=next;return;}
  }
  img.remove();
 };
 root.addEventListener('error',hideBroken,true);
 function strip(valid){
  const first=['HO.PA','AIR.PA','SAF.PA','RHM.DE'];
  const rank=r=>stars.has(r.symbol)?-1:first.includes(r.symbol)?first.indexOf(r.symbol):10;
  const picks=(market?rows().filter(r=>!r.failed&&!r.stale):valid).filter(r=>Number.isFinite(r.price)).sort((a,b)=>market?0:rank(a)-rank(b)).slice(0,4);
  if(!picks.length)return '';
  return '<div class="quotes">'+picks.map(r=>'<a class="quote" href="https://finance.yahoo.com/quote/'+encodeURIComponent(r.symbol)+'/" target="_blank" rel="noreferrer"><div class="identity">'+brand(r.name)+'<span><strong>'+e(r.name)+'</strong><small>'+e(r.symbol)+(market&&r.usd?' · '+money(r.usd):'')+'</small></span></div><div class="bar"><span class="closeprice">'+num(r.price)+' <small>'+e(r.ccy)+'</small></span>'+chart(r.series?.slice(-6))+'</div><div class="bar meta"><span>'+pct(r.d5)+' · 5D</span>'+date(r.asof)+'</div></a>').join('')+'</div>';
 }
 function articles(){
  const seen=new Set(),matches=data.news.filter(n=>{
   const k=n.title?.trim().toLowerCase();
   if(!k||seen.has(k)||href(n.url)==='#'||!(k+' '+n.source).toLowerCase().includes(term.toLowerCase()))return false;
   seen.add(k);return true;
  });
  const images=new Set();return matches.slice(0,limit).map((n,i)=>'<a class="item story '+(i?'':'feature')+'" href="'+href(n.url)+'" target="_blank" rel="noreferrer">'+
   (typeof n.image==='string'&&n.image.startsWith('https://')&&!/unsplash\.com/i.test(n.image)&&!images.has(n.image)&&images.add(n.image)?'<img loading="lazy" referrerpolicy="no-referrer" alt="" src="'+e(n.image)+'">':'')+'<div class="bar"><small class="src">'+e(n.source)+' ↗</small><span class="meta">'+date(n.publishedAt)+' · '+new Date(n.publishedAt).toISOString().slice(11,16)+' UTC</span></div><div class="headline '+(i?'':'lead')+'">'+e(n.title)+'</div><span class="meta">'+e(n.category||'Industry')+'</span></a>').join('')+(matches.length>limit?'<div class="pad">'+button('more','','Show more')+'</div>':matches.length?'':'<p class="pad">No matching headlines in this selection.</p>');
 }
 function render(){
  if(disposed)return;
  if(!data){root.innerHTML='<div class="pad">'+(error?'Desk unavailable. '+button('reload','','Retry')+' <a href="/">Sign in again</a>':'Loading the intelligence desk…')+'</div>';return;}
  const valid=data.rows.filter(r=>r.asof&&!r.failed&&!r.stale),news=data.news;
  const card=(a,b,c)=>'<span title="'+e(c)+'"><b>'+b+'</b> '+a+'</span>';
  const search='<input aria-label="Search" type="search" placeholder="'+(market?'Issuer or symbol':'Headline or source')+'" value="'+e(term)+'">';
  const links='<div class="flex"><a href="'+(market?'/':'/markets')+'">'+(market?'← Briefing':'Markets ↗')+'</a>'+button('reload','',loading?'Loading…':'Refresh')+'</div>';
  const table='<section class="panel"><div class="pad"><div class="bar"><h2>'+(market?'Issuer monitor':(sort==='losers'?'Bottom 5 · 5 sessions':'Top 5 · 5 sessions'))+'</h2>'+(market?search:'<a href="/markets">All issuers →</a>')+'</div><div class="flex space">'+button('all','','All',!only)+button('only','','★ Watchlist',only)+(market?dropdown('Country',[['','All countries'],...[...new Set(data.rows.map(home))].sort().map(c=>[c,c])],country)+dropdown('Valuation in USD',bands,band)+dropdown('Currency',['','EUR','USD','GBP','NOK','SEK'].map(c=>[c,c||'All currencies']),region)+dropdown('Sort issuers',[['cap','Value ↓'],['low','Value ↑'],['day','1D gainers'],['down','1D losers'],['d5','5D gainers'],['losers','5D losers'],['country','Country'],['name','Name A–Z']],sort)+button('reset','','Reset'):button('sort','d5','Gainers · 5D',sort==='d5')+button('sort','losers','Losers · 5D',sort==='losers'))+'</div></div><div id="di-prices">'+prices()+'</div><div class="foot sep">Yahoo Finance via yfinance · Personal use · Previous completed sessions only. Stars are saved on this device. '+(market?'USD ranking · ECB reference rates '+e(data.fxDate)+'. Swipe for local values.':'')+'</div></section>';
  root.innerHTML='<div class="top"><div><small>DEFENCE INTELLIGENCE &nbsp; / &nbsp; '+date(data.at)+'</small><h1>'+(market?'Listed groups':'Daily briefing')+'</h1><p>'+(market?'Group-level pricing in local currency':'Headlines and market moves')+'</p></div>'+links+'</div>'+
    (error?'<div class="alert">Refresh failed. Showing the previous snapshot.</div>':'')+
    (!market&&(!news.length||Date.now()-Date.parse(news[0].publishedAt)>86400000)?'<div class="alert">No publication in the last 24 hours. Check source coverage.</div>':'')+
    strip(valid)+(market?'':'<div class="coverage">'+card('News · 24h',news.filter(n=>Date.now()-Date.parse(n.publishedAt)<86400000).length,'Within latest '+news.length+' entries')+card('Publishers',new Set(news.map(n=>n.source)).size,'Seven-day sample')+card('Recent quotes',valid.length+' / '+data.rows.length,'Dated within five days')+card('Est. market caps',valid.filter(r=>r.cap).length,'With dated share counts')+'</div>')+
    (market?table+'<details open class="panel pad space"><summary>How to read these numbers</summary><p class="foot">Unadjusted daily close before today (UTC). Changes compare one and five trading intervals. GBp is converted to GBP. Market cap is a single-class estimate: close × latest reported shares outstanding, no more than 120 days old. Missing or conflicting counts, stale prices and selected multi-class issuers show no estimate. Group values include civilian activities. No cross-currency total. Click any issuer to check its source.</p><a href="/explore">Explore historical company profiles →</a></details>':
    '<div class="grid"><section class="panel"><div class="pad"><div class="bar"><h2>News wire</h2>'+search+'</div><div class="flex space"><span class="meta">'+news.length+' · 7 days</span></div></div><div id="di-news">'+articles()+'</div></section><div class="stack">'+table+'</div></div>');
 }
 async function refresh(){
  if(loading)return;
  loading=true;render();
  try{const response=await fetch('/api/desk',{cache:'no-store'});if(!response.ok)throw Error();const next=await response.json();data={...next,news:(next.news||[]).filter(n=>/^en(?:[-_]|$)/i.test(n.language||"")&&n.title&&href(n.url)!=="#")};error=false;}catch{error=true;}
  loading=false;render();
 }
 root.onclick=ev=>{
  const b=ev.target.closest('button');if(!b)return;
  const {k,v}=b.dataset;
  if(k==='reload'){refresh();return;}
  
  if(k==='star'){if(stars.has(v))stars.delete(v);else stars.add(v);try{localStorage.setItem('di-symbols',JSON.stringify([...stars]));}catch{}}
  if(k==='only'||k==='all')only=k==='only';
  if(k==='reset'){country=band=region=term='';only=false;sort='cap';}
  if(k==='sort')sort=v;
  if(k==='more'){limit+=10;root.querySelector('#di-news').innerHTML=articles();return;}
  render();
 };
 root.oninput=ev=>{if(ev.target.tagName==='INPUT'){term=ev.target.value;limit=9;if(market){const pos=ev.target.selectionStart;render();const el=root.querySelector('input');el.focus();el.setSelectionRange(pos,pos);return;}root.querySelector(market?'#di-prices':'#di-news').innerHTML=market?prices():articles();}};
 root.onchange=ev=>{if(ev.target.tagName==='SELECT'){const label=ev.target.getAttribute('aria-label');if(label==='Country')country=ev.target.value;else if(label==='Sort issuers')sort=ev.target.value;else if(label==='Currency')region=ev.target.value;else band=ev.target.value;render();}};
 refresh();
 return ()=>{disposed=true;root.removeEventListener("error",hideBroken,true);root.onclick=root.oninput=root.onchange=null;};
}
