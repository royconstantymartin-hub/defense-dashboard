import React,{useEffect,useRef} from "react";
import {mountDesk} from "./deskView";
import QualityPanel from "./QualityPanel";
import "./desk.css";

export default function Desk({market=false}){
  const node=useRef(null);
  useEffect(()=>mountDesk(node.current,market),[market]);
  return <div className="space-y-4"><div className="di" ref={node}/><QualityPanel/></div>;
}
