import {briefs,catalogue,canonical,matches} from "@/lib/systemBriefs";
import { useEffect, useState, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { API } from "@/App";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Package, Building2, Plane, Ship, Target, Cpu, Rocket, Satellite, GitCompare, X, Check, Database, ExternalLink, Radio, Youtube, Play, Eye, Wind, Zap, Anchor, Waves, Shield, Globe } from "lucide-react";
import CompanyProfileSheet from "@/components/CompanyProfileSheet";
import FlagshipProductDetail from "@/components/FlagshipProductDetail";
import { FLAGSHIP_PRODUCTS } from "@/data/flagship-products/index.js";
import { getLogoUrls } from "@/lib/companyLogos";
import ProductIllustration from "@/components/ProductIllustration";

const usageOf=p=>(p.role||p.product_type).replace(/_/g," ").trim().toLowerCase();
const CATEGORIES = [
  { value: "all", label: "All Categories", icon: Package },
  { value: "aircraft", label: "Aircraft", icon: Plane },
  { value: "naval", label: "Naval", icon: Ship },
  { value: "land", label: "Land Systems", icon: Target },
  { value: "missile", label: "Missiles", icon: Rocket },
  { value: "radar", label: "Radar Systems", icon: Radio },
  { value: "cyber", label: "Software / EW", icon: Cpu },
  { value: "space", label: "Space", icon: Satellite },
];

const AIRCRAFT_SUBTYPES = [
  { value: "all", label: "All Aircraft", icon: Plane },
  { value: "fixed_wing", label: "Fixed-Wing", icon: Plane, types: ["fighter", "bomber", "attack", "gunship"] },
  { value: "rotary_wing", label: "Rotary-Wing", icon: Wind, types: ["helicopter", "tiltrotor"] },
  { value: "uav", label: "UAVs / Drones", icon: Zap, types: ["uav", "loitering_munition"] },
  { value: "support_isr", label: "Support & ISR", icon: Eye, types: ["transport", "tanker", "awacs", "patrol", "reconnaissance"] },
];

const NAVAL_SUBTYPES = [
  { value: "all", label: "All Naval", icon: Ship },
  { value: "submarine", label: "Submarines", icon: Anchor, types: ["submarine"] },
  { value: "frigate", label: "Frigates", icon: Ship, types: ["frigate"] },
  { value: "destroyer", label: "Destroyers", icon: Ship, types: ["destroyer"] },
  { value: "aircraft_carrier", label: "Aircraft Carriers", icon: Plane, types: ["aircraft_carrier"] },
  { value: "corvette", label: "Corvettes", icon: Ship, types: ["corvette"] },
  { value: "amphibious", label: "Amphibious & Other", icon: Waves, types: ["amphibious", "littoral_combat_ship", "usv", "uuv"] },
];

const LAND_SUBTYPES = [
  { value: "all", label: "All Land", icon: Target },
  { value: "tank", label: "Tanks", icon: Target, types: ["tank", "mbt"] },
  { value: "ifv_apc", label: "IFV & APC", icon: Shield, types: ["ifv", "apc", "armored_vehicle", "active_protection", "autocannon"] },
  { value: "artillery", label: "Artillery & MLRS", icon: Rocket, types: ["artillery", "mlrs"] },
  { value: "recon", label: "Reconnaissance", icon: Eye, types: ["reconnaissance", "tactical_vehicle"] },
  { value: "autonomous", label: "Autonomous (UGV)", icon: Cpu, types: ["ugv"] },
];

const MISSILE_SUBTYPES = [
  { value: "all", label: "All Missiles", icon: Rocket },
  { value: "sam", label: "Air Defense (SAM)", icon: Shield, types: ["sam", "shorad", "manpads", "anti_ballistic"] },
  { value: "cruise", label: "Cruise & Ballistic", icon: Rocket, types: ["cruise_missile", "precision_strike", "hypersonic", "ballistic_missile"] },
  { value: "anti_ship", label: "Anti-Ship", icon: Waves, types: ["anti_ship", "air_to_ship"] },
  { value: "air_to_air", label: "Air-to-Air", icon: Plane, types: ["air_to_air"] },
  { value: "air_to_ground", label: "Air-to-Ground", icon: Target, types: ["air_to_ground", "anti_tank", "atgm", "anti_radiation"] },
  { value: "loitering", label: "Loitering Munitions", icon: Eye, types: ["loitering_munition"] },
];

const RADAR_SUBTYPES = [
  { value: "all", label: "All Radar", icon: Radio },
  { value: "airborne", label: "Airborne Radar", icon: Plane, types: ["airborne_radar", "multimode_radar"] },
  { value: "naval_radar", label: "Naval Radar", icon: Waves, types: ["naval_radar"] },
  { value: "ground", label: "Ground-Based", icon: Target, types: ["air_surveillance", "radar", "ballistic_missile_radar"] },
];

const CYBER_SUBTYPES = [
  { value: "all", label: "All Cyber/EW", icon: Cpu },
  { value: "ew", label: "Electronic Warfare", icon: Zap, types: ["electronic_warfare"] },
  { value: "software", label: "Cyber & Software", icon: Database, types: ["software"] },
  { value: "directed_energy", label: "Directed Energy", icon: Zap, types: ["directed_energy", "c_uas"] },
  { value: "comms", label: "Communications", icon: Radio, types: ["communications", "surveillance"] },
];

const SPACE_SUBTYPES = [
  { value: "all", label: "All Space", icon: Satellite },
  { value: "isr", label: "Reconnaissance & ISR", icon: Eye, types: ["reconnaissance_satellite", "sigint"] },
  { value: "comms_sat", label: "Communications Sats", icon: Radio, types: ["communications_satellite"] },
  { value: "nav_sat", label: "Navigation Sats", icon: Globe, types: ["navigation_satellite"] },
  { value: "early_warning", label: "Early Warning", icon: Shield, types: ["early_warning_satellite"] },
  { value: "vehicle", label: "Space Vehicles", icon: Rocket, types: ["spaceplane"] },
];

const CATEGORY_SUBTYPES = {
  aircraft: AIRCRAFT_SUBTYPES,
  naval: NAVAL_SUBTYPES,
  land: LAND_SUBTYPES,
  missile: MISSILE_SUBTYPES,
  radar: RADAR_SUBTYPES,
  cyber: CYBER_SUBTYPES,
  space: SPACE_SUBTYPES,
};

// The subject of a photo must be the item. Airframes, ships and lookalikes
// are not acceptable substitutes for a missing sensor or equipment photo.
const cc="https://creativecommons.org/licenses/by-sa/4.0/";
const commons="https://commons.wikimedia.org/wiki/File:";
const photos={
 "RBE2-AA AESA":{
   src:"https://upload.wikimedia.org/wikipedia/commons/0/05/Thales_RBE2_AESA.jpg",
   source:commons+"Thales_RBE2_AESA.jpg",credit:"Tiraden",license:cc,
   label:"RBE2 AESA · Exhibition model",alt:"Scale model of the Thales RBE2 AESA radar at the 2015 Paris Air Show",
   note:"The RBE2 is the radar inside the Rafale’s nose. This model shows the antenna and its mounting assembly outside the aircraft.",
   reference:"https://www.thalesgroup.com/en/print/pdf/node/10566"
 },
 "Toutatis":{
   src:"https://en.defence-ua.com/media/contentimages/bfa6a3416fb26da1.jpeg",
   source:"https://en.defence-ua.com/industries/renault_will_build_drones_after_all_this_time_with_thales_targeting_1000_toutatis_units_month-18856.html",
   credit:"Thales via Defense Express",label:"TOUTATIS · Loitering munition",alt:"Thales TOUTATIS loitering munition",
   note:"TOUTATIS is a loitering munition developed by Thales. The air vehicle itself is the expendable munition.",
   reference:"https://lp.thalesgroup.com/AFCEA2025"
 },
 "ELM-2084 MMR":{
   src:"https://upload.wikimedia.org/wikipedia/commons/a/a7/ELTA_ELM-2084_MMR.JPG",
   source:commons+"ELTA_ELM-2084_MMR.JPG",credit:"US Missile Defense Agency · Public domain",
   label:"ELM-2084 · Radar",alt:"ELTA ELM-2084 multi-mission radar"
 },
 "SMART-L MM/N":{
   src:"https://upload.wikimedia.org/wikipedia/commons/8/8c/Thales_SMART-L_radar.png",
   source:commons+"Thales_SMART-L_radar.png",credit:"Defensie · CC0",
   label:"SMART-L · Family reference",alt:"Thales SMART-L naval radar, variant unspecified"
 },
 "Spy'Ranger 330 SDT-L":{
   src:"https://upload.wikimedia.org/wikipedia/commons/9/99/Thales_Spy_Ranger.jpg",
   source:commons+"Thales_Spy_Ranger.jpg",credit:"Tiraden",license:cc,
   label:"Spy’Ranger · Family reference",alt:"Thales Spy’Ranger, variant unspecified"
 }
};
const noProxy=new Set([
 "Sea Fire 500","KRONOS Grand Naval","Falcon Shield C-UAS","Patria Passive Radar","Sentry Tower","SPY-6 AMDR",
 "SPECTRA EW Suite","Pulsar EW System","Hivemind AI Pilot","SG-1 Foresight","EW-Inferenz AI Platform",
 "AN/ALQ-99 Jammer","AN/APG-81 AESA Radar","AN/APG-83 SABR","SeaSpray 7500E","Leonidas HPM System",
 "Lattice AI Platform","Maven Smart System","AIP Artificial Intelligence Platform","Cyber Operations Platform",
 "Ghost-X Autonomous Aircraft","Roadrunner-M Interceptor","Fury UCAV","Altius-600M","Heron Systems AI Dogfighter",
 "Quantum Systems Vector","Alta Ares Acrab","Sahara","Sonora","Gobi","Tekever AR5","Tekever AR3 StormShroud",
 "Type-X RCV","Trinity F90+","JUMP 20 VTOL UAS","Tytan TI-1 METIS","Helsing HX-2","Wing Loong III (翼龙-3)",
 "TB001 Twin-Tailed Scorpion","KUB-BLA Kamikaze UAV","Shahed-131","DG100 Autonomous USV","IDEFX Autonomous UUV",
 "Syracuse IV","SCAF / NGF","MGCS (Main Ground Combat System)","MUOS-5 Satellite","Milani / Michibiki","WGS-11 Satellite"
]);
const protectedMedia = p=>p.editorial||photos[p.name]||noProxy.has(p.name)||p.product_type==="airborne_radar"||p.product_type==="software";
function PhotoCredit({item}){
 const photo=photos[item.name];
 if(!photo)return null;
 return <span className="text-[11px] leading-4 text-slate-500 block mt-1 font-normal" onClick={e=>e.stopPropagation()}>
 <a className="underline" href={photo.source} target="_blank" rel="noopener noreferrer">{photo.credit}</a>
 {photo.license&&<> · <a className="underline" href={photo.license} target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a></>}</span>
}
function EquipmentVisual({item,compact=false}){
 const [failed,setFailed]=useState(false);
 const photo=photos[item.name];
 if(photo&&!failed)return <div className="absolute inset-0 bg-slate-100 flex flex-col items-center">
 <img src={photo.src} alt={photo.alt} referrerPolicy="no-referrer" className="w-full object-contain flex-1 min-h-0" onError={()=>setFailed(true)}/>
 {!compact&&<span className="text-[11px] font-medium py-1 bg-slate-900 w-full text-center text-white">{photo.label}</span>}
 </div>;
 if(compact)return <div className="bg-white rounded p-1"><ManufacturerLogo name={item.manufacturer} sizeClass="w-10 h-10" fallback={<Building2 size={26}/>}/></div>;
 return <><ProductMark item={{...item,role:item.role||item.product_type.replace(/_/g," ")}}/>
 {!item.editorial&&<span className="absolute inset-x-0 bottom-1 text-center text-[10px] text-slate-300">No confirmed photo available</span>}</>;
}

function ProductMark({item}){
 const Icon=CATEGORIES.find(c=>c.value===item.category)?.icon||Package;
 return <div className="absolute inset-0 flex flex-col items-center justify-center gap-3" style={{background:"radial-gradient(ellipse at top right,#195361,#122339 78%)"}}>
 <div className="bg-white rounded-xl flex items-center justify-center w-14 h-14 p-2"><ManufacturerLogo key={item.manufacturer} name={item.manufacturer} sizeClass="w-full h-full" fallback={<Icon className="w-7 h-7 text-slate-800"/>}/></div>
 <span className="text-xs font-medium text-teal-100 tracking-wide">{item.role}</span></div>
}

// Stable Wikimedia Commons image URLs for flagship products.
// Uses Special:FilePath redirects which survive file renames on Commons.
// These are checked as a final fallback when both the Wikipedia API and the DB URL fail.
const WKC = "https://commons.wikimedia.org/wiki/Special:FilePath/";
const STATIC_PRODUCT_IMAGES = {
  // Fighters
  "F-35 Lightning II":        WKC + "F-35A_CTOL_variant.jpg",
  "F-22 Raptor":              WKC + "F-22_Raptor_edit1_(cropped).jpg",
  "Rafale F4":                WKC + "Dassault_Rafale_C_(cropped).jpg",
  "Eurofighter Typhoon":      WKC + "Eurofighter_Typhoon_(Ala_11)_MG_3894_(15939726449).jpg",
  "Gripen E":                 WKC + "Saab_JAS_39E_Gripen.jpg",
  "KF-21 Boramae":            WKC + "KAI_KF-21_Boramae_first_flight.jpg",
  "F-15EX Eagle II":          WKC + "F-15EX_Eagle_II_in_flight.jpg",
  "F/A-18E/F Super Hornet":   WKC + "F-A-18E_Super_Hornet_breaking_the_sound_barrier_(July_7,_1999).jpg",
  "Su-57 Felon":              WKC + "Su-57_Felon.jpg",
  "J-20 Mighty Dragon":       WKC + "Chengdu_J-20_20170919.jpg",
  "HAL Tejas Mk2":            WKC + "HAL_Tejas_LCA.jpg",
  "B-21 Raider":              WKC + "B-21_Raider_first_flight.jpg",
  "B-2 Spirit":               WKC + "B-2_spirit_bombing.jpg",
  "A-10 Thunderbolt II":      WKC + "A-10_Thunderbolt_II_In-flight-2.jpg",
  "B-52H Stratofortress":     WKC + "B-52H_Stratofortress.jpg",
  "F-16 Block 70/72":         WKC + "F-16_June_2008.jpg",
  "F/A-18C Hornet":           WKC + "FA-18_Hornet_VFA-82.jpg",
  "F-14 Tomcat":              WKC + "F-14A_Tomcat_of_VF-1.jpg",
  "Mirage 2000-5":            WKC + "Mirage_2000C_Dijon_2012.jpg",
  "Tornado IDS":              WKC + "Tornado_GR4_of_31_Squadron_RAF.jpg",
  "MiG-29 Fulcrum":           WKC + "MiG-29_Fulcrum_(8476806338).jpg",
  // Bombers / ISR
  "SR-71 Blackbird":          WKC + "SR-71_Blackbird_831_over_snow.jpg",
  "Tu-160 Blackjack":         WKC + "Tu-160.jpg",
  // UAV
  "MQ-9 Reaper":              WKC + "MQ-9_Reaper_in_flight_(disheveled).jpg",
  "Harfang MALE":             WKC + "Harfang_uav.jpg",
  "Patroller MALE":           WKC + "Safran_Patroller_MALE_UAS.jpg",
  "Bayraktar TB2":            WKC + "Bayraktar_TB2_UAS.jpg",
  "RQ-4 Global Hawk":         WKC + "Global_Hawk.jpg",
  "MQ-4C Triton":             WKC + "MQ-4C_Triton.jpg",
  "XQ-58 Valkyrie":           WKC + "XQ-58A_Valkyrie_demonstrator_leading_two_F-22A_Raptors.jpg",
  "Bayraktar TB3":            WKC + "Bayraktar_TB3.jpg",
  // Helicopters
  "AH-64E Apache Guardian":   WKC + "AH-64D_Apache_Longbow.jpg",
  "UH-60M Black Hawk":        WKC + "Uh-60_blackhawk.jpg",
  "NH90":                     WKC + "NH90_TTH_1.jpg",
  "CH-47F Chinook":           WKC + "CH-47_Chinook.jpg",
  "V-22 Osprey":              WKC + "MV-22B_Osprey.jpg",
  "MH-60R Seahawk":           WKC + "MH-60R_Seahawk.jpg",
  "Tigre HAD":                WKC + "Tigre_HAP.jpg",
  "EC725 Caracal":            WKC + "H225M_Caracal_Malaysian_Air_Force.jpg",
  "AS 532 Cougar":            WKC + "AS_532_Cougar_FLIR.jpg",
  "SA 342 Gazelle":           WKC + "Eurocopter_Gazelle_of_the_French_Army.jpg",
  "AS 565 Panther":           WKC + "AS565_Panther_Samp_T.jpg",
  "AW101 Merlin HM2":         WKC + "Merlin_HM2_ZJ116_(9457988891).jpg",
  // Transport
  "A400M Atlas":              WKC + "A400M_Atlas_7.jpg",
  "C-17 Globemaster III":     WKC + "C-17_Globemaster_III.jpg",
  "C-130J Super Hercules":    WKC + "C-130J_Hercules.jpg",
  // Land - Tanks
  "M1A2 Abrams SEPv3":        WKC + "M1A2_Abrams.jpg",
  "Leopard 2A7+":             WKC + "Leopard_2A7_(Randers_2022).jpg",
  "K2 Black Panther":         WKC + "K2_Black_Panther.jpg",
  "Leclerc":                  WKC + "Leclerc_tank_HD.jpg",
  "Challenger 3":             WKC + "Challenger_2_Bovington.jpg",
  "T-14 Armata":              WKC + "T-14_Armata.jpg",
  "Merkava Mk 4M":            WKC + "Merkava_Mk._4M.jpg",
  "Altay Tank":               WKC + "Altay_tank.jpg",
  "Type 10 Hitomaru":         WKC + "Type_10_Tank.jpg",
  "Arjun Mk-1A":              WKC + "Arjun_Mk-1A.jpg",
  "VT-4 Tank":                WKC + "VT4.jpg",
  // Land - IFV / APC
  "VBCI":                     WKC + "VBCI_2010.jpg",
  "CV90 Mk IV":               WKC + "CV90.jpg",
  "Bradley M2A4":             WKC + "Bradley_IFV_Front.jpg",
  "Puma IFV":                 WKC + "Puma_Heer_2020_Koblenz.jpg",
  "Boxer MRAV":               WKC + "Boxer_MRAV.jpg",
  "Lynx KF41":                WKC + "Lynx_KF41.jpg",
  "Marder IFV":               WKC + "Marder_IFV_2.jpg",
  "K21 IFV":                  WKC + "K21_IFV.jpg",
  "Namer APC":                WKC + "Namer-APC.jpg",
  "VBMR Griffon":             WKC + "VBMR_Griffon.jpg",
  "Stryker ICVV":             WKC + "Stryker_2.jpg",
  "AMX-10RC":                 WKC + "AMX-10RC.jpg",
  "8x8 Eitan APC":            WKC + "Eitan_APC.jpg",
  // Land - Artillery / MLRS
  "K9 Thunder":               WKC + "K9_Thunder.jpg",
  "CAESAR":                   WKC + "CAESAR_155mm_wheeled_self-propelled_howitzer.jpg",
  "CAESAR NG (Next Gen)":     WKC + "CAESAR_155mm_wheeled_self-propelled_howitzer.jpg",
  "Jaguar EBRC":              WKC + "Jaguar_EBRC_Satory_2022.jpg",
  "Leopard 2 A8":             WKC + "Leopard_2A7_(Randers_2022).jpg",
  "Leclerc XLR":              WKC + "Leclerc_tank_HD.jpg",
  "MGCS (Main Ground Combat System)": WKC + "Leopard_2A5_der_Bundeswehr.jpg",
  "VBMR Serval (Light)":      WKC + "VBMR_Griffon_SCORPION.jpg",
  "KNDS EuroMain (Leopard 2 A7V)": WKC + "Leopard_2A7_(Randers_2022).jpg",
  "PzH 2000":                 WKC + "PzH_2000_(cropped).jpg",
  "HIMARS":                   WKC + "M142_HIMARS.jpg",
  "M270 MLRS":                WKC + "M270_MLRS.jpg",
  "ARCHER 155mm":             WKC + "Archer_artillery_system.jpg",
  "AS-90 Braveheart":         WKC + "AS-90_Braveheart.jpg",
  "M109A7 Paladin":           WKC + "M109A6_Paladin.jpg",
  "Zuzana 2":                 WKC + "Zuzana_2.jpg",
  // Missiles / SAM
  "Patriot PAC-3":            WKC + "MIM-104_Patriot.jpg",
  "S-400 Triumf":             WKC + "S-400_missile_system_2019.jpg",
  "Iron Dome":                WKC + "Iron_Dome_battery_near_Ashkelon.jpg",
  "THAAD":                    WKC + "THAAD_Battery.jpg",
  "NASAMS":                   WKC + "NASAMS.jpg",
  "David's Sling":            WKC + "David%27s_Sling_Defense_System.jpg",
  "Arrow 3":                  WKC + "Arrow_3_missile_system.jpg",
  "ASTER 30 SAMP/T":          WKC + "SAMP-T.jpg",
  "Javelin FGM-148":          WKC + "Javelin_missile_launched.jpg",
  "SCALP/Storm Shadow":       WKC + "Storm_Shadow_Missile_MOD_45155538.jpg",
  "Tomahawk Block V":         WKC + "Tomahawk_Block_IV_cruise_missile.jpg",
  "AGM-158 JASSM-ER":         WKC + "AGM-158_JASSM.jpg",
  "Meteor BVRAAM":            WKC + "Meteor_BVR_missile.jpg",
  "AIM-120D AMRAAM":          WKC + "AIM-120C-7_AMRAAM.jpg",
  "NSM Naval Strike Missile": WKC + "Naval_Strike_Missile.jpg",
  "Harpoon Block II":         WKC + "AGM-84_Harpoon.jpg",
  "BrahMos":                  WKC + "BrahMos_Aerospace.jpg",
  "Kinzhal":                  WKC + "Kh-47M2_Kinzhal.jpg",
  "Barak 8 LRSAM":            WKC + "Barak_8.jpg",
  "Spike NLOS":               WKC + "Spike_NLOS_missile.jpg",
  "Stinger FIM-92":           WKC + "FIM-92_Stinger.jpg",
  "Starstreak HVM":           WKC + "Starstreak_missile.jpg",
  "IRIS-T SLM":               WKC + "IRIS-T_SLM.jpg",
  "Switchblade 600":          WKC + "AeroVironment_Switchblade_600.jpg",
  "Switchblade 300":          WKC + "AeroVironment_Switchblade_300.jpg",
  "Taurus KEPD 350":          WKC + "Taurus_KEPD_350.jpg",
  "SPEAR 3":                  WKC + "SPEAR3.jpg",
  "Exocet MM40 Block 3":      WKC + "Exocet_MM40.jpg",
  "RIM-161 SM-3":             WKC + "RIM-161_SM-3.jpg",
  "SM-6 Standard Missile":    WKC + "SM-6.jpg",
  // Naval - Submarines
  "Virginia-class Submarine":    WKC + "USS_Virginia_(SSN_774)_underway.jpg",
  "Astute-class Submarine":      WKC + "HMS_Astute_at_HMNB_Clyde.jpg",
  "Suffren-class Submarine":     WKC + "Suffren_at_Cape_Brun_off_Toulon_on_26_July_2020.jpg",
  "Columbia-class Submarine":    WKC + "Columbia-class_submarine.jpg",
  "Dreadnought-class Submarine": WKC + "Dreadnought-class_submarine.jpg",
  "Le Triomphant-class":         WKC + "Le_Triomphant.jpg",
  "Borei-class Submarine":       WKC + "SSBN-Borei.jpg",
  "Yasen-class Submarine":       WKC + "Kazan_submarine.jpg",
  "Seawolf-class Submarine":     WKC + "USS_Connecticut.jpg",
  "Vanguard-class Submarine":    WKC + "HMS_Vanguard_(S28).jpg",
  "Type 212 Submarine":          WKC + "U212_type_submarine.jpg",
  "Soryu-class Submarine":       WKC + "JS_Soryu.jpg",
  "Scorpene-class Submarine":    WKC + "Scorpene_Submarine.jpg",
  "KSS-III Submarine":           WKC + "KSS-III_submarine.jpg",
  "Gotland-class Submarine":     WKC + "HSwMS_Gotland.jpg",
  "Taigei-class Submarine":      WKC + "JS_Taigei.jpg",
  // Naval - Surface
  "Arleigh Burke Flight III":    WKC + "USS_Arleigh_Burke_(DDG-51)_FRAMv1.jpg",
  "Zumwalt-class Destroyer":     WKC + "USS_Zumwalt_(DDG-1000).jpg",
  "Type 45 Daring-class":        WKC + "HMS_Diamond_(D34)_MOD_45147547.jpg",
  "Type 055 Destroyer":          WKC + "Type_055_destroyer.jpg",
  "Type 26 Frigate":             WKC + "HMS_Glasgow_(50733966826).jpg",
  "FREMM Frigate":               WKC + "FREMM_DA_Martinengo.jpg",
  "Constellation-class Frigate": WKC + "FFG-62.jpg",
  "Horizon-class Frigate":       WKC + "FS_Forbin_(D620).jpg",
  "Visby-class Corvette":        WKC + "HMS_Helsingborg_K31.jpg",
  "Sa'ar 6 Corvette":            WKC + "INS_Magen.jpg",
  "Gowind-class Corvette":       WKC + "Gowind2500.jpg",
  "Gerald R. Ford-class":        WKC + "USS_Gerald_R._Ford_(CVN-78).jpg",
  "Queen Elizabeth-class":       WKC + "HMS_Queen_Elizabeth_(R08)_(41426987832).jpg",
  "Charles de Gaulle":           WKC + "Charles_de_Gaulle_porte-avions.jpg",
  "Mistral-class LHD":           WKC + "Mistral_class_BPC.jpg",
  "INS Vikrant":                 WKC + "INS_Vikrant_(R11)_2022.jpg",
  // Radar / Sensors
  "AN/TPY-2":                    WKC + "AN-TPY-2_radar.jpg",
  "SPY-6 AMDR":                  WKC + "AN-SPY-6_radar.jpg",
  "TRML-4D":                     WKC + "TRML-4D.jpg",
  // Space
  "GPS III Satellite":           WKC + "GPS_Block_IIIA.jpg",
  "X-37B Space Plane":           WKC + "X-37B_OTV-5_landing.jpg",
  // UGV / Autonomous
  "THeMIS UGV":                  WKC + "THeMIS_UGV.jpg",
  "Vision 60 Q-UGV":             WKC + "Ghost_Robotics_Vision_60.jpg",
  // Misc
  "Trophy APS":                  WKC + "Trophy-APS-hatzerim-1.jpg",
  "JLTV":                        WKC + "Joint_Light_Tactical_Vehicle.jpg",
  // ── UAVs (recent additions) ──────────────────────────────────────────────
  "Bayraktar Akinci":            WKC + "Bayraktar_Ak%C4%B1nc%C4%B1_UCAV.jpg",
  "TAI ANKA-S":                  WKC + "TAI_Anka_UAV.jpg",
  "TAI Aksungur":                WKC + "TAI_Aksungur.jpg",
  "Elbit Hermes 450":            WKC + "Hermes_450.jpg",
  "Elbit Hermes 900":            WKC + "Hermes_900_at_the_Paris_Air_Show_2019.jpg",
  "IAI Heron 1 (Machatz-1)":    WKC + "IAI_Heron_1.jpg",
  "IAI Eitan (Heron 10)":        WKC + "IAI_Eitan.jpg",
  "Heron TP":                    WKC + "IAI_Eitan.jpg",
  "CH-4B Rainbow (Caihong-4B)": WKC + "CH-4_UAV.jpg",
  "Wing Loong II":               WKC + "Wing_Loong_II.jpg",
  "MQ-25 Stingray":              WKC + "MQ-25_Stingray.jpg",
  "RQ-170 Sentinel":             WKC + "RQ-170_Sentinel_at_Kandahar_Airfield.jpg",
  "Northrop Grumman MQ-8C Fire Scout": WKC + "MQ-8C_Fire_Scout.jpg",
  "Sukhoi S-70 Okhotnik-B":     WKC + "S-70_Okhotnik-B_UAV.jpg",
  "Shahed-136":                  WKC + "Shahed-136.jpg",
  "Shahed-131":                  WKC + "Shahed-131.jpg",
  "Shahed-129":                  WKC + "Shahed_129.jpg",
  "Mohajer-6":                   WKC + "Mohajer-6_drone.jpg",
  "Airbus Zephyr S":             WKC + "Airbus_Zephyr_S.jpg",
  "ZALA Lancet-3":               WKC + "Lancet_loitering_munition.jpg",
  "Orlan-10":                    WKC + "Orlan-10.jpg",
  "BZK-005 Chang Eagle":         WKC + "BZK-005.jpg",
  "Black Hornet 4 (PRS-IV)":    WKC + "Black_Hornet_Nano.jpg",
  "AeroVironment Switchblade 300": WKC + "AeroVironment_Switchblade_300.jpg",
  "AeroVironment Switchblade 600": WKC + "AeroVironment_Switchblade_600.jpg",
  "MQ-9B SeaGuardian":           WKC + "MQ-9_Reaper_in_flight_(disheveled).jpg",
  "MQ-9B SkyGuardian / Protector RG Mk.1": WKC + "MQ-9_Reaper_in_flight_(disheveled).jpg",
  "WB Group FlyEye":             WKC + "FlyEye_UAV.jpg",
  "WB Group Warmate":            WKC + "WB_Warmate.jpg",
  "Insitu ScanEagle":            WKC + "ScanEagle.jpg",
  "MQ-28A Ghost Bat":            WKC + "MQ-28_Ghost_Bat.jpg",
  "Orion MALE / UCAV":           WKC + "Kronshtadt_Orion.jpg",
  "Elbit Skylark 3":             WKC + "Elbit_Skylark_III.jpg",
  "Saab / UMS Skeldar V-200":    WKC + "Skeldar_V-200.jpg",
  // ── Missiles (recent additions) ─────────────────────────────────────────
  "9M723 Iskander-M":            WKC + "9K720_Iskander.jpg",
  "3M-54 Kalibr (Club)":         WKC + "Kalibr_cruise_missile.jpg",
  "3M22 Zircon (Tsirkon)":       WKC + "3M22_Zircon_missile.jpg",
  "Kh-101 / Kh-102":             WKC + "Kh-101_cruise_missile.jpg",
  "DF-17 Hypersonic Glide Vehicle": WKC + "DF-17_parade_2019.jpg",
  "UVision Hero-120":            WKC + "Hero-120_loitering_munition.jpg",
  // ── Land vehicles (recent additions) ────────────────────────────────────
  "T-15 Armata IFV":             WKC + "T-15_Armata.jpg",
  "Kurganets-25 IFV":            WKC + "Kurganets-25.jpg",
  "Type 99A MBT":                WKC + "ZTZ99A.jpg",
  "Type 15 Light Tank":          WKC + "Type_15_tank.jpg",
  "ZBD-04A IFV":                 WKC + "ZBD-04A.jpg",
  "Dingo II MRAP":               WKC + "ATF_Dingo_II.jpg",
  "Fennek (Spähpanzer)":         WKC + "Fennek.jpg",
  "Bushmaster PMV (Protected Mobility Vehicle)": WKC + "Bushmaster_PMV.jpg",
  "CENTAURO II B2 (VBC-120)":    WKC + "Centauro_B2.jpg",
  "VCC-80 Dardo IFV":            WKC + "VCC-80_Dardo.jpg",
  "BTR-82AM":                    WKC + "BTR-82A.jpg",
};

// Wikipedia article title overrides for products whose names differ from their article titles
const WIKI_TITLES = {
  "F-35 Lightning II": "Lockheed Martin F-35 Lightning II",
  "F-22 Raptor": "Lockheed Martin F-22 Raptor",
  "Rafale F4": "Dassault Rafale",
  "Eurofighter Typhoon": "Eurofighter Typhoon",
  "Gripen E": "Saab JAS 39 Gripen",
  "KF-21 Boramae": "KAI KF-21 Boramae",
  "Patriot PAC-3": "MIM-104 Patriot",
  "S-400 Triumf": "S-400 missile system",
  "Iron Dome": "Iron Dome",
  "THAAD": "Terminal High Altitude Area Defense",
  "Virginia-class Submarine": "Virginia-class submarine",
  "Astute-class Submarine": "Astute-class submarine",
  "Suffren-class Submarine": "Suffren-class submarine",
  "M1A2 Abrams SEPv3": "M1 Abrams",
  "Leopard 2A7+": "Leopard 2",
  "K2 Black Panther": "K2 Black Panther",
  "Leclerc": "AMX-56 Leclerc",
  "MQ-9 Reaper": "General Atomics MQ-9 Reaper",
  "Harfang MALE": "EADS Harfang",
  "Patroller MALE": "Safran Patroller",
  "EC725 Caracal": "H225M Caracal",
  "SA 342 Gazelle": "Aérospatiale Gazelle",
  "AS 532 Cougar": "Aérospatiale SA 332 Super Puma",
  "Bayraktar TB2": "Bayraktar TB2",
  "K9 Thunder": "K9 Thunder",
  "CAESAR": "CAESAR howitzer",
  "PzH 2000": "Panzerhaubitze 2000",
  "Type 26 Frigate": "Type 26 frigate",
  "FREMM Frigate": "FREMM multipurpose frigate",
  "F-15EX Eagle II": "McDonnell Douglas F-15 Eagle",
  "F/A-18E/F Super Hornet": "Boeing F/A-18E/F Super Hornet",
  "Su-57 Felon": "Sukhoi Su-57",
  "J-20 Mighty Dragon": "Chengdu J-20",
  "HAL Tejas Mk2": "HAL Tejas",
  "B-21 Raider": "Northrop Grumman B-21 Raider",
  "B-2 Spirit": "Northrop Grumman B-2 Spirit",
  "A-10 Thunderbolt II": "Fairchild Republic A-10 Thunderbolt II",
  "AH-64E Apache Guardian": "Boeing AH-64 Apache",
  "UH-60M Black Hawk": "Sikorsky UH-60 Black Hawk",
  "NH90": "NHIndustries NH90",
  "Tigre HAD": "Eurocopter Tiger",
  "CH-47F Chinook": "Boeing CH-47 Chinook",
  "V-22 Osprey": "Bell Boeing V-22 Osprey",
  "C-17 Globemaster III": "Boeing C-17 Globemaster III",
  "A400M Atlas": "Airbus A400M Atlas",
  "KC-46 Pegasus": "Boeing KC-46 Pegasus",
  "MQ-4C Triton": "Northrop Grumman MQ-4C Triton",
  "RQ-4 Global Hawk": "Northrop Grumman RQ-4 Global Hawk",
  "XQ-58 Valkyrie": "Kratos XQ-58 Valkyrie",
  "Bayraktar TB3": "Bayraktar TB3",
  "Switchblade 600": "AeroVironment Switchblade",
  "Tomahawk Block V": "Tomahawk (missile)",
  "SCALP/Storm Shadow": "Storm Shadow",
  "AGM-158 JASSM-ER": "AGM-158 JASSM",
  "Meteor BVRAAM": "MBDA Meteor",
  "AIM-120D AMRAAM": "AIM-120 AMRAAM",
  "Hellfire AGM-114R": "AGM-114 Hellfire",
  "Javelin FGM-148": "FGM-148 Javelin",
  "NSM Naval Strike Missile": "Naval Strike Missile",
  "Harpoon Block II": "AGM-84 Harpoon",
  "ASTER 30 SAMP/T": "Aster 30",
  "David's Sling": "David's Sling",
  "AGM-183A ARRW": "AGM-183 ARRW",
  "Kinzhal": "Kh-47M2 Kinzhal",
  "Arleigh Burke Flight III": "Arleigh Burke-class destroyer",
  "Type 45 Daring-class": "Type 45 destroyer",
  "Horizon-class Frigate": "Horizon-class frigate",
  "Mistral-class LHD": "Mistral-class amphibious assault ship",
  "Gerald R. Ford-class": "Gerald R. Ford-class aircraft carrier",
  "Queen Elizabeth-class": "Queen Elizabeth-class aircraft carrier",
  "Charles de Gaulle": "French aircraft carrier Charles de Gaulle",
  "Columbia-class Submarine": "Columbia-class submarine",
  "Dreadnought-class Submarine": "Dreadnought-class submarine",
  "Le Triomphant-class": "Le Triomphant-class submarine",
  "Challenger 3": "Challenger 2",
  "T-14 Armata": "T-14 Armata",
  "Merkava Mk 4M": "Merkava",
  "VBCI": "VBCI",
  "CV90 Mk IV": "CV90",
  "Puma IFV": "Puma (IFV)",
  "Boxer MRAV": "Boxer (armoured fighting vehicle)",
  "Stryker ICVV": "Stryker",
  "M270 MLRS": "M270 Multiple Launch Rocket System",
  "HIMARS": "M142 HIMARS",
  "ARCHER 155mm": "Archer artillery system",
  "GPS III Satellite": "GPS Block III",
  "SBIRS GEO": "Space Based Infrared System",
  "X-37B Space Plane": "Boeing X-37",
  "AN/ALQ-99 Jammer": "EA-18G Growler",
  "F-16 Block 70/72": "General Dynamics F-16 Fighting Falcon",
  "E-7A Wedgetail": "Boeing E-7",
  "P-8A Poseidon": "Boeing P-8 Poseidon",
  "E-2D Advanced Hawkeye": "Northrop Grumman E-2 Hawkeye",
  "KC-135 Stratotanker": "Boeing KC-135 Stratotanker",
  "MQ-1C Gray Eagle": "General Atomics MQ-1C Gray Eagle",
  "Namer APC": "Namer",
  "Bradley M2A4": "M2 Bradley",
  "Zumwalt-class Destroyer": "Zumwalt-class destroyer",
  "Starstreak HVM": "Starstreak",
  "BrahMos": "BrahMos",
  "SM-6 Standard Missile": "RIM-174 Standard ERAM",
  "Arjun Mk-1A": "Arjun (tank)",
  "Su-35S Flanker-E": "Sukhoi Su-35",
  "Tornado IDS": "Panavia Tornado",
  "AV-8B Harrier II": "McDonnell Douglas AV-8B Harrier II",
  "Heron TP": "IAI Heron",
  "Wing Loong II": "CAIG Wing Loong II",
  "AC-130J Ghostrider": "Lockheed AC-130",
  "Taurus KEPD 350": "Taurus (missile)",
  "IRIS-T SLM": "IRIS-T",
  "Arrow 3": "Arrow 3",
  "Barak 8 LRSAM": "Barak 8",
  "RIM-161 SM-3": "RIM-161 Standard Missile 3",
  "Type 055 Destroyer": "Type 055 destroyer",
  "INS Vikrant": "INS Vikrant (2013)",
  "K21 IFV": "K21 infantry fighting vehicle",
  "JLTV": "Joint Light Tactical Vehicle",
  "M109A7 Paladin": "M109 howitzer",
  "AS-90 Braveheart": "AS-90",
  "SPY-6 AMDR": "AN/SPY-6",
  "AN/TPY-2": "AN/TPY-2",
  "EA-18G Growler": "Boeing EA-18G Growler",
  "RC-135V/W Rivet Joint": "Boeing RC-135",
  "Exocet MM40 Block 3": "Exocet",
  "RBS-15 Mk4": "RBS-15",
  "Visby-class Corvette": "Visby-class corvette",
  "Type 212 Submarine": "Type 212 submarine",
  "Soryu-class Submarine": "Sōryū-class submarine",
  "AGM-88G AARGM-ER": "AGM-88 HARM",
  "Seawolf-class Submarine": "Seawolf-class submarine",
  "Vanguard-class Submarine": "Vanguard-class submarine",
  "Taigei-class Submarine": "Taigei-class submarine",
  "Gotland-class Submarine": "Gotland-class submarine",
  "Isaac Peral-class Submarine": "Isaac Peral-class submarine",
  "KSS-III Submarine": "KSS-III submarine",
  "Borei-class Submarine": "Borei-class submarine",
  "Yasen-class Submarine": "Yasen-class submarine",
  "DG100 Autonomous USV": "Unmanned surface vehicle",
  "IDEFX Autonomous UUV": "Autonomous underwater vehicle",
  "Marder IFV": "Marder (IFV)",
  "AMX-10RC": "AMX-10 RC",
  "Altay Tank": "Altay (tank)",
  "Sa'ar 6 Corvette": "Sa'ar 6-class corvette",
  "Gowind-class Corvette": "Gowind-class corvette",
  "Constellation-class Frigate": "Constellation-class frigate",
  "MEKO A-200": "MEKO",
  "Independence-class LCS": "Independence-class littoral combat ship",
  "NASAMS": "NASAMS",
  "Mistral MANPADS": "Mistral (missile)",
  "Stinger FIM-92": "FIM-92 Stinger",
  "Spike NLOS": "Spike (missile)",
  "Spike ER2": "Spike (missile)",
  // Iconic / newly added
  "B-52H Stratofortress": "Boeing B-52 Stratofortress",
  "SR-71 Blackbird": "Lockheed SR-71 Blackbird",
  "F-117 Nighthawk": "Lockheed F-117 Nighthawk",
  "F-14 Tomcat": "Grumman F-14 Tomcat",
  "E-3 Sentry AWACS": "Boeing E-3 Sentry",
  "C-130J Super Hercules": "Lockheed C-130 Hercules",
  "Tu-160 Blackjack": "Tupolev Tu-160",
  "MiG-29 Fulcrum": "Mikoyan MiG-29",
  "Mirage 2000-5": "Dassault Mirage 2000",
  "MH-60R Seahawk": "Sikorsky SH-60 Seahawk",
  "AW101 Merlin HM2": "AgustaWestland AW101",
  "MQ-28A Ghost Bat": "Boeing MQ-28 Ghost Bat",
  "F/A-18C Hornet": "McDonnell Douglas F/A-18 Hornet",
  "Dassault nEUROn UCAV": "Dassault nEUROn",
  // Extended product catalog
  "Bayraktar Kizilelma": "Baykar Kızılelma",
  "Shahed-136": "Shahed-136",
  "HAROP": "IAI Harop",
  "MICA NG": "MICA (missile)",
  "Brimstone 3": "Brimstone (missile)",
  "CAMM-ER": "CAMM (missile)",
  "Type 10 Hitomaru": "Type 10 tank",
  "VBMR Griffon": "Griffon (vehicle)",
  "LRU (Lance-Roquettes Unitaire)": "M270 Multiple Launch Rocket System",
  "Syracuse IV": "Syracuse (satellite)",
  "Helios 2": "Hélios 2",
  "SATCOM Terminal AN/TSC-156": "Wideband Global SATCOM",
  "Cyber Operations Platform": "Cyberattack",
  "SPECTRA EW Suite": "SPECTRA (avionics)",
  "AN/TPS-80 G/ATOR": "AN/TPS-80",
  "Trophy APS": "Trophy (countermeasure)",
  "Iron Fist APS": "Iron Fist (countermeasure)",
  "Piranha V": "Piranha (armored personnel carrier)",
  "Pandur II": "Pandur II",
  "VT-4 Tank": "VT-4",
  "Scorpene-class Submarine": "Scorpène-class submarine",
  "LRASM AGM-158C": "Long Range Anti-Ship Missile",
  "VL-MICA": "MICA (missile)",
  "Akash-NG": "Akash (missile)",
  "SPYDER-MR": "SPYDER (missile)",
  "Eurodrone MALE": "Eurodrone",
  "PrSM Precision Strike Missile": "Precision Strike Missile",
  "Sea Venom": "Sea Venom (missile)",
  "HNLMS De Ruyter-class": "De Zeven Provinciën-class frigate",
  "Type 31 Frigate": "Type 31 frigate",
  "F126 Frigate": "F126 frigate",
  "Zuzana 2": "Zuzana howitzer",
  "Lynx KF41": "Lynx (IFV)",
  "8x8 Eitan APC": "Eitan (APC)",
  "WGS-11 Satellite": "Wideband Global SATCOM",
  "Pleiades Neo": "Pléiades Neo",
  "AN/APG-81 AESA Radar": "AN/APG-81",
  "CAESAR NG (Next Gen)": "CAESAR howitzer",
  "NGAD (Next Gen Air Dominance)": "Next Generation Air Dominance",
  "F-16 Viper (F-16V)": "General Dynamics F-16 Fighting Falcon",
  "Tempest / GCAP": "BAE Systems Tempest",
  "SCAF / NGF": "Future Combat Air System",
  "AGM-158B JASSM-ER": "AGM-158 JASSM",
  "PrSM (Precision Strike Missile)": "Precision Strike Missile",
  "ATACMS Block IVA": "MGM-140 ATACMS",
  "Storm Shadow / SCALP EG": "Storm Shadow",
  "Meteor BVR Missile": "MBDA Meteor",
  "SPEAR 3": "MBDA SPEAR",
  "NSM (Naval Strike Missile)": "Naval Strike Missile",
  "Exocet MM40 Block 3C": "Exocet",
  "LRASM": "Long Range Anti-Ship Missile",
  "Gowind Corvette": "Gowind-class corvette",
  "Type 23 Frigate": "Type 23 frigate",
  "CSO Optical Satellite": "Composante Spatiale Optique",
  "MUOS-5 Satellite": "Mobile User Objective System",
  "Milani / Michibiki": "Michibiki",
  "Falcon Shield C-UAS": "Counter-drone technology",
  "Lynx QC (Quick Command)": "Lynx (IFV)",
  "AMV35 IFV": "AMV (armored vehicle)",
  "Oerlikon Skyshield": "Skyshield",
  "Mistral SHORAD": "Mistral SHORAD",
  "Sea Fire 500": "Sea Fire (radar)",
  "RBE2-AA AESA": "RBE2",
  "KRONOS Grand Naval": "EMPAR",
  "TRML-4D": "TRML-4D",
  "ELM-2084 MMR": "ELM-2084",
  "SMART-L MM/N": "SMART-L",
  "AN/APG-83 SABR": "AN/APG-83",
  "SeaSpray 7500E": "Seaspray (radar)",
  "Watchkeeper WK450": "Watchkeeper WK450",
  "Crotale NG": "Crotale NG",
  "VL MICA": "MICA (missile)",
  "Bushmaster M242": "M242 Bushmaster",
  "Harpoon Block II+ER": "AGM-84 Harpoon",
  "Javelin FGM-148F": "FGM-148 Javelin",
  // Do not infer the appearance of an unmanned system from another platform.
  "Lattice AI Platform": "Anduril Industries",
  "Sentry Tower": "Anduril Industries",
  "V-BAT VTOL Drone": "Martin UAV V-Bat",
  "Vision 60 Q-UGV": "Ghost Robotics",
  "Leonidas HPM System": "Counter-electronics High Power Microwave Advanced Missile Project",
  "Maven Smart System": "Project Maven",
  "AIP Artificial Intelligence Platform": "Joint All-Domain Command and Control",
  "Switchblade 300": "AeroVironment Switchblade",
  "Puma AE UAS": "AeroVironment Puma",
  "JUMP 20 VTOL UAS": "AeroVironment",
  "Trinity F90+": "Quantum-Systems",
  "Vector UAV": "Quantum-Systems",
  "DG100 Autonomous USV": "Sea Hunter (ship)",
  "IDEFX Autonomous UUV": "Boeing Orca (autonomous underwater vehicle)",
  "Harmattan Combat Drone": "ScanEagle",
  "Harmattan Layered Air Defense": "Sky Sabre",
  "Harmattan EW Suite": "EC-130H Compass Call",
  "Harmattan C2 Platform": "Blue Force Tracking",
  "THeMIS UGV": "THeMIS",
  "Type-X RCV": "Milrem Robotics",
  // ── UAVs added in recent sessions ───────────────────────────────────────
  "Bayraktar Akinci": "Baykar Bayraktar Akıncı",
  "TAI ANKA-S": "TAI Anka",
  "TAI Aksungur": "TAI Aksungur",
  "TAI Anka-III": "TAI Anka",
  "Elbit Hermes 450": "Elbit Hermes 450",
  "Elbit Hermes 900": "Elbit Hermes 900",
  "IAI Heron 1 (Machatz-1)": "IAI Heron",
  "IAI Eitan (Heron 10)": "IAI Eitan",
  "CH-4B Rainbow (Caihong-4B)": "CASC Rainbow",
  "CH-5 Rainbow (Caihong-5)": "CASC Rainbow",
  "Wing Loong III (翼龙-3)": "CAIG Wing Loong II",
  "TB001 Twin-Tailed Scorpion": "CAIG Wing Loong II",
  "GJ-11 'Sharp Sword'": "Hongdu GJ-11",
  "MQ-25 Stingray": "Boeing MQ-25 Stingray",
  "RQ-170 Sentinel": "Lockheed Martin RQ-170 Sentinel",
  "Northrop Grumman MQ-8C Fire Scout": "Northrop Grumman MQ-8C Fire Scout",
  "Sukhoi S-70 Okhotnik-B": "Sukhoi S-70 Okhotnik-B",
  "Kronshtadt Altius-RU": "Sokol Altius",
  "Orion MALE / UCAV": "Kronshtadt Orion",
  "Shahed-131": "HESA Shahed 136",
  "Shahed-129": "Shahed 129",
  "Mohajer-6": "Qods Mohajer-6",
  "Airbus Zephyr S": "Airbus Zephyr",
  "Leonardo Falco EVO": "Selex ES Falco",
  "ZALA Lancet-3": "ZALA Lancet",
  "Orlan-10": "Orlan-10",
  "KUB-BLA Kamikaze UAV": "ZALA Lancet",
  "BZK-005 Chang Eagle": "Harbin BZK-005",
  "Black Hornet 4 (PRS-IV)": "Teledyne FLIR Black Hornet Nano",
  "AeroVironment Switchblade 300": "AeroVironment Switchblade",
  "AeroVironment Switchblade 600": "AeroVironment Switchblade",
  "MQ-9B SkyGuardian / Protector RG Mk.1": "General Atomics MQ-9 Reaper",
  "MQ-9B SeaGuardian": "General Atomics MQ-9 Reaper",
  "Airbus SIRTAP": "Airbus SIRTAP",
  "Tekever AR5": "Tekever",
  "Tekever StormShroud": "Tekever",
  "WB Group FlyEye": "WB Electronics FlyEye",
  "WB Group Warmate": "WB Electronics Warmate",
  "Insitu ScanEagle": "Insitu ScanEagle",
  "DRDO TAPAS BH-201 (Rustom-2)": "TAPAS-BH201",
  "HAL CATS Warrior": "Combat Air Teaming System",
  "Saab / UMS Skeldar V-200": "Skeldar V-200",
  "Aeronautics Orbiter 4": "Orbiter (UAV)",
  "Elbit Skylark 3": "Elbit Skylark",
  "Eurodrone (MALE RPAS)": "Eurodrone",
  "Malloy T-150": "Malloy Aeronautics",
  "KAI KUS-FS Tactical UAV": "Korea Aerospace Industries",
  "Nordic Unmanned Staaker BG-200": "Nordic Unmanned",
  // ── Missiles added in recent sessions ────────────────────────────────────
  "9M723 Iskander-M": "9K720 Iskander",
  "3M-54 Kalibr (Club)": "Kalibr (missile family)",
  "3M22 Zircon (Tsirkon)": "3M22 Zircon",
  "Kh-101 / Kh-102": "Kh-101",
  "DF-17 Hypersonic Glide Vehicle": "DF-17",
  "DF-21D Anti-Ship Ballistic Missile": "DF-21",
  "PL-15 Air-to-Air Missile": "PL-15",
  "YJ-12B Anti-Ship Missile": "YJ-12",
  "Sea Ceptor (CAMM)": "CAMM (missile family)",
  "S-350E Vityaz SAM": "S-350 Vityaz",
  "HJ-12 Anti-Tank Missile": "HJ-12",
  "Type 12 Surface-to-Ship Missile": "Type 12 surface-to-ship missile",
  "UVision Hero-120": "UVision Air",
  // ── Land vehicles added in recent sessions ────────────────────────────────
  "BMP-3M Upgrade": "BMP-3",
  "BTR-82AM": "BTR-80",
  "T-15 Armata IFV": "T-15 Armata",
  "Kurganets-25 IFV": "Kurganets-25",
  "Type 99A MBT": "Type 99 tank",
  "Type 15 Light Tank": "Type 15 tank",
  "ZBD-04A IFV": "ZBD-04",
  "Dingo II MRAP": "ATF Dingo",
  "Fennek (Spähpanzer)": "Fennek",
  "Bushmaster PMV (Protected Mobility Vehicle)": "Bushmaster Protected Mobility Vehicle",
  "CENTAURO II B2 (VBC-120)": "Centauro (tank destroyer)",
  "VCC-80 Dardo IFV": "Dardo (infantry fighting vehicle)",
  // ── Corrected image mappings ─────────────────────────────────────────────
  // These products previously showed the illustrated placeholder because their
  // name (or old mapping) matched no English Wikipedia article with a lead image.
  // Each title below was verified to return a real photo via the pageimages API.
  // (Duplicate keys are intentional here — JS keeps the last value, so these win.)
  "E-7A Wedgetail": "Boeing E-7 Wedgetail",
  "Piranha V": "Mowag Piranha",
  "SPYDER-MR": "SPYDER",
  "Pleiades Neo": "Pléiades (satellite)",
  "Tempest / GCAP": "Global Combat Air Programme",
  "Isaac Peral-class Submarine": "S-80 Plus-class submarine",
  "AMV35 IFV": "Patria AMV",
  "Mistral SHORAD": "Mistral (missile)",
  "ELM-2084 MMR": "EL/M-2084",
  "Puma AE UAS": "AeroVironment RQ-20 Puma",
  "VBL (Véhicule Blindé Léger)": "Panhard VBL",
  "PVP (Petit Véhicule Protégé)": "Panhard PVP",
  "Z-10 Fierce Thunderbolt": "CAIC Z-10",
  "Z-20 Medium Transport": "Harbin Z-20",
  "Surion KUH-1": "KAI KUH-1 Surion",
  "Luna NG Tactical UAS": "EMT Luna X-2000",
  "Rubis-class SSN": "Rubis-class submarine",
  "Trafalgar-class SSN": "Trafalgar-class submarine",
  "Challenger 2 / 2 LEP MBT": "Challenger 2",
  "F-2 Viper Zero": "Mitsubishi F-2",
  "Oyashio-class SSK": "Oyashio-class submarine",
  "Type 90 MBT": "Type 90 tank",
  "Jangbogo-I (Type 209/1200) SSK": "Chang Bogo-class submarine",
  "Jangbogo-II (Type 214) SSK": "Son Won-il-class submarine",
  "Su-27S / Su-30SM Flanker": "Sukhoi Su-30SM",
  "Su-25SM Frogfoot": "Sukhoi Su-25",
  "Su-34M Fullback": "Sukhoi Su-34",
  "MiG-31BM Foxhound": "Mikoyan MiG-31",
  "T-72B3 / T-72B3M MBT": "T-72",
  "T-80BVM / T-80U MBT": "T-80",
  "T-90A / T-90M Proryv MBT": "T-90",
  "Kilo / Improved Kilo SSK": "Kilo-class submarine",
  "Varshavyanka SSK (Pr.636.3)": "Kilo-class submarine",
  "Delta IV SSBN (Pr.667BDRM)": "Delta-class submarine",
  "Akula SSN (Pr.971)": "Akula-class submarine",
  "Oscar II SSGN (Pr.949A)": "Oscar-class submarine",
  "J-10C Firebird": "Chengdu J-10",
  "J-11/J-11B Flanker-L": "Shenyang J-11",
  "J-16 Strike Flanker": "Shenyang J-16",
  "H-6K/N Badger": "Xian H-6",
  "Type 039/A/B Yuan-class SSK": "Type 039A submarine",
  "Bayraktar Kizilelma": "Bayraktar Kızılelma",
  "Syracuse IV": "Communications satellite",
  "DG100 Autonomous USV": "Unmanned surface vehicle",
  "IDEFX Autonomous UUV": "Autonomous underwater vehicle",
};

// Builds a Wikipedia (EN) source link for a product. Reuses the WIKI_TITLES
// override map (product name → exact article title) that already drives the
// product photos, falling back to the product name itself. Wikipedia is used
// here as an INTERMEDIATE, openly-verifiable reference — the encyclopaedia
// itself cites primary sources (manufacturer specs, Jane's, government docs)
// at the bottom of each article, which is where a reader should ultimately go.
function wikipediaSourceUrl(name) {
  if (!name) return null;
  const title = (WIKI_TITLES[name] || name).replace(/ /g, "_");
  return `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`;
}

// YouTube presentation video IDs — verified directly from official manufacturer websites
// Format: product name (must match seed data exactly) → YouTube video ID
const YOUTUBE_VIDEOS = {
  "F-35 Lightning II":     "9GLxUGQwYbk", // lockheedmartin.com – F-35 Capabilities: Stealth
  "F-22 Raptor":           "fnmMebmEHaw", // lockheedmartin.com – Designed to Dominate
  "B-21 Raider":           "chJlJgrvfBY", // northropgrumman.com – B-21 Raider Unveiling (Dec 2022)
  "B-2 Spirit":            "ORyn0Zm3oeM", // northropgrumman.com – The B-2 at 30
  "RQ-4 Global Hawk":      "mprYM6eTwoc", // northropgrumman.com – Global Hawk first mission
  "E-2D Advanced Hawkeye": "u9LmpUS6-pE", // northropgrumman.com – FLOW: E-2D Enhancement
};


function ManufacturerLogo({ name, sizeClass = "w-5 h-5", fallback }) {
  const domain=briefs.find(b=>b.manufacturer===name)?.source_url.split("/")[2].replace(/^(www|support|lp)\./,"");
  const urls = [...getLogoUrls(name),...(domain?["https://www.google.com/s2/favicons?sz=128&domain="+domain]:[])];
  const [urlIndex, setUrlIndex] = useState(0);
  if (!urls.length || urlIndex >= urls.length) return fallback ?? null;
  return (
    <img
      src={urls[urlIndex]}
      alt=""
      className={`${sizeClass} rounded object-contain shrink-0`}
      onError={() => setUrlIndex((i) => i + 1)}
    />
  );
}

export default function Products() {
  const navigate = useNavigate();
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [usage,setUsage]=useState("");
  const [sourced,setSourced]=useState(false);
  const [unavailable,setUnavailable]=useState(false);
  const manufacturers=[...new Set(products.flatMap(p=>[p.manufacturer,p.company]).filter(Boolean).concat(new URLSearchParams(location.search).get("manufacturer")||[]).filter(n=>n!=="all"))].sort((a,b)=>a.localeCompare(b));
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedManufacturer, setSelectedManufacturer] = useState(() => {
    const params = new URLSearchParams(location.search);
    return params.get("manufacturer") || "all";
  });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [flagshipOpen, setFlagshipOpen] = useState(false);
  const [flagshipEntry, setFlagshipEntry] = useState(null); // { product, detail }
  const [playingVideo, setPlayingVideo] = useState(false);
  const [profileName, setProfileName] = useState(null);
  const [selectedSubType, setSelectedSubType] = useState("all");
  const [compareMode, setCompareMode] = useState(false);
  const [selectedForCompare, setSelectedForCompare] = useState([]);
  const [showComparison, setShowComparison]= useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 24;

  // YouTube video availability: track which product names have a broken/deleted video
  const [brokenVideos, setBrokenVideos] = useState(new Set());

  // Wikipedia image cache: fetched client-side for every product on load
  const [wikiImages, setWikiImages] = useState({});     // productId → url
  const [primaryErr, setPrimaryErr] = useState({});     // productId → true when DB url failed
  const [wikiErr, setWikiErr] = useState({});           // productId → true when wiki url failed
  const [staticErr, setStaticErr] = useState({});       // productId → true when static fallback url failed
  const fetchedIds = useRef(new Set());

  const fetchWikiImage = useCallback(async (productId, productName) => {
    if (fetchedIds.current.has(productId)) return;
    fetchedIds.current.add(productId);
    const title = (WIKI_TITLES[productName] || productName).replace(/ /g, '_');

    // Primary: MediaWiki pageimages API — returns pre-generated thumbs at the exact size requested.
    // More reliable than the REST summary API which can return full-res URLs or sizes Wikimedia
    // hasn't pre-generated (causing 404s on the <img> element).
    try {
      const r = await fetch(
        `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=pageimages&format=json&pithumbsize=400&origin=*`
      );
      if (r.ok) {
        const d = await r.json();
        const pages = d.query?.pages;
        const src = pages && Object.values(pages)[0]?.thumbnail?.source;
        if (src) {
          setWikiImages(prev => ({ ...prev, [productId]: src }));
          return;
        }
      }
    } catch (e) {
      console.warn('[Products] Wikipedia pageimages fetch failed for', productName, e?.message);
    }

    // Fallback: REST summary API — use the thumbnail URL as-is (it's a pre-generated size)
    try {
      const r = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`
      );
      if (r.ok) {
        const d = await r.json();
        const src = d.thumbnail?.source || d.originalimage?.source;
        if (src) setWikiImages(prev => ({ ...prev, [productId]: src }));
      }
    } catch (e) {
      console.warn('[Products] Wikipedia REST fetch failed for', productName, e?.message);
    }
  }, []);

  // Pre-fetch Wikipedia images, staggered in batches to avoid rate-limiting
  // the Wikipedia REST API when the full catalog (140+ products) is visible.
  useEffect(() => {
    const BATCH_SIZE = 8;
    const BATCH_DELAY_MS = 250;
    const timeouts = [];
    filteredProducts.slice((currentPage-1)*ITEMS_PER_PAGE,currentPage*ITEMS_PER_PAGE).forEach((p, i) => {
      if(protectedMedia(p))return;
      const delay = Math.floor(i / BATCH_SIZE) * BATCH_DELAY_MS;
      if (delay === 0) {
        fetchWikiImage(p.id, p.name);
      } else {
        timeouts.push(setTimeout(() => fetchWikiImage(p.id, p.name), delay));
      }
    });
    return () => timeouts.forEach(clearTimeout);
  }, [filteredProducts, fetchWikiImage,currentPage]);


  // Convert a raw Wikimedia upload URL to its thumb variant (more reliably served).
  // e.g. .../commons/a/ab/file.jpg  →  .../commons/thumb/a/ab/file.jpg/400px-file.jpg
  const toWikiThumb = (url) => {
    if (!url) return null;
    if (url.includes('/thumb/')) return url;
    const m = url.match(/\/commons\/([a-f0-9]\/[a-f0-9]{2})\/(.+?)(\?.*)?$/i);
    if (!m) return url;
    return `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/400px-${m[2]}`;
  };

  // Choose which image URL to show for a product.
  // Priority: 1) Wikipedia API thumbnail  2) DB url  3) STATIC_PRODUCT_IMAGES (Special:FilePath, most stable)
  // Returns null only when all three sources have failed (triggers the illustrated placeholder).
  const resolveImgSrc = (productId, dbUrl, productName) => {
    if(photos[productName])return photos[productName].src;
    if(noProxy.has(productName))return null;
    const wikiSrc = wikiImages[productId];
    if (wikiSrc && !wikiErr[productId]) return wikiSrc;
    if (dbUrl && !primaryErr[productId] && !(/ScanEagle|Watchkeeper_WK450|XQ-58A_Valkyrie|Dassault_Rafale_C|AN-TPS-80_CTOR|EA-18G_Growler/i.test(dbUrl)&&!/ScanEagle|Watchkeeper|XQ-58|Rafale F4|AN\/TPS-80|EA-18G/i.test(productName))) return dbUrl;
    const staticSrc = STATIC_PRODUCT_IMAGES[productName];
    if (staticSrc && !staticErr[productId]) return staticSrc;
    return null;
  };

  const handleImgError = (ev, productId, imgSrc) => {
    ev.target.style.display = 'none';
    if (imgSrc === wikiImages[productId]) {
      setWikiErr(prev => ({ ...prev, [productId]: true }));
    } else if (Object.values(STATIC_PRODUCT_IMAGES).includes(imgSrc)) {
      setStaticErr(prev => ({ ...prev, [productId]: true }));
    } else {
      setPrimaryErr(prev => ({ ...prev, [productId]: true }));
    }
  };

  const goToCompanyProfile = (e, manufacturer) => {
    e.stopPropagation();
    const brand=canonical(manufacturer);
    if(briefs.some(b=>b.manufacturer===brand)){navigate("/private-players?company="+encodeURIComponent(brand));return}
    setProfileName(manufacturer);
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get(`${API}/products`);
        setProducts(catalogue(response.data));
      } catch (error) {
        setUnavailable(true);setProducts(catalogue([]));
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  useEffect(()=>{
    const item=new URLSearchParams(location.search).get("item");
    if(item&&products.length){
      const match=products.find(p=>p.name===item);
      if(match)setSelectedProduct(match);
    }
  },[location.search,products]);
  const dismiss=()=>{setSelectedProduct(null);if(new URLSearchParams(location.search).has("item"))navigate("/products",{replace:true})};
  // Reset inline video player when a different product is opened
  useEffect(() => {
    setPlayingVideo(false);
  }, [selectedProduct]);

  useEffect(() => {
    let filtered = sourced?products.filter(p=>p.summary):products;

    if(usage)filtered=filtered.filter(p=>usageOf(p)===usage);
    if (selectedCategory !== "all") {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }

    const subtypes = CATEGORY_SUBTYPES[selectedCategory];
    if (subtypes && selectedSubType !== "all") {
      const sub = subtypes.find(s => s.value === selectedSubType);
      if (sub?.types) {
        filtered = filtered.filter(p => sub.types.includes(p.product_type));
      }
    }

    if (selectedManufacturer !== "all") {
      filtered = filtered.filter(p => matches(p,selectedManufacturer));
    }

    if (searchTerm) {
      const clean=x=>x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
      const parts=clean(searchTerm).split(" ");
      filtered=filtered.filter(p=>{
        const text=clean([p.name,p.manufacturer,p.company,p.category,p.product_type,p.role,p.summary,p.status].join(" "));
        return parts.every(t=>text.includes(t));
      });
    }

    setFilteredProducts(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, selectedSubType, selectedManufacturer, products,sourced,usage]);

  const getCategoryIcon = (category) => {
    const cat = CATEGORIES.find(c => c.value === category);
    return cat?.icon || Package;
  };

  const toggleProductForCompare = (product) => {
    if (selectedForCompare.find(p => p.id === product.id)) {
      setSelectedForCompare(selectedForCompare.filter(p => p.id !== product.id));
    } else if (selectedForCompare.length < 3) {
      setSelectedForCompare([...selectedForCompare, product]);
    }
  };

  const startComparison = () => {
    if (selectedForCompare.length >= 2) {
      setShowComparison(true);
    }
  };

  const clearComparison = () => {
    setSelectedForCompare([]);
    setCompareMode(false);
    setShowComparison(false);
  };

  const getAllSpecKeys = () => {
    const keys = new Set();
    selectedForCompare.forEach(p => {
      Object.keys(p.specifications).forEach(k => keys.add(k));
    });
    return Array.from(keys);
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'active':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'development':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'retired':
        return 'bg-slate-100 text-slate-500 border-slate-200';
      default:
        return 'bg-slate-100 text-slate-500 border-slate-200';
    }
  };

  const getCategoryColor = (category) => {
    return 'bg-slate-50 text-slate-700 border-slate-200';
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <div className="animate-spin w-8 h-8 border-2 border-slate-200 border-t-slate-800 rounded-full" />
        <p className="text-sm text-slate-400">Loading products…</p>
      </div>
    );
  }

  return (
    <div data-testid="products-page" className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-slate-900 tracking-tight">
            Products & systems
          </h1>
          <p className="text-slate-500 text-sm mt-1">Explore equipment, software and services. Compare up to three products.</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="font-mono text-slate-900">{filteredProducts.length}</span>
          <span>results</span>
        </div>
      </div>

      <>
      {/* Compare Mode Bar */}
      {compareMode && (
        <Card className="bg-slate-100 border-slate-300 shadow-sm">
          <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-200 rounded-xl flex items-center justify-center">
                <GitCompare className="w-5 h-5 text-slate-600" />
              </div>
              <div>
                <p className="text-slate-900 font-medium">Compare Mode Active</p>
                <p className="text-sm text-slate-600">
                  Select 2-3 products to compare ({selectedForCompare.length}/3 selected)
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                onClick={startComparison}
                disabled={selectedForCompare.length < 2}
                className="bg-slate-900 hover:bg-slate-800 text-white"
                data-testid="start-comparison-btn"
              >
                Compare ({selectedForCompare.length})
              </Button>
              <Button 
                variant="outline" 
                onClick={clearComparison}
                className="border-slate-300 text-slate-700 hover:bg-slate-100"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Selected Products Preview */}
      {compareMode && selectedForCompare.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedForCompare.map(product => (
            <div 
              key={product.id}
              className="flex items-center gap-2 bg-white border border-slate-300 rounded-lg px-3 py-2 shadow-sm"
            >
              <span className="text-sm text-slate-900 font-medium">{product.name}</span>
              <button 
                onClick={() => toggleProductForCompare(product)}
                className="text-slate-400 hover:text-rose-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3">
        {/* Category pills */}
        <div className="flex flex-wrap gap-2" data-testid="category-filter">
          {CATEGORIES.map(c => {
            const Icon = c.icon;
            const isActive = selectedCategory === c.value;
            return (
              <button
                key={c.value}
                onClick={() => { setSelectedCategory(c.value); setSelectedSubType("all"); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
                  isActive
                    ? "bg-blue-800 text-white border-blue-800 shadow-sm"
                    : "bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-800"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {c.label}
              </button>
            );
          })}
        </div>

        {/* Sub-type pills — visible when a category with subtypes is selected */}
        {CATEGORY_SUBTYPES[selectedCategory] && (
          <div className="flex flex-wrap gap-2 pl-1 border-l-2 border-blue-200" data-testid="aircraft-subtype-filter">
            {CATEGORY_SUBTYPES[selectedCategory].map(s => {
              const Icon = s.icon;
              const isActive = selectedSubType === s.value;
              return (
                <button
                  key={s.value}
                  onClick={() => setSelectedSubType(s.value)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
                    isActive
                      ? "bg-slate-800 text-white border-slate-800 shadow-sm"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-400 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {s.label}
                  <span className={`ml-0.5 text-xs font-mono ${isActive ? "text-slate-300" : "text-slate-400"}`}>
                    {s.value === "all"
                      ? products.filter(p => p.category === selectedCategory).length
                      : products.filter(p => p.category === selectedCategory && s.types?.includes(p.product_type)).length
                    }
                  </span>
                </button>
              );
            })}
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search by product, company or use…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-white border-slate-200 text-slate-900 placeholder:text-slate-400"
            data-testid="search-products"
          />
        </div>
        <Select value={selectedManufacturer} onValueChange={setSelectedManufacturer}>
          <SelectTrigger className="w-full sm:w-56 bg-white border-slate-200 text-slate-700" data-testid="manufacturer-filter">
            <Building2 className="w-4 h-4 mr-2 text-slate-400" />
            <SelectValue placeholder="Manufacturer" />
          </SelectTrigger>
          <SelectContent className="bg-white border-slate-200 max-h-80">
            {[{label:"All manufacturers",value:"all"},...manufacturers.map(value=>({value,label:value}))].map(m => (
              <SelectItem key={m.value} value={m.value} className="text-slate-700 focus:bg-slate-50">
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant={compareMode ? "default" : "outline"}
          onClick={() => setCompareMode(!compareMode)}
          className={compareMode
            ? "bg-blue-800 hover:bg-blue-900 text-white"
            : "border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300"
          }
          data-testid="compare-mode-btn"
        >
          <GitCompare className="w-4 h-4 mr-2" />
          Compare
        </Button>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap text-xs">
        <button aria-pressed={sourced} className={sourced?"bg-teal-800 text-white px-4 py-2 rounded-full":"border border-teal-200 text-teal-800 bg-teal-50 rounded-full px-4 py-2"} onClick={()=>setSourced(!sourced)}>{sourced?"✓ ":""}Manufacturer sources · {briefs.length}</button>
        <select aria-label="Filter by product use" className="border rounded-lg bg-white py-2 px-3 max-w-full" value={usage} onChange={e=>setUsage(e.target.value)}><option value="">All uses</option>{[...new Set(products.map(usageOf))].sort().map(v=><option key={v} value={v}>{v.charAt(0).toUpperCase()+v.slice(1)}</option>)}</select>
        <button className="text-slate-600 underline" onClick={()=>{setUsage("");setSearchTerm("");setSelectedCategory("all");setSelectedSubType("all");setSelectedManufacturer("all");setSourced(false);navigate("/products",{replace:true})}}>Reset filters</button>
        {unavailable&&<span role="alert">Archive unavailable. Showing sourced profiles only.</span>}
      </div>
      {/* Products Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" data-testid="products-grid">
        {filteredProducts.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE).map((product) => {
          const Icon = getCategoryIcon(product.category);
          const isSelectedForCompare = selectedForCompare.find(p => p.id === product.id);
          return (
            <Card 
              key={product.id}
              className={`bg-white border-slate-200 shadow-sm hover:shadow-lg hover:border-slate-300 transition-all duration-300 cursor-pointer overflow-hidden ${
                isSelectedForCompare ? 'ring-2 ring-blue-700 border-blue-400' : ''
              }`}
              onClick={() => {
                if (compareMode) { toggleProductForCompare(product); return; }
                const detail = FLAGSHIP_PRODUCTS[product.name];
                if (detail) {
                  setFlagshipEntry({ product, detail });
                  setFlagshipOpen(true);
                } else {
                  setSelectedProduct(product);
                }
              }}
              data-testid={`product-card-${product.id}`}
            >
              {/* Image or Placeholder */}
              <div className="h-40 bg-slate-100 relative">
                {(() => {
                  if(protectedMedia(product))return <EquipmentVisual key={product.id} item={product}/>;
                  const imgSrc = resolveImgSrc(product.id, product.image_url, product.name);
                  return imgSrc ? (
                    <img
                      key={imgSrc}
                      src={imgSrc}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      onError={(ev) => handleImgError(ev, product.id, imgSrc)}
                    />
                  ) : (
                    <ProductIllustration
                      category={product.category}
                      productType={product.product_type}
                      name={product.name}
                    />
                  );
                })()}
                <span className={`absolute top-2 right-2 text-xs font-medium px-2 py-0.5 rounded-full border ${getStatusStyle(product.status)}`}>
                  {product.editorial?"PRODUCT BRIEF":product.status.toUpperCase()}
                </span>
                {FLAGSHIP_PRODUCTS[product.name] && !compareMode && (
                  <span className="absolute bottom-2 left-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-800 text-white">
                    ★ Full Profile
                  </span>
                )}
                {compareMode && (
                  <div className={`absolute top-2 left-2 w-6 h-6 rounded-lg flex items-center justify-center ${
                    isSelectedForCompare ? 'bg-slate-900' : 'bg-white border border-slate-200'
                  }`}>
                    {isSelectedForCompare && <Check className="w-4 h-4 text-white" />}
                  </div>
                )}
              </div>
              
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="text-slate-900 font-semibold text-base"><button className="text-left" onClick={e=>{e.stopPropagation();if(compareMode)toggleProductForCompare(product);else setSelectedProduct(product)}}>{product.name}</button></h3>
                    <button
                      onClick={(e) => goToCompanyProfile(e, product.manufacturer)}
                      className="flex items-center gap-1.5 mt-1.5 group text-left bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded-lg px-2 py-1 transition-all"
                      title={`View ${product.manufacturer} profile`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white ring-1 ring-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
                        <ManufacturerLogo
                          name={product.manufacturer}
                          sizeClass="w-full h-full"
                          fallback={<Building2 className="w-3 h-3 text-slate-400 group-hover:text-slate-600 transition-colors" />}
                        />
                      </span>
                      <p className="text-xs text-slate-600 group-hover:text-slate-900 font-medium transition-colors truncate max-w-[120px]">
                        {product.manufacturer}
                      </p>
                      <ExternalLink className="w-3 h-3 text-slate-300 group-hover:text-slate-500 transition-colors shrink-0" />
                    </button>
                  </div>
                </div>
                
                <PhotoCredit item={product}/>
                {product.summary&&<p className="text-sm leading-5 text-slate-600 mt-3">{product.summary}</p>}
                {product.source_url&&<a href={product.source_url} onClick={e=>e.stopPropagation()} target="_blank" rel="noopener noreferrer" className="inline-block text-xs mt-2 text-teal-700">Manufacturer ↗</a>}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full border capitalize ${getCategoryColor(product.category)}`}>
                    {product.category}
                  </span>
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full capitalize">
                    {product.role||product.product_type.replace(/_/g, ' ')}
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12 text-slate-500 bg-white rounded-lg border border-slate-200">
          No products found matching your criteria
        </div>
      )}

      {/* Pagination */}
      {filteredProducts.length > ITEMS_PER_PAGE && (() => {
        const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
        const start = (currentPage - 1) * ITEMS_PER_PAGE + 1;
        const end = Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length);
        return (
          <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl px-4 py-3">
            <p className="text-sm text-slate-500">
              Showing <span className="font-medium text-slate-900">{start}–{end}</span> of{' '}
              <span className="font-medium text-slate-900">{filteredProducts.length}</span> products
            </p>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:border-slate-300 disabled:opacity-40"
              >
                ← Previous
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                .reduce((acc, p, idx, arr) => {
                  if (idx > 0 && p - arr[idx - 1] > 1) acc.push('…');
                  acc.push(p);
                  return acc;
                }, [])
                .map((p, idx) =>
                  p === '…' ? (
                    <span key={`ellipsis-${idx}`} className="px-2 text-slate-400 text-sm">…</span>
                  ) : (
                    <Button
                      key={p}
                      variant={p === currentPage ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setCurrentPage(p)}
                      className={p === currentPage
                        ? 'bg-blue-800 hover:bg-blue-900 text-white border-blue-800 min-w-[36px]'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:border-slate-300 min-w-[36px]'
                      }
                    >
                      {p}
                    </Button>
                  )
                )
              }
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:border-slate-300 disabled:opacity-40"
              >
                Next →
              </Button>
            </div>
          </div>
        );
      })()}
      </>

      {/* Comparison Modal – portaled to body to escape CSS transform containing block */}
      {showComparison && createPortal(
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto"
          onClick={() => setShowComparison(false)}
        >
          <Card 
            className="bg-white border-slate-200 w-full max-w-6xl my-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            data-testid="comparison-modal"
          >
            <CardHeader className="border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-200 rounded-xl flex items-center justify-center">
                    <GitCompare className="w-5 h-5 text-slate-600" />
                  </div>
                  <CardTitle className="font-heading text-xl text-slate-900">Product Comparison</CardTitle>
                </div>
                <Button 
                  variant="ghost" 
                  onClick={() => setShowComparison(false)}
                  className="text-slate-400 hover:text-slate-900"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500 p-4 w-40">
                      ATTRIBUTE
                    </th>
                    {selectedForCompare.map(product => (
                      <th key={product.id} className="text-center p-4">
                        <div className="flex flex-col items-center gap-2">
                          {(() => {
                            if(protectedMedia(product))return <div className="w-28 h-20 rounded-lg overflow-hidden bg-slate-100 relative flex items-center justify-center"><EquipmentVisual item={product} compact/></div>;
                            return (
                              <div className="w-20 h-20 rounded-lg border border-slate-200 overflow-hidden bg-slate-100 relative flex items-center justify-center">
                                <ProductIllustration category={product.category} productType={product.product_type} name={product.name} className="absolute inset-0" />
                                {(() => {
                                  const cmpSrc = resolveImgSrc(product.id, product.image_url, product.name);
                                  return cmpSrc ? (
                                    <img
                                      key={cmpSrc}
                                      src={cmpSrc}
                                      alt={product.name}
                                      className="w-full h-full object-cover relative z-10"
                                      onError={(ev) => handleImgError(ev, product.id, cmpSrc)}
                                    />
                                  ) : null;
                                })()}
                              </div>
                            );
                          })()}
                          <span className="text-slate-900 font-medium text-sm">{product.name}</span>
                          <span className="text-xs text-slate-500">{product.manufacturer}</span><PhotoCredit item={product}/>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b bg-teal-50"><th className="p-4 text-left text-xs">What it does</th>{selectedForCompare.map(p=><td className="p-4 text-sm align-top" key={p.id}>{p.summary||p.product_type.replace(/_/g," ")}{p.source_url&&<a className="block text-xs mt-2 text-teal-800" href={p.source_url} target="_blank" rel="noopener noreferrer">Manufacturer ↗</a>}</td>)}</tr>
                  {/* Category */}
                  <tr className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Category</td>
                    {selectedForCompare.map(product => (
                      <td key={product.id} className="p-4 text-center">
                        <span className={`text-sm font-medium px-3 py-1 rounded-full border capitalize ${getCategoryColor(product.category)}`}>
                          {product.category}
                        </span>
                      </td>
                    ))}
                  </tr>
                  {/* Type */}
                  <tr className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Type</td>
                    {selectedForCompare.map(product => (
                      <td key={product.id} className="p-4 text-center">
                        <span className="text-sm text-slate-700 capitalize">{product.product_type.replace('_', ' ')}</span>
                      </td>
                    ))}
                  </tr>
                  {/* Status */}
                  <tr className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</td>
                    {selectedForCompare.map(product => (
                      <td key={product.id} className="p-4 text-center">
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${getStatusStyle(product.status)}`}>
                          {product.status.toUpperCase()}
                        </span>
                      </td>
                    ))}
                  </tr>
                  {/* Specifications */}
                  {getAllSpecKeys().map(specKey => (
                    <tr key={specKey} className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="p-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        {specKey.replace('_', ' ')}
                      </td>
                      {selectedForCompare.map(product => (
                        <td key={product.id} className="p-4 text-center">
                          <span className="text-sm font-mono text-slate-900">
                            {product.specifications[specKey] ?? '—'}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                  {/* Materials */}
                  <tr className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="p-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Materials</td>
                    {selectedForCompare.map(product => (
                      <td key={product.id} className="p-4">
                        <div className="flex flex-wrap justify-center gap-1">
                          {product.materials.map((m, idx) => (
                            <span key={idx} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                              {m}
                            </span>
                          ))}
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>,
        document.body
      )}

      {/* Product Detail Modal – portaled to body to escape CSS transform containing block */}
      {selectedProduct && createPortal(
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={dismiss}
        >
          <div
            className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            style={{ maxHeight: 'min(90vh, 720px)' }}
            onClick={(e) => e.stopPropagation()}
            data-testid="product-detail-modal"
          >
            {/* Close button */}
            <button
              onClick={dismiss}
              className="absolute top-3 right-3 z-20 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-slate-500 hover:text-slate-900 transition-colors shadow-sm"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header Image – fixed height, never collapses */}
            <div className="bg-slate-100 flex-shrink-0 relative" style={{height:photos[selectedProduct.name]?"min(38vh, 360px)":"13rem"}}>
              {(() => {
                if(protectedMedia(selectedProduct))return <EquipmentVisual key={selectedProduct.id} item={selectedProduct}/>;
                const modalImgSrc = resolveImgSrc(selectedProduct.id, selectedProduct.image_url, selectedProduct.name);
                if (modalImgSrc) {
                  return (
                    <img
                      key={modalImgSrc}
                      src={modalImgSrc}
                      alt={selectedProduct.name}
                      className="w-full h-full object-cover"
                      onError={(ev) => handleImgError(ev, selectedProduct.id, modalImgSrc)}
                    />
                  );
                }
                return (
                  <ProductIllustration
                    category={selectedProduct.category}
                    productType={selectedProduct.product_type}
                    name={selectedProduct.name}
                    className="absolute inset-0"
                  />
                );
              })()}
              {!protectedMedia(selectedProduct)&&<div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />}
              <span className={`absolute top-3 left-3 text-xs font-medium px-2.5 py-1 rounded-full border ${getStatusStyle(selectedProduct.status)}`}>
                {selectedProduct.editorial?"PRODUCT BRIEF":selectedProduct.status.toUpperCase()}
              </span>
            </div>

            {/* Scrollable body */}
            <div className="overflow-y-auto flex-1 p-6 space-y-5">
              {/* Title + manufacturer */}
              <div>
                <h2 className="font-heading text-xl font-bold text-slate-900 leading-tight">{selectedProduct.name}</h2>
                <button
                  onClick={(e) => goToCompanyProfile(e, selectedProduct.manufacturer)}
                  className="flex items-center gap-2 mt-2 group text-left bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded-lg px-2.5 py-1.5 transition-all"
                  title={`View ${selectedProduct.manufacturer} profile`}
                >
                  <ManufacturerLogo
                    name={selectedProduct.manufacturer}
                    sizeClass="w-5 h-5"
                    fallback={<Building2 className="w-4 h-4 text-slate-400 group-hover:text-slate-600 shrink-0 transition-colors" />}
                  />
                  <span className="text-sm text-slate-600 group-hover:text-slate-900 font-medium transition-colors">
                    {selectedProduct.manufacturer}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 transition-colors" />
                </button>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-2">
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full border capitalize ${getCategoryColor(selectedProduct.category)}`}>
                  {selectedProduct.category}
                </span>
                <span className="text-xs bg-slate-100 text-slate-600 border border-slate-200 px-2.5 py-1 rounded-full capitalize">
                  {selectedProduct.product_type.replace(/_/g, ' ')}
                </span>
              </div>

              <PhotoCredit item={selectedProduct}/>
              {photos[selectedProduct.name]?.note&&<p className="text-sm text-slate-700 leading-6">{photos[selectedProduct.name].note}</p>}
              {/* YouTube Presentation Video */}
              {YOUTUBE_VIDEOS[selectedProduct.name] && !brokenVideos.has(selectedProduct.name) && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Presentation Video</p>
                  {playingVideo ? (
                    /* Inline iframe player — video plays directly in the modal */
                    <div className="relative rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-black" style={{ aspectRatio: '16/9' }}>
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_VIDEOS[selectedProduct.name]}?autoplay=1&rel=0`}
                        title={`${selectedProduct.name} presentation`}
                        className="absolute inset-0 w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    /* Clickable thumbnail — click to play inline */
                    <button
                      onClick={(e) => { e.stopPropagation(); setPlayingVideo(true); }}
                      className="group block w-full relative rounded-xl overflow-hidden border border-slate-200 hover:border-red-300 transition-all shadow-sm hover:shadow-md cursor-pointer"
                    >
                      <div className="relative w-full bg-slate-800" style={{ aspectRatio: '16/9' }}>
                        <img
                          src={`https://img.youtube.com/vi/${YOUTUBE_VIDEOS[selectedProduct.name]}/hqdefault.jpg`}
                          alt={`${selectedProduct.name} presentation`}
                          className="absolute inset-0 w-full h-full object-cover"
                          onError={(ev) => { ev.target.style.display = 'none'; }}
                        />
                        {/* Fallback icon if thumbnail unavailable */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <Youtube className="w-12 h-12 text-slate-600" />
                        </div>
                      </div>
                      {/* Play overlay */}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover:bg-black/35 transition-colors">
                        <div className="w-14 h-14 bg-red-600 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          <Play className="w-6 h-6 text-white ml-1" fill="white" />
                        </div>
                      </div>
                      {/* Badge */}
                      <div className="absolute bottom-2 right-2 flex items-center gap-1.5 bg-black/70 rounded px-2 py-1">
                        <Youtube className="w-3.5 h-3.5 text-red-500" />
                        <span className="text-white text-xs font-medium">Watch here</span>
                      </div>
                    </button>
                  )}
                </div>
              )}

              {selectedProduct.summary&&<div className="rounded-lg bg-teal-50 p-4 text-sm leading-6 text-slate-800"><b className="block text-teal-800">{selectedProduct.role}</b>{selectedProduct.summary}</div>}
              {/* Specs */}
              {Object.keys(selectedProduct.specifications).length>0&&<div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Archive specifications · indicative</p>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(selectedProduct.specifications).map(([key, value]) => (
                    <div key={key} className="bg-slate-50 border border-slate-100 hover:border-blue-200 hover:bg-blue-50/30 px-3 py-2.5 rounded-lg transition-colors">
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{key.replace(/_/g, ' ')}</p>
                      <p className="text-slate-900 font-mono text-sm mt-0.5">{value}</p>
                    </div>
                  ))}
                </div>
              </div>}

              {/* Materials */}
              {selectedProduct.materials.length>0&&<div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Materials & Composites</p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProduct.materials.map((material, idx) => (
                    <span key={idx} className="text-xs bg-slate-100 text-slate-700 border border-slate-200 hover:border-blue-200 hover:text-blue-800 px-2.5 py-1 rounded-full transition-colors">
                      {material}
                    </span>
                  ))}
                </div>
              </div>}

              {/* Sources & references */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Sources & references</p>
                <a
                  href={photos[selectedProduct.name]?.reference || selectedProduct.source_url || wikipediaSourceUrl(selectedProduct.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-blue-800 hover:text-blue-900 hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {(photos[selectedProduct.name]?.reference || selectedProduct.source_url) ? "Primary source" : "Reference article (Wikipedia)"}
                </a>
                <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                  Manufacturer links document the product’s purpose. Archive specifications and status may be outdated. Images are illustrative.
                </p>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Company Profile Sheet */}
      <CompanyProfileSheet name={profileName} onClose={() => setProfileName(null)} />

      {/* Flagship Product Detail Sheet */}
      <FlagshipProductDetail
        open={flagshipOpen}
        product={flagshipEntry?.product}
        detail={flagshipEntry?.detail}
        imgSrc={flagshipEntry ? resolveImgSrc(flagshipEntry.product.id, flagshipEntry.product.image_url, flagshipEntry.product.name) : null}
        onClose={() => setFlagshipOpen(false)}
        onNavigateToProduct={(name) => {
          const p = products.find(p => p.name === name);
          if (p) {
            setFlagshipOpen(false);
            const detail = FLAGSHIP_PRODUCTS[p.name];
            if (detail) {
              setFlagshipEntry({ product: p, detail });
              setFlagshipOpen(true);
            } else {
              setSelectedProduct(p);
            }
          }
        }}
      />
    </div>
  );
}
