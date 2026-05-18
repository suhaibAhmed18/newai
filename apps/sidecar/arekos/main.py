from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from arekos.api import chat, conversations, health

app = FastAPI(title="AreKos sidecar", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(health.router)
app.include_router(conversations.router)
app.include_router(chat.router)


@app.get("/")
def root() -> dict[str, str]:
    return {"app": "arekos", "version": "0.1.0"}
