import pytest

from arekos.agent.ollama_client import OllamaClient


class _FakeOllama:
    """Mimics the AsyncClient.chat streaming API."""

    def __init__(self, chunks: list[str]):
        self._chunks = chunks
        self.received_messages = None
        self.received_model = None

    async def chat(self, *, model, messages, stream):
        self.received_model = model
        self.received_messages = messages
        assert stream is True

        async def gen():
            for c in self._chunks:
                yield {"message": {"role": "assistant", "content": c}, "done": False}
            yield {"message": {"role": "assistant", "content": ""}, "done": True}

        return gen()


@pytest.mark.asyncio
async def test_stream_chat_yields_text_chunks_then_completes():
    fake = _FakeOllama(["Hel", "lo ", "world"])
    client = OllamaClient(model="qwen2.5:7b-instruct-q4_K_M", backend=fake)

    out: list[str] = []
    async for token in client.stream_chat([{"role": "user", "content": "hi"}]):
        out.append(token)

    assert "".join(out) == "Hello world"
    assert fake.received_model == "qwen2.5:7b-instruct-q4_K_M"
    assert fake.received_messages == [{"role": "user", "content": "hi"}]
