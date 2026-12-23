"""Async model requests and usage metrics. Never log prompts or article bodies."""
import asyncio
import hashlib
import logging
import os
import time

import anthropic
import httpx
from bs4 import BeautifulSoup
from fastapi import HTTPException

log = logging.getLogger("uvicorn.error")
MODEL = "claude-haiku-4-5-20251001"
PROMPT = ("You are a defense intelligence analyst. Give exactly 3 concise factual "
          "takeaways from this article. Return only 3 lines starting with •.")
# Bound memory while serializing duplicate requests within one API process.
_locks = [asyncio.Lock() for _ in range(128)]


async def article_text(url):
    try:
        async with httpx.AsyncClient(timeout=10, follow_redirects=True) as client:
            response = await client.get(url, headers={"User-Agent": "Mozilla/5.0"})
            response.raise_for_status()
        text = await asyncio.to_thread(_visible_text, response.text)
    except httpx.HTTPError:
        text = ""
    if not text:
        raise HTTPException(422, "Article unavailable. Enter the deal manually or upload a screenshot.")
    return text


def _visible_text(html):
    soup = BeautifulSoup(html, "html.parser")
    for tag in soup(["script", "style", "noscript", "nav", "footer"]):
        tag.decompose()
    return (soup.find("article") or soup).get_text(" ", strip=True)[:7000]


async def generate(feature, model, limit, messages):
    if not os.getenv("ANTHROPIC_API_KEY"):
        raise HTTPException(503, "AI service not configured")
    start = time.monotonic()
    result = None
    try:
        async with anthropic.AsyncAnthropic(timeout=30, max_retries=0) as client:
            result = await client.messages.create(model=model, max_tokens=limit, messages=messages)
        return result
    except anthropic.APIError as exc:
        raise HTTPException(502, "AI provider unavailable") from exc
    finally:
        usage = getattr(result, "usage", None)
        log.info("ai feature=%s model=%s status=%s input_tokens=%s output_tokens=%s duration_ms=%d",
                 feature, model, getattr(result, "stop_reason", "error"),
                 getattr(usage, "input_tokens", None), getattr(usage, "output_tokens", None),
                 1000 * (time.monotonic() - start))


async def summarize(collection, url):
    async with _locks[hash(url) % len(_locks)]:
        doc = await collection.find_one({"url": url}, {
            "title": 1, "summary": 1, "aiSummary": 1, "aiSummaryKey": 1})
        if not doc:
            raise HTTPException(404, "Article not found")
        title, summary = doc.get("title"), doc.get("summary")
        if not title and not summary:
            raise HTTPException(422, "Article has no content")
        prompt = f"{PROMPT}\nTitle: {title or ''}\nSummary: {summary or ''}"
        key = hashlib.sha256((MODEL + prompt).encode()).hexdigest()
        if doc.get("aiSummaryKey") == key and doc.get("aiSummary"):
            log.info("ai feature=summary model=%s cache=hit", MODEL)
            return {"bullets": doc["aiSummary"]}
        result = await generate("summary", MODEL, 300, [{"role": "user", "content": prompt}])
        lines = result.content[0].text.splitlines()
        bullets = [line.lstrip("•- ").strip() for line in lines if line.lstrip("•- ").strip()]
        if len(bullets) != 3 or result.stop_reason == "max_tokens":
            raise HTTPException(502, "Incomplete summary")
        await collection.update_one(
            {"_id": doc["_id"], "title": title, "summary": summary},
            {"$set": {"aiSummary": bullets, "aiSummaryKey": key}})
        return {"bullets": bullets}
