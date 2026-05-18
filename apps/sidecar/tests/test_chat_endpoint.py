import json

from fastapi.testclient import TestClient

import arekos.api.chat as chat_module
from arekos.main import app
from arekos.storage import db as db_module
from arekos.storage.db import create_engine_for_path, init_db


class _FakeChatService:
    def __init__(self, chunks: list[str]):
        self._chunks = chunks

    async def send(self, *, conv_id: str, user_text: str):
        for c in self._chunks:
            yield c


def _patch_engine(monkeypatch, tmp_path):
    engine = create_engine_for_path(tmp_path / "test.db")
    init_db(engine)
    monkeypatch.setattr(db_module, "_engine", engine)
    return engine


def test_chat_streams_sse(monkeypatch, tmp_path):
    _patch_engine(monkeypatch, tmp_path)
    monkeypatch.setattr(chat_module, "_build_chat_service", lambda: _FakeChatService(["Hi", " ok"]))

    client = TestClient(app)
    cid = client.post("/conversations", json={"title": "C"}).json()["id"]

    with client.stream("POST", "/chat", json={"conversation_id": cid, "text": "hello"}) as r:
        assert r.status_code == 200
        events = [line for line in r.iter_lines() if line]

    payloads = [e[len("data: "):] for e in events if e.startswith("data: ")]
    tokens = []
    for p in payloads:
        if p == "[DONE]":
            continue
        tokens.append(json.loads(p)["token"])
    assert "".join(tokens) == "Hi ok"
    assert payloads[-1] == "[DONE]"
