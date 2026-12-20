"""Source-first transaction intake. The unattended job never publishes headlines."""
import asyncio
import hashlib
import logging
import re
import uuid
from datetime import datetime, timezone, timedelta
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode
from fastapi import Depends, HTTPException
from pydantic import BaseModel, Field
from typing import Literal, Optional
import quality

log = logging.getLogger("transactions")
CHANNEL = "ma_intake_v3"
EXCLUDE = re.compile(r"\b(?:buys? (?:up to |more )?\d+|acquires? (?:up to |more |[0-9]+ )|military aircraft|multi-mission aircraft|orders?|procurement|fighters?|helicopters?|missiles?|fighter jets?|armou?red vehicles?|warplanes?|frigates?|submarines?|shares of|stock market|pre-orders?|teams? (?:up )?with|partnership|contract award|weapons?|patrol vessels?|commande|commandes|livraison|buys? .{0,55}drones?\b)\b",re.I)
PATTERNS = [
 ("funding_round",r"funding round|series [a-h] (?:funding|round|financing)|raises? (?:us)?[$€£]|levée de fonds|lève \d+"),
 ("merger",r"merger|merges? with|fusionne avec|fusion entre"),
 ("joint_venture",r"joint venture|coentreprise"),
 ("minority_stake",r"(?:minority|majority|%|equity) stake|prise de participation"),
 ("acquisition",r"acquires?|acquisition (?:of|by)|takeover (?:bid|of)|rachète|rachat (?:de|par)|acquiert|prend le contrôle"),
]
RULES = [(kind,re.compile(r"\b(?:"+expr+r")",re.I)) for kind,expr in PATTERNS]
def canonical(url):
    try:
        p=urlsplit(str(url).strip())
        if p.scheme not in ("http","https") or not p.hostname or "." not in p.hostname or p.username or p.password or not p.path.strip("/") or len(url)>1800:
            return ""
        q=[(k,v) for k,v in parse_qsl(p.query) if not k.lower().startswith(("utm_","fbclid","gclid"))]
        return urlunsplit((p.scheme,p.netloc.lower(),p.path,urlencode(q),""))
    except (TypeError,ValueError):
        return ""

def candidate(row,now):
    title=" ".join(str(row.get("title") or "").split())[:350]
    url=canonical(row.get("url"))
    if not url or len(title)<14 or EXCLUDE.search(title):return
    try:
        ts=datetime.fromisoformat(str(row["publishedAt"]).replace("Z","+00:00"))
        if not ts.tzinfo or not now-timedelta(days=120)<=ts<=now:return
    except (KeyError,ValueError,TypeError):return
    kind=next((k for k,rule in RULES if rule.search(title)),None)
    if not kind:return
    norm=" ".join(re.findall(r"\w+",title.casefold()))
    key=hashlib.sha256(norm.encode()).hexdigest()
    return dict(_id=key,title=title,kind=kind,url=url,source=str(row.get("source") or urlsplit(url).hostname)[:100],
                published=ts.astimezone(timezone.utc).isoformat(),state="pending",created=now)

def feed(name,url):
    import requests,feedparser
    from services.ma_scraper import _parse_entry_date
    with requests.get(url,timeout=(4,9),stream=True,headers={"User-Agent":"DefenseDashboard/4 RSS reader"}) as res:
        res.raise_for_status()
        data=res.raw.read(2500000,decode_content=True)
    parsed=feedparser.parse(data)
    if not parsed.entries:raise ValueError("empty feed")
    return [dict(title=x.get("title"),url=x.get("link"),source=name,publishedAt=_parse_entry_date(x)) for x in parsed.entries[:100]]

async def collect(db):
    from services.ma_scraper import MA_RSS_SOURCES,SOURCE_HEALTH
    now=quality.now()
    lock=asyncio.Semaphore(3)
    async def one(name,url):
        async with lock:
            try:
                rows=await asyncio.to_thread(feed,name,url)
                err=None
            except Exception as exc:
                rows=[]
                err=type(exc).__name__
        SOURCE_HEALTH[name]=dict(name=name,url=url,ok=bool(rows),useful_signals=sum(bool(candidate(r,now)) for r in rows),error=err,checked_at=now.isoformat())
        return rows
    batches=await asyncio.gather(*(one(*s) for s in MA_RSS_SOURCES))
    rows=[r for group in batches for r in group]
    # Filter titles in Mongo before applying the limit to avoid losing older deals.
    query={"publishedAt":{"$gte":(now-timedelta(days=120)).isoformat()},
           "title":{"$regex":"acqui|merg|funding|rais|venture|stake|takeover|rach|fusion|levée|lève|participation|contrôle","$options":"i"}}
    cached=await db.news_articles.find(query,{"title":1,"url":1,"source":1,"publishedAt":1}).sort("publishedAt",-1).limit(3000).to_list(3000)
    rows.extend(cached)
    if not rows: raise RuntimeError("no available input")
    found={}
    for row in rows:
        item=candidate(row,now)
        if item:found.setdefault(item["_id"],item)
    saved=0
    for key,item in found.items():
        if await db.ma_activities.find_one({"$and":[quality.visible(),{"$or":[{"source_url":item["url"]},{"sources.url":item["url"]}]}]},{"_id":1}):continue
        if await db.ma_candidates.find_one({"url":item["url"]},{"_id":1}):continue
        r=await db.ma_candidates.update_one({"_id":key},{"$setOnInsert":item},upsert=True)
        saved+=int(r.upserted_id is not None)
    stats=dict(scanned=len(rows),rss_ok=sum(bool(b) for b in batches),rss_total=len(batches),signals_found=len(found),inserted=saved)
    log.info("Intake %s",stats)
    return stats

async def metrics(db):
    state=await db.feed_state.find_one({"_id":CHANNEL}) or {}
    status=state.get("status","waiting")
    if status=="running" and state["until"].replace(tzinfo=timezone.utc)<quality.now():status="interrupted"
    def stamp(k):
        return state[k].replace(tzinfo=timezone.utc).isoformat() if state.get(k) else None
    return dict(status=status,finished=stamp("finished"),success=stamp("success"),pending=await db.ma_candidates.count_documents({"state":"pending"}),
                **{k:state.get("stats",{}).get(k) for k in ("scanned","rss_ok","rss_total","signals_found","inserted")})

class Decision(BaseModel):
    action: Literal["publish","reject"]
    reason: str=Field(min_length=5,max_length=550)
    acquirer: str=Field(default="",max_length=80)
    target: str=Field(default="",max_length=80)
    date: str=""
    source: str=""
    kind: Literal["acquisition","merger","joint_venture","funding_round","minority_stake","asset_acquisition","ipo"]="acquisition"
    status: Literal["announced","completed","cancelled","pending"]="announced"
    amount: Optional[float]=Field(default=None,gt=0,lt=1000000)
    basis: Literal["equity","enterprise","round_amount"]="equity"
    checked: bool=False

def validate(body,now):
    if len(body.reason.strip())<5:raise HTTPException(422,"Explain your decision")
    if body.action=="reject":return
    acq,target=body.acquirer.strip(),body.target.strip()
    try:
        date=datetime.strptime(body.date,"%Y-%m-%d").replace(tzinfo=timezone.utc)
    except ValueError:raise HTTPException(422,"Enter the announcement date")
    source=canonical(body.source)
    if not source.startswith("https://") or urlsplit(source).hostname=="news.google.com" or not body.checked:
        raise HTTPException(422,"Check the direct release and confirm the facts")
    if date>now or min(len(acq),len(target))<2 or acq.casefold()==target.casefold():
        raise HTTPException(422,"Check parties and date")
    return dict(acquirer=acq,target=target,announced_date=date.isoformat(),source_url=source,
        deal_type=body.kind,deal_class={"joint_venture":"jv","funding_round":"vc","minority_stake":"vc"}.get(body.kind,"ma"),
        description=body.reason.strip(),status=body.status,deal_value=body.amount or 0,
        is_disclosed=bool(body.amount),currency="USD",value_basis=body.basis if body.amount else "undisclosed",
        last_verified_at=now.isoformat(),verification_status="human_verified",confidence="high",
        extraction_method="manual",review_status="published")

async def publish(db,doc,identity):
    # Stable event key plus a unique Mongo _id prevent duplicate simultaneous approvals.
    event="|".join([doc["acquirer"].casefold(),doc["target"].casefold(),doc["deal_type"],doc["announced_date"][:10]])
    key="review-"+hashlib.sha256(event.encode()).hexdigest()
    old=await db.ma_activities.find_one({"$and":[quality.visible(),{"$or":[{"source_url":doc["source_url"]},{"sources.url":doc["source_url"]},
        {"acquirer":{"$regex":"^"+re.escape(doc["acquirer"])+"$","$options":"i"},"target":{"$regex":"^"+re.escape(doc["target"])+"$","$options":"i"},
         "deal_type":doc["deal_type"],"announced_date":{"$regex":"^"+doc["announced_date"][:10]}}]}]},{"_id":1,"id":1})
    if old:return old.get("id") if old["_id"]==key else None
    doc=dict(doc,id=key,review_ref=identity)
    await db.ma_activities.update_one({"_id":key},{"$setOnInsert":doc},upsert=True)
    return key

def routes(router,db,current):
    async def admin(user=Depends(current)):
        if user.get("role")!="admin" or not await db.users.find_one({"id":user.get("sub"),"role":"admin"},{"_id":1}):
            raise HTTPException(403,"Admin access required")
        return user["sub"]

    @router.get("/admin/ma-intake")
    async def inbox(who=Depends(admin)):
        now=quality.now()
        items=await db.ma_candidates.find({"$or":[{"state":"pending"},{"state":"processing","lease":{"$lt":now}}]}).sort("published",-1).limit(80).to_list(80)
        return [{"key":d["_id"],**{k:d[k] for k in ("kind","title","source","url","published")}} for d in items]

    @router.post("/admin/ma-intake/{key}")
    async def decide(key:str,body:Decision,who=Depends(admin)):
        now=quality.now()
        doc=validate(body,now)
        token=uuid.uuid4().hex
        row=await db.ma_candidates.find_one_and_update({"_id":key,"$or":[{"state":"pending"},{"state":"processing","lease":{"$lt":now}}]},
            {"$set":{"state":"processing","lease":now+timedelta(minutes=3),"token":token}})
        if not row:raise HTTPException(409,"Already handled or in progress")
        match={"_id":key,"token":token}
        result=dict(state="rejected",reason=body.reason,reviewer=who,reviewed_at=now)
        if doc:
            doc["sources"]=[dict(url=doc["source_url"],publisher=urlsplit(doc["source_url"]).hostname)]
            event=await publish(db,doc,key)
            if not event:
                await db.ma_candidates.update_one(match,{"$set":{"state":"pending"}})
                raise HTTPException(409,"Existing deal found. Check the archive and dismiss a duplicate.")
            result.update(state="published",event=event)
        await db.ma_candidates.update_one(match,{"$set":result,"$unset":{"token":"","lease":""}})
        return {"state":result["state"]}
