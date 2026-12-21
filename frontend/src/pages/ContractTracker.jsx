import {useEffect,useState} from "react";
import {getLogoUrls} from "@/lib/companyLogos";
import {API} from "@/App";
import {Star,ArrowUpRight,Download} from "lucide-react";

const awards=[
 [
  "2026-12-21",
  "Denmark",
  "DALO",
  "Saab",
  "Arthur D radar order",
  "SEK 700m",
  "Order",
  "Deliveries from 2028",
  "System support and vehicle integration included. Additional units are optional.",
  "Additional units",
  "https://www.saab.com/newsroom/press-releases/2026/saab-receives-order-from-denmark-for-arthur-d-radars"
 ],
 [
  "2026-12-21",
  "Sweden",
  "FMV",
  "Saab",
  "Gripen C/D development",
  "≈ SEK 1.1bn",
  "Amendment",
  "",
  "Additional development work under the existing block upgrade contract.",
  "",
  "https://www.saab.com/newsroom/press-releases/2026/saab-receives-order-for-further-development-of-gripen-cd"
 ],
 [
  "2026-12-11",
  "United Kingdom",
  "UK Ministry of Defence",
  "BAE Systems",
  "RAF Typhoon fleet support",
  "£3.85bn",
  "Support",
  "10-year term",
  "Maintenance and technical support for the RAF fleet. The announcement gives a duration only.",
  "",
  "https://www.gov.uk/government/news/385-billion-deal-to-back-1200-jobs-and-keep-raf-typhoons-ready-to-fly-fight-and-defend-the-uk?status=none",
  "Eurofighter Typhoon"
 ],
 [
  "2026-12-11",
  "Industry",
  "BAE Systems",
  "Saab",
  "CV90 · UTAAS systems",
  "≈ SEK 2.9bn",
  "Subcontract",
  "Deliveries 2028–2032",
  "Industrial order placed by BAE Systems. Counting the prime contract as well could double-count revenue.",
  "",
  "https://www.saab.com/newsroom/press-releases/2026/saab-receives-order-for-utaas-sight-and-fire-control-system"
 ],
 [
  "2026-12-10",
  "United Kingdom",
  "UK Ministry of Defence",
  "Anduril UK",
  "Project NYX demonstrator",
  "£27m",
  "Development",
  "",
  "Demonstrator contract only. The wider programme commitment is excluded.",
  "",
  "https://www.gov.uk/government/news/apache-drone-loyal-wingmen-to-be-delivered-by-anduril-uk-as-defence-signs-latest-uncrewed-contract"
 ],
 [
  "2026-12-07",
  "United Kingdom",
  "National Armaments",
  "Thales UK",
  "RAF Cranwell · High-G training",
  "£31.7m",
  "Support",
  "Starts Aug 2027",
  "Operation of the RAF testing and training facility.",
  "",
  "https://www.gov.uk/government/news/thales-uk-contract-secures-rafs-high-g-training-centrifuge"
 ],
 [
  "2026-12-07",
  "United Kingdom",
  "National Armaments",
  "ISTEC Services",
  "Royal Navy mount support",
  "£1.86m",
  "Support",
  "5-year term",
  "Support for existing Royal Navy equipment. No precise expiry inferred.",
  "",
  "https://www.gov.uk/government/news/support-for-crucial-royal-navy-weapon-mounts-secured"
 ],
 [
  "2026-08-04",
  "Canada",
  "Defence Investment Agency",
  "Telesat",
  "Polar satellite communications",
  "≈ C$2.3bn",
  "Award",
  "",
  "Initial ESCP-P contract. Two optional periods valued at approximately C$214m and C$218m are excluded.",
  "Two option periods",
  "https://www.canada.ca/en/defence-investment-agency/news/2026/08/the-government-of-canada-awards-a-military-communications-contract-to-support-arctic-sovereignty-and-national-security0.html"
 ],
 [
  "2026-05-15",
  "Canada",
  "Government of Canada",
  "Lockheed Martin",
  "CC-130J Hercules support",
  "US$462.5m",
  "Extension",
  "Support through Jun 2029",
  "First amendment only. The separate aircraft upgrade amendment is excluded.",
  "",
  "https://www.canada.ca/en/defence-investment-agency/news/2026/05/government-of-canada-extends-contract-to-maintain-mission-critical-equipment-for-canadian-armed-forces.html",
  "",
  "2029-06"
 ],
 [
  "2026-03-30",
  "Canada",
  "Department of National Defence",
  "Titan AEX",
  "Communications infrastructure support",
  "C$39.55m",
  "Support",
  "Expires 31 Mar 2029",
  "CW2446785. CanadaBuys labels the amount as amendment value. The four annual extensions are discretionary.",
  "4 × 1 year",
  "https://canadabuys.canada.ca/en/tender-opportunities/contract-history/cw2446785-000",
  "",
  "2029-03-31"
 ],
 [
  "2025-12-18",
  "Spain",
  "DGAM",
  "Airbus",
  "National Helicopter Plan",
  "",
  "Order package",
  "",
  "Four contracts covering 100 helicopters. Tracked together as one announcement.",
  "",
  "https://www.airbus.com/en/newsroom/press-releases/2025-12-spanish-ministry-of-defence-orders-100-airbus-helicopters"
 ],
 [
  "2025-07-23",
  "Indonesia",
  "Indonesia",
  "Naval Group",
  "Scorpène Evolved · two submarines",
  "",
  "Effective",
  "",
  "Entry into force. PT PAL will build both vessels in Indonesia under a technology transfer arrangement.",
  "",
  "https://www.naval-group.com/sites/default/files/2025-07/20250723_PR_Entry%20into%20force%20of%20the%20Scorp%C3%A8ne%C2%AE%20Evolved%20submarines%20contract%20for%20Indonesia.pdf#page=1",
  "Scorpene-class Submarine"
 ],
 [
  "2023-06-19",
  "Indonesia",
  "PT Len Industri",
  "Thales",
  "Ground Master 400 Alpha",
  "",
  "Order",
  "",
  "13 radars with SkyView command and control. The linked product page covers the broader GM400 family.",
  "",
  "https://www.thalesgroup.com/en/print/pdf/node/8236#page=1",
  "Ground Master 400"
 ],
 [
  "2022-11-15",
  "United Kingdom",
  "UK Ministry of Defence",
  "BAE Systems",
  "Type 26 · second batch",
  "£4.2bn",
  "Award",
  "",
  "Five further City-class frigates for the Royal Navy. The earlier batch is excluded.",
  "",
  "https://www.baesystems.com/en/article/bae-systems-awarded-4-2bn-contract-to-build-five-more-type-26-frigates-in-glasgow",
  "Type 26 Frigate"
 ],
 [
  "2020-06-29",
  "Canada",
  "Government of Canada",
  "Fleetway",
  "Halifax-class engineering services",
  "C$72.6m",
  "Support",
  "6-year initial term",
  "Historical announcement. Initial amount only. The status of subsequent options has not been verified.",
  "Extension options",
  "https://www.canada.ca/en/department-national-defence/news/2020/06/government-of-canada-awards-contract-to-support-halifax-class-ship-maintenance.html"
 ]
].map(([date,country,buyer,supplier,title,value,type,timing,notes,option,url,product,end])=>({id:url,date,country,buyer,supplier,title,value,type,timing,notes,option,url,product,end}));
const clean=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const parent=s=>({"Thales UK":"Thales","Anduril UK":"Anduril Industries"})[s]||s;
const key="di-contract-watch-v1";
function archive(c){
 const min=Number(c.amount_min),max=Number(c.amount_max);
 return {id:c.id,date:c.publication_date?.slice(0,10),title:c.title,country:c.authority_country,buyer:c.contracting_authority,supplier:c.awarded_to||"",notes:c.description,type:String(c.status).replaceAll("_"," "),url:/^https?:\/\/[^/]+/i.test(c.source_url)?c.source_url:null,value:min>0&&max>0?(min===max?"$"+min+"m":"$"+min+"–"+max+"m"):min>0?"From $"+min+"m":max>0?"Up to $"+max+"m":"",timing:c.deadline?"Notice deadline · "+c.deadline.slice(0,10):"",program:c.program};
}
function Logo({name}){
 const [i,set]=useState(0);
 const url=name&&getLogoUrls(parent(name))?.[i];
 return <span className="shrink-0 flex items-center justify-center w-12 h-12 border rounded-lg bg-white text-slate-400 font-semibold">{url?<img alt="" className="object-contain w-10 h-9" src={url} loading="lazy" onError={()=>set(i+1)}/>:name?.slice(0,2).toUpperCase()||"—"}</span>
}
function csv(rows){
 const fields=["date","country","buyer","supplier","title","value","type","timing","end","option","notes","url"];
 const lines=[fields,...rows.map(r=>fields.map(k=>r[k]||""))].map(row=>row.map(x=>'"'+String(x).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(",")).join("\r\n");
 const link=document.createElement("a");
 link.href=URL.createObjectURL(new Blob(["\uFEFF",lines],{type:"text/csv;charset=utf-8"}));
 link.download="contracts.csv";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
function picker(label,field,rows,value,set){
 const options=[...new Set(rows.map(r=>r[field]).filter(Boolean))].sort();
 return <select className="min-w-0 w-full bg-white border rounded-lg px-2 py-3" aria-label={label} value={value} onChange={e=>set(e.target.value)}><option value="">{label}</option>{options.map(x=><option key={x}>{x}</option>)}</select>
}
export default function ContractTracker(){
 const [old,setOld]=useState(false),[raw,setRaw]=useState(null),[q,search]=useState(""),[country,region]=useState(new URLSearchParams(window.location.search).get("country")||""),[buyer,buy]=useState(""),[supplier,sell]=useState(""),[mode,filter]=useState("all"),[limit,more]=useState(25);
 const [stars,save]=useState(()=>{try{const a=JSON.parse(localStorage.getItem(key));return Array.isArray(a)?a:[]}catch{return []}});
 const [temp,warn]=useState(false);
 const toggle=id=>{const next=stars.includes(id)?stars.filter(x=>x!==id):[...stars,id];save(next);try{localStorage.setItem(key,JSON.stringify(next))}catch{warn(true)}};
 useEffect(()=>{const c=new AbortController();fetch(API+"/contracts",{signal:c.signal}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(a=>setRaw(a.map(archive))).catch(()=>{if(!c.signal.aborted)setRaw(false)});return ()=>c.abort()},[]);
 const base=old?raw||[]:awards;
 const rows=base.filter(r=>(!country||country===r.country)&&(!supplier||supplier===r.supplier)&&(!buyer||buyer===r.buyer)&&q.trim().split(/\s+/).every(t=>clean([r.title,r.program,r.buyer,r.supplier,r.country,r.notes,r.type,r.timing].join(" ")).includes(clean(t)))&&({all:true,saved:stars.includes(r.id),expiry:!!r.end,options:!!r.option,deadline:!!r.timing,priced:!!r.value})[mode]);
 if(mode==="expiry")rows.sort((a,b)=>a.end.localeCompare(b.end));
 if(mode==="deadline")rows.sort((a,b)=>a.timing.localeCompare(b.timing));
 function reset(){search("");region("");buy("");sell("");filter("all");more(25)}
 const btn=on=>"rounded-lg px-3 py-2 font-semibold "+(on?"bg-slate-900 text-white":"bg-white border text-slate-600");
 return <div className="max-w-7xl mx-auto text-slate-900 space-y-5 pb-12 text-sm">
 <header className="flex items-center justify-between flex-wrap gap-3"><div><h1 className="font-heading text-3xl font-bold tracking-tight">Contract tracker</h1><p className="mt-1 text-slate-500">Awards, extensions and published contract terms</p></div>
 <button disabled={!rows.length} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 bg-white disabled:opacity-40" onClick={()=>csv(rows)}><Download size={15}/>Export CSV</button></header>
 <div className="flex flex-wrap gap-2">{[false,true].map(b=><button key={String(b)} aria-pressed={old===b} className={btn(old===b)} onClick={()=>{if(b!==old){setOld(b);reset()}}}>{b?"Archive & tenders"+(raw?" · "+raw.length:""):"Reviewed notices · "+awards.length}</button>)}</div>
 <section className="bg-white border rounded-xl p-4 shadow-sm space-y-3">
 <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
 <input type="search" aria-label="Search contracts" className="rounded-lg border px-3 py-3 min-w-0" value={q} placeholder="Programme, supplier, keyword…" onChange={e=>search(e.target.value)}/>
 {picker("All markets","country",base,country,region)}{picker("All buyers","buyer",base,buyer,buy)}{picker("All suppliers","supplier",base,supplier,sell)}</div>
 <div className="flex gap-2 flex-wrap text-xs">{[["all","All"],...(old?[["deadline","Notice deadlines"]]:[["expiry","Published end dates"],["options","Options"]]),["priced","Value disclosed"],["saved","★ Watching"]].map(([k,label])=><button key={k} className={btn(mode===k)} aria-pressed={mode===k} onClick={()=>filter(k)}>{label}</button>)}<button onClick={reset} className="underline px-2">Reset</button></div>
 </section>
 <div className="flex flex-wrap items-baseline gap-2 justify-between"><b aria-live="polite">{rows.length} notices · {rows.filter(r=>r.value).length} with value</b>
 <small className="text-slate-500">{old?"Historical records · verify status and USD estimates with the buyer.":"Reviewed 22 Dec 2026 · Notice dates and original currencies · Options remain conditional."} Stars {temp?"are temporary":"are saved on this device"}.</small></div>
 {old&&!raw?<p>{raw===null?"Loading notices…":"Archive unavailable. Reviewed notices remain available."}</p>:!rows.length?<p className="p-6 rounded-xl bg-white border">{mode==="saved"?"Select a star to watch a contract.":"No matching notices."} <button className="underline" onClick={reset}>Clear filters</button></p>:null}
 <div className="space-y-3">{rows.slice(0,limit).map(r=><article key={r.id} className="rounded-xl border bg-white shadow-sm overflow-hidden">
 <div className="flex gap-3 p-4 sm:p-5 items-start">
 <Logo name={r.supplier}/>
 <div className="flex-1 min-w-0 grid gap-3 lg:grid-cols-[1fr_210px] break-words">
 <div><div className="text-xs text-slate-500 flex flex-wrap gap-2 items-center"><span className="rounded bg-teal-50 text-teal-800 font-semibold px-2 py-1 capitalize">{r.type}</span>{r.country} · {r.date}</div>
 <h2 className="font-semibold text-lg leading-snug my-2">{r.title}</h2>
 <p className="text-slate-600">{r.buyer}{r.supplier&&<> → <strong className="text-slate-900">{r.supplier}</strong></>}</p></div>
 <div className="lg:text-right"><div className="font-mono font-semibold text-lg">{r.value||<small className="font-sans font-normal text-slate-500">Value unavailable</small>}</div>
 <p className="text-xs text-slate-600 mt-1">{r.timing}</p>{r.option&&<p className="text-xs font-medium text-amber-800 mt-2">Option · {r.option}</p>}</div></div>
 <button aria-pressed={stars.includes(r.id)} aria-label={"Watch "+r.title} className="p-1 text-slate-500" onClick={()=>toggle(r.id)}><Star size={19} fill={stars.includes(r.id)?"#fbbf24":"none"}/></button></div>
 <div className="border-t bg-slate-50 px-4 sm:px-5 py-3 text-xs flex items-start gap-3">
 <details className="flex-1 min-w-0"><summary className="font-semibold cursor-pointer">Scope & links</summary><p className="mt-3 text-sm text-slate-700 leading-6 break-words">{r.notes}</p>
 <div className="flex gap-4 flex-wrap mt-3 text-teal-800 font-semibold">
 {r.supplier&&<a href={"/private-players?q="+encodeURIComponent(parent(r.supplier))}>Search companies →</a>}
 {r.product&&<a href={"/products?item="+encodeURIComponent(r.product)}>{r.product} →</a>}
 {["Denmark","Sweden","United Kingdom","Canada","Spain","Indonesia"].includes(r.country)&&<a href={"/expenditures?country="+encodeURIComponent(r.country)}>Country profile →</a>}</div></details>
 {r.url&&<a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-teal-800">{old?"Archive source":"Official notice"}<ArrowUpRight size={14}/></a>}</div>
 </article>)}</div>
 {rows.length>limit&&<button className={btn(false)} onClick={()=>more(limit+25)}>Show more</button>}
 </div>
}
