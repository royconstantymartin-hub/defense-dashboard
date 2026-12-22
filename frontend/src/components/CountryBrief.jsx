import {useEffect,useState} from "react";
import {getLogoUrls} from "@/lib/companyLogos";
import {API} from "@/App";
const sources={30:"https://www.defense.gouv.fr/sites/default/files/ministere-armees/Communiqu%C3%A9_Le%20minist%C3%A8re%20des%20Arm%C3%A9es%20totalise%204%20milliards%20d%E2%80%99euros%20de%20nouvelles%20commandes.pdf#page=1",31:"https://www.defense.gouv.fr/dga/actualites/bilan-dactivites-2025-dga-est-ligne",32:"https://www.defense.gouv.fr/sites/default/files/dga/Calepin%20des%20entreprises%20international%202026%20VF.pdf#page=145","0":"https://www.dassault-aviation.com/en/group/press/press-kits/entry-into-force-of-the-final-tranche-of-18-rafale-for-indonesia/","2":"https://www.naval-group.com/sites/default/files/2025-07/20250723_PR_Entry%20into%20force%20of%20the%20Scorp%C3%A8ne%C2%AE%20Evolved%20submarines%20contract%20for%20Indonesia.pdf#page=1","4":"https://careers.au.baesystems.com/campaign/hunterfrigates","5":"https://www.baesystems.com/en-uk/article/industry-partners-launch-joint-venture-company-edgewing-to-deliver-next-generation-combat-aircraft","7":"https://www.mindef.gov.sg/news-and-events/latest-releases/19dec26-nr/","9":"https://www.lockheedmartin.com/f35/news-and-features/Rheinmetall-Completes-the-First-F-35-Centre-Fuselage-Section.html","10":"https://www.dassault-aviation.com/wp-content/blogs.dir/1/files/2026/04/RA_2025_VF_BD.pdf#page=20","11":"https://www.baesystems.com/en/article/bae-systems-awarded-4-2bn-contract-to-build-five-more-type-26-frigates-in-glasgow","12":"https://www.airbus.com/en/newsroom/press-releases/2022-06-spain-orders-20-eurofighter-jets-under-landmark-contract-to","13":"https://www.gami.gov.sa/en/achievements/localizing-sector","14":"https://www.dassault-aviation.com/wp-content/blogs.dir/1/files/2021/12/CP_Dassault-Rafale_Emirats-Arabes-Unis.pdf#page=1","17":"https://www.kemhan.go.id/pothan/wp-content/uploads/2016/12/PP-Nomor-76-Tahun-2014-ttg-Imbal-Dagang.pdf#page=2","18":"https://www.pib.gov.in/PressReleasePage.aspx?PRID=2227775&lang=1&reg=3","19":"https://www.gov.uk/government/news/qatari-jet-export-deal-swings-into-action","20":"https://www.gov.pl/web/obrona-narodowa/harpia-f-35-dla-polski","21":"https://www.koreaaero.com/EN/data_file/2025_KAI_Sustainability_Report_ENG.pdf#page=7","23":"https://www.thalesgroup.com/en/print/pdf/node/8236#page=1","24":"https://www.airbus.com/en/careers/life-at-airbus/airbus-faces/meet-hasbi","25":"https://www.leonardo.com/documents/15646808/16754794/LDOPressNote_AW109Trekker_Indonesia_10_03_2021_ENG.pdf?t=1615392288285#page=1","26":"https://www.naval-group.com/sites/default/files/2025-01/20250115_PR_Commissioning%20of%20INS%20Vaghsheer.pdf#page=1"};
export const briefs={
 "ID": [
  "Indonesia",
  "Local production across three programmes",
  "The 42-aircraft Rafale order sits alongside two Scorpène Evolved submarines to be built by PT PAL with Naval Group technology transfer. PT Len ordered 13 GM400 Alpha radars from Thales. Airbus supports A400M operations. Leonardo’s AW109 example is civil.",
  "Qualify training and test services with PT PAL and PT Len. Check how the buyer credits local content, offsets and countertrade under PP 76/2014 before pricing workshare.",
  [
   "Thales",
   "Naval Group",
   "Dassault Aviation",
   "Airbus",
   "Leonardo"
  ],
  [
   "Ground Master 400",
   "Scorpene-class Submarine",
   "A400M Atlas"
  ],
  [
   [
    "Dassault 2024",
    0
   ],
   [
    "Naval Group 2025",
    2
   ],
   [
    "Thales 2023",
    23
   ],
   [
    "Airbus",
    24
   ],
   [
    "Leonardo 2021",
    25
   ],
   [
    "MoD 2014",
    17
   ]
  ]
 ],
 "IN": [
  "India",
  "From submarine construction to support",
  "Mazagon Dock built all six Kalvari-class submarines from the Scorpène design. INS Vaghsheer was commissioned in January 2025.",
  "Explore maintenance tooling with the yard. Verify the procurement category and domestic-content clauses in the final tender. The February 2026 DAP release was a draft.",
  [
   "Naval Group"
  ],
  [
   "Scorpene-class Submarine"
  ],
  [
   [
    "Naval Group 2025",
    26
   ],
   [
    "PIB 2026",
    18
   ]
  ]
 ],
 "JP": [
  "Japan",
  "Workshare on the future fighter",
  "Japan Aircraft Industrial Enhancement Co. joined Leonardo and BAE Systems in Edgewing, the GCAP design venture.",
  "Identify who approves engineering tools within the Japanese partner. Check data-sharing restrictions before offering a multinational solution.",
  [
   "Leonardo",
   "BAE Systems"
  ],
  [
   "Tempest / GCAP"
  ],
  [
   [
    "Edgewing 2025",
    5
   ]
  ]
 ],
 "KR": [
  "South Korea",
  "KF-21 enters series production",
  "Korea Aerospace Industries recorded its first production contract for the KF-21 in June 2024.",
  "Test demand for repeatable quality inspections with KAI. Establish which supplier qualifications carry over from development.",
  [
   "Korea Aerospace Industries"
  ],
  [
   "KF-21 Boramae"
  ],
  [
   [
    "KAI 2025",
    21
   ]
  ]
 ],
 "SG": [
  "Singapore",
  "F-35B training and transition",
  "Singapore unveiled its first F-35B at Lockheed Martin in Texas on 19 December 2026. Rollout precedes operational service.",
  "Separate US training requirements from domestic support needs. Confirm what is already covered by the global sustainment package.",
  [
   "Lockheed Martin"
  ],
  [
   "F-35 Lightning II"
  ],
  [
   [
    "MINDEF 2026",
    7
   ]
  ]
 ],
 "AU": [
  "Australia",
  "Hunter frigates at Osborne",
  "BAE Systems Australia is building the Hunter class at Osborne in South Australia using the Type 26 design.",
  "Explore yard workforce training and production tooling. Check Australian supplier accreditation and differences from the UK design.",
  [
   "BAE Systems"
  ],
  [
   "Type 26 Frigate"
  ],
  [
   [
    "BAE Australia",
    4
   ]
  ]
 ],
 "DE": [
  "Germany",
  "F-35 manufacturing in Weeze",
  "Rheinmetall completed its first F-35 centre fuselage section in Weeze within the Lockheed Martin supply chain.",
  "Assess demand for inspection equipment at the German site. Check process approval with the programme owner.",
  [
   "Rheinmetall",
   "Lockheed Martin"
  ],
  [
   "F-35 Lightning II"
  ],
  [
   [
    "Lockheed Martin 2026",
    9
   ]
  ]
 ],
 "FR": ["France","France’s defence industry beyond Rafale","The DGA committed nearly €38bn in orders in 2025. France separately recorded about €20bn in export orders. The domestic portfolio spans Thales communications, Dassault aircraft, KNDS vehicles and artillery, and Naval Group submarines. MBDA and Thales also participate in Eurosam through a multinational programme.","Track contract scope by industrial partner. A communications award can support the Rafale programme without being an aircraft purchase. Compare the work packages before aggregating order values.",["Thales","Dassault Aviation","KNDS","Naval Group","MBDA"],["Rafale F4","RBE2-AA AESA","VBMR Griffon","CAESAR","FREMM Frigate","ASTER 30 SAMP/T"],[["DGA FY2025",31],["MoD H1 2025",30],["DGA industry directory",32]]],
 "PL": [
  "Poland",
  "F-35 fleet introduction",
  "Poland contracted for 32 F-35As. Its defence ministry records the first arrivals in Poland in May 2026.",
  "Distinguish local base services from aircraft support already under contract. Check which organisation buys each package.",
  [
   "Lockheed Martin"
  ],
  [
   "F-35 Lightning II"
  ],
  [
   [
    "Polish MoD 2026",
    20
   ]
  ]
 ],
 "IT": [
  "Italy",
  "Leonardo’s role in GCAP",
  "Leonardo represents Italy in Edgewing alongside partners in Japan and the UK.",
  "Map Italian engineering work packages before approaching the joint venture. Verify which decisions sit with Leonardo and which sit with Edgewing.",
  [
   "Leonardo",
   "BAE Systems"
  ],
  [
   "Tempest / GCAP"
  ],
  [
   [
    "Edgewing 2025",
    5
   ]
  ]
 ],
 "GB": [
  "United Kingdom",
  "Repeat orders for Clyde shipyards",
  "BAE Systems secured a £4.2bn award in 2022 for five additional Type 26 frigates in Glasgow.",
  "Assess repeat orders for marine equipment. Check whether existing framework agreements already cover later hulls.",
  [
   "BAE Systems"
  ],
  [
   "Type 26 Frigate"
  ],
  [
   [
    "BAE 2022",
    11
   ]
  ]
 ],
 "ES": [
  "Spain",
  "Halcón fleet renewal",
  "The 2022 Halcón order covered 20 Eurofighters. This figure refers to that contract only.",
  "Check demand for conversion training and support with Airbus Spain. Separate national purchasing from consortium responsibilities.",
  [
   "Airbus"
  ],
  [
   "Eurofighter Typhoon"
  ],
  [
   [
    "Airbus 2022",
    12
   ]
  ]
 ],
 "SA": [
  "Saudi Arabia",
  "Measuring local industrial value",
  "GAMI reported 27.3% localisation at the end of 2025. The national target exceeds 50% of military equipment and services spending by 2030.",
  "Model which maintenance activities can transfer locally. Confirm credit rules with GAMI. The national target does not establish a quota for a particular contract.",
  [],
  [],
  [
   [
    "GAMI 2025",
    13
   ]
  ]
 ],
 "AE": [
  "United Arab Emirates",
  "Rafale programme support",
  "Dassault signed an agreement for 80 Rafale aircraft in December 2021.",
  "Assess training and ground support requirements. Confirm the scope already purchased and tender-specific industrial participation terms.",
  [
   "Dassault Aviation"
  ],
  [
   "Rafale F4"
  ],
  [
   [
    "Dassault 2021",
    14
   ]
  ]
 ],
 "QA": [
  "Qatar",
  "Typhoon and Hawk support",
  "The 2018 agreement with BAE Systems included 24 Typhoons, nine Hawks, support and training.",
  "Identify the renewal schedule before proposing training services. The original package already covers part of that need.",
  [
   "BAE Systems"
  ],
  [
   "Eurofighter Typhoon"
  ],
  [
   [
    "UK government 2018",
    19
   ]
  ]
 ]
};

function Trend({code}){
 const [rows,setRows]=useState(null);
 useEffect(()=>{
  let live=true;
  const abort=new AbortController();
  fetch(API+"/spending-series/"+code,{signal:abort.signal}).then(r=>r.ok?r.json():[]).then(a=>{if(live)setRows(Array.isArray(a)?a:[])}).catch(()=>{if(live)setRows([])});
  return ()=>{live=false;abort.abort()};
 },[code]);
 const latest=rows?.[rows.length-1],prev=rows?.[rows.length-2],first=rows?.[0];
 const change=ref=>ref?.usd&&latest?.usd?((latest.usd/ref.usd-1)*100).toFixed(1)+"%":"—";
 const peak=Math.max(1,...(rows||[]).map(r=>r.usd||0));
 return <div className="rounded-xl bg-slate-50 p-4 min-w-0">
 <h4 className="font-semibold text-slate-800">Military spending</h4>
 <div className="text-xs text-slate-500">Current US$ billion · latest available decade</div>
 {latest&&<div className="grid grid-cols-3 text-xs gap-2 mt-4 text-slate-500">{[[latest.year,"$"+(latest.usd/1e9).toFixed(1)+"bn"],["Year on year",change(prev)],["Since "+first.year,change(first)]].map(([label,v])=><div key={label}>{label}<b className="block text-slate-900 text-base font-mono">{v}</b></div>)}</div>}
 {!rows?<p className="py-8">Loading history…</p>:!rows.length?<p className="py-8 text-sm">Annual series unavailable for this market.</p>:
 <div className="flex items-end gap-1 mt-6 overflow-x-auto pb-2">{rows.map(r=><div key={r.year} className="flex-1 min-w-[31px] text-center text-[10px] font-mono" title={r.year+" · "+(r.usd?"$"+r.usd.toLocaleString("en-US"):"Unavailable")}>
 {r.usd?(r.usd/1e9).toFixed(1):"—"}<div className="rounded-t bg-teal-700 mt-1 mb-2" style={{height:(r.usd?Math.max(2,r.usd/peak*99):0)+"px"}}/>{r.year}</div>)}</div>}
 <a className="text-xs text-teal-800 underline" href={"https://data.worldbank.org/indicator/MS.MIL.XPND.CD?locations="+code} target="_blank" rel="noreferrer">SIPRI via World Bank ↗</a>
 </div>
}
function Firm({name}){
 const urls=getLogoUrls(name)||[];
 const [i,setI]=useState(0);
 return <a className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 hover:bg-slate-50" href={"/private-players?q="+encodeURIComponent(name)}>
 {urls[i]&&<img loading="lazy" src={urls[i]} alt="" className="object-contain w-7 h-6" onError={()=>setI(i+1)}/>}{name} →</a>
}
export function CountryBrief({code}){
 if(!briefs[code])return null;
 const [name,title,body,idea,firms,items,refs]=briefs[code];
 return <article className="bg-white border rounded-xl p-5 sm:p-6 shadow-sm text-slate-700 space-y-4">
 <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
 <div><p className="uppercase tracking-widest font-semibold text-xs text-teal-700">{name} · Industry brief</p>
 <h2 className="font-semibold text-2xl tracking-tight mt-2 text-slate-950">{title}</h2>
 <p className="mt-3 text-sm leading-6">{body}</p>
 <div className="border-l-2 border-teal-600 pl-4 mt-4 text-sm leading-6"><strong>Commercial assessment</strong><p>{idea}</p></div></div>
 <Trend key={code} code={code}/></div>
 {code==="FR"&&<section className="border rounded-lg p-4"><h3 className="font-semibold">Selected orders by prime contractor · H1 2025</h3>
 <p className="text-xs text-slate-500 mt-1 mb-4">Four examples from the ministry’s €4bn announcement. Amounts cover this release only.</p>
 {[[ "Thales",725,"SYRACUSE and CONTACT"],["Dassault Aviation",318,"Rafale and future aircraft"],["KNDS",300,"SCORPION and CAESAR"],["Naval Group",168,"Barracuda and SNLE 3G"]].map(([n,v,p])=><div key={n} className="grid sm:grid-cols-[145px_1fr_75px_190px] grid-cols-[1fr_75px] items-center gap-x-3 mb-3 text-xs"><b>{n}</b><div className="bg-slate-100 h-2 rounded-full col-span-2 sm:col-span-1 order-last sm:order-none"><div className="h-full rounded-full bg-teal-700" style={{width:100*v/725+"%"}}/></div><b className="text-right font-mono">€{v}m</b><span className="text-slate-500 col-span-2 sm:col-span-1">{p}</span></div>)}</section>}
 {!!firms.length&&<div className="flex items-center flex-wrap gap-2 text-xs font-medium">{firms.map(n=><Firm key={n} name={n}/>)}</div>}
 {!!items.length&&<div className="flex flex-wrap gap-3 text-sm text-teal-800"><b>Related systems</b>{items.map(n=><a key={n} href={"/products?item="+encodeURIComponent(n)} className="underline">{n}</a>)}</div>}
 {["GB","ID","ES","SE"].includes(code)&&<a className="block text-sm font-semibold text-teal-800" href={"/contracts?country="+encodeURIComponent(name)}>View contract tracker →</a>}
 <footer className="border-t pt-3 flex flex-wrap gap-3 text-xs text-slate-500"><span>Reviewed 22 Dec 2026</span>{refs.map(([label,i])=><a key={i} href={sources[i]} target="_blank" rel="noreferrer" className="underline">{label} ↗</a>)}</footer>
 </article>
}