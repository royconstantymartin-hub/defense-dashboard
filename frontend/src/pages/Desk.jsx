import React,{useEffect,useRef} from "react";
import {mountDesk} from "./deskView";
import QualityPanel from "./QualityPanel";
import "./desk.css";
import {getLogoUrls} from "@/lib/companyLogos";

const extraDomains = new Map(Object.entries({
  Boeing:"boeing.com", Leidos:"leidos.com", Airbus:"airbus.com", RTX:"rtx.com", Exosens:"exosens.com", Bittium:"bittium.com",
  Parrot:"parrot.com", Avon:"avon-technologies.com", MilDef:"mildef.com",
  "Kongsberg Gruppen":"kongsberg.com", Serco:"serco.com", Oshkosh:"oshkoshcorp.com",
  Hensoldt:"hensoldt.net", Saab:"saab.com", Leonardo:"leonardo.com"
}));
function issuerLogos(name) {
  const domain=extraDomains.get(name);
  const urls=getLogoUrls(name);
  if(domain) return [...new Set([...urls.filter(u=>u.includes('wikimedia.org')),
    'https://www.google.com/s2/favicons?domain='+domain+'&sz=128',
    'https://icons.duckduckgo.com/ip3/'+domain+'.ico'])];
  return urls;
}

export default function Desk({market=false}){
  const node=useRef(null);
  useEffect(()=>mountDesk(node.current,market,issuerLogos),[market]);
  return <div className="space-y-4"><div className="di" ref={node}/><QualityPanel/></div>;
}
