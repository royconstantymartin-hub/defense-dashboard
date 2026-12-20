"""Read-time quality gates. Original records remain available for review."""
import asyncio
import logging
import uuid
from datetime import datetime, timezone, timedelta
from pymongo.errors import DuplicateKeyError

log = logging.getLogger("quality")
def now():
    return datetime.now(timezone.utc)

def visible():
    return {"review_status":{"$ne":"needs_review"},
            "source_url":{"$regex":r"^https?://[^/]+/[^/?#]+"},
            "$or":[{"extraction_method":{"$nin":["regex","llm","automatic"]}},
                   {"verification_status":{"$in":["human_verified","primary_source_reviewed"]},
                    "last_verified_at":{"$exists":True,"$ne":None}}]}

def contract_state(row):
    if row.get("status") != "open":
        return row.get("status")
    try:
        deadline = datetime.fromisoformat(row.get("deadline") or "").date()
    except (ValueError,TypeError):
        return "deadline_unknown"
    return "open" if deadline >= now().date() else "expired"

def deal_view(row):
    if row.get("verification_status") == "human_verified" and not row.get("last_verified_at"):
        row.update(verification_status="legacy_unverified", confidence="low")
    return row

async def refresh(db, scrape, force=False, channel="news_v2"):
    # Atomic lease survives worker restarts. A duplicate _id means another
    # run owns the lease, or the latest successful batch is recent.
    start=now()
    key=str(uuid.uuid4())
    query={"_id":channel,"$or":[{"until":{"$lte":start}},{"until":{"$exists":False}}]}
    if not force:
        query["next"]={"$not":{"$gt":start}}
    try:
        await db.feed_state.update_one(query,{"$set":{
            "token":key,"started":start,"until":start+timedelta(minutes=20),
            "status":"running"}},upsert=True)
    except DuplicateKeyError:
        return {"status":"skipped"}
    result={}
    try:
        result=await asyncio.wait_for(scrape(),timeout=900)
        state="ok" if result.get("articles_saved") else "empty"
        if channel=="ma_intake_v3":
            state="ok" if result.get("rss_ok") else "degraded"
        if channel=="ma":
            state="ok" if result.get("signals_found") else "empty"
            result={k:v for k,v in result.items() if isinstance(v,int)}
    except Exception as exc:
        log.warning("%s refresh failed (%s)",channel,type(exc).__name__)
        state="failed"
    end=now()
    update={"status":state,"finished":end,"until":end,"stats":result,
            "next":(start+timedelta(hours=5,minutes=15) if state=="ok" else end+timedelta(minutes=30))}
    if state=="ok":
        update["success"]=end
    await db.feed_state.update_one({"_id":channel,"token":key},{"$set":update})
    log.info("%s status %s; inserted %s",channel,state,result.get("inserted",result.get("new_deals_saved",0)))
    return dict(result,status=state)

async def report(db):
    state=await db.feed_state.find_one({"_id":"news_v2"},{"_id":0,"token":0,"next":0}) or {}
    if state.get("status")=="running" and state["until"].timestamp()<now().timestamp():
        state["status"]="interrupted"
    last=await db.news_articles.find_one({},{"publishedAt":1},sort=[("publishedAt",-1)])
    contracts=await db.contracts.find({},{"status":1,"deadline":1}).to_list(None)
    from collections import Counter
    counts=Counter(map(contract_state,contracts))
    hold={"$nor":[visible()]}
    pending=await db.ma_activities.find(hold,{"_id":0,"acquirer":1,"target":1,"source_url":1,
        "review_status":1,"extraction_method":1,"announced_date":1,"description":1}).sort("announced_date",-1).limit(100).to_list(100)
    for d in pending:
        d["reason"]=("Manual review" if d.get("review_status")=="needs_review" else
            "Automated extraction" if d.get("extraction_method")=="regex" else "Missing direct source")
    return {"feed":state,"latest":(last or {}).get("publishedAt"),"contracts":dict(counts),
            "held":await db.ma_activities.count_documents(hold),"pending":pending,
            "published":await db.ma_activities.count_documents(visible())}
