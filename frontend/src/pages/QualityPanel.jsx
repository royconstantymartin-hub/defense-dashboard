import React, { useEffect, useState } from "react";
import axios from "axios";
import { API } from "@/App";

const stamp = x => x ? new Date(x).toLocaleString("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}) : "No record";

export default function QualityPanel(){
  const [data,setData]=useState(null);
  const [error,setError]=useState(false);
  const [filter,setFilter]=useState("");
  useEffect(()=>{
    let active=true;
    async function read(){
      try {
        const r=await axios.get(API+"/quality");
        if(active){setData(r.data);setError(false);}
      }catch{if(active)setError(true);}
    }
    read();
    const id=setInterval(()=>{if(!document.hidden)read();},60000);
    return ()=>{active=false;clearInterval(id);};
  },[]);
  useEffect(()=>{if(data && window.location.hash==="#quality")document.getElementById("quality")?.scrollIntoView();},[!!data]);
  if(error || !data)return <div role="status" className="text-sm text-slate-600">{error?"Data freshness unavailable · reload to check your session":"Checking data freshness…"}</div>;
  const {feed,latest,contracts,held,published,pending}=data;
  const fresh=feed.success && Date.now()-Date.parse(feed.success)<43200000 && latest && Date.now()-Date.parse(latest)<86400000 && feed.status==="ok";
  const sources=Object.entries(feed.stats?.accepted_sources||{}).sort((a,b)=>b[1]-a[1]);
  return <section id="quality" className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
    <div className="flex items-center justify-between gap-3 flex-wrap px-4 py-3 bg-slate-900 text-white">
      <strong className="text-sm tracking-wide">Data quality</strong>
      <span className={fresh?"text-emerald-300 text-xs":"text-amber-300 text-xs"}>{feed.status==="running"?"Collecting news…":fresh?"Recent coverage":"Check freshness"} · Latest publication {stamp(latest)}</span>
      <form method="post" action="/_logout" onSubmit={()=>{localStorage.removeItem("token");}}><button type="submit" className="text-xs underline">Lock dashboard</button></form>
    </div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-4 text-slate-600 text-xs">
      {[
        ["Last successful run",stamp(feed.success)],
        ["Sources accepted · last batch",sources.length+" / "+(feed.stats?.inserted??0)+" new articles"],
        ["Transactions",published+" shown · "+held+" held"],
        ["Contracts with active deadline",(contracts.open||0)+" / "+((contracts.open||0)+(contracts.deadline_unknown||0)+(contracts.expired||0))]
      ].map(([label,value])=><div key={label}>{label}<div className="text-sm text-slate-900 font-semibold mt-1">{value}</div></div>)}
    </div>
    <details className="border-t p-4 text-sm text-slate-700" open={window.location.hash==="#quality"||undefined}>
      <summary className="cursor-pointer font-semibold">Source coverage</summary>
      <p className="my-3">News · {feed.status||"not run"} · {feed.stats?.articles_found||0} collected · {feed.stats?.articles_saved||0} accepted. Times shown in your timezone. Refresh the news page after a new run.</p>
      <div className="flex gap-2 flex-wrap">{sources.map(([s,n])=><span key={s} className="rounded bg-slate-100 px-2 py-1 text-xs">{s} · {n}</span>)}</div>
      <p className="my-4">Contracts · {contracts.deadline_unknown||0} missing deadlines · {contracts.expired||0} past deadline. These require follow-up before counting them as opportunities.</p>
      {pending.length > 0 && <><input type="search" aria-label="Filter held transactions" className="border rounded p-2 w-full" placeholder="Search held transactions by company or reason" value={filter} onChange={e=>setFilter(e.target.value)}/>
      <div className="max-h-80 overflow-y-auto">{pending.filter(d=>[d.acquirer,d.target,d.reason].join(" ").toLowerCase().includes(filter.toLowerCase())).map((d,i)=><div key={i} className="border-b py-3">
        <b>{d.acquirer} / {d.target}</b> · {d.reason}
        <p className="text-xs my-1">{String(d.description||"").slice(0,200)}</p>
        {/^https?:\/\//i.test(d.source_url||"") && <a className="text-blue-700 underline" href={d.source_url} target="_blank" rel="noopener noreferrer">Check original source ↗</a>}
      </div>)}</div>
      {held>100 && <small>Latest 100 records shown.</small>}</>}
    </details>
  </section>;
}
