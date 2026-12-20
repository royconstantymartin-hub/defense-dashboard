import {useEffect,useMemo,useRef,useState} from "react";
import {useSearchParams} from "react-router-dom";
import axios from "axios";
import {API} from "@/App";
import {getLogoUrls,FAVICON_SKIP_TLDS} from "@/lib/companyLogos";
import CompanyProfileSheet from "@/components/CompanyProfileSheet";
import {ArrowUpRight,Search,X,ArrowRight} from "lucide-react";
function avatarColor(name="") {
  const palette = ["bg-slate-600", "bg-slate-500", "bg-slate-700"];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffff;
  return palette[h % palette.length];
}
function initials(name = "") {
  return name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

function LogoWithFallback({ name, website, size = 40 }) {
  const urls = useMemo(() => {
    const curated = getLogoUrls(name);
    if (curated.length > 0) return curated;
    if (website) {
      const domain = website.replace(/^https?:\/\//, "").split("/")[0].toLowerCase();
      const skipFavicon = FAVICON_SKIP_TLDS.some((tld) => domain.endsWith(tld));
      const fallback = [];
      if (!skipFavicon) {
        fallback.push(`https://www.google.com/s2/favicons?domain=${domain}&sz=128`);
        fallback.push(`https://icons.duckduckgo.com/ip3/${domain}.ico`);
      }
      return fallback;
    }
    return [];
  }, [name, website]);
  const [idx, setIdx] = useState(0);

  if (!urls.length || idx >= urls.length) {
    return (
      <div
        className={`${avatarColor(name)} rounded-lg flex items-center justify-center shrink-0`}
        style={{ width: size, height: size }}
      >
        <span className="font-bold text-white tracking-tight" style={{ fontSize: size < 32 ? 9 : 12 }}>
          {initials(name)}
        </span>
      </div>
    );
  }
  return (
    <img
      src={urls[idx]}
      alt={name}
      className="rounded-lg object-contain bg-white border border-slate-100 shrink-0"
      style={{ width: size, height: size }}
      onError={() => setIdx((i) => i + 1)}
    />
  );
}
const MACRO_CATEGORIES = [
  { id: "autonomous", name: "Autonomous & UAV",        description: "Unmanned platforms, loitering munitions, counter-drone", keywords: ["UAV", "Small UAV", "Loitering Munitions", "Autonomous", "Counter-UAS", "Drone", "UAS", "Drones"] },
  { id: "missiles",   name: "Missiles & Air Defense",  description: "Strike systems, interceptors, rockets, ammunition",      keywords: ["Missiles", "Air Defense", "Rockets", "Ammunition", "Energetics", "Remote Weapons"] },
  { id: "nuclear",    name: "Nuclear & Advanced Tech",  description: "Nuclear, directed energy, advanced propulsion",         keywords: ["Nuclear", "Electromagnetic", "Directed Energy", "Hypersonic", "Power Systems"] },
  { id: "aerospace",  name: "Aerospace & Aviation",    description: "Fixed-wing, rotorcraft, engines, launch systems",       keywords: ["Aircraft", "Helicopters", "Aerospace", "Rotorcraft", "Business Jets", "Engines", "Propulsion", "Launch", "Aerostructures"] },
  { id: "land",       name: "Land Systems",            description: "Armored vehicles, artillery, ground platforms",         keywords: ["Land Systems", "Tanks", "Artillery", "Military Vehicles", "Armored", "Land"] },
  { id: "naval",      name: "Naval & Maritime",        description: "Ships, submarines, maritime systems",                   keywords: ["Naval", "Submarines", "Surface Ships", "Shipbuilding", "Maritime", "Sonar", "LCS"] },
  { id: "space",      name: "Space & ISR",             description: "Satellites, imagery, geospatial intelligence",         keywords: ["Space", "Satellites", "Imagery", "Geospatial", "Launch"] },
  { id: "intel",      name: "Cyber, EW & Intelligence", description: "C2, SIGINT, electronic warfare, AI & analytics",      keywords: ["Cyber", "AI", "C2", "OSINT", "Intelligence", "Analytics", "Software", "Electronic Warfare", "SIGINT", "ISR", "C4I", "Communications", "Radar", "Sensors", "Optronics", "EW"] },
  { id: "industrial", name: "Industrial & Tech Base",  description: "Components, electronics, R&D, simulation, IT services", keywords: ["Components", "Electronics", "Defense Electronics", "R&D", "Testing", "Simulation", "Integration", "Engineering", "MRO", "IT", "Consulting", "Services", "Logistics", "Training"] },
];
const reports=[
 {
  "name": "Thales",
  "country": "",
  "tags": [
   "Radar",
   "Electronics"
  ],
  "brief": "Ground Master is Thales’ family of air surveillance radars. It is one part of a broader defence electronics portfolio.",
  "watch": "Do radar orders include long-term maintenance and upgrades, or only equipment?",
  "url": "https://www.thalesgroup.com/en/print/pdf/node/21241#page=2"
 },
 {
  "name": "Sahar",
  "country": "France",
  "tags": [
   "Intelligence",
   "Software",
   "OSINT"
  ],
  "brief": "Sahar combines open-source data analysis, AI and human investigation for intelligence teams.",
  "watch": "How much of a deployment can customers run independently of Sahar analysts?",
  "url": "https://sahar.fr/fr/"
 },
 {
  "name": "TYTAN Technologies",
  "country": "Germany",
  "tags": [
   "Counter-UAS",
   "Air Defense"
  ],
  "brief": "TYTAN develops drone interceptors designed to fit into existing air defence systems.",
  "watch": "Which integrations have moved from demonstrations to repeat orders?",
  "url": "https://www.tytan-technologies.com/"
 },
 {
  "name": "TEKEVER",
  "country": "Portugal",
  "tags": [
   "UAS",
   "ISR"
  ],
  "brief": "The UK selected TEKEVER’s AR5 for CORVUS, an aerial surveillance programme for the British Army.",
  "watch": "How much of programme delivery will sit with UK suppliers?",
  "url": "https://www.tekever.com/news/tekever-selected-to-deliver-corvus-the-british-armys-new-surveillance-capability/"
 },
 {
  "name": "ChapsVision",
  "country": "France",
  "tags": [
   "Software",
   "Intelligence"
  ],
  "brief": "France selected the Argonos platform for OTDH, a programme for processing large and varied datasets.",
  "watch": "Can the company reuse the same platform across ministries with different data rules?",
  "url": "https://www.chapsvision.com/fr/press-release/chapsvision-choisi-par-la-france-pour-deployer-Argonos-pour-otdh/"
 },
 {
  "name": "Harmattan AI",
  "country": "",
  "tags": [
   "Autonomous",
   "AI"
  ],
  "brief": "Harmattan develops autonomous defence systems and treats volume manufacturing as part of its product strategy.",
  "watch": "What evidence shows repeat deliveries beyond initial customer trials?",
  "url": "https://harmattan.ai/company/"
 },
 {
  "name": "Comand AI",
  "country": "",
  "tags": [
   "C2",
   "Software"
  ],
  "brief": "Prevail is Comand AI’s command and control platform. The company reports use by units in France, Germany and Ukraine.",
  "watch": "Do deployments expand from individual units to national procurement contracts?",
  "url": "https://www.comand.ai/news/comand-ai-raises-%E2%82%AC32-million-series-a-to-scale-ai-native-command-and-control-platform-across-nato"
 },
 {
  "name": "Alta Ares",
  "country": "",
  "tags": [
   "Air Defense",
   "Counter-UAS"
  ],
  "brief": "Alta Ares develops short-range air defence systems and has announced a partnership with Airbus Defence and Space.",
  "watch": "Which partner controls customer support and follow-on sales?",
  "url": "https://www.altaares.com/?c643dba4_page=1"
 },
 {
  "name": "Stark Defence",
  "country": "",
  "tags": [
   "Electronic Warfare",
   "Drones"
  ],
  "brief": "STARK announced a research centre for electronic warfare, extending its work beyond unmanned platforms.",
  "watch": "Which research projects secure a funded customer programme?",
  "url": "https://stark-defence.com/en/news/from-the-battlefield-to-orbit"
 },
 {
  "name": "Helsing",
  "country": "",
  "tags": [
   "AI",
   "Aircraft",
   "Autonomous"
  ],
  "brief": "Helsing is developing CA-1 Europa, an autonomous combat aircraft. It remains a development programme.",
  "watch": "Which milestones are backed by customer funding?",
  "url": "https://helsing.ai/europa"
 },
 {
  "name": "Cerbair",
  "country": "",
  "tags": [
   "Counter-UAS",
   "Electronic Warfare"
  ],
  "brief": "Cerbair specialises in detecting and identifying drones through their radio signals.",
  "watch": "How often is Cerbair selected as a subsystem supplier rather than the primary contractor?",
  "url": "https://www.cerbair.com/"
 },
 {
  "name": "Anduril Industries",
  "country": "",
  "tags": [
   "Software",
   "C2",
   "Autonomous"
  ],
  "brief": "Lattice connects Anduril products with equipment supplied by governments and third parties.",
  "watch": "Will customers procure Lattice separately from Anduril hardware?",
  "url": "https://www.anduril.com/"
 },
 {
  "name": "Quantum Systems",
  "country": "",
  "tags": [
   "UAS",
   "ISR"
  ],
  "brief": "Quantum Systems supplies the Vector reconnaissance drone, selected under Germany’s FALKE procurement.",
  "watch": "Are follow-on orders accompanied by local training and repair contracts?",
  "url": "https://quantum-systems.com/wp-content/uploads/2025/07/QS_230927_PR_FALKE-Tender_BAAINBw_EN-1.pdf#page=2"
 },
 {
  "name": "Safran",
  "country": "",
  "tags": [
   "Engines",
   "Aerospace"
  ],
  "brief": "Safran develops propulsion systems for commercial and military aircraft. Its role continues through engine support.",
  "watch": "How does the mix of new engines and maintenance affect revenue?",
  "url": "https://www.safran-group.com/group/profile/aircraft-propulsion"
 },
 {
  "name": "Naval Group",
  "country": "",
  "tags": [
   "Naval",
   "Submarines"
  ],
  "brief": "The Scorpène submarine programme in India illustrates Naval Group’s approach to local construction with a partner shipyard.",
  "watch": "Which support activities stay with the original designer after delivery?",
  "url": "https://www.naval-group.com/sites/default/files/2021-11/PR_20211125_Commissioning%20of%20INS%20Vela.pdf#page=2"
 },
 {
  "name": "MBDA",
  "country": "",
  "tags": [
   "Air Defense",
   "Missiles"
  ],
  "brief": "MBDA’s naval portfolio includes the ASTER family of air defence missiles.",
  "watch": "Are new orders driven by additional ships or replenishment of existing stocks?",
  "url": "https://www.mbda-systems.com/country-fr/mbda-aux-cotes-de-la-marine-nationale-pour-celebrer-ses-400-ans"
 },
 {
  "name": "KNDS",
  "country": "",
  "tags": [
   "Artillery",
   "Land Systems"
  ],
  "brief": "CAESAR Mk II is the next generation of KNDS’s truck-mounted artillery system.",
  "watch": "How much of each export order is manufactured locally?",
  "url": "https://knds.com/fr/produits/systemes/caesar-mk-2"
 },
 {
  "name": "Unseenlabs",
  "country": "",
  "tags": [
   "Space",
   "SIGINT",
   "Maritime"
  ],
  "brief": "Unseenlabs uses satellites to locate radio emissions at sea and support maritime surveillance.",
  "watch": "Are customers buying recurring area coverage or individual reports?",
  "url": "https://unseenlabs.space/wp-content/uploads/2023/11/PR_BRO-10-et-BRO-11_UNSEENLABS.pdf#page=2"
 },
 {
  "name": "Terma A/S",
  "country": "",
  "tags": [
   "Radar",
   "Maritime"
  ],
  "brief": "Terma’s SCANTER range supplies radar surveillance for maritime and other applications.",
  "watch": "Which shipbuilders standardise on SCANTER across multiple vessels?",
  "url": "https://www.terma.com//capabilities/radar-systems"
 },
 {
  "name": "DroneShield",
  "country": "",
  "tags": [
   "Counter-UAS",
   "Software"
  ],
  "brief": "DroneShield combines radio sensing with software that brings together data from multiple sensors.",
  "watch": "Do equipment sales generate recurring software subscriptions?",
  "url": "https://www.droneshield.com/products-software"
 },
 {
  "name": "Look Up",
  "country": "France",
  "tags": [
   "Space",
   "Radar"
  ],
  "brief": "Look Up provides space surveillance and tracks objects in orbit for defence and commercial users.",
  "watch": "Which customers buy tracking data independently of the sensors?",
  "url": "https://www.lookupspace.com/fr"
 },
 {
  "name": "Aldoria",
  "country": "France",
  "tags": [
   "Space",
   "Analytics"
  ],
  "brief": "Aldoria maintains an orbital catalogue and offers monitoring services for satellite operators.",
  "watch": "Can operators integrate alerts directly into fleet management software?",
  "url": "https://www.aldoria.com/fr/surveillance-orbitale-avancee/"
 },
 {
  "name": "Exotrail",
  "country": "France",
  "tags": [
   "Space",
   "Propulsion"
  ],
  "brief": "Exotrail’s spaceware Hall thrusters provide electric propulsion for satellites.",
  "watch": "Which satellite platforms adopt the thruster as standard equipment?",
  "url": "https://www.exotrail.com/product/hall-thrusters-spaceware"
 },
 {
  "name": "Latitude",
  "country": "France",
  "tags": [
   "Space",
   "Launch"
  ],
  "brief": "Based in Reims, Latitude develops launch technology for the European space market.",
  "watch": "What portion of launch demand is backed by firm bookings?",
  "url": "https://www.latitude.eu/company/"
 },
 {
  "name": "Aerospacelab",
  "country": "Belgium",
  "tags": [
   "Space",
   "Satellites"
  ],
  "brief": "Aerospacelab builds satellite platforms. Lockheed Martin selected the company and its US subsidiary as suppliers.",
  "watch": "Does the initial selection lead to serial production?",
  "url": "https://www.aerospacelab.com/blog/press-releases-1/aerospacelab-selected-by-lockheed-martin-for-satellite-platform-supply-37"
 },
 {
  "name": "Isar Aerospace",
  "country": "Germany",
  "tags": [
   "Launch",
   "Space"
  ],
  "brief": "Isar Aerospace develops launch vehicles and has announced the start of series production.",
  "watch": "How quickly can factory output translate into completed flights?",
  "url": "https://isaraerospace.com/press/isar-aerospace-inaugurates-series-production-and-unveils-reusable-super-heavy-launcher"
 },
 {
  "name": "Rocket Factory Augsburg",
  "country": "Germany",
  "tags": [
   "Launch",
   "Space"
  ],
  "brief": "Rocket Factory Augsburg develops launch vehicles and its own staged-combustion engines.",
  "watch": "Can its launch schedule compete with shared flights on larger rockets?",
  "url": "https://www.rfa.space/"
 },
 {
  "name": "Schiebel",
  "country": "Austria",
  "tags": [
   "UAS",
   "Maritime"
  ],
  "brief": "Schiebel’s CAMCOPTER unmanned aircraft serve naval and land-based customers.",
  "watch": "Which naval customers move from ship trials to fleet-wide purchases?",
  "url": "https://schiebel.net/"
 },
 {
  "name": "Windracers",
  "country": "UK",
  "tags": [
   "UAS",
   "Logistics"
  ],
  "brief": "Windracers offers ULTRA unmanned aircraft together with planning and flight services.",
  "watch": "Do users prefer buying aircraft or contracting for a transport service?",
  "url": "https://windracers.com/ultra/"
 },
 {
  "name": "Novadem",
  "country": "France",
  "tags": [
   "UAV",
   "ISR"
  ],
  "brief": "France’s defence ministry selected Novadem’s NX70 compact drone for deployed units.",
  "watch": "What portion of demand comes from replacing or upgrading existing fleets?",
  "url": "https://novadem.com/download/Communiqu%C3%A9%20de%20Presse%20-%20Le%20MinArm%20fait%20le%20choix%20des%20NX70%20pour%20%C3%A9quiper%20ses%20soldats%20en%20OPEX.pdf#page=1"
 },
 {
  "name": "Drone Volt",
  "country": "France",
  "tags": [
   "Drones",
   "Services"
  ],
  "brief": "Drone Volt builds professional drones and offers services for industrial customers.",
  "watch": "How much revenue comes from repeat inspection work?",
  "url": "https://www.dronevolt.com/fr/le-groupe-drone-volt/"
 },
 {
  "name": "Seaber",
  "country": "France",
  "tags": [
   "Naval",
   "Autonomous"
  ],
  "brief": "Seaber develops compact autonomous underwater vehicles, including the RAVEN range.",
  "watch": "Which customers need a fleet of vehicles rather than a single survey unit?",
  "url": "https://seaber.fr/redefining-compact-auv-market.html"
 },
 {
  "name": "Sinay",
  "country": "France",
  "tags": [
   "Maritime",
   "Analytics"
  ],
  "brief": "Caen-based Sinay provides maritime data tools including ship tracking by vessel name or identifier.",
  "watch": "Which customers embed tracking data into their own software?",
  "url": "https://sinay.ai/en/sinay-hub/vessel-tracking/"
 },
 {
  "name": "Saildrone",
  "country": "USA",
  "tags": [
   "Maritime",
   "Autonomous"
  ],
  "brief": "Saildrone builds uncrewed surface vessels. Its Surveyor class supports ocean mapping and maritime observation.",
  "watch": "Are multi-year survey services displacing vessel purchases?",
  "url": "https://www.saildrone.com/news/new-saildrone-surveyor-usv"
 },
 {
  "name": "Planet Labs",
  "country": "USA",
  "tags": [
   "Imagery",
   "Space"
  ],
  "brief": "Planet supplies Earth observation imagery and analysis tools to government customers.",
  "watch": "Do contracts cover continuous monitoring or individual imagery requests?",
  "url": "https://www.planet.com/industries/government/"
 },
 {
  "name": "BlackSky",
  "country": "USA",
  "tags": [
   "Imagery",
   "Space"
  ],
  "brief": "BlackSky sells satellite imagery services, including reserved access to its Gen-3 constellation.",
  "watch": "What share of demand comes from customers reserving capacity?",
  "url": "https://blacksky.com/press-releases/blacksky-wins-expanded-seven-figure-gen-3-assured-contract-with-international-defense-partner/"
 },
 {
  "name": "Capella Space",
  "country": "USA",
  "tags": [
   "Space",
   "Radar",
   "Imagery"
  ],
  "brief": "Capella offers radar satellite imagery and secure data delivery for defence and intelligence customers.",
  "watch": "Which customers buy imagery rather than a dedicated satellite system?",
  "url": "https://www.capellaspace.com/industry/defense-intelligence"
 },
 {
  "name": "HawkEye 360",
  "country": "USA",
  "tags": [
   "Space",
   "SIGINT"
  ],
  "brief": "RFGeo uses satellite measurements to locate sources of radio signals and present them as geospatial data.",
  "watch": "Which mapping platforms distribute RFGeo as a standard data layer?",
  "url": "https://www.he360.com/wp-content/uploads/HawkEye-360-RFGeo-Product-Sheet-May-2024.pdf#page=1"
 },
 {
  "name": "Spire Global",
  "country": "USA",
  "tags": [
   "Space",
   "Analytics"
  ],
  "brief": "Spire processes satellite data for government, weather and aviation applications.",
  "watch": "How much business comes from data subscriptions versus dedicated missions?",
  "url": "https://spire.com/"
 },
 {
  "name": "Dronetag",
  "country": "Czech Republic",
  "tags": [
   "Drones",
   "Sensors"
  ],
  "brief": "Dronetag builds Remote ID equipment and detection products for identifying drones in shared airspace.",
  "watch": "Which markets require operators to retrofit existing aircraft?",
  "url": "https://www.dronetag.com/index.html"
 },
 {
  "name": "Electro Optic Systems",
  "country": "Australia",
  "tags": [
   "Counter-UAS",
   "Directed Energy"
  ],
  "brief": "EOS develops remote weapon systems and counter-drone products including high-energy lasers.",
  "watch": "Which announced projects have entered funded production?",
  "url": "https://eos-aus.com/defence/"
 }
];
const norm = s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const host = s=>s.split("/")[2].replace(/^www\./,"");
const safe = s=>/^https?:\/\//i.test(s||"");
function directory(data){
  const map=new Map();
  for(const p of data){
    const key=norm(p.name);
    if(!key) continue;
    const old=map.get(key);
    if(!old || (p.description||"").length>(old.description||"").length) map.set(key,p);
  }
  const combine=(p,r,i)=>{
    const tags=[...new Set(r?.tags||p.specializations||[])];
    const categories=MACRO_CATEGORIES.filter(c=>c.keywords.some(k=>[...tags,...(p.specializations||[])].some(t=>norm(t)===norm(k)))).map(c=>c.id);
    const ticker=p.ticker||"";
    const type=!ticker && p.is_public==null?"Unclassified":p.is_public===false||/priv/i.test(ticker)?"Unlisted":"Listed";
    const name=r?.name||p.name;
    const country=r?.country||p.country||"Other";
    const brief=r?.brief||p.description||[country,...tags].join(" · ");
    const terms=norm([name,country,ticker,...tags,...(p.specializations||[]),brief,...(p.aliases||[]),...(p.programs||[])].join(" "));
    return {...p,name,country,brief,tags,categories,type,terms,r,rank:i,website:r?host(r.url):p.website};
  };
  const top=reports.map((r,i)=>{
    const k=norm(r.name), p=map.get(k)||{};
    map.delete(k);
    return combine(p,r,i);
  });
  return top.concat([...map.values()].sort((a,b)=>a.name.localeCompare(b.name)).map(p=>combine(p,null,999)));
}
function Brand({p}){
 return <div className="flex items-center gap-3 min-w-0">
 <LogoWithFallback key={p.name} name={p.name} website={p.website} size={44}/>
 <div className="min-w-0"><strong className="block leading-tight text-base text-slate-900 break-words">{p.name}</strong>
 <span className="text-xs text-slate-500">{p.country}{p.type!=="Unclassified"&&" · "+p.type}</span></div></div>
}
function Brief({p,close,full,related,go}){
 const ref=useRef(null);
 const [news,setNews]=useState(null);
 useEffect(()=>{
   const el=ref.current;
   el.showModal();
   const prior=document.body.style.overflow;
   document.body.style.overflow="hidden";
   return ()=>{el.close();document.body.style.overflow=prior};
 },[]);
 useEffect(()=>{
   let active=true;
   axios.get(API+"/news/company",{params:{name:p.name,limit:4},timeout:9000})
     .then(({data})=>{if(active)setNews(data.filter(a=>safe(a.url)&&a.title))})
     .catch(()=>{if(active)setNews(false)});
   return ()=>{active=false};
 },[p.name]);
 return <dialog ref={ref} aria-label={p.name+" brief"} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}} className="co-sheet">
 <div className="bg-white">
 <div className="sticky top-0 bg-white border-b px-5 py-4 flex justify-between items-center gap-2"><Brand p={p}/><button aria-label="Close brief" onClick={close} className="p-2 rounded-full bg-slate-100"><X size={18}/></button></div>
 <div className="p-5 sm:p-7 space-y-6">
 <section><h3>{p.r?"Company brief":"Directory overview · unreviewed"}</h3>
 <p className="text-base leading-7 text-slate-800">{p.brief}</p>
 {p.r?<a className="mt-3 inline-flex items-center gap-1 text-xs text-teal-800" target="_blank" rel="noopener noreferrer" href={p.r.url}>{host(p.r.url)} <ArrowUpRight size={14}/> · Checked 20 Dec 2026</a>:<p className="text-xs mt-3 text-slate-500">Historical profile. Check product and programme details with the company.</p>}</section>
 {p.r?<section className="bg-teal-50 border-l-2 border-teal-600 p-4"><h3>Strategic question</h3><div className="text-teal-950 font-medium">{p.r.watch}</div></section>:p.programs?.length>0&&<section><h3>Programmes in the archive</h3>{p.programs.slice(0,5).join(" · ")}</section>}
 <section><h3>Coverage in the news archive</h3>{news?.length?news.map((a,i)=><a href={a.url} target="_blank" rel="noopener noreferrer" className="block border-b py-2 hover:text-teal-700" key={i}><small className="block text-slate-500">{String(a.publishedAt||"").slice(0,10)} · {host(a.url)}</small>{a.title} ↗</a>):<span className="text-slate-500">{news===null?"Searching…":news===false?"Archive unavailable.":"No matching coverage in the archive."}</span>}</section>
 {related.length>0&&<section><h3>Shared specialisations</h3>{related.map(c=><button key={c.name} className="w-full border-t py-3 flex items-center justify-between text-left" onClick={()=>go(c)}><Brand p={c}/><span className="text-xs text-teal-700">{c.tags.find(t=>p.tags.includes(t))}</span></button>)}</section>}
 {p.id&&<button className="w-full rounded-lg bg-slate-900 text-white font-medium py-3" onClick={full}>Open full archive profile →</button>}
 </div></div></dialog>
}
export default function DefensePlayers(){
 const [params,setParams]=useSearchParams();
 const [data,setData]=useState(null), [failed,setFailed]=useState(false),[full,setFull]=useState(null);
 const [q,setQ]=useState(params.get("q")||""), [country,setCountry]=useState(""), [sector,setSector]=useState(""), [type,setType]=useState(""), [only,setOnly]=useState(false), [sort,setSort]=useState("featured"),[limit,setLimit]=useState(24);
 useEffect(()=>{axios.get(API+"/defense-players",{timeout:30000}).then(r=>setData(r.data)).catch(()=>setFailed(true))},[]);
 const all=useMemo(()=>directory(data||[]),[data]);
 const countries=[...new Set(all.map(p=>p.country))].sort();
 const active=all.find(p=>norm(p.name)===norm(params.get("company")));
 function go(p){
   const next=new URLSearchParams(params);
   if(p)next.set("company",p.name); else next.delete("company");
   setParams(next,{replace:!!params.get("company"),preventScrollReset:true});
 }
 const related=active?all.filter(c=>c!==active&&c.tags.some(t=>active.tags.includes(t))).slice(0,3):[];
 const tokens=norm(q).split(" ");
 const list=all.filter(p=>(!country||country===p.country)&&(!sector||p.categories.includes(sector))&&(!type||p.type===type)&&(!only||p.r)&&tokens.every(t=>p.terms.includes(t)));
 if(sort==="az")list.sort((a,b)=>a.name.localeCompare(b.name));
 else if(norm(q))list.sort((a,b)=>Number(norm(b.name).startsWith(norm(q)))-Number(norm(a.name).startsWith(norm(q))));
 useEffect(()=>{setLimit(24)},[q,country,sector,type,only,sort]);
 function reset(){setQ("");setType("");setSector("");setCountry("");setOnly(false);setSort("featured")}
 return <div className="co-dir max-w-7xl mx-auto pb-12">
 <style>{`
 .co-dir{color:#15283c;font-size:14px}
 .co-dir .eyebrow,.co-sheet h3{font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#0f766e;margin-bottom:8px}
 .co-sheet{margin:auto 0 auto auto;width:min(100%,540px);max-width:100%;height:100dvh;max-height:100dvh;padding:0;border:0;color:#253849;font-size:14px;overscroll-behavior:contain}
 .co-sheet::backdrop{background:#07192e66}
 .co-dir select,.co-dir .lookup{border:1px solid #d5dfe6;background:white;padding:10px 12px;border-radius:8px;min-width:0;font-size:13px}
 .co-dir .lookup input{background:transparent;outline:none;width:100%;min-width:0;font-size:16px}
 .co-dir .lookup:focus-within{border-color:teal}
 .co-dir .company{display:flex;flex-direction:column;text-align:left;background:white;border:1px solid #dae2ea;border-radius:13px;padding:20px;gap:15px;transition:border-color .15s,box-shadow .15s}
 .co-dir .company:hover{border-color:#549990;box-shadow:0 6px 20px #1739590d}
 .co-dir .company p{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;overflow-wrap:anywhere;line-height:1.55;color:#42566a;font-size:14px}
 .co-dir button:focus-visible,.co-sheet button:focus-visible{outline:2px solid teal;outline-offset:2px}
 `}</style>
 <header className="flex flex-wrap items-end justify-between gap-4 mb-5">
 <div><div className="eyebrow">Industry intelligence</div><h1 className="font-heading text-3xl font-bold tracking-tight">Companies</h1></div>
 <div className="flex items-center gap-5">{[[all.length,"Profiles"],[countries.length,"Markets"],[reports.length,"Sourced briefs"]].map(([n,label])=><div key={label} className="border-l pl-4"><b className="text-xl">{data?n:"–"}</b><div className="text-xs text-slate-500">{label}</div></div>)}</div></header>
 <div className="grid gap-2 grid-cols-2 lg:grid-cols-5">
 <label className="lookup col-span-2 flex items-center gap-2"><Search size={18}/><input aria-label="Search companies" placeholder="Company, product, technology…" value={q} onChange={e=>setQ(e.target.value)}/>{q&&<button aria-label="Clear search" onClick={()=>setQ("")}><X size={15}/></button>}</label>
 <select aria-label="Market" value={country} onChange={e=>setCountry(e.target.value)}><option value="">All markets</option>{countries.map(c=><option key={c}>{c}</option>)}</select>
 <select aria-label="Sector" value={sector} onChange={e=>setSector(e.target.value)}><option value="">All sectors</option>{MACRO_CATEGORIES.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select>
 <select className="col-span-2 lg:col-span-1" aria-label="Listing" value={type} onChange={e=>setType(e.target.value)}><option value="">All listing types</option><option>Listed</option><option>Unlisted</option><option>Unclassified</option></select>
 </div>
 <div className="flex items-center justify-between flex-wrap py-4 gap-3 text-xs">
 <div className="flex items-center gap-3 flex-wrap"><button aria-pressed={only} onClick={()=>setOnly(!only)} className={"rounded-full px-3 py-2 font-semibold "+(only?"bg-teal-800 text-white":"bg-teal-50 text-teal-800 border border-teal-200")}>{only?"✓ ":""}Sourced briefs only</button>
 <span aria-live="polite">{data||failed?list.length+" results":"Loading…"}</span>{(country||type||q||sector||only)&&<button onClick={reset} className="underline">Reset</button>}</div>
 <select value={sort} aria-label="Sort companies" onChange={e=>setSort(e.target.value)}><option value="featured">Featured first</option><option value="az">Name A–Z</option></select></div>
 {failed&&<p role="alert">Archive unavailable. Showing the editorial selection only.</p>}
 {data&&!list.length&&<button className="p-6 underline" onClick={reset}>No matches. Clear filters</button>}
 <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
 {(data||failed)&&list.slice(0,limit).map(p=><button key={p.name} onClick={()=>go(p)} className="company">
 <div className="flex items-center gap-2 w-full justify-between"><Brand p={p}/><ArrowRight size={17} className="shrink-0 text-slate-400"/></div>
 <p>{p.brief}</p>
 <div className="mt-auto flex flex-wrap gap-1">{p.tags.slice(0,3).map(t=><span className="text-xs text-slate-600 rounded bg-slate-100 px-2 py-1" key={t}>{t}</span>)}</div>
 <div className="border-t w-full pt-3 flex justify-between text-xs items-center gap-2"><span className={p.r?"font-semibold text-teal-700":"text-slate-500"}>{p.r?"Sourced brief":"Directory overview"}</span><span className="text-slate-500 truncate">{p.r?host(p.r.url):"Unreviewed"}</span></div>
 </button>)}</div>
 {list.length>limit&&<button className="block mx-auto my-6 rounded-lg border px-6 py-3 bg-white" onClick={()=>setLimit(limit+24)}>Show more · {list.length-limit} remaining</button>}
 {active&&(data||failed)&&<Brief key={active.name} p={active} go={go} related={related} close={()=>go(null)} full={()=>{setFull(active.name);go(null)}}/>}
 <CompanyProfileSheet name={full} onClose={()=>setFull(null)}/>
 </div>
}
