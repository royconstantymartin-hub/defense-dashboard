"""Private Render entry point. Keep app JWT authorization independent."""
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

from server import app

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
        return PlainTextResponse("ok")
    if path == "/_unlock" and request.method == "POST":
        supplied = (await request.form()).get("password")
        if isinstance(supplied, str) and hmac.compare_digest(supplied.encode(), password):
            expiry = int(time.time()) + ttl
            response = RedirectResponse("/", status_code=303)
            response.set_cookie(cookie, f"{expiry}.{sign(expiry)}", max_age=ttl,
                                secure=True, httponly=True, samesite="strict")
            return response
        return PlainTextResponse("Accès refusé", status_code=403)
    stamp, _, mac = request.cookies.get(cookie, "").partition(".")
    if (len(stamp) == 10 and stamp.isascii() and stamp.isdigit()
            and int(stamp) > time.time() and hmac.compare_digest(mac.encode(), sign(stamp).encode())):
        response = await call_next(request)
        response.headers["Cache-Control"] = "private, no-store"
        return response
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
