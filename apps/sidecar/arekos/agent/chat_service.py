from collections.abc import AsyncIterator
from datetime import datetime, timezone
from typing import Protocol

from sqlalchemy.engine import Engine
from sqlmodel import Session, select

from arekos.storage.models import Conversation, Message

SYSTEM_PROMPT = (
    "You are AreKos, a helpful local AI assistant running on the user's PC. "
    "Be concise, accurate, and friendly. You have no internet unless told otherwise. "
    "When unsure, say so."
)


class _Streamer(Protocol):
    async def stream_chat(self, messages: list[dict]) -> AsyncIterator[str]: ...


class ChatService:
    def __init__(self, engine: Engine, ollama: _Streamer):
        self._engine = engine
        self._ollama = ollama

    async def send(self, *, conv_id: str, user_text: str) -> AsyncIterator[str]:
        with Session(self._engine) as s:
            conv = s.get(Conversation, conv_id)
            if conv is None:
                raise LookupError(f"conversation {conv_id} not found")

            history = s.exec(
                select(Message)
                .where(Message.conversation_id == conv_id)
                .order_by(Message.created_at.asc())
            ).all()

            user_msg = Message(conversation_id=conv_id, role="user", content=user_text)
            s.add(user_msg)
            conv.updated_at = datetime.now(timezone.utc)
            s.add(conv)
            s.commit()

            messages: list[dict] = [{"role": "system", "content": SYSTEM_PROMPT}]
            messages.extend({"role": m.role, "content": m.content} for m in history)
            messages.append({"role": "user", "content": user_text})

        accumulated: list[str] = []
        async for token in self._ollama.stream_chat(messages):
            accumulated.append(token)
            yield token

        with Session(self._engine) as s:
            assistant_msg = Message(
                conversation_id=conv_id, role="assistant", content="".join(accumulated)
            )
            s.add(assistant_msg)
            conv = s.get(Conversation, conv_id)
            if conv is not None:
                conv.updated_at = datetime.now(timezone.utc)
                s.add(conv)
            s.commit()
