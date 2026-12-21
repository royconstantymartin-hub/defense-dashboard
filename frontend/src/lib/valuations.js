export const bands=[["","All valuations"],["100","$100B+"],["25","$25B – < $100B"],["10","$10B – < $25B"],["1","$1B – < $10B"],["small","Under $1B"],["known","With valuation"]];
export function matchesBand(usd,b){
 if(!b)return true;
 if(!Number.isFinite(usd)||usd<=0)return false;
 const n=usd/1e9;
 return b==="known"||b===(n>=100?"100":n>=25?"25":n>=10?"10":n>=1?"1":"small");
}
export function money(usd){
 return usd>0?"$"+(usd>=1e9?(usd/1e9).toFixed(1)+"B":(usd/1e6).toFixed(1)+"M"):"";
}
const alias={"leidos holdings":"leidos","avon protection":"avon","rtx corporation":"rtx","raytheon technologies":"rtx","l3harris":"l3harris technologies","the boeing company":"boeing","airbus group":"airbus","kongsberg":"kongsberg gruppen","leonardo spa":"leonardo","kratos defense security solutions":"kratos defense","huntington ingalls industries":"huntington ingalls"};
export function attach(p,desk,norm){
 const key=norm(p.name).replace(/ (inc|corporation|plc|se|ag|sa|corp|group)$/,"");
 if(["anduril industries","anduril"].includes(key))return {...p,type:"Unlisted",usd:61e9,stamp:"Private round · 13 May 2026",source:"https://www.reuters.com/legal/transactional/us-defense-firm-anduril-raises-5-billion-doubling-its-valuation-61-billion-2026-05-13/"};
 const row=desk?.rows?.find(r=>norm(r.name)===(alias[key]||key)||norm(r.name)===norm(p.name));
 if(!row)return p;
 return {...p,type:"Listed",usd:row.usd,stamp:"Est. cap · "+row.asof,source:"https://finance.yahoo.com/quote/"+encodeURIComponent(row.symbol)+"/"};
}