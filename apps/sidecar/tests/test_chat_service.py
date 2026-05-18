import pytest
from sqlmodel import Session, select

from arekos.agent.chat_service import ChatService
from arekos.storage.db import create_engine_for_path, init_db
from arekos.storage.models import Conversation, Message


class _FakeOllamaClient:
    def __init__(self, chunks: list[str]):
        self._chunks = chunks
        self.last_messages = None

    async def stream_chat(self, messages):
        self.last_messages = messages
        for c in self._chunks:
            yield c


@pytest.mark.asyncio
async def test_stream_persists_user_and_assistant_messages(tmp_path):
    engine = create_engine_for_path(tmp_path / "t.db")
    init_db(engine)

    with Session(engine) as s:
        conv = Conversation(title="x")
        s.add(conv)
        s.commit()
        s.refresh(conv)
        conv_id = conv.id

    fake = _FakeOllamaClient(["Hi", " there"])
    svc = ChatService(engine=engine, ollama=fake)

    chunks: list[str] = []
    async for c in svc.send(conv_id=conv_id, user_text="hello"):
        chunks.append(c)

    assert "".join(chunks) == "Hi there"

    with Session(engine) as s:
        msgs = s.exec(select(Message).order_by(Message.created_at)).all()
        assert [m.role for m in msgs] == ["user", "assistant"]
        assert msgs[0].content == "hello"
        assert msgs[1].content == "Hi there"

    assert fake.last_messages[-1] == {"role": "user", "content": "hello"}


@pytest.mark.asyncio
async def test_send_unknown_conversation_raises(tmp_path):
    engine = create_engine_for_path(tmp_path / "t.db")
    init_db(engine)
    fake = _FakeOllamaClient([])
    svc = ChatService(engine=engine, ollama=fake)

    with pytest.raises(LookupError):
        async for _ in svc.send(conv_id="missing", user_text="hi"):
            pass
