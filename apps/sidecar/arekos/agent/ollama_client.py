from collections.abc import AsyncIterator
from typing import Any, Protocol

from ollama import AsyncClient


class _OllamaBackend(Protocol):
    async def chat(self, *, model: str, messages: list[dict[str, Any]], stream: bool) -> Any: ...


class OllamaClient:
    """Streams chat completions from a local Ollama service."""

    def __init__(self, model: str, host: str = "http://127.0.0.1:11434", backend: _OllamaBackend | None = None):
        self.model = model
        self._backend = backend or AsyncClient(host=host)

    async def stream_chat(self, messages: list[dict[str, Any]]) -> AsyncIterator[str]:
        gen = await self._backend.chat(model=self.model, messages=messages, stream=True)
        async for chunk in gen:
            if chunk.get("done"):
                return
            content = chunk.get("message", {}).get("content", "")
            if content:
                yield content
