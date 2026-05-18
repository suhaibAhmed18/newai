import json
from collections.abc import AsyncIterator

from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from arekos.agent.chat_service import ChatService
from arekos.agent.ollama_client import OllamaClient
from arekos.settings import settings
from arekos.storage.db import get_engine

router = APIRouter()


class ChatRequest(BaseModel):
    conversation_id: str
    text: str


def _build_chat_service() -> ChatService:
    return ChatService(
        engine=get_engine(),
        ollama=OllamaClient(model=settings.default_model, host=settings.ollama_host),
    )


async def _sse_stream(req: ChatRequest) -> AsyncIterator[bytes]:
    svc = _build_chat_service()
    try:
        async for token in svc.send(conv_id=req.conversation_id, user_text=req.text):
            yield f"data: {json.dumps({'token': token})}\n\n".encode()
    except LookupError as e:
        yield f"data: {json.dumps({'error': str(e)})}\n\n".encode()
    yield b"data: [DONE]\n\n"


@router.post("/chat")
async def chat(req: ChatRequest) -> StreamingResponse:
    return StreamingResponse(_sse_stream(req), media_type="text/event-stream")
