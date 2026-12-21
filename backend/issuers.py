"""Private desk: issuer-level snapshots, separate from historical company profiles."""
from datetime import datetime, timezone, timedelta, date
import asyncio
import logging
import math
import yfinance as yf
import quality

log = logging.getLogger("issuers")
GROUPS = {
 "EUR": {"HO.PA":"Thales","SAF.PA":"Safran","AIR.PA":"Airbus","AM.PA":"Dassault Aviation",
         "RHM.DE":"Rheinmetall","HAG.DE":"Hensoldt","LDO.MI":"Leonardo","FCT.MI":"Fincantieri",
         "EXENS.PA":"Exosens","ETL.PA":"Eutelsat","PARRO.PA":"Parrot","BITTI.HE":"Bittium"},
 "USD": {"LMT":"Lockheed Martin","RTX":"RTX","BA":"Boeing","NOC":"Northrop Grumman",
         "LHX":"L3Harris Technologies","GD":"General Dynamics","PLTR":"Palantir Technologies",
         "KTOS":"Kratos Defense","HII":"Huntington Ingalls","OSK":"Oshkosh","LDOS":"Leidos","TDY":"Teledyne Technologies"},
 "GBP":{"BA.L":"BAE Systems","SRP.L":"Serco","AVON.L":"Avon"},
 "SEK":{"SAAB-B.ST":"Saab","MILDEF.ST":"MilDef"},
 "NOK":{"KOG.OL":"Kongsberg Gruppen"},
}
UNIVERSE={k:(n,c) for c,group in GROUPS.items() for k,n in group.items()}
def utc():
    return datetime.now(timezone.utc)

def snapshot(ticker,unit,bars,shares):
    expected=UNIVERSE[ticker][1]
    scale=0.01 if unit in ("GBp","GBX") else 1
    if ("GBP" if scale==0.01 else unit)!=expected:
        raise ValueError("unexpected currency")
    today=utc().date()
    # Omit the current session even when the exchange has just closed.
    clean=sorted({d:float(p)*scale for d,p in bars if d<today and math.isfinite(p) and p>0}.items())
    if not clean:
        raise ValueError("no valid close")
    day,price=clean[-1]
    def delta(n):
        if len(clean)<=n or (day-clean[-n-1][0]).days > (6 if n==1 else 12):
            return None
        return round((price/clean[-n-1][1]-1)*100,2)
    valid=[(d,int(n)) for d,n in shares if 0<=(day-d).days<=120 and math.isfinite(n) and n>=1]
    count=sd=None
    if valid:
        last=max(d for d,_ in valid)
        values={n for d,n in valid if d==last}
        if len(values)==1:
            count=values.pop()
            sd=last.isoformat()
    # Single share class proxy is not reliable for these multi-class issuers.
    if ticker in {"SAAB-B.ST","PLTR"}:
        count=sd=None
    return dict(asof=day.isoformat(),price=round(price,5),d1=delta(1),d5=delta(5),
                series=[round(p,5) for d,p in clean[-22:]],shares=count,sharesDate=sd,
                cap=round(count*price) if count else None, fetched=utc().isoformat())

def fetch(ticker):
    obj=yf.Ticker(ticker)
    hist=obj.history(period="3mo",interval="1d",auto_adjust=False,timeout=7)
    if hist is None or hist.empty:
        raise ValueError("missing history")
    meta=obj.history_metadata or {}
    if meta.get("symbol",ticker).upper()!=ticker or meta.get("instrumentType","EQUITY")!="EQUITY":
        raise ValueError("instrument mismatch")
    shares=[]
    try:
        series=obj.get_shares_full(start=(utc()-timedelta(days=150)).date().isoformat())
        if series is not None:
            shares=[(d.date(),float(n)) for d,n in series.items()]
    except Exception:
        pass
    return snapshot(ticker,meta.get("currency"),[(d.date(),p) for d,p in hist["Close"].items()],shares)

lock=asyncio.Lock()
async def refresh(db):
    if lock.locked():
        return
    async with lock:
        sem=asyncio.Semaphore(2)
        async def one(t):
            async with sem:
                old=await db.issuer_quotes.find_one({"_id":t})
                if old and old.get("attempt","")>(utc()-timedelta(hours=4)).isoformat():
                    return
                try:
                    values=await asyncio.to_thread(fetch,t)
                    values["failed"]=False
                except Exception as exc:
                    log.warning("Quote %s unavailable (%s)",t,type(exc).__name__)
                    values={"failed":True}
                values["attempt"]=utc().isoformat()
                await db.issuer_quotes.update_one({"_id":t},{"$set":values},upsert=True)
        await asyncio.gather(*(one(t) for t in UNIVERSE))
        log.info("Issuer refresh complete")

# Reference FX is shared across the whole ranking, including on cold starts.
fx = {"day":"2026-12-21","rates":{"EUR":1,"USD":1.0707,"GBP":0.83743,"SEK":11.2465,"NOK":10.6535}}
fx_check = None

def update_fx():
    import requests
    import xml.etree.ElementTree as ET
    global fx
    try:
        r=requests.get("https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml",timeout=5)
        r.raise_for_status()
        day=ET.fromstring(r.content).find(".//*[@time]")
        stamp=date.fromisoformat(day.attrib["time"])
        rates={c.attrib["currency"]:float(c.attrib["rate"]) for c in day}
        rates["EUR"]=1
        if fx["day"] <= stamp.isoformat() <= utc().date().isoformat() and all(0<rates[k]<1000 for k in fx["rates"]):
            fx={"day":stamp.isoformat(),"rates":{k:rates[k] for k in fx["rates"]}}
    except Exception:
        log.warning("ECB unavailable, keeping dated rates")

async def briefing(db):
    global fx_check
    if not fx_check or utc()-fx_check>timedelta(hours=6):
        fx_check=utc()
        asyncio.create_task(asyncio.to_thread(update_fx))
    quotes={r.pop("_id"):r for r in await db.issuer_quotes.find({"_id":{"$in":list(UNIVERSE)}}).to_list(100)}
    rows=[]
    for t,(name,ccy) in UNIVERSE.items():
        item=quotes.get(t,{})
        stale=item.get("asof","")<(utc().date()-timedelta(days=5)).isoformat()
        rows.append(dict(item,symbol=t,name=name,ccy=ccy,stale=stale))
    now=utc()
    recent={"publishedAt":{"$gte":(now-timedelta(days=7)).isoformat(),"$lte":now.isoformat()}}
    news=await db.news_articles.find(recent,{"_id":0,"title":1,"image":1,"url":1,"source":1,"publishedAt":1,"language":1,"category":1}).sort("publishedAt",-1).limit(300).to_list(300)
    for article in news:
        image=article.get("image")
        if not isinstance(image,str) or len(image)>2048 or not image.startswith("https://"):
            article.pop("image",None)
    deal_query=quality.visible()
    deal_query["announced_date"]={"$lte":now.isoformat()}
    deals=await db.ma_activities.find(deal_query,{"_id":0,"announced_date":1,"acquirer":1,"target":1,"deal_class":1,"source_url":1,"last_verified_at":1}).sort("announced_date",-1).limit(6).to_list(6)
    ref=fx
    for row in rows:
        cap=row.get("cap")
        if cap and cap>0 and not row["stale"] and not row.get("failed"):
            row["usd"]=round(cap*ref["rates"]["USD"]/ref["rates"][row["ccy"]])
    return dict(fxDate=ref["day"],rows=rows,news=news,deals=deals,at=now.isoformat())
