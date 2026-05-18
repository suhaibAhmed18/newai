from fastapi.testclient import TestClient

from arekos.main import app
from arekos.storage import db as db_module


def _patch_engine(monkeypatch, tmp_path):
    from arekos.storage.db import create_engine_for_path, init_db

    engine = create_engine_for_path(tmp_path / "test.db")
    init_db(engine)
    monkeypatch.setattr(db_module, "_engine", engine)


def test_list_conversations_empty(monkeypatch, tmp_path):
    _patch_engine(monkeypatch, tmp_path)
    client = TestClient(app)
    r = client.get("/conversations")
    assert r.status_code == 200
    assert r.json() == []


def test_create_and_list_conversation(monkeypatch, tmp_path):
    _patch_engine(monkeypatch, tmp_path)
    client = TestClient(app)
    r = client.post("/conversations", json={"title": "First"})
    assert r.status_code == 201
    body = r.json()
    assert body["title"] == "First"
    assert body["id"]
    r2 = client.get("/conversations")
    assert len(r2.json()) == 1
    assert r2.json()[0]["title"] == "First"


def test_get_conversation_messages(monkeypatch, tmp_path):
    _patch_engine(monkeypatch, tmp_path)
    client = TestClient(app)
    cid = client.post("/conversations", json={"title": "C"}).json()["id"]
    r = client.get(f"/conversations/{cid}/messages")
    assert r.status_code == 200
    assert r.json() == []


def test_get_unknown_conversation_404(monkeypatch, tmp_path):
    _patch_engine(monkeypatch, tmp_path)
    client = TestClient(app)
    r = client.get("/conversations/does-not-exist/messages")
    assert r.status_code == 404
