"""Run only against a disposable local MongoDB. No startup jobs or external AI."""
import asyncio
import json
import os
import subprocess
import sys
import time
import uuid
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest
import requests
from pymongo import MongoClient

from services import ai


@pytest.fixture(scope="module")
def api():
    uri = "mongodb://127.0.0.1:" + str(int(os.getenv("TEST_MONGO_PORT", "27017")))
    name = "qa_" + uuid.uuid4().hex
    env = dict(os.environ, MONGO_URL=uri, DB_NAME=name, JWT_SECRET=uuid.uuid4().hex)
    base = "http://127.0.0.1:18537"
    with MongoClient(uri, serverSelectionTimeoutMS=5000) as client:
        deals = client[name].ma_activities
        for i, kind in enumerate(["acquisition", "merger"]):
            deals.insert_one(dict(id=str(i), acquirer="A", target=kind, deal_value=1,
                                  status="announced", description="QA", deal_type=kind,
                                  announced_date="2025-01-02T00:00:00+00:00",
                                  source_url="https://example.org/" + kind))
        proc = subprocess.Popen([sys.executable, "-m", "uvicorn", "server:app",
                                 "--lifespan", "off", "--port", "18537"], env=env)
        try:
            for _ in range(100):
                assert proc.poll() is None
                try:
                    if requests.get(base + "/api/ma-activities/meta", timeout=2).ok:
                        break
                except requests.ConnectionError:
                    pass
                time.sleep(.2)
            else:
                pytest.fail("API did not start")
            yield base, deals
        finally:
            proc.terminate()
            proc.wait(timeout=10)
            client.drop_database(name)


def test_counters(api):
    base, deals = api
    url = base + "/api/health/data-consistency"
    report = requests.get(url, timeout=5).json()
    assert report["by_type"] == {"acquisition": 1, "merger": 1}
    assert report["total_deals"] == 2
    assert requests.get(base + "/api/ma-activities/meta", timeout=5).json()["total"] == 2
    result = subprocess.run(
        [sys.executable, "-m", "pytest", "-q", "tests/test_deal_counters.py"],
        env=dict(os.environ, REACT_APP_BACKEND_URL=base), capture_output=True, text=True)
    assert result.returncode == 0 and "skipped" not in result.stdout, result.stdout
    deals.update_one({"id": "0"}, {"$set": {"closed_date": "2024-01-01T00:00:00+00:00"}})
    report = requests.get(url, timeout=5).json()
    assert report["status"] == "error" and "closed_date" in report["blockers"][0]


@pytest.fixture
def server(monkeypatch):
    monkeypatch.setenv("MONGO_URL", "mongodb://127.0.0.1")
    monkeypatch.setenv("DB_NAME", "unused")
    monkeypatch.setenv("JWT_SECRET", uuid.uuid4().hex)
    import server
    return server


def message(text):
    return SimpleNamespace(content=[SimpleNamespace(text=text)], stop_reason="end_turn")


def test_dates(server, monkeypatch):
    from pydantic import ValidationError
    fields = dict(acquirer="A", target="B", description="QA", status="announced",
                  deal_value=1, deal_type="acquisition")
    with pytest.raises(ValidationError):
        server.MAActivityCreate(**fields)
    assert server.MAActivityCreate(**fields, announced_date="2025-01-02").announced_date.year == 2025
    req = AsyncMock()
    req.json.return_value = {"url": "https://example.org"}
    model = AsyncMock()
    monkeypatch.setattr(ai, "generate", model)
    monkeypatch.setattr(ai.httpx.AsyncClient, "get", AsyncMock(side_effect=ai.httpx.ReadTimeout("timeout")))
    def extract():
        return asyncio.run(server.extract_deal_from_source(req, {"role": "admin"}))
    with pytest.raises(server.HTTPException) as error:
        extract()
    assert error.value.status_code == 422
    model.assert_not_called()
    monkeypatch.setattr(ai, "article_text", AsyncMock(return_value="Article"))
    for date, expected in [(None, None), ("2025-02-30", None), ("2025-01-02", "2025-01-02")]:
        model.return_value = message(json.dumps({"announced_date": date}))
        assert extract()["announced_date"] == expected


def test_summary(monkeypatch):
    doc = {"_id": 1, "title": "Title", "summary": "First"}
    collection = AsyncMock()
    collection.find_one.return_value = doc
    collection.update_one.side_effect = lambda query, update: doc.update(update["$set"])
    model = AsyncMock(return_value=message("• A\n• B\n• C"))
    monkeypatch.setattr(ai, "generate", model)

    async def check():
        async def run():
            return await ai.summarize(collection, "article")
        results = await asyncio.gather(*(run() for _ in range(10)))
        assert all(r["bullets"] == ["A", "B", "C"] for r in results)
        assert model.await_count == 1
        doc["summary"] = "Updated"
        model.side_effect = [ai.HTTPException(502), message("D\nE\nF")]
        with pytest.raises(ai.HTTPException):
            await run()
        assert (await run())["bullets"] == ["D", "E", "F"]
        assert model.await_count == 3
    asyncio.run(check())


def test_usage_logged_without_content(monkeypatch, caplog):
    import logging
    client = AsyncMock()
    result = message("private response")
    result.usage = SimpleNamespace(input_tokens=42, output_tokens=7)
    client.messages.create.return_value = result
    context = AsyncMock()
    context.__aenter__.return_value = client
    monkeypatch.setenv("ANTHROPIC_API_KEY", "local-test")
    monkeypatch.setattr(ai.anthropic, "AsyncAnthropic", lambda **kwargs: context)
    with caplog.at_level(logging.INFO, logger="uvicorn.error"):
        asyncio.run(ai.generate("summary", ai.MODEL, 300, [{"content": "private article"}]))
    assert "input_tokens=42 output_tokens=7" in caplog.text
    assert "private" not in caplog.text


def test_product_pages(api):
    base, deals = api
    url = base + "/api/products/page"
    deals.database.products.insert_many([
        dict(id=str(i), name=f"Model [{i}]", manufacturer="Alpha" if i % 2 else "Beta",
             category="Air", product_type="Test", specifications={}, materials=[], status="active")
        for i in range(501)
    ])
    ids = []
    for offset in (0, 250, 500):
        response = requests.get(url, params={"offset": offset, "limit": 250}, timeout=5)
        response.raise_for_status()
        page = response.json()
        assert page["total"] == 501
        ids.extend(item["id"] for item in page["items"])
    assert ids == [str(i) for i in range(501)]
    params = {"manufacturer": "Beta", "category": "Air", "q": "model [500]"}
    match = requests.get(url, params=params, timeout=5).json()
    assert match["total"] == 1 and match["items"][0]["id"] == "500"
    params["category"] = "Land"
    assert requests.get(url, params=params, timeout=5).json() == {"total": 0, "items": []}
    assert requests.get(url, params={"limit": 251}, timeout=5).status_code == 422
    assert isinstance(requests.get(base + "/api/products", timeout=5).json(), list)
