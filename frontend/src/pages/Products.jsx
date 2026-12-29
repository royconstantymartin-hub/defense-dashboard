import { loadProducts } from "@/lib/productPages";
import {briefs,catalogue,canonical,matches} from "@/lib/systemBriefs";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useLocation } from "react-router-dom";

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


const usageOf=p=>(p.role||p.product_type||"").replace(/_/g," ").trim().toLowerCase();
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
// Each entry binds a catalogue name to one Commons file, its author,
// licence and optional scope. Never infer the asset from a search result.
const mediaRows = [
["Suffren-class Submarine","d/d1/2020_MTLN_182_A_001_043_Suffren.jpg","Marine nationale · 10 Oct 2020","LO","Suffren · Off Toulon, 2020"],
["Ground Master 400","7/7f/Thales_GM400_Alpha_Dutch_Air_Force.png","Dutch Ministry of Defence · Author unknown","by-sa/4.0","GM400 Alpha · Family reference"],
["Quantum Systems Vector","0/06/QS_Vector_REPMUS.jpg","Quantum Systems","CC0",null],
["THAAD","a/ab/THAAD_Launcher.jpg","US Army","PD","THAAD · Launcher"],
["Mistral-class LHD","5/5f/French_Navy_ship_Mistral_moored_at_the_port,_Quebec_City.jpg","Wilfredo Rodríguez","CC0","Mistral · L9013"],
["Charles de Gaulle","4/42/Charles_de_Gaulle(R-91)2005.jpg","U.S. Navy photo by Photographer's Mate 3rd Class Randall Damm","PD","Charles de Gaulle · R91"],
["Type 10 Hitomaru","3/38/JGSDF_Type10_tank_20120527-12.JPG","Los688","CC0",null],
["F-16 Block 70/72","e/e8/122nd_Fighter_Wing_pilot_delivers_Slovakia's_first_F-16s_(8549602).jpg","U.S. Air National Guard photo by Tech. Sgt. David Sherman","PD","F-16C · Block 70"],
["Taurus KEPD 350","2/2e/Taurus_KEPD_350_(recortada).jpg","SKopp + Sorruno","by-sa/3.0","Taurus KEPD 350 · Underwing view"],
["AS-90 Braveheart","9/98/AS90_Self_Propelled_Gun_(3665363061).jpg","Simon Q from United Kingdom","by/2.0",null],
["PrSM (Precision Strike Missile)","a/a5/Premier_tir_du_PrSM,_10_décembre_2019.jpg","US Army","PD","PrSM · Flight test"],
["Watchkeeper WK450","c/ce/WATCHKEEPER.JPG","Bthebest","by-sa/3.0",null],
["Arleigh Burke Flight III","d/dd/USS_Jack_H._Lucas.jpg","Mass Communication Specialist 1st Class Armando Gonzales","PD","USS Jack H. Lucas · Rendering"],
["Le Triomphant-class","0/0b/S619.Le_Terrible.wmt.jpg","Wmeinhart","by-sa/3.0","Le Terrible · S619"],
["Trophy APS","3/37/Trophy_APS_-_operational.jpg","Israel Defense Forces / NatanFlayer","by-sa/2.0","Trophy · Installed on vehicle"],
["Bradley M2A4","7/79/M2A4_Bradley_(4).jpg","Calab Franklin","PD",null],
["Constellation-class Frigate","2/25/Artist_rendering_of_USS_Constellation_(FFG-62).jpg","United States Navy","PD","USS Constellation · Rendering"],
["Type 23 Frigate","a/a4/US_Navy_020612-N-9407M-518_British_frigate_HMS_Richmond_(F-239)_launches_an_AGM-84A_\"Harpoon\"_missile.jpg","U.S. Navy photo by Photographer’s Mate 2nd Class Isaac Merriman.","PD","HMS Richmond · Type 23"],
["VBMR Serval (Light)","8/80/Armée_de_terre_-_VBMR-L_Serval_(14_juillet_2023).jpg","Kevin.B","by-sa/4.0",null],
["Taigei-class Submarine","5/5f/JS_Taigei（SS-513）.jpg","海上自衛隊","by/4.0",null],
["Z-10 Fierce Thunderbolt","7/75/Changhe_WZ-10.jpg","Peng Chen","by-sa/2.0",null],
["Delta IV SSBN (Pr.667BDRM)","a/ab/K-18_Karelia_(submarine,_1989).jpg","Mil.ru","by/4.0",null],
["J-10C Firebird","0/03/J-10C_at_Changchun_Air_Show_20250921.jpg","颐园居","by-sa/4.0",null],
["GJ-11 'Sharp Sword'","a/a4/GJ-11_at_Airshow_China_Zhuhai_2021.jpg","Infinty 0","by-sa/4.0","GJ-11 · Exhibition display"],
["Type 15 (ZTQ-15)","7/75/Type_15_tank_20221020.jpg","颐园居","by-sa/4.0",null],
["Fennek (Spähpanzer)","8/8d/SpW_Fennek_1A4_JFST_Viereck_2024.JPG","Boevaya mashina","by-sa/3.0/de","Fennek 1A4 · JFST"],
["KF-21 Boramae","e/e5/2024-09-25_KF-21_Boramae_001.jpg","Rhk111","by-sa/4.0","KF-21 · Scale model"],
["Type 26 Frigate","a/af/HMS_Glasgow_under_construction_in_Govan.jpg","© Crown copyright · UK MOD","OGL","HMS Glasgow · Under construction"],
["FREMM Frigate","3/33/French_frigate_Provence_(D652)_underway_in_the_Indian_Ocean_on_21_May_2019_(190521-N-VA840-0064).JPG","U.S. Navy photo by Mass Communication Specialist 1st Class Leonard Adams","PD","Provence · FREMM D652"],
["Horizon-class Frigate","9/97/French_destroyer_Forbin_(D620)_underway_in_the_Arabian_Sea_on_31_May_2009_(090531-N-9988F-406).jpg","Mass Communication Specialist 2nd Class Rafael Figueroa Medina, U.S. Navy","PD","Forbin · Horizon D620"],
["ARCHER 155mm","a/a7/Archer_Artillery_System.jpg","KyūMaruOtami","by/4.0",null],
["Namer APC","3/38/Namer-latrun-3.jpg","Bukvoed","by/4.0",null],
["AV-8B Harrier II","d/d1/US_Navy_050507-N-0295M-035_An_AV-8B_Harrier_II_takes_off_vertically_during_its_flight_demonstration_at_the_2005_Marine_Corps_Air_Station_Cherry_Point_air_show.jpg","U.S. Navy photo by Photographer's Mate 2nd Class Daniel J. McLain","PD",null],
["Type 055 Destroyer","2/21/PLANS_Nanchang_(DDG-101)_20211021.jpg","日本防衛省・統合幕僚監部","by/4.0","Nanchang · Type 055"],
["AW101 Merlin HM2","c/c2/Royal_Navy_Merlin_HM2_Crowsnest_ASaC.jpg","© Crown copyright · UK MOD","OGL","Merlin HM2 · Crowsnest"],
["Gotland-class Submarine","9/99/HMS_Gotland_SD.jpg","U.S. Navy photo by Lt. Cmdr. Peter Ostbring","PD","HMS Gotland"],
["Isaac Peral-class Submarine","4/4b/20231229_-_Isaac_Peral_en_el_puerto_de_Cartagena_(cropped).jpg","Ismael Olea","by/4.0","Isaac Peral · S-81"],
["Rubis-class SSN","b/b1/SNA_Saphir.JPG","Marine nationale/Christophe Géral","by-sa/3.0","Saphir · Rubis class"],
["Oscar II SSGN (Pr.949A)","5/57/K-186_Omsk_in_2025.jpg","Mil.ru","by/4.0","Omsk · Project 949A"],
["Type 99A (ZTZ-99A)","2/27/ZTZ-99A_MBT_20170716.jpg","Tyg728","by-sa/4.0",null],
["CENTAURO II B2 (VBC-120)","4/47/Italian_Army_-_Cavalry_School_Centauro_II_tank_destroyers.jpg","www.esercito.difesa.it","by/2.5",null],
["Virginia-class Submarine","f/f1/USS_Virginia_(attack_submarine).JPG","Tommy Stack · English Wikipedia","by-sa/3.0","USS Virginia · SSN-774"],
["Astute-class Submarine","b/be/US_Navy_111128-N-NK458-064_The_Royal_Navy_submarine_HMS_Astute_(S119)_arrives_at_Naval_Station_Norfolk.jpg","U.S. Navy photo by Mass Communication Specialist 1st Class Todd A. Schaffer","PD","HMS Astute · S119"],
["Leclerc","f/f7/Leclerc-IMG_1744-b.jpg","Rama","by-sa/2.0/fr",null],
["Gerald R. Ford-class","b/b2/USS_Gerald_R._Ford_(CVN-78)_underway_on_8_April_2017.JPG","U.S. Navy photo by Mass Communication Specialist 2nd Class Ridge Leoni","PD","USS Gerald R. Ford · CVN-78"],
["Queen Elizabeth-class","7/78/HMS_Queen_Elizabeth_(R08).jpg","Nick Goodrum","by/2.0","HMS Queen Elizabeth · R08"],
["Starstreak HVM","9/9a/Starstreak_missile_mockup.jpg","Max Smith","PD","Starstreak · Exhibition model"],
["KSS-III Submarine","e/e7/260621-N-DP708-1005_ROKS_Dosan_ahn_Chang-ho_(SS-083)_arrives_at_Pearl_Harbor-Hickam_for_RIMPAC_2026.jpg","U.S. Navy photo by Mass Communication Specialist 2nd Class Analice Baker","PD","ROKS Dosan Ahn Changho · SS-083"],
["F-2 Viper Zero","3/3d/JASDF_F-2A_tsuiki_20121028_110852.jpg","Amayagan","CC0","Mitsubishi F-2A"],
["H-6K/N Badger","6/6b/Xian_H-6K.jpg","Andrei Shmatko","by-sa/4.0","H-6K"],
["Elbit Hermes 450","b/be/Herme_450_UAV.jpg","rhk111","by-sa/4.0","Hermes 450 · Full-size mock-up"],
["IAI Heron 1 (Machatz-1)","5/5e/IAI_Heron_1_in_flight_1.JPEG","SSGT REYNALDO RAMON, USAF","PD","IAI Heron 1 · In flight"],
["Gepard VSHORAD (Ukraine-deployed)","9/99/Gepard_1a2_overview.jpg","Hans-Hermann Bühling","by-sa/3.0","Gepard 1A2 · Family reference"],
["VBL (Véhicule Blindé Léger)","9/9d/French_VBL_DSC00823.jpg","David Monniaux","by-sa/1.0",null],
["J-11/J-11B Flanker-L","d/dc/J-11B_at_China's_Air_Force_Aviation_Open_Day_20250921.jpg","颐园居","by-sa/4.0","J-11B"],
["Harfang MALE","d/db/DRONE_HARFANG_01.JPG","Calips","by-sa/3.0",null],
["CH-5 Rainbow (Caihong-5)","e/ec/CH-5_at_Airshow_China_Zhuhai_2022.jpg","Infinty 0","by-sa/4.0","CH-5 · Exhibition display"],
["Airbus SIRTAP","e/e7/AIRBUS_SIRTAP_(scale_model)_right_front_view_at_JGSDF_Camp_Akeno_November_22,_2025.jpg","Hunini","by-sa/4.0","SIRTAP · Scale model"],
["AGM-158 JASSM-ER","f/fc/Agm-158_JASSM.jpg","U.S. Air Force","PD","JASSM · Variant unspecified"],
 ["Ground Master 200","b/b0/Thales_Ground_Master_GM200_ILA-2018.jpg","Boevaya mashina","by-sa/3.0","GM200 · Radar on carrier"],
 ["Schiebel Camcopter S-100","6/60/Schiebel_CAMCOPTER_S-100.jpg","User:Stahlkocher","by-sa/3.0",null],
 ["Windracers ULTRA","c/cb/Windracers_ULTRA_drone.jpg","Doctordigital","PD",null],
 ["ASTER 30 SAMP/T","e/ed/Air_Defence_Squadron_Tursan_Bastille_Day_2013_Paris_t114413.jpg","Marie-Lan Nguyen","by/2.5","SAMP/T · Launcher"],
 ["Scorpene-class Submarine","3/36/KD_Tun_Razak_Scorpène-class_submarine.jpg","Rizuan","by-sa/3.0","KD Tun Razak · Scorpène class"],
 ["CAESAR","d/d0/CAESAR_self-propelled_howitzer_of_the_Indonesian_Army.jpg","Photo taken by Kostrad","PD",null],
 ["Spectrum","1/16/Isar_Spectrum.png","Flight Atlas","by/4.0","Spectrum · Illustration"],
 ["Rafale F4","2/2d/Rafale-4.jpg","Bourdaire","by-sa/3.0","Rafale · Standard unspecified"],
 ["V-BAT VTOL Drone","f/f9/V-BAT_drone_takes_off_during_Balikatan_2023.jpg","U.S. Marine Corps photo by Cpl. Quince D. Bisard","PD",null],
 ["S-400 Triumf","b/b2/S-400_Triumf_(27102989027).jpg","Dmitriy Fomin from Moscow, Russia","by/2.0",null],
 ["PzH 2000","5/56/Pzh2000.jpg","CroPatriot","by-sa/4.0",null],
 ["Su-57 Felon","e/e6/Су-57.jpg","Vladislav06112019","by-sa/4.0",null],
 ["Tigre HAD","b/b8/Salon_du_Bourget_20090619_126.jpg","Georges Seguin (Okki)","by-sa/3.0",null],
 ["CH-47F Chinook","a/aa/CH-47F_Chinook_110624-N-TH989-234.jpg","Petty Officer 2nd Class Jonathan David Chandler","PD",null],
 ["A400M Atlas","0/0f/Airbus_A400M_Atlas.jpg","Samson Ng . D201@EAL","by-sa/4.0",null],
 ["Bayraktar Kizilelma","3/37/Baykar_Bayraktar_Kızılelma.png","tolgaozbekcom","by/3.0",null],
 ["Switchblade 600","1/1c/Low_Altitude_Stalking_and_Strike_Ordnance_(LASSO)_(Switchblade_600).jpg","Kevin Sterling Payne","PD",null],
 ["David's Sling","1/18/David-Sling-0001.jpg","United States Missile Defense Agency","PD",null],
 ["MEKO A-200","c/cb/Algerian_Meko.jpg","Merzoug Gharbaz","by-sa/4.0",null],
 ["Independence-class LCS","4/47/Independence_class.png","A proietti","by-sa/4.0","Independence class · Illustration"],
 ["VBCI","b/b5/9th_Light_Armoured_Marine_Brigade_Bastille_Day_2013_Paris_t113917.jpg","Marie-Lan Nguyen","by/2.5",null],
 ["Stryker ICVV","7/78/M1126_ICVV_Stryker.jpg","Owerlord18","by-sa/4.0",null],
 ["M270 MLRS","a/ac/M270_MLRS_(1984).JPEG","SSG Richard Hart","PD","M270 · Launcher detail"],
 ["LRU (Lance-Roquettes Unitaire)","9/9b/UA_LRU_01.jpg","Олексій Мазепа / АрміяInform","by/4.0",null],
 ["KC-135 Stratotanker","c/ce/KC-135_Stratotanker.jpg","Staff Sgt. Melanie Hutto, 6th Air Mobility Wing Photojournalist","PD",null],
 ["AN/TPS-80 G/ATOR","a/a5/System_Integration-_Airmen_and_Marines_collaborate_to_broaden_air_defense_capabilities_(9141335).jpg","U.S. Air Force photo by Airman 1st Class Amy Kelley","PD",null],
 ["AMX-10RC","f/f3/AMX-10RC.jpg","Boevaya mashina","by-sa/4.0",null],
 ["Arjun Mk-1A","2/28/Arjun_Mk._1-A.jpg","Press Information Bureau, Government of India","PD",null],
 ["Zumwalt-class Destroyer","d/d2/Zumwalt_class_destroyer_(side_view).PNG","Tosaka","by/3.0","Zumwalt class · Illustration"],
 ["Sa'ar 6 Corvette","7/75/Saar_6-class_corvette._V.jpg","IDF Spokesperson's Unit photographer","by-sa/3.0",null],
 ["Type 212 Submarine","d/d1/Type_212_Submarine-5.jpg","user:Stahlkocher","by-sa/3.0",null],
 ["Exocet MM40 Block 3","8/83/EXOCET_MM_40_BLOCK_3.JPG","Marcomogollon","by-sa/4.0",null],
 ["BrahMos","2/22/BrahMos_MAKS2009.jpg","Allocer","by-sa/3.0",null],
 ["SM-6 Standard Missile","c/c9/SM-6_Missile_Profile.png","Missile Defense Agency","PD","SM-6 · Illustration"],
 ["Eurodrone MALE","c/ca/Eurodrone_at_Paris_Air_Show_2025.jpg","Tangopaso","by-sa/3.0","Eurodrone · Exhibition model"],
 ["AC-130J Ghostrider","8/86/Ghostly_Rider_(9254392).jpg","U.S. Air Force AFCENT by Staff Sgt. John Ennis","PD",null],
 ["M109A7 Paladin","c/c6/M109A7_Paladin.jpg","Capt. Marcelo Marta","PD",null],
 ["Meteor BVR Missile","e/e6/Meteor_Missile_in_EuroFighter.JPG","Ashlyak at ml.wikipedia","by-sa/3.0","Meteor · On display"],
 ["EA-18G Growler","0/05/EA-18G_Growler_(12304875625).jpg","US Air Force from USA","PD",null],
 ["SR-71 Blackbird","8/87/SR-71_Blackbird.jpg","tofer618 from Washington, DC","by/2.0",null],
 ["C-130J Super Hercules","8/8b/C-130J_Super_Hercules_(12838689063).jpg","US Air Force from USA","PD",null],
 ["Mirage 2000-5","5/51/HAF_Mirage_2000_(5).jpg","stg_gr1 from Abelonas, Greece","by/2.0","Mirage 2000 · Variant unspecified"],
 ["MH-60R Seahawk","9/9d/MH-60R_Seahawk.jpg","U.S. Navy photo by Photographer's Mate 3rd Class Rebecca J. Moat","PD",null],
 ["Fury UCAV","3/3d/Drone_Anduril_YFQ-44_au_Salon_du_Bourget_2025.jpg","Artvill","by/4.0","Fury · Exhibition model"],
 ["F-22 Raptor","9/92/F_22_raptor.jpg","matt dalton","PD",null],
 ["Iron Dome","d/d0/IronDome.jpg","Amirber","by-sa/3.0",null],
 ["Leopard 2A7+","6/65/Leopard_2_A7_(6713943077).jpg","AMB Brescia","by/2.0","Leopard 2A7 · Family reference"],
 ["Bayraktar TB2","3/34/Bayraktar_TB2.jpg","Army.com.ua","by/4.0",null],
 ["K9 Thunder","1/17/K-9_Thunder_SPGs_are_firing.jpg","Kentavist Brackin, U.S. Marine Corps","PD",null],
 ["AH-64E Apache Guardian","d/d5/AH-64E_Apache-Guardian-0002.jpg","U.S. Army photo by Capt. Jesse Paulsboe","PD","Apache · Variant unspecified"],
 ["UH-60M Black Hawk","3/3b/UH-60M_Black_Hawk_(52492256919).jpg","slezo","by-sa/2.0",null],
 ["NH90","3/30/NH90.JPG","Petkr","PD",null],
 ["C-17 Globemaster III","a/a9/C17_Globemaster_III.jpg","VAS AVIATION SPOTTER","by-sa/4.0",null],
 ["HAROP","8/82/IAI_Harop_PAS_2013_02.jpg","Julian Herzog (Website)","by/4.0",null],
 ["AIM-120D AMRAAM","2/25/AIM-120_AMRAAM.jpg","Staff Sergeant Vince Parker (USAF)","PD","AMRAAM · Variant unspecified"],
 ["Javelin FGM-148","c/cf/FGM-148_Javelin_(5160721562).jpg","U.S. Army Alaska (USARAK) from Anchorage, Alaska, U.S.","by/2.0",null],
 ["Spike NLOS","c/cc/2023-05-12_Spike_NLOS.jpg","rhk111","by-sa/4.0",null],
 ["Type 45 Daring-class","9/9b/HMSDaring.jpg","Jeremy Burrows.","by-sa/2.0/uk","HMS Daring · Type 45"],
 ["Puma IFV","a/aa/Puma.IFV.JPG","Motorpferd","by-sa/4.0",null],
 ["Boxer MRAV","a/ad/Boxer_MRAV_.50.jpg","Ministerie van Defensie","by-sa/4.0",null],
 ["SBIRS GEO","3/37/SBIRS-GEO.jpg","US Air Force","PD","SBIRS GEO · Illustration"],
 ["E-2D Advanced Hawkeye","3/36/E-2D_Hawkeye_at_NAS_Patuxent_River.JPG","USN","PD",null],
 ["Iron Fist APS","6/69/Iron_Fist_APS.jpg","Ereshkigal1","by-sa/3.0",null],
 ["Pandur II","1/1b/Pandur_II.jpg","Tomáš krist","by-sa/4.0",null],
 ["Visby-class Corvette","2/22/Visby_class_corvette.png","Marcusroos","by-sa/3.0","Visby class · Illustration"],
 ["RBS-15 Mk4","f/f6/RBS_15_Mk4.jpg","Swadim","by-sa/4.0",null],
 ["SPYDER-MR","9/91/Spyder_MR_at_Paris_Air_Show_2013.jpg","Tangopaso","by-sa/3.0",null],
 ["Tornado IDS","8/87/Luftwaffe_Tornado_IDS_(6122299917).jpg","clipperarctic","by-sa/2.0",null],
 ["RIM-161 SM-3","4/4f/RIM-161_Standard_SM-3_launching.jpg","U.S. Navy","PD",null],
 ["Zuzana 2","f/f0/ShKH_Suzana_at_SIAF-2022.jpg","Boevaya mashina","by-sa/3.0",null],
 ["Lynx KF41","b/b5/Lynx_KF41.jpg","Reise Reise","by-sa/4.0",null],
 ["8x8 Eitan APC","9/98/Eytan_--_Our-IDF-2018-IZE-200_(43053775600)_(cropped).jpg","Zachi Evenor from Israel","by/2.0",null],
 ["CAESAR NG (Next Gen)","2/26/CAESAR_NG_(Mk._II)_green_color_visualization.jpg","Bellkass02","PD","CAESAR Mk II · Rendering"],
 ["NGAD (Next Gen Air Dominance)","7/71/F-47_Rendering.jpg","United States Air Force","PD","F-47 · Concept rendering"],
 ["SCAF / NGF","5/51/SCAF_NGF-523616-P-BEF36-987.jpg","Rama","by-sa/3.0/fr","NGF · Concept model"],
 ["Storm Shadow / SCALP EG","6/6d/Storm_Shadow-SCALP-EG_long-range_general-purpose_cruise_missile,_RAF_Museum,_London,_Ank_Kumar_,_Infosys_02.jpg","Ank Kumar","by-sa/4.0",null],
 ["LRASM","3/34/Long_Range_Anti-Ship_Missile_(LRASM)_launches_from_an_Air_Force_B-1B_Lancer.jpg","DARPA photo","PD","LRASM · Flight test"],
 ["B-52H Stratofortress","7/7c/Boeing_B-52H_Stratofortress.jpg","United States Air Force","PD",null],
 ["F/A-18C Hornet","b/b1/FA-18C_Hornet.JPG","US Air Force","PD",null],
 ["Switchblade 300","7/7d/Switchblade_300_in_hand_1.jpg","U.S. Marine Corps/Lance Cpl. Tyler Forti","PD",null],
 ["JUMP 20 VTOL UAS","a/a4/Jump20_UAS_launches_from_USNS_Burlington.jpg","U.S. Navy photo by Chief Mass Communication Specialist John R. Fischer/Released","PD",null],
 ["Seawolf-class Submarine","6/60/USSseawolfSSN21.jpg","unknown (US Navy sailor)","PD",null],
 ["Vanguard-class Submarine","0/04/Vanguard-class_submarine_off_Cove_Point_on_Clyde.jpg","dave souza","by-sa/4.0",null],
 ["Yasen-class Submarine","3/31/Model_Yasen-class_submarine_at_the_exhibition_«Army_2016».jpg","LeAZ-1977","by-sa/4.0","Yasen class · Model"],
 ["Orion MALE / UCAV","f/f3/Orion_UAV_Army-2022_2022-08-20_2418.jpg","Mike1979 Russia","by-sa/4.0",null],
 ["Surion KUH-1","2/24/KUH-1_Surion_in_Alaska.jpg","Photo by KAI (2013)","by/2.0",null],
 ["Challenger 2 / 2 LEP MBT","1/17/Challenger_2_MBT_(51573149204).jpg","Airwolfhound from Hertfordshire, UK","by-sa/2.0","Challenger 2"],
 ["Su-25SM Frogfoot","d/db/SU-25_Frogfoot.JPG","Bernhard Gröhl","by-sa/3.0","Su-25 · Variant unspecified"],
 ["Su-34M Fullback","3/36/Russian_Air_Force,_RF-95848,_Sukhoi_Su-34_Fullback_(49581012343).jpg","Anna Zvereva from Tallinn, Estonia","by-sa/2.0","Su-34 · Variant unspecified"],
 ["MiG-31BM Foxhound","b/bb/Mikoyan-Gurevich_MiG-31BM_‘RF-92369_-_86_blue’_(36316541623).jpg","Alan Wilson from Stilton, Peterborough, Cambs, UK","by-sa/2.0","MiG-31 · Variant unspecified"],
 ["AS 532 Cougar","5/58/AS532_Cougar.jpg","Biser Todorov","by/4.0",null],
 ["AS 565 Panther","3/38/Indonesian_Navy_Eurocopter_AS565_Panther.jpg","Hindrawan (Puspenerbal TNI-AL)","PD",null],
 ["TAI ANKA-S","f/f4/TAI_ANKA-S.jpg","N13s013","by-sa/4.0",null],
 ["IAI Eitan (Heron 10)","a/a7/IAI_Eitan_cropped.jpg","Wikibob / NatanFlayer","PD","Heron TP · Eitan"],
 ["CH-4B Rainbow (Caihong-4B)","b/b7/CH-4B_UAV_Indonesian_Air_Force_051024_2.jpg","Jauhsekali","by-sa/4.0",null],
 ["RQ-170 Sentinel","0/09/RQ-170_from_US_Army_recognition_manual.jpg","Headquarters Department of the Army","PD",null],
 ["DF-17 (Dong Feng-17)","7/72/DF-17_Missile_20221020.jpg","颐园居","by-sa/4.0",null],
 ["HJ-12 (Red Arrow 12)","d/d5/HJ-12_20250921.jpg","颐园居","by-sa/4.0",null],
 ["BMP-3M","9/92/BMP-3M_Dragoon_Army-2016.jpg","Boevaya mashina","by-sa/4.0","BMP-3M · Dragoon"],
 ["WB Group Warmate","9/9e/WB_Electronics_Warmate.jpg","Reise Reise","by-sa/4.0",null],
 ["AeroVironment Switchblade 600","1/1c/Low_Altitude_Stalking_and_Strike_Ordnance_(LASSO)_(Switchblade_600).jpg","Kevin Sterling Payne","PD",null],
 ["Stugna-P (Skif) ATGM","0/0e/Stugna-P_ATGM_01.jpg","VoidWanderer","by-sa/4.0",null],
 ["F-35 Lightning II","e/ed/F-35a-lightning-ii_(1).jpg","Mil Pic","PD","F-35A"],
 ["Eurofighter Typhoon","0/08/Eurofighter_Typhoon.jpg","Benjamin Ries","by-sa/2.0/de",null],
 ["Patriot PAC-3","6/6f/PATRIOT_PAC-3.png","Col. Mike Cavalier, JAMS Project Manager, PEO Missiles and Space","PD","PAC-3 · Illustration"],
 ["MQ-9 Reaper","5/5d/Mq-9-reaper.jpg","Dutch Ministry of Defence","PD",null],
 ["F-15EX Eagle II","c/c9/The_first_F-15EX_of_USAF.jpg","Ilka Cole","PD",null],
 ["F/A-18E/F Super Hornet","c/c8/United_States_Navy_F_A-18E_F_Super_Hornet_(4683984103).jpg","Tomás Del Coro from Fabulous Las Vegas, Nevada, USA","by-sa/4.0",null],
 ["B-21 Raider","1/18/B-21_Raider_July_2023.jpg","U.S. Air Force","PD",null],
 ["B-2 Spirit","4/47/B-2_Spirit_original.jpg","U.S. Air Force photo/Staff Sgt. Bennie J. Davis III","PD",null],
 ["V-22 Osprey","7/73/V-22_Osprey_sideview.jpg","U.S. Navy photo by Mass Communication Specialist Seaman Daniel A. Barker","PD",null],
 ["MQ-4C Triton","8/85/MQ-4C_Tritons_on_ramp_Palmdale_May_2013.jpg","Chad Slattery","by/2.0",null],
 ["Hellfire AGM-114R","4/4e/Hellfire.png","Col. Mike Cavalier, JAMS Project Manager, PEO Missiles and Space","PD",null],
 ["Columbia-class Submarine","2/2d/Columbia-class_submarine,_NAVSEA_concept.png","NAVSEA","PD","Columbia class · Concept"],
 ["T-14 Armata","d/dd/14T_Armata.jpg","Alexander Patrikeev","by-sa/4.0",null],
 ["Merkava Mk 4M","6/61/Swords-of-Iron_-_Merkava_Mk_4M_01.jpg","IDF Spokesperson's Unit photographer","by-sa/3.0",null],
 ["CV90 Mk IV","7/75/CV_90_Mk_IV_SIAF-2022.jpg","Boevaya mashina","by-sa/3.0",null],
 ["GPS III Satellite","6/69/GPS_III.jpg","Lockheed Martin for the United States Space Force","PD",null],
 ["P-8A Poseidon","1/13/P-8A_Poseidon_(19317083904).jpg","Ronnie Macdonald from Chelmsford and Largs, United Kingdom","by/2.0",null],
 ["MQ-1C Gray Eagle","8/8c/General_Atomics_MQ-1C_Gray_Eagle_(USAF_sn_17-2216)_(4-12-2024).jpg","ZLEA","by-sa/4.0",null],
 ["Marder IFV","0/0b/UA_Marder_1A3_IFV_in_training.jpg","199th Training Centre · Mil.gov.ua","by/4.0","Marder 1A3"],
 ["Gowind-class Corvette","d/d7/ENS_El_Fateh_Aug_2022_(cropped).jpg","Petty Officer 3rd Class Ezekiel Duran","PD","El Fateh · Gowind class"],
 ["Stinger FIM-92","e/e6/FIM-92_Stinger_round.png","Department of Defense","PD","Stinger · Annotated view"],
 ["Su-35S Flanker-E","e/e4/Sukhoi_Su-35S_Flanker-E_01_black_(8581957507).jpg","Alan Wilson","by-sa/2.0",null],
 ["Heron TP","0/00/IAI_Heron_TP_ILA_2018.jpg","Boevaya mashina","by-sa/4.0",null],
 ["Spike ER2","a/a8/Rafael_SPIKE_ER2_missile_at_ILA-2022.JPG","Boevaya mashina","by-sa/3.0","Spike ER2 · Exhibition model"],
 ["K21 IFV","8/81/2007_Seoul_Air_Show_024.JPG","Rheo1905","by-sa/3.0",null],
 ["RC-135V/W Rivet Joint","b/bf/RC-135_Rivet_Joint.jpg","U.S. Air Force photo by Master Sgt. Lance Cheung","PD","RC-135 · Rivet Joint"],
 ["MiG-29 Fulcrum","e/ea/MiG-29_Fulcrum.jpg","Bundeswehr-Fotos","by/2.0",null],
 ["MQ-28A Ghost Bat","c/cc/Boeing_MQ-28_Ghost_Bat_at_2023_Avalon_Airshow_(3)_cropped.jpg","HoHo3143","by-sa/4.0","MQ-28 · Air show exhibit"],
 ["Dassault nEUROn UCAV","0/09/Dassault_Neuron_at_Paris_Air_Show_2013_2.jpg","Tangopaso","by-sa/3.0",null],
 ["Ghost-X Autonomous Aircraft","0/04/Anduril_Ghost-X_UAS_in_flight_near_Mihail_Kogălniceanu_Air_Base,_Romania.jpg","U.S. Army photo by Pfc. Nathan Arellano Tlaczani","PD",null],
 ["Altius-600M","f/fb/Altius-600M_launch.jpg","蔡枋澐","CC0",null],
 ["Type-X RCV","f/f4/TypeX_RCV.jpg","Milremrobotics","by-sa/4.0",null],
 ["Leopard 2 A8","5/5f/Leopard_2-A8.jpg","Christoph893","by/4.0","Leopard 2 · Family reference"],
 ["PVP (Petit Véhicule Protégé)","e/eb/PVP_(petit_vehicule_protégé).jpg","Bout en tringlot","by-sa/4.0",null],
 ["MQ-9B SkyGuardian / Protector RG Mk.1","c/c2/MQ9B_Sky_Guardian_-_RIAT_2018_(44998128765).jpg","Airwolfhound from Hertfordshire, UK","by-sa/2.0","MQ-9B SkyGuardian"],
 ["T-72B3 / T-72B3M MBT","2/25/T-72B3M_MBT_Army-2022_2022-08-20_2607.jpg","Mike1979 Russia","by-sa/4.0","T-72B3M"],
 ["T-80BVM / T-80U MBT","f/ff/T-80BVM.jpg","Mil.ru","by/4.0","T-80BVM"],
 ["EC725 Caracal","4/43/EC_725_Caracal.JPG","Matthieu Sontag (Mirgolth)","by-sa/3.0",null],
 ["Shahed-129","4/4e/Shahed_129.jpg","Fars Media Corporation","by/4.0",null],
 ["PL-15 / PL-15E","b/ba/PL15E_air-to-air_missile.jpg","Z3144228","PD","PL-15E · Exhibition model"],
 ["Type 12 SSM (Extended)","e/e2/JGSDF_TYPE_12_SSM.jpg","あおのひーたん","by-sa/4.0","Type 12 · Family reference"],
 ["BTR-82AM","7/7a/БТР-82АМ.jpg","Mil.ru","by/4.0",null],
 ["Dingo II MRAP","6/6a/Dingo2SerbianArmedForces.jpg","Rajnmetal92","by-sa/4.0","Dingo 2 · Ambulance variant"],
 ["TB001 Twin-Tailed Scorpion","6/6c/PLA_TB-001_JD-1052_2024-07-08.jpg","Japan Ministry of Defense / Japan Air Self Defense Force","by/4.0",null],
 ["BZK-005 Chang Eagle","2/26/BZK-005,_20220804.jpg","航空自衛隊","by/4.0",null],
 ["Eurodrone (MALE RPAS)","c/ca/Eurodrone_at_Paris_Air_Show_2025.jpg","Tangopaso","by-sa/3.0","Eurodrone · Exhibition model"],
 ["FP-5 Flamingo","c/c4/Flamingo_MSPO2026.jpg","Michał Derela","by-sa/4.0",null],
 ["Gripen E","7/74/Gripen_E_at_Aero_India_2025.jpg","Bssasidhar","PD",null],
 ["M1A2 Abrams SEPv3","d/d7/M1A2_Sep_v3.jpg","Sgt. James Dunn","PD",null],
 ["K2 Black Panther","1/16/K2_Black_Panther.jpg","Ai261028","by/4.0",null],
 ["J-20 Mighty Dragon","7/7b/J-20_(cropped).jpg","Alert5","by-sa/4.0",null],
 ["A-10 Thunderbolt II","7/7e/A-10_Thunderbolt_II.jpg","Chief Master Sgt. David L. Stuppy","PD",null],
 ["KC-46 Pegasus","e/ed/KC-46_Pegasus_(52253521656).jpg","Airwolfhound from Hertfordshire, UK","by-sa/2.0",null],
 ["RQ-4 Global Hawk","9/9d/Global_Hawk_1.jpg","U.S. Air Force photo by Bobbi Zapka","PD",null],
 ["XQ-58 Valkyrie","8/84/U.S._Marine_Corps_XQ-58A_Valkyrie.jpg","U.S. Air Force","PD","XQ-58A"],
 ["Bayraktar TB3","8/85/Baykar_Bayraktar-TB3.png","tolgaozbekcom","by/3.0",null],
 ["SCALP/Storm Shadow","7/7c/Storm_Shadow_SCALP_Mockup_ILA_2018.jpg","Boevaya mashina","by-sa/4.0","SCALP · Exhibition model"],
 ["NSM Naval Strike Missile","2/23/Naval_Strike_Missile_(NSM).jpg","Peterdx","PD",null],
 ["NASAMS","5/52/NASAMS.jpg","Ministerie van Defensie","by-sa/4.0",null],
 ["VBMR Griffon","f/fe/Griffon_VBMR.jpg","Alexandre ZEIGER","by-sa/4.0",null],
 ["HIMARS","8/82/HIMARS.jpg","Spc. Russell J. Good","PD",null],
 ["X-37B Space Plane","8/80/OTV-2_X-37B.jpg","Boeing","PD",null],
 ["E-7A Wedgetail","d/d9/E-7A_WEDGETAIL.jpg","Johntorcasio","by-sa/4.0",null],
 ["Piranha V","d/d9/TBT_8x8_PIRANHA_V.jpg","MApN","by-sa/3.0",null],
 ["Altay Tank","e/eb/Altay_Tank.jpg","Emir GEÇİR","PD",null],
 ["Soryu-class Submarine","4/45/Sōryū-class_Submarine_in_Yokosuka2023.jpg","Charlie fong","by-sa/4.0",null],
 ["Akash-NG","0/0d/Akash_NG_Surface_to_Air_Missile.png","FoxtAl","by-sa/4.0",null],
 ["IRIS-T SLM","c/c8/IRIS-T_SLM.jpg","ArmyInform","by/4.0",null],
 ["Arrow 3","a/ab/Arrow-3_Feb-25-2013_(a).jpg","United States Missile Defense Agency","PD","Arrow 3 · Test"],
 ["SPEAR 3","f/fb/SPEAR3Deployed2.jpg","Bumper12","by-sa/4.0",null],
 ["SPY-6 AMDR","7/7e/AN_SPY-6_AMDR.jpg","U.S. Naval Sea Systems Command Official Web-Site","PD","SPY-6 · Test installation"],
 ["Crotale NG","7/77/Crotale_NG_P1220851.jpg","David Monniaux","by-sa/3.0",null],
 ["Javelin FGM-148F","c/cf/FGM-148_Javelin_(5160721562).jpg","U.S. Army Alaska (USARAK) from Anchorage, Alaska, U.S.","by/2.0","Javelin · Variant unspecified"],
 ["F-117 Nighthawk","6/6d/F-117_Nighthawk_(2152064930).jpg","USAF Technical Sgt. Marvin Lynchard[2][3]","PD",null],
 ["F-14 Tomcat","1/19/F-14_Tomcat.jpg","Ad02","by/3.0",null],
 ["E-3 Sentry AWACS","c/c5/E-3_Sentry_Airborne_Warning_and_Control_System_(AWACS)_conducts_a_mission.jpg","Senior Airman Roslyn Ward","PD",null],
 ["Tu-160 Blackjack","a/ad/Tu-160_(12467428634).jpg","Rob Schleiffert","by-sa/2.0",null],
 ["Vision 60 Q-UGV","0/09/Ghost_Robotics_Vision_60_Q-UGV_Demo_(7351260).jpeg","U.S. Space Force photo by Senior Airman samuel becker","PD",null],
 ["Borei-class Submarine","5/5d/Borei.jpg","Walle83","PD",null],
 ["THeMIS UGV","9/9a/THeMIS_5th_generation_UGV.jpg","Milrem Robotics","by-sa/4.0","THeMIS · Fifth generation"],
 ["Jaguar EBRC","f/fa/EBRC_Jaguar.jpg","Fabien A./ Nicolas de P./French Army","CC0",null],
 ["T-90A / T-90M Proryv MBT","b/b5/T-90A.jpg","Vitaly Kuzmin","by-sa/3.0","T-90A"],
 ["Kilo / Improved Kilo SSK","1/15/Kilo-class_in_SPb.JPG","Mike1979 Russia","by-sa/3.0","Project 636M"],
 ["Su-30MKI Flanker-H","b/b9/SU-30MKI-g4sp_-_edit_1.jpg","Shot by: g4sp","by-sa/2.0",null],
 ["Type 039/A/B Yuan-class SSK","5/5e/Chinese_Type_039A_submarine.jpg","Darkranch23 at English Wikipedia","PD","Type 039A"],
 ["Baykar Akinci","6/6e/Baykar_Akinci.jpg","emirhandr","by-sa/4.0",null],
 ["Elbit Hermes 900","3/34/Elbit_Hermes_900.jpg","Tio Skill","by-sa/4.0",null],
 ["MQ-25 Stingray","1/10/Boeing_MQ-25_Stingray.JPG","U.S. Navy photo courtesy of The Boeing Co.","PD","MQ-25 · Demonstrator"],
 ["Mohajer-6","8/8e/Mohajer-6.jpg","Erfan Kouchari · Tasnim News Agency","by/4.0","Mohajer-6 · Largest aircraft shown"],
 ["Bushmaster PMV (Protected Mobility Vehicle)","a/a2/Bushmaster_PMV_on_display_at_the_AWM_October_2018.jpg","Nick-D","by-sa/4.0",null],
 ["VCC-80 Dardo IFV","e/e7/Dardo_1.jpg","Italian Army","by/2.5",null],
 ["SYPAQ Corvo PPDS","1/1d/Sypaq_Corvo_PCG_1.jpg","Bernard Ferrer, PTV News","PD",null],
 ["ZALA Lancet-3","1/1c/ZALA_Lancet_at_IDEX_2025.jpg","Mztourist","by/4.0","Lancet · Variant unspecified"],
 ["Orlan-10","f/f2/Orlan-10.jpg","Mil.ru","by/4.0",null],
 ["Threod Systems EOS C","1/1d/Droon_EOS_C_VTOL_(03).jpg","Jaan Künnap","by-sa/4.0",null],
 ["R-360 Neptune Anti-Ship Missile","4/43/Neptune_R-360_missile,_Kyiv_2021,_05.jpg","VoidWanderer","by-sa/4.0",null],
 ["HAVOC 8x8 RCV","8/87/HAVOC_RCV.jpg","Taavi Soot","by-sa/4.0",null],
 ["LAH (Light Armed Helicopter)","7/70/LAH_prototype.jpg","Flyblackarrow","by-sa/4.0","LAH · Prototype"],
 ["Oyashio-class SSK","1/10/Oyashio-class_submarine_Yaeshio_(SS_598).jpg","Ronald Gutridge, U.S. Navy","PD",null],
 ["Type 90 MBT","4/45/MBT_type_90.jpg","Matiasleon2110","by-sa/4.0",null],
 ["J-16 Strike Flanker","8/8a/J-16_2021.jpg","Mil.ru","by/4.0",null],
 ["SA 342 Gazelle","c/c1/SA342_Gazelle_-_RIAT_2013_(12617770483).jpg","Tim Felce (Airwolfhound)","by-sa/2.0",null],
 ["Northrop Grumman MQ-8C Fire Scout","e/e4/Northrop_Grumman_MQ-8C_Fire_Scout_on_display_at_the_2015_Australian_International_Airshow.jpg","Bidgee","by-sa/3.0",null],
 ["S-350E Vityaz","0/06/S-350E_Vityaz_-_MAKS2013firstpix01.jpg","Vitaly V. Kuzmin","by-sa/4.0",null],
 ["T-15 Armata (Object 149)","2/27/T-15_in_Alabino_sideview.jpg","Vitaly V. Kuzmin","by-sa/4.0",null],
 ["Kurganets-25","f/f1/Kurganets-25_(41204914274).jpg","Dmitriy Fomin from Moscow, Russia","by/2.0",null],
 ["ZBD-04A IFV","5/5c/ZBD-04A_IFV_20170716.jpg","Tyg728","by-sa/4.0",null],
 ["HAL CATS Warrior","4/43/Hal_cats_warrior.jpg","ARENA MASON","PD","CATS Warrior · Model"],
 ["WB Group FlyEye","c/cb/UAV_FlyEye_09.jpg","VoidWanderer","by-sa/4.0",null],
 ["Insitu ScanEagle","6/6c/Insitu_ScanEagle_X200_‘N202SE’.jpg","HawkeyeUK","by-sa/2.0",null],
 ["Bohdana 2S22 Self-Propelled Howitzer","4/4c/2S22_Bohdana_SPH,_Kyiv_2018,_01.jpg","VoidWanderer","by-sa/4.0",null],
 ["Skyranger 30","c/c7/Boxer_Skyranger_30_at_ILA-2026.jpg","Boevaya mashina","by-sa/3.0/de","Skyranger 30 · Turret on Boxer"],
 ["LRASM AGM-158C","3/34/Long_Range_Anti-Ship_Missile_(LRASM)_launches_from_an_Air_Force_B-1B_Lancer.jpg","DARPA photo","PD","LRASM · Flight test"],
 ["NSM (Naval Strike Missile)","2/23/Naval_Strike_Missile_(NSM).jpg","Peterdx","PD",null],
 ["Gowind Corvette","d/d7/ENS_El_Fateh_Aug_2022_(cropped).jpg","Petty Officer 3rd Class Ezekiel Duran","PD","El Fateh · Gowind class"],
 ["Meteor BVRAAM","e/e6/Meteor_Missile_in_EuroFighter.JPG","Ashlyak at ml.wikipedia","by-sa/3.0","Meteor · On display"]
];
for(const [name,path,author,terms,scope] of mediaRows){
 const file=encodeURIComponent(path.slice(5));
 const loc=path.slice(0,5)+file;
 const root="https://upload.wikimedia.org/wikipedia/commons/";
 const [type,version,region]=terms.split("/");
 const free=type==="PD"||type==="CC0";
 const label=scope||name;
 photos[name]={src:root+"thumb/"+loc+"/960px-"+file,original:root+loc,
  source:commons+file,alt:label,label,credit:author+(free?" · "+(type==="PD"?"Public domain":"CC0"):""),
  license:terms==="LO"?"https://www.etalab.gouv.fr/licence-ouverte-open-licence":terms==="OGL"?"https://www.nationalarchives.gov.uk/doc/open-government-licence/version/1/":free?null:"https://creativecommons.org/licenses/"+terms+"/",
  terms:terms==="LO"?"Licence Ouverte 2.0":terms==="OGL"?"OGL 1.0":free?null:"CC "+type.toUpperCase()+" "+version+(region?" "+region.toUpperCase():"")};
}
const manufacturerReferences={"Type 26 Frigate":"https://www.baesystems.com/en-aus/insight/hunter","ARCHER 155mm":"https://www.baesystems.com/en-us/product/archer","Dreadnought-class Submarine":"https://www.baesystems.com/en/article/major-contract-funds-new-nuclear-deterrent-submarines","Aeronautics Orbiter 4":"https://aeronautics-sys.com/systems/orbiter-4/","Airbus SIRTAP":"https://www.airbus.com/en/products-services/defence/uas/sirtap"};
const manufacturerMedia = [
["CA-1 Europa","https://helsing.ai/assets/image/a10a25aa1a96c79844e0cd352e64ebebfae03c70-1170x2532.png%3Fw%3D1024%26h%3D2216%26fit%3Dcrop%26auto%3Dformat?q=95&w=1920","https://helsing.ai/fr/europa","Helsing","CA-1 Europa · Concept"],
["Helsing HX-2","https://helsing.ai/assets/image/07705a34ae13558b42b3767f3f0532d079a46190-780x1688.png%3Fw%3D1024%26h%3D2216%26fit%3Dcrop%26auto%3Dformat?q=95&w=1920","https://helsing.ai/fr/hx-2","Helsing","HX-2 · Manufacturer visual"],
["Patroller MALE","https://www.safran-group.com/sites/default/files/crops/rt_i_3_2/public/paragraph/6822/img/original/SAF2023_0426216.jpg?itok=f6_YQxN6","https://www.safran-group.com/fr/produits-services/patrollertm-systeme-drone-tactique-longue-endurance-multi-missions-multi-capteurs","Safran","Patroller in flight"],
["DroneSentry-C2 Enterprise","https://images.squarespace-cdn.com/content/v1/660a32624c94dd36e509baf3/1760479584585-C06QDGPF455FOFF6T4NA/C2E_PR_Image1.png","https://www.droneshield.com/media/press-releases/droneshield-launches-dronesentry-c2-enterprise","DroneShield","DroneSentry-C2 Enterprise · Software"],
["Saildrone Surveyor","https://cdn.prod.website-files.com/6a268da227b7aa2e691442f5/6a2c0b5c6ef833e17f42b4ec_img-surveyor.svg","https://www.saildrone.com/platform/surveyor","Saildrone","Surveyor · Line drawing"],
["SCANTER 5502 / 5602","https://www.terma.com/media/1sxed2r4/terma-scanter-smr-radar.jpg?center=0.4975090625798559%2C0.5016666666666667&height=960&mode=crop&width=960","https://www.terma.com/products/radars/surface-movement-radar","Terma","SCANTER · Surface movement radar"],
["RFA ONE","https://www.rfa.space/wp-content/uploads/RFA_frontside_ortho-scaled.png","https://www.rfa.space/rfa-one/","Rocket Factory Augsburg","RFA ONE · Rendering"],
["TRML-4D","https://dam.hensoldt.net/transform/2b7015d2-da3e-47c6-a692-2296143c045f/DJI-0782-Right-1?format=webp&io=transform%3Afit%2Cwidth%3A1280%2Cheight%3A720&quality=90","https://www.hensoldt.net/fr/products/trml-4d-air-surveillance-and-target-acquisition-radar","HENSOLDT","TRML-4D · Radar at test site"],
["Challenger 3","https://rbsl.com/img/asset/YXNzZXRzL25ld3MtaW1hZ2VzLzI2MDEtY3IzLWNyZXdlZC1maXJpbmcuanBn/x2601-cr3-crewed-firing.jpg%2Cqp%3Dnews_rectangle%2Cas%3D69ed9b2f03790b1ab59fc59b50be5f4e.pagespeed.ic.-Nq73LLPeL.webp","https://rbsl.com/news-and-events/news/challenger-3-reaches-key-milestone","RBSL","Challenger 3 · Trials"],
["AN/TPY-2","https://prd-sc102-cdn.rtx.com/raytheon/-/media/ray/what-we-do/missile-defense/strategic-sensor-systems/antpy2-army-navy-transportable-radar-surveillance/2021-04/images/pelham-tpy-2-unit-1-036z_resize.jpg?rev=744c80f6060841a38e192ffd3a6de01b&rid=3c10bf193cd441d78c26f722a4c0dd72","https://www.rtx.com/raytheon/what-we-do/strategic-missile-defense/antpy-2","Raytheon","AN/TPY-2 · Radar unit"],
["Puma AE UAS","https://www.avinc.com/wp-content/uploads/2026/04/Product-Page_SUA_Puma-3-AE_Hero.webp?quality=100","https://www.avinc.com/solution/puma-3-ae/","AeroVironment","Puma 3 AE · Family reference"],
["Tomahawk Block V","https://prd-sc102-cdn.rtx.com/raytheon/-/media/ray/what-we-do/sea/tomahawk/2024-03/tomahawk_flight_1600x900.jpg?rev=a7f14a980c714dd9a5fad5c58ae70722&rid=edcd8a86626d4ad385d23f14ac3f8057","https://www.rtx.com/raytheon/what-we-do/sea/tomahawk-cruise-missile","Raytheon","Tomahawk · Block unspecified"],
["VL-MICA","https://www.mbda-systems.com/sites/mbda/files/styles/c_media_slider_2__md/public/2024-07/MBDA_0169395_WEB.jpg?itok=w-U7pQfk","https://www.mbda-systems.com/products/force-protection/vl-mica-family/vl-mica","MBDA","VL MICA"],
["Oerlikon Skyshield","https://www.rheinmetall.com/Rheinmetall%20Group/Systeme%20und%20Produkte/Flugabwehrsysteme/Stationaere%20Flugabwehr/1365/image-thumb__1365__image-container/Rheinmetall-Stationaere-Flugabwehr-Oerlikon-Skyshield.e01c4b45.jpg?1677277833=","https://www.rheinmetall.com/en/products/air-defence-systems/stationary-air-defence","Rheinmetall","Oerlikon Skyshield"],
["Mistral SHORAD","https://www.mbda-systems.com/sites/mbda/files/inline-images/3000-mistral3-13-article.jpg","https://www.mbda-systems.com/new-milestone-mbda-2000th-mistral-3-has-been-out-production","MBDA","Mistral 3"],
["Sea Ceptor (CAMM)","https://www.mbda-systems.com/sites/mbda/files/styles/product_system__system_specifications_image__2xl/public/interactive_images/2025-01/sea-ceptor-main-image.png?itok=kfOvr95V","https://www.mbda-systems.com/products/force-protection/camm-family/sea-ceptor","MBDA","Sea Ceptor"],
["UVision Hero-120","https://uvisionuav.com/wp-content/uploads/2025/08/Hero120_newlogo-Large-1-e1756720532425.png","https://uvisionuav.com/loitering-munitions/hero-120/","UVision","HERO 120"],
["Tekever AR3 StormShroud","https://www.tekever.com/wp-content/uploads/2026/02/TEKEVER-AR3-Powers-New-RAF-Electronic-Warfare-Capability.jpeg","https://www.tekever.com/news/tekever-ar3-powers-new-raf-electronic-warfare-capability/","TEKEVER","AR3 · StormShroud"],
["Black Hornet 4 (PRS-IV)","https://defense.flir.com/globalassets/defense/images/product-lync-images/black_hornet_4_close_up-1.jpg","https://defense.flir.com/defense-products/black-hornet-4-prs/","Teledyne FLIR","Black Hornet 4 · Close-up"],
["Mistral MANPADS","https://www.mbda-systems.com/sites/mbda/files/styles/product_system__system_specifications_image__2xl/public/interactive_images/2025-11/mbda_0155692_header.jpg?itok=UiRT2lYG","https://www.mbda-systems.com/products/force-protection/mistral-family/mistral-manpads","MBDA","Mistral · Portable system"],
["Sea Venom","https://www.mbda-systems.com/sites/mbda/files/styles/c_media_slider_2__md/public/2024-07/MBDA_0167513_WEB.jpg?itok=y8Q5x8pW","https://www.mbda-systems.com/products/tactical-strike/sea-venom-anl","MBDA","Sea Venom / ANL"],
["Exocet MM40 Block 3C","https://www.mbda-systems.com/sites/mbda/files/styles/c_media_slider_2__md/public/2024-08/MBDA_0206825_WEB.jpg?itok=bcWKSPJv","https://www.mbda-systems.com/products/deep-strike/exocet-family/exocet-mm40-block-3c","MBDA","Exocet MM40 Block 3C"],
["AN/APG-83 SABR","https://media.northropgrumman.com/37ccc80a-266a-45fa-a49a-b4720165afac/Northrop%20Grumman%20Drives%20Fleet%20Modernization%20with%201000th%20Delivery%20of%20SABR%20AESA%20Radar%20System_Resized_Original%20file.jpg","https://www.northropgrumman.com/what-we-do/mission-solutions/radars/sabr-scalable-agile-beam-radar-apg-83-aesa","Northrop Grumman","AN/APG-83 · SABR radar"],
["Leclerc XLR","https://knds.com/_next/image?q=75&url=%2Fsequences%2Fleclerc_image_seq_intro%2FLCRC_HEADER_A_03_00086.webp&w=3840","https://knds.com/fr/produits/systemes/leclerc-xlr","KNDS","Leclerc XLR · Rendering"],
["DeltaQuad Evo","https://a.storyblok.com/f/294510/4752x2970/c5be46efb1/deltaquad-evo_scale-50_.png/m/768x0/filters%3Aquality%2880%29%3Aformat%28webp%29%3Ano_upscale%28%29","https://www.deltaquad.com/products/evo/","DeltaQuad","Evo · Air vehicle"],
["Delair DT-26","https://delair.aero/wp-content/uploads/2016/09/02-dt26M-front-300x200.jpg","https://delair.aero/delair-commercial-drones-2/uav-dt26m/","Delair","DT26M · Family reference"],
["Patria Passive Radar","https://www.patriagroup.com/sites/default/files/styles/front_page_header_mobile_768x870/public/images/Patria-WISPR-main1.jpg?itok=8u8GyKDX","https://www.patriagroup.com/products-and-services/defence-and-weapon-systems/intelligence-and-surveillance/patria-wispr","Patria","WISPR · Passive radar"],
["CAMM-ER","https://www.mbda-systems.com/sites/mbda/files/styles/c_media_slider_2__md/public/2024-07/MBDA_0179497_WEB.jpg?itok=E4isZOBQ","https://www.mbda-systems.com/products/force-protection/camm-family/camm-er","MBDA","CAMM-ER"],
["JLTV","https://oshkoshdefense.com/wp-content/uploads/2024/05/Oshkosh-Defense-JLTV-GP-Front-1.webp","https://oshkoshdefense.com/vehicles/light-tactical-vehicles/jltv/","Oshkosh Defense","JLTV · General Purpose"],
["AN/APG-81 AESA Radar","https://media.northropgrumman.com/46fe26e5-f69b-495b-a713-b385000f64d2/AN-APG-81-AESA-Fire-Control-Radar-1K-Milestone-Campaign-img2_Original%20file.jpg?width=3840","https://www.northropgrumman.com/what-we-do/mission-solutions/advanced-sensing/an-apg-81-active-electronically-scanned-array-aesa-fire-control","Northrop Grumman","AN/APG-81 · Radar antenna"],
["Bushmaster M242","https://media.northropgrumman.com/52dc55a4-2493-41a4-a93c-b433001cc8bb/m242-bushmaster-chain-gun-hero-001_Original%20file.jpg?mw=3840","https://www.northropgrumman.com/what-we-do/advanced-weapons/armament-systems/bushmaster-chain-guns/25x137mm","Northrop Grumman","M242 Bushmaster"],
["Luna NG Tactical UAS","https://www.rheinmetall.com/Rheinmetall%20Group/Systeme%20und%20Produkte/Unbemannte%20Luftfahrzeuge/1105/image-thumb__1105__image/Rheinmetall-Luna-NG.69d94cc3.jpg?1730201643=","https://www.rheinmetall.com/en/products/uncrewed-systems-and-autonomous-navigation-technology/luna-uncrewed-air-supported-reconnaissance-system","Rheinmetall","LUNA NG"],
["TAI Aksungur","https://tusas.com/content/images/uploads/originals/1%2C185%2C1576.png","https://tusas.com/en/products/uav/high-payload-capacity-uas/aksungur","Turkish Aerospace","AKSUNGUR"],
["Sky-Watch RQ-35 Heidrun","https://sky-watch.com/wp-content/uploads/2026/10/heidrun-launch-2.jpg.webp","https://sky-watch.com/products/rq-35-heidrun/","Sky-Watch","RQ-35 Heidrun · Launch"],
["Malloy T-150","https://cf-images.eu-west-1.prod.boltdns.net/v1/jit/3468649950001/5f183ecf-b9c3-499c-b374-f49c44944060/main/1280x720/30s634ms/match/image.jpg","https://www.malloyaeronautics.com/heavy-lift-uas/t150","Malloy Aeronautics","T-150 · Video still"],
["Skydweller (Solar HALE)","https://www.skydweller.aero/wp-content/uploads/2024/05/SKYDWELLER_151_resized.jpg","https://www.skydweller.aero/about/","Skydweller Aero","Skydweller · Rollout"],
["MQ-9B SeaGuardian","https://www.ga-asi.com/images/BlogFeaturedImages/mq9b-seaguardian-img1.jpg","https://www.ga-asi.com/remotely-piloted-aircraft/mq-9b-seaguardian","General Atomics Aeronautical","MQ-9B SeaGuardian"],
["THeMIS C-UAS","https://milremrobotics.com/wp-content/uploads/2026/04/Themis_CUAS_Frankenburg_Concept_Green-1024x576.png","https://milremrobotics.com/counter-uas-solutions/","Milrem Robotics","THeMIS · Counter-UAS concept"],
["Dronetag RIDER","https://help.dronetag.com/cs/img/dronetag-rider/RIDER_dimensions_parts.png","https://help.dronetag.com/cs/dronetag-rider/specification/","Dronetag","RIDER · Product drawing"],
["MICA NG","https://www.mbda-systems.com/sites/mbda/files/styles/c_media_slider_2__md/public/2024-07/MBDA_0151053_WEB.jpg?itok=1FFdAh_P","https://www.mbda-systems.com/products/air-dominance/mica-family/mica-ng","MBDA","MICA · Family reference"],
["AS21 Redback IFV","https://www.hanwha.com/upload/company/component/20241224/1735021047240.webp","https://www.hanwha.com/companies/hanwha-aerospace.do","Hanwha Aerospace","Redback · Infantry fighting vehicle"],
["Red Cat Black Widow","https://storefront.redcat.red/wp-content/uploads/2026/10/black-widow-flight-hero.jpg","https://storefront.redcat.red/systems/black-widow/","Red Cat","Black Widow in flight"],
["Saab / UMS Skeldar V-200","https://umsskeldar.aero/wp-content/uploads/v200-over-the-sea-top-view-01.jpg","https://umsskeldar.aero/unmanned-vtol-system-v-200-skeldar/","UMS SKELDAR","V-200 · Top view"]
];
for(const [name,src,source,credit,label] of manufacturerMedia){
 photos[name]={src,source,credit,label,alt:label,manufacturerImage:true};
}
photos["Suffren-class SSN (Barracuda programme)"]=photos["Suffren-class Submarine"];
photos["PrSM Precision Strike Missile"]=photos["PrSM (Precision Strike Missile)"];
photos["AGM-158B JASSM-ER"]=photos["AGM-158 JASSM-ER"];
photos["VL MICA"]=photos["VL-MICA"];
photos["AeroVironment Switchblade 300"]=photos["Switchblade 300"];
const featureOrder = new Map(["F-35 Lightning II","Rafale F4","Leopard 2A7+","CAESAR","Eurofighter Typhoon","MQ-9 Reaper","Iron Dome","Patriot PAC-3","F-22 Raptor","A400M Atlas","K2 Black Panther","M1A2 Abrams SEPv3","B-21 Raider","AH-64E Apache Guardian","VBMR Griffon","Jaguar EBRC","Patroller MALE","Helsing HX-2","TRML-4D","AN/APG-81 AESA Radar","RBE2-AA AESA","Toutatis","Black Hornet 4 (PRS-IV)","Challenger 3","Switchblade 300","Switchblade 600","Schiebel Camcopter S-100","Ground Master 200","Charles de Gaulle","ARCHER 155mm","AS21 Redback IFV","Delair DT-26","DeltaQuad Evo","Tekever AR3 StormShroud","MQ-9B SeaGuardian","Oerlikon Skyshield","UVision Hero-120","Red Cat Black Widow","Airbus SIRTAP","Sea Ceptor (CAMM)","CAMM-ER","Mistral MANPADS","AN/TPY-2","JLTV","Luna NG Tactical UAS","Sky-Watch RQ-35 Heidrun","Saab / UMS Skeldar V-200","Aeronautics Orbiter 4","THeMIS C-UAS","SCANTER 5502 / 5602","DroneSentry-C2 Enterprise","Skydweller (Solar HALE)","RFA ONE","CA-1 Europa"].map((name,index)=>[name,index]));
function featuredFirst(items){
 return [...items].sort((a,b)=>(featureOrder.get(a.name)??Infinity)-(featureOrder.get(b.name)??Infinity));
}

// Only editorial aliases of the same model belong here. Keep distinct variants separate.
const sameModel = [["Switchblade 600","AeroVironment Switchblade 600"],["Eurodrone MALE","Eurodrone (MALE RPAS)"],["PrSM (Precision Strike Missile)","PrSM Precision Strike Missile"],["Meteor BVR Missile","Meteor BVRAAM"],["AGM-158B JASSM-ER","AGM-158 JASSM-ER"],["VL-MICA","VL MICA"],["Storm Shadow / SCALP EG","SCALP/Storm Shadow"],["NSM Naval Strike Missile","NSM (Naval Strike Missile)"],["Gowind-class Corvette","Gowind Corvette"],["Switchblade 300","AeroVironment Switchblade 300"],["LRASM AGM-158C","LRASM"],["Suffren-class SSN (Barracuda programme)","Suffren-class Submarine"]];
function groupModels(items){
 const groups = new Map(), keys = new Map();
 for(const group of sameModel)for(const name of group)keys.set(name,group[0]);
 for(const item of items){
   const key=keys.get(item.name)||item.name;
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(item);
 }
 return [...groups].map(([key,records])=>{
   const score=p=>(FLAGSHIP_PRODUCTS[p.name]?16:0)+(p.summary?8:0)+(photos[p.name]?4:0)+(p.name===key?2:0)+(p.source_url?1:0);
   const main=records.reduce((a,b)=>score(b)>score(a)?b:a);
   return {...main,aliases:records.filter(p=>p!==main)};
 });
}
function byName(products,name){
 return products.find(p=>p.name===name||p.aliases?.some(a=>a.name===name));
}
const cleanText=x=>x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
function matchQuery(item,search){
 const words=cleanText(search).split(" ");
 const rows=[item,...(item.aliases||[])];
 const text=cleanText(rows.flatMap(p=>[p.name,p.manufacturer,p.company,p.category,p.product_type,p.role,p.summary,p.status]).join(" "));
 const models=rows.map(p=>cleanText(p.name).replace(/ /g,""));
 const compact=words.join("");
 if(words.length<=3 && /^[a-z]{1,6}\d+[a-z]*$/.test(compact)){
   return models.some(n=>new RegExp(compact+"(?![0-9])").test(n));
 }
 return words.every(t=>text.includes(t)||models.some(n=>n.includes(t)));
}

function PhotoCredit({item}){
 const photo=photos[item.name];
 if(!photo)return null;
 return <span className="text-[11px] leading-4 text-slate-500 block mt-1 font-normal" onClick={e=>e.stopPropagation()}>
 <a className="underline" href={photo.source} target="_blank" rel="noopener noreferrer">{photo.credit}</a>
 {photo.license&&<> · <a className="underline" href={photo.license} target="_blank" rel="noopener noreferrer">{photo.terms||"CC BY-SA 4.0"}</a></>}</span>
}
function EquipmentVisual({item,compact=false}){
 const [attempt,retry]=useState(0);
 const photo=photos[item.name];
 const src=attempt===0?photo?.src:attempt===1?photo?.original:null;
 if(src)return <div className="absolute inset-0 bg-slate-100 flex flex-col items-center">
 <img key={src} src={src} loading="lazy" decoding="async" alt={photo.alt} referrerPolicy="no-referrer" className="w-full object-contain flex-1 min-h-0" onError={()=>retry(attempt+1)}/>
 {!compact&&<span className="truncate px-2 text-[11px] font-medium py-1 bg-slate-900 w-full text-center text-white">{photo.label}</span>}
 </div>;
 if(compact)return <div className="bg-white rounded p-1"><ManufacturerLogo name={item.manufacturer} sizeClass="w-10 h-10" fallback={<Building2 size={26}/>}/></div>;
 return <><ProductMark item={{...item,role:item.role||(item.product_type||"").replace(/_/g," ")}}/>
 {<span className="absolute inset-x-0 bottom-1 text-center text-[10px] text-slate-300">{photo?"Image unavailable":"No confirmed image"}</span>}</>;
}

function ProductMark({item}){
 const Icon=CATEGORIES.find(c=>c.value===item.category)?.icon||Package;
 return <div className="absolute inset-0 flex flex-col items-center justify-center gap-3" style={{background:"radial-gradient(ellipse at top right,#195361,#122339 78%)"}}>
 <div className="bg-white rounded-xl flex items-center justify-center w-14 h-14 p-2"><ManufacturerLogo key={item.manufacturer} name={item.manufacturer} sizeClass="w-full h-full" fallback={<Icon className="w-7 h-7 text-slate-800"/>}/></div>
 <span className="text-xs font-medium text-teal-100 tracking-wide">{item.role}</span></div>
}

function wikipediaSourceUrl(name) {
 return "https://en.wikipedia.org/wiki/Special:Search?search="+encodeURIComponent(name);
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
  const [order,sortBy]=useState("featured"),[layout,display]=useState("cards");
  const [usage,setUsage]=useState("");
  const [sourced,setSourced]=useState(false);
  const [unavailable,setUnavailable]=useState(false);
  const manufacturers=[...new Set(products.flatMap(p=>[p,...p.aliases].flatMap(a=>[a.manufacturer,a.company])).filter(Boolean).concat(new URLSearchParams(location.search).get("manufacturer")||[]).filter(n=>n!=="all"))].sort((a,b)=>a.localeCompare(b));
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

  const [illustrated,setIllustrated]=useState(false);
const goToCompanyProfile = (e, manufacturer) => {
    e.stopPropagation();
    const brand=canonical(manufacturer);
    if(briefs.some(b=>b.manufacturer===brand)){navigate("/private-players?company="+encodeURIComponent(brand));return}
    setProfileName(manufacturer);
  };

  useEffect(() => {
    const controller = new AbortController();
    const fetchProducts = async () => {
      try {
        const rows = await loadProducts(API, controller.signal);
        setProducts(featuredFirst(groupModels(catalogue(rows))));
      } catch (error) {
        if (controller.signal.aborted) return;
        setUnavailable(true);setProducts(featuredFirst(groupModels(catalogue([]))));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    fetchProducts();
    return () => controller.abort();
  }, []);

  useEffect(()=>{
    const item=new URLSearchParams(location.search).get("item");
    if(item&&products.length){
      const match=byName(products,item);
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
    if(illustrated)filtered=filtered.filter(p=>illustrated==="official"?photos[p.name]?.manufacturerImage:photos[p.name]);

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
      filtered = filtered.filter(p => [p,...p.aliases].some(a=>matches(a,selectedManufacturer)));
    }

    if(searchTerm)filtered=filtered.filter(p=>matchQuery(p,searchTerm));
    if(order!=="featured")filtered=[...filtered].sort((a,b)=>(order==="maker"?String(a.manufacturer).localeCompare(String(b.manufacturer)):order==="name"?0:Number(!!b.summary)-Number(!!a.summary))||a.name.localeCompare(b.name));
    setFilteredProducts(filtered);
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, selectedSubType, selectedManufacturer, products,sourced,illustrated,usage,order]);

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
                {c.label} <span className="opacity-70">{c.value==="all"?products.length:products.filter(p=>p.category===c.value).length}</span>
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
            placeholder="Search model, alias or company…"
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
        <button aria-pressed={illustrated==="official"} className={illustrated==="official"?"bg-slate-900 text-white px-4 py-2 rounded-full":"border border-slate-300 rounded-full px-4 py-2"} onClick={()=>setIllustrated(illustrated==="official"?false:"official")}>Manufacturer images · {products.filter(p=>photos[p.name]?.manufacturerImage).length}</button>
        <button aria-pressed={illustrated===true} className={illustrated===true?"bg-slate-900 text-white px-4 py-2 rounded-full":"border border-slate-300 rounded-full px-4 py-2"} onClick={()=>setIllustrated(illustrated!==true)}>{illustrated===true?"✓ ":""}With images · {products.filter(p=>photos[p.name]).length}</button>
        <button aria-pressed={sourced} className={sourced?"bg-teal-800 text-white px-4 py-2 rounded-full":"border border-teal-200 text-teal-800 bg-teal-50 rounded-full px-4 py-2"} onClick={()=>setSourced(!sourced)}>{sourced?"✓ ":""}Sourced briefs · {briefs.length}</button>
        <select aria-label="Filter by product use" className="border rounded-lg bg-white py-2 px-3 max-w-full" value={usage} onChange={e=>setUsage(e.target.value)}><option value="">All uses</option>{[...new Set(products.map(usageOf))].sort().map(v=><option key={v} value={v}>{v.charAt(0).toUpperCase()+v.slice(1)}</option>)}</select>
        <button className="text-slate-600 underline" onClick={()=>{sortBy("featured");setIllustrated(false);setUsage("");setSearchTerm("");setSelectedCategory("all");setSelectedSubType("all");setSelectedManufacturer("all");setSourced(false);navigate("/products",{replace:true})}}>Reset filters</button>
        {unavailable&&<span role="alert">Archive unavailable. Showing sourced profiles only.</span>}
      </div>
      <div className="flex items-center justify-between gap-2 flex-wrap text-sm">
      <div className="flex gap-2">{["cards","list"].map(m=><button key={m} className={"rounded-lg border px-3 py-2 capitalize "+(layout===m?"bg-slate-900 text-white":"bg-white")} aria-pressed={layout===m} onClick={()=>display(m)}>{m}</button>)}<span className="self-center text-xs text-slate-500">{filteredProducts.length} systems</span></div>
      <select aria-label="Sort systems" className="border bg-white rounded-lg p-2" value={order} onChange={e=>sortBy(e.target.value)}><option value="featured">Flagships first</option><option value="name">Name A–Z</option><option value="maker">Manufacturer</option><option value="brief">Sourced briefs first</option></select></div>
      {layout==="list"?<div className="divide-y border rounded-xl bg-white overflow-hidden">{filteredProducts.slice((currentPage-1)*ITEMS_PER_PAGE,currentPage*ITEMS_PER_PAGE).map(p=><button key={p.id} onClick={()=>compareMode?toggleProductForCompare(p):setSelectedProduct(p)} className={"w-full text-left flex gap-4 items-center p-3 hover:bg-slate-50 "+(compareMode&&selectedForCompare.some(x=>x.id===p.id)?"bg-teal-50":"")}>
      <div className="w-24 h-16 shrink-0 relative overflow-hidden rounded bg-slate-100"><EquipmentVisual item={p} compact/></div>
      <div className="flex-1 grid sm:grid-cols-3 gap-1 text-sm items-center"><b>{p.name}</b><span>{p.manufacturer}</span><span className="text-xs text-teal-800 capitalize">{usageOf(p)}</span></div></button>)}</div>:<>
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
                <EquipmentVisual key={product.id} item={product}/>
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

      </>}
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
                          <div className="w-28 h-20 rounded-lg overflow-hidden bg-slate-100 relative flex items-center justify-center"><EquipmentVisual key={product.id} item={product} compact/></div>
{photos[product.name]&&<small className="text-slate-600">{photos[product.name].label}</small>}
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
              <EquipmentVisual key={selectedProduct.id} item={selectedProduct}/>
<span className={`absolute top-3 left-3 text-xs font-medium px-2.5 py-1 rounded-full border ${getStatusStyle(selectedProduct.status)}`}>
                {selectedProduct.editorial?"PRODUCT BRIEF":selectedProduct.status.toUpperCase()}
              </span>
            </div>

            {/* Scrollable body */}
            <div className="overflow-y-auto flex-1 p-6 space-y-5">
              {/* Title + manufacturer */}
              <div>
                <h2 className="font-heading text-xl font-bold text-slate-900 leading-tight">{selectedProduct.name}</h2>
                {!!selectedProduct.aliases?.length&&<p className="text-sm text-slate-500 mt-1">Also listed as {selectedProduct.aliases.map(a=>a.name).join(" · ")}</p>}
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
                  href={photos[selectedProduct.name]?.reference || manufacturerReferences[selectedProduct.name] || selectedProduct.source_url || wikipediaSourceUrl(selectedProduct.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-blue-800 hover:text-blue-900 hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {(photos[selectedProduct.name]?.reference || manufacturerReferences[selectedProduct.name] || selectedProduct.source_url) ? "Primary source" : "Search Wikipedia"}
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
        visual={flagshipEntry&&<EquipmentVisual key={flagshipEntry.product.id} item={flagshipEntry.product}/>}
        credit={flagshipEntry&&<PhotoCredit item={flagshipEntry.product}/>} 
        onClose={() => setFlagshipOpen(false)}
        onNavigateToProduct={(name) => {
          const p = byName(products,name);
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
