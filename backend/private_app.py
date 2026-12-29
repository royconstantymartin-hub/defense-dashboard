"""Public reading, private management. Keep app JWT authorization independent."""
import hmac
import os
import time
from fastapi import Request
from fastapi.responses import HTMLResponse, RedirectResponse, PlainTextResponse
from urllib.parse import quote

# Support a password pasted directly from Atlas, including reserved characters.
if not os.environ.get("MONGO_URL"):
    if not os.environ.get("MONGO_PASSWORD"):
        raise RuntimeError("Set MONGO_PASSWORD or MONGO_URL in the service environment")
    os.environ["MONGO_URL"] = (
        "mongodb+srv://" + quote(os.environ["MONGO_USER"], safe="")
        + ":" + quote(os.environ["MONGO_PASSWORD"], safe="")
        + "@" + os.environ["MONGO_HOST"] + "/"
    )

from server import app, db
from fastapi.responses import JSONResponse
from fastapi.encoders import jsonable_encoder
import quality

PUBLIC_PAGES = {
    "/", "/home", "/markets", "/contracts", "/explore", "/announcements", "/ma-activity",
    "/private-players", "/expenditures", "/products", "/follow", "/lexicon",
    "/quiz", "/world-monitor", "/favicon.png", "/favicon.ico", "/manifest.json", "/robots.txt",
}
PUBLIC_READS = {"/api/spending-series/"+code for code in "ID IN JP KR SG AU DE FR PL IT GB ES SA AE QA".split()} | {
    "/api/desk", "/api/quality", "/api/announcements", "/api/ma-activities",
    "/api/ma-activities/meta", "/api/ma-activities/historical", "/api/jv-programs",
    "/api/defense-players", "/api/stock-prices", "/api/expenditures",
    "/api/regulations", "/api/products", "/api/products/page", "/api/contracts", "/api/country-profile",
    "/api/dashboard/stats", "/api/news", "/api/news/company",
}

def public_read(path):
    if any(part in (".", "..") for part in path.split("/")) or "\\" in path:
        return False
    return (path in PUBLIC_PAGES or path in PUBLIC_READS or
            path.startswith(("/static/", "/lexicon/", "/api/companies/", "/api/stock-history/")))

async def public_quality():
    report = await quality.report(db)
    feed = report.get("feed") or {}
    stats = feed.get("stats") or {}
    result = {k: report.get(k) for k in ("held","published","contracts","latest")}
    result["pending"] = []
    result["feed"] = {
        "success": feed.get("success"), "status": feed.get("status"),
        "stats": {k: stats[k] for k in ("accepted_sources","inserted","articles_found","articles_saved") if k in stats},
    }
    return JSONResponse(jsonable_encoder(result))

from collections import deque
failures = deque(maxlen=150)

password = os.environ["DASHBOARD_PASSWORD"].encode()
if len(password) < 20:
    raise RuntimeError("Use a random dashboard password of at least 20 bytes")
cookie = "__Host-dashboard"
ttl = 43200

def sign(expiry):
    return hmac.digest(password, b"dashboard:" + str(expiry).encode(), "sha256").hex()

@app.middleware("http")
async def private_access(request: Request, call_next):
    path = request.scope["path"]
    if path == "/health" and request.method == "GET":
        try:
            import asyncio
            await asyncio.wait_for(db.command("ping"), 3)
        except Exception:
            return PlainTextResponse("Unavailable",status_code=503)
        return PlainTextResponse("ok")
    if path == "/_unlock" and request.method == "POST":
        tick = time.monotonic()
        while failures and failures[0] < tick - 60:
            failures.popleft()
        if len(failures) >= 15:
            return PlainTextResponse("Réessaie dans une minute",status_code=429,headers={"Retry-After":"60"})
        failures.append(tick)
        supplied = (await request.form()).get("password")
        if isinstance(supplied, str) and hmac.compare_digest(supplied.encode(), password):
            failures.clear()
            expiry = int(time.time()) + ttl
            response = RedirectResponse("/", status_code=303)
            response.set_cookie(cookie, f"{expiry}.{sign(expiry)}", max_age=ttl,
                                secure=True, httponly=True, samesite="strict")
            return response
        return PlainTextResponse("Accès refusé", status_code=403)
    stamp, _, mac = request.cookies.get(cookie, "").partition(".")
    unlocked = (len(stamp) == 10 and stamp.isascii() and stamp.isdigit()
            and int(stamp) > time.time() and hmac.compare_digest(mac.encode(), sign(stamp).encode()))
    if unlocked or (request.method == "GET" and public_read(path)):

        clean = path.rstrip("/")
        if request.method == "POST" and (clean in {"/api/seed-data","/api/admin/purge-untrusted-ma"} or clean.startswith("/api/ma-activities/seed-")):
            return PlainTextResponse("Production data protected", status_code=403)
        if path == "/_logout" and request.method=="POST":
            response = RedirectResponse("/",status_code=303)
            response.delete_cookie(cookie,secure=True,httponly=True,samesite="strict")
            return response
        response = await public_quality() if not unlocked and path == "/api/quality" else await call_next(request)
        response.headers["X-Robots-Tag"]="noindex, nofollow"
        response.headers["X-Frame-Options"]="DENY"
        response.headers["Referrer-Policy"]="no-referrer"
        response.headers["Cache-Control"] = "private, no-store"
        return response
    if path.startswith("/api/"):
        return JSONResponse({"detail":"Private access required"},status_code=401,headers={"Cache-Control":"no-store"})
    return HTMLResponse("""<!doctype html><html lang="fr"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Defense Intelligence</title><style>body{background:#102238;color:white;
    font:16px system-ui;margin:20vh auto;padding:24px;max-width:380px}
    input,button{display:block;width:100%;padding:14px;margin:12px 0;box-sizing:border-box}
    button{background:#a6e2d4;border:none;font-weight:bold}</style>
    <h1>Defense Intelligence</h1><form action="/_unlock" method="post">
    <label>Accès privé<input type="password" name="password" required autocomplete="current-password"></label>
    <button>Accéder au tableau de bord</button></form></html>""", status_code=401,
    headers={"Cache-Control":"no-store", "X-Frame-Options":"DENY"})

