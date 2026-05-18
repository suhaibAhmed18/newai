# AreKos AI — Foundation Implementation Plan (Plan 1 of 3)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up the AreKos AI desktop app to the point where the user can open it, chat with a local LLM (Qwen 2.5 7B via Ollama) offline, and see chat history persist across restarts. No agent tools yet — that's Plan 2.

**Architecture:** Three layers. (1) Electron + React/Vite renderer for the UI. (2) Python FastAPI sidecar spawned by Electron main, exposing `/chat` (streaming) and `/conversations` endpoints. (3) Ollama service running locally, called by the sidecar. Conversation state lives in SQLite at `%APPDATA%\AreKosAI\chats.db`.

**Tech Stack:** Electron, React 18, Vite, TypeScript, Tailwind, shadcn/ui, zustand, FastAPI, Python 3.11, ollama-python, sqlmodel, pydantic, npm workspaces.

**Spec reference:** `docs/superpowers/specs/2026-05-10-arekos-ai-design.md`

---

## File Structure

```
G:\arekos workspace\ai\
├── package.json                              # workspace root
├── .gitignore
├── README.md
├── scripts\
│   ├── setup.ps1
│   └── dev.ps1
├── docs\superpowers\
│   ├── specs\2026-05-10-arekos-ai-design.md
│   └── plans\2026-05-10-arekos-ai-foundation.md
├── apps\
│   ├── desktop\                              # Electron + React
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── vite.config.ts
│   │   ├── tailwind.config.ts
│   │   ├── postcss.config.cjs
│   │   ├── index.html
│   │   ├── electron-builder.yml              # placeholder for Plan 3
│   │   └── src\
│   │       ├── main\
│   │       │   ├── index.ts                  # Electron main entry
│   │       │   ├── sidecar.ts                # spawn / health-check Python
│   │       │   └── ipc.ts                    # main↔renderer bridge
│   │       ├── preload\
│   │       │   └── index.ts                  # contextBridge API
│   │       ├── renderer\
│   │       │   ├── main.tsx                  # React entry
│   │       │   ├── App.tsx
│   │       │   ├── pages\
│   │       │   │   ├── Chat.tsx
│   │       │   │   └── Variants.tsx          # 3 UI variants on /variants
│   │       │   ├── components\
│   │       │   │   ├── chat\
│   │       │   │   │   ├── ChatPanel.tsx
│   │       │   │   │   ├── MessageList.tsx
│   │       │   │   │   ├── MessageBubble.tsx
│   │       │   │   │   └── Composer.tsx
│   │       │   │   ├── sidebar\
│   │       │   │   │   ├── Sidebar.tsx
│   │       │   │   │   └── ConversationItem.tsx
│   │       │   │   └── ui\                   # shadcn primitives
│   │       │   ├── lib\
│   │       │   │   ├── api.ts                # fetch wrapper for sidecar
│   │       │   │   └── store.ts              # zustand store
│   │       │   ├── styles\
│   │       │   │   └── globals.css
│   │       │   └── types.ts
│   │       └── shared\
│   │           └── ipc-contract.ts           # types shared main↔renderer
│   │
│   └── sidecar\                              # Python FastAPI
│       ├── pyproject.toml
│       ├── README.md
│       ├── arekos\
│       │   ├── __init__.py
│       │   ├── main.py                       # FastAPI entry
│       │   ├── settings.py                   # config + paths
│       │   ├── api\
│       │   │   ├── __init__.py
│       │   │   ├── health.py
│       │   │   ├── chat.py
│       │   │   └── conversations.py
│       │   ├── agent\
│       │   │   ├── __init__.py
│       │   │   ├── ollama_client.py
│       │   │   └── chat_service.py           # streams to client, saves to DB
│       │   └── storage\
│       │       ├── __init__.py
│       │       ├── db.py                     # engine, session
│       │       └── models.py                 # SQLModel tables
│       └── tests\
│           ├── __init__.py
│           ├── test_health.py
│           ├── test_chat_endpoint.py
│           ├── test_storage.py
│           └── test_ollama_client.py
```

---

## Phase 0 — Workspace bootstrap

### Task 1: Create workspace root, .gitignore, README skeleton

**Files:**
- Create: `G:\arekos workspace\ai\package.json`
- Create: `G:\arekos workspace\ai\.gitignore`
- Create: `G:\arekos workspace\ai\README.md`

- [ ] **Step 1: Create root `package.json` with npm workspaces**

```json
{
  "name": "arekos-ai",
  "version": "0.1.0",
  "private": true,
  "workspaces": ["apps/*"],
  "scripts": {
    "dev": "powershell -ExecutionPolicy Bypass -File scripts/dev.ps1",
    "dev:desktop": "npm --workspace apps/desktop run dev",
    "dev:sidecar": "powershell -Command \"cd apps/sidecar; .venv/Scripts/Activate.ps1; uvicorn arekos.main:app --host 127.0.0.1 --port 8765 --reload\"",
    "preview:ui": "npm --workspace apps/desktop run preview:ui",
    "test:sidecar": "powershell -Command \"cd apps/sidecar; .venv/Scripts/Activate.ps1; pytest -v\"",
    "test:desktop": "npm --workspace apps/desktop run test"
  }
}
```

- [ ] **Step 2: Create `.gitignore`**

```gitignore
# Node
node_modules/
dist/
out/
.vite/
*.log

# Python
__pycache__/
*.py[cod]
.venv/
.pytest_cache/
.ruff_cache/
.mypy_cache/

# OS
Thumbs.db
.DS_Store

# Env
.env
.env.local

# Build artifacts
apps/desktop/dist-electron/
apps/desktop/release/

# Local user data accidentally placed in repo
chats.db
recordings/
screenshots/
transcripts/
logs/
```

- [ ] **Step 3: Create `README.md` skeleton**

```markdown
# AreKos AI

Local-first, offline-capable Windows desktop AI assistant.

## Status

Plan 1 of 3 (Foundation) — see `docs/superpowers/plans/2026-05-10-arekos-ai-foundation.md`.

## Setup

See `scripts/setup.ps1`.
```

- [ ] **Step 4: Commit**

```powershell
git init
git add package.json .gitignore README.md
git commit -m "chore: workspace skeleton"
```

---

### Task 2: Create `scripts/setup.ps1` and `scripts/dev.ps1` stubs

**Files:**
- Create: `G:\arekos workspace\ai\scripts\setup.ps1`
- Create: `G:\arekos workspace\ai\scripts\dev.ps1`

- [ ] **Step 1: Create `scripts/setup.ps1`**

```powershell
# scripts/setup.ps1 — one-time installation
$ErrorActionPreference = "Stop"
Write-Host "AreKos AI setup starting..." -ForegroundColor Cyan

# 1. Node deps
Write-Host "Installing node deps..." -ForegroundColor Yellow
npm install

# 2. Python venv + deps
Write-Host "Setting up Python venv..." -ForegroundColor Yellow
Push-Location apps/sidecar
if (-not (Test-Path .venv)) { python -m venv .venv }
. .venv/Scripts/Activate.ps1
pip install --upgrade pip
pip install -e ".[dev]"
deactivate
Pop-Location

# 3. External tooling check
Write-Host "Checking external tools..." -ForegroundColor Yellow
$missing = @()
if (-not (Get-Command ollama -ErrorAction SilentlyContinue)) { $missing += "ollama (https://ollama.com)" }
if ($missing.Count -gt 0) {
  Write-Host "Missing tools:" -ForegroundColor Red
  $missing | ForEach-Object { Write-Host "  - $_" -ForegroundColor Red }
  Write-Host "Install them and re-run setup." -ForegroundColor Red
  exit 1
}

# 4. Pull default model
Write-Host "Pulling Qwen 2.5 7B Instruct (~4.7GB) — first run only..." -ForegroundColor Yellow
ollama pull qwen2.5:7b-instruct-q4_K_M

Write-Host "Setup complete. Run: npm run dev" -ForegroundColor Green
```

- [ ] **Step 2: Create `scripts/dev.ps1`**

```powershell
# scripts/dev.ps1 — start sidecar + electron concurrently
$ErrorActionPreference = "Stop"

$sidecarJob = Start-Job -ScriptBlock {
  Set-Location $using:PWD
  Set-Location apps/sidecar
  . .venv/Scripts/Activate.ps1
  uvicorn arekos.main:app --host 127.0.0.1 --port 8765 --reload
}

Write-Host "Sidecar starting on http://127.0.0.1:8765 (job id $($sidecarJob.Id))" -ForegroundColor Cyan
Start-Sleep -Seconds 2

try {
  npm --workspace apps/desktop run dev
} finally {
  Write-Host "Stopping sidecar..." -ForegroundColor Yellow
  Stop-Job $sidecarJob -ErrorAction SilentlyContinue
  Remove-Job $sidecarJob -Force -ErrorAction SilentlyContinue
}
```

- [ ] **Step 3: Commit**

```powershell
git add scripts/
git commit -m "chore: setup and dev scripts"
```

---

## Phase 1 — Python sidecar foundation

### Task 3: Bootstrap sidecar package + pyproject

**Files:**
- Create: `apps/sidecar/pyproject.toml`
- Create: `apps/sidecar/arekos/__init__.py`
- Create: `apps/sidecar/arekos/main.py`
- Create: `apps/sidecar/tests/__init__.py`

- [ ] **Step 1: Create `pyproject.toml`**

```toml
[project]
name = "arekos"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = [
  "fastapi>=0.115",
  "uvicorn[standard]>=0.32",
  "pydantic>=2.9",
  "sqlmodel>=0.0.22",
  "ollama>=0.4.0",
  "httpx>=0.27",
]

[project.optional-dependencies]
dev = [
  "pytest>=8.3",
  "pytest-asyncio>=0.24",
  "ruff>=0.7",
  "httpx>=0.27"
]

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[tool.pytest.ini_options]
asyncio_mode = "auto"
testpaths = ["tests"]
```

- [ ] **Step 2: Create `apps/sidecar/arekos/__init__.py`** (empty file)

```python
```

- [ ] **Step 3: Create `apps/sidecar/tests/__init__.py`** (empty file)

```python
```

- [ ] **Step 4: Create `apps/sidecar/arekos/main.py` minimal app**

```python
from fastapi import FastAPI

app = FastAPI(title="AreKos sidecar", version="0.1.0")


@app.get("/")
def root() -> dict[str, str]:
    return {"app": "arekos", "version": "0.1.0"}
```

- [ ] **Step 5: Run setup to install deps**

```powershell
cd apps/sidecar
python -m venv .venv
. .venv/Scripts/Activate.ps1
pip install --upgrade pip
pip install -e ".[dev]"
```

Expected: pip succeeds; no errors.

- [ ] **Step 6: Smoke-run uvicorn**

Run:
```powershell
uvicorn arekos.main:app --host 127.0.0.1 --port 8765
```

In another terminal:
```powershell
curl http://127.0.0.1:8765/
```

Expected: `{"app":"arekos","version":"0.1.0"}`. Stop uvicorn.

- [ ] **Step 7: Commit**

```powershell
git add apps/sidecar/pyproject.toml apps/sidecar/arekos/__init__.py apps/sidecar/arekos/main.py apps/sidecar/tests/__init__.py
git commit -m "feat(sidecar): minimal FastAPI app"
```

---

### Task 4: Add `/health` endpoint with TDD

**Files:**
- Create: `apps/sidecar/arekos/api/__init__.py`
- Create: `apps/sidecar/arekos/api/health.py`
- Modify: `apps/sidecar/arekos/main.py`
- Create: `apps/sidecar/tests/test_health.py`

- [ ] **Step 1: Write the failing test**

`apps/sidecar/tests/test_health.py`:

```python
from fastapi.testclient import TestClient

from arekos.main import app

client = TestClient(app)


def test_health_returns_ok():
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert "version" in body
```

- [ ] **Step 2: Run the test, confirm it fails**

```powershell
cd apps/sidecar
. .venv/Scripts/Activate.ps1
pytest tests/test_health.py -v
```

Expected: FAIL with 404 (route doesn't exist).

- [ ] **Step 3: Implement the route**

`apps/sidecar/arekos/api/__init__.py` (empty):

```python
```

`apps/sidecar/arekos/api/health.py`:

```python
from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "version": "0.1.0"}
```

`apps/sidecar/arekos/main.py` (full replace):

```python
from fastapi import FastAPI

from arekos.api import health

app = FastAPI(title="AreKos sidecar", version="0.1.0")
app.include_router(health.router)


@app.get("/")
def root() -> dict[str, str]:
    return {"app": "arekos", "version": "0.1.0"}
```

- [ ] **Step 4: Run test, confirm it passes**

```powershell
pytest tests/test_health.py -v
```

Expected: 1 passed.

- [ ] **Step 5: Commit**

```powershell
git add apps/sidecar/arekos/api apps/sidecar/arekos/main.py apps/sidecar/tests/test_health.py
git commit -m "feat(sidecar): /health endpoint"
```

---

### Task 5: Settings module (paths + defaults)

**Files:**
- Create: `apps/sidecar/arekos/settings.py`
- Create: `apps/sidecar/tests/test_settings.py`

- [ ] **Step 1: Write the failing test**

`apps/sidecar/tests/test_settings.py`:

```python
import os
from pathlib import Path

from arekos.settings import Settings


def test_settings_default_data_dir_uses_appdata(monkeypatch, tmp_path):
    monkeypatch.setenv("APPDATA", str(tmp_path))
    s = Settings()
    assert s.data_dir == tmp_path / "AreKosAI"


def test_settings_subpaths_match_spec(monkeypatch, tmp_path):
    monkeypatch.setenv("APPDATA", str(tmp_path))
    s = Settings()
    assert s.db_path == s.data_dir / "chats.db"
    assert s.recordings_dir == s.data_dir / "recordings"
    assert s.screenshots_dir == s.data_dir / "screenshots"
    assert s.transcripts_dir == s.data_dir / "transcripts"
    assert s.logs_dir == s.data_dir / "logs"


def test_default_model_is_qwen():
    s = Settings()
    assert s.default_model == "qwen2.5:7b-instruct-q4_K_M"


def test_ensure_dirs_creates_layout(monkeypatch, tmp_path):
    monkeypatch.setenv("APPDATA", str(tmp_path))
    s = Settings()
    s.ensure_dirs()
    for p in (s.data_dir, s.recordings_dir, s.screenshots_dir, s.transcripts_dir, s.logs_dir):
        assert p.exists() and p.is_dir()
```

- [ ] **Step 2: Run, confirm it fails**

```powershell
pytest tests/test_settings.py -v
```

Expected: FAIL with import error.

- [ ] **Step 3: Implement `settings.py`**

```python
import os
from dataclasses import dataclass
from pathlib import Path


@dataclass
class Settings:
    default_model: str = "qwen2.5:7b-instruct-q4_K_M"
    ollama_host: str = "http://127.0.0.1:11434"
    sidecar_host: str = "127.0.0.1"
    sidecar_port: int = 8765

    @property
    def data_dir(self) -> Path:
        return Path(os.environ.get("APPDATA", str(Path.home()))) / "AreKosAI"

    @property
    def db_path(self) -> Path:
        return self.data_dir / "chats.db"

    @property
    def recordings_dir(self) -> Path:
        return self.data_dir / "recordings"

    @property
    def screenshots_dir(self) -> Path:
        return self.data_dir / "screenshots"

    @property
    def transcripts_dir(self) -> Path:
        return self.data_dir / "transcripts"

    @property
    def logs_dir(self) -> Path:
        return self.data_dir / "logs"

    def ensure_dirs(self) -> None:
        for p in (
            self.data_dir,
            self.recordings_dir,
            self.screenshots_dir,
            self.transcripts_dir,
            self.logs_dir,
        ):
            p.mkdir(parents=True, exist_ok=True)


settings = Settings()
```

- [ ] **Step 4: Run, confirm passes**

```powershell
pytest tests/test_settings.py -v
```

Expected: 4 passed.

- [ ] **Step 5: Commit**

```powershell
git add apps/sidecar/arekos/settings.py apps/sidecar/tests/test_settings.py
git commit -m "feat(sidecar): Settings with APPDATA-based paths"
```

---

## Phase 2 — Storage (SQLite)

### Task 6: Define SQLModel tables

**Files:**
- Create: `apps/sidecar/arekos/storage/__init__.py`
- Create: `apps/sidecar/arekos/storage/models.py`
- Create: `apps/sidecar/tests/test_storage_models.py`

- [ ] **Step 1: Write the failing test**

`apps/sidecar/tests/test_storage_models.py`:

```python
from datetime import datetime, timezone

from arekos.storage.models import Conversation, Message


def test_conversation_has_required_fields():
    c = Conversation(title="Hello")
    assert c.title == "Hello"
    assert c.pinned is False
    assert c.id  # uuid str
    assert isinstance(c.created_at, datetime)


def test_message_has_required_fields():
    c = Conversation(title="Hello")
    m = Message(conversation_id=c.id, role="user", content="hi")
    assert m.role == "user"
    assert m.content == "hi"
    assert m.tool_calls is None
    assert m.tool_results is None
```

- [ ] **Step 2: Run, confirm fails**

```powershell
pytest tests/test_storage_models.py -v
```

Expected: ImportError.

- [ ] **Step 3: Implement models**

`apps/sidecar/arekos/storage/__init__.py` (empty):

```python
```

`apps/sidecar/arekos/storage/models.py`:

```python
import uuid
from datetime import datetime, timezone
from typing import Any

from sqlmodel import JSON, Column, Field, SQLModel


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _new_id() -> str:
    return str(uuid.uuid4())


class Conversation(SQLModel, table=True):
    id: str = Field(default_factory=_new_id, primary_key=True)
    title: str
    pinned: bool = False
    created_at: datetime = Field(default_factory=_utcnow)
    updated_at: datetime = Field(default_factory=_utcnow)


class Message(SQLModel, table=True):
    id: str = Field(default_factory=_new_id, primary_key=True)
    conversation_id: str = Field(foreign_key="conversation.id", index=True)
    role: str  # "user" | "assistant" | "tool"
    content: str
    tool_calls: dict[str, Any] | None = Field(default=None, sa_column=Column(JSON))
    tool_results: dict[str, Any] | None = Field(default=None, sa_column=Column(JSON))
    created_at: datetime = Field(default_factory=_utcnow)


class SettingsKV(SQLModel, table=True):
    __tablename__ = "settings_kv"
    key: str = Field(primary_key=True)
    value: str
    updated_at: datetime = Field(default_factory=_utcnow)
```

- [ ] **Step 4: Run, confirm passes**

```powershell
pytest tests/test_storage_models.py -v
```

Expected: 2 passed.

- [ ] **Step 5: Commit**

```powershell
git add apps/sidecar/arekos/storage apps/sidecar/tests/test_storage_models.py
git commit -m "feat(sidecar): conversation and message models"
```

---

### Task 7: DB engine + session helpers

**Files:**
- Create: `apps/sidecar/arekos/storage/db.py`
- Create: `apps/sidecar/tests/test_storage_db.py`

- [ ] **Step 1: Write failing test**

`apps/sidecar/tests/test_storage_db.py`:

```python
from sqlmodel import Session, select

from arekos.storage.db import create_engine_for_path, init_db
from arekos.storage.models import Conversation, Message


def test_init_db_and_round_trip(tmp_path):
    engine = create_engine_for_path(tmp_path / "test.db")
    init_db(engine)

    with Session(engine) as s:
        c = Conversation(title="First chat")
        s.add(c)
        s.commit()
        s.refresh(c)
        m = Message(conversation_id=c.id, role="user", content="hello")
        s.add(m)
        s.commit()

    with Session(engine) as s:
        convs = s.exec(select(Conversation)).all()
        msgs = s.exec(select(Message)).all()
        assert len(convs) == 1
        assert convs[0].title == "First chat"
        assert len(msgs) == 1
        assert msgs[0].content == "hello"
```

- [ ] **Step 2: Run, confirm fails**

```powershell
pytest tests/test_storage_db.py -v
```

Expected: ImportError.

- [ ] **Step 3: Implement `db.py`**

```python
from pathlib import Path

from sqlalchemy.engine import Engine
from sqlmodel import Session, SQLModel, create_engine

from arekos.settings import settings


def create_engine_for_path(path: Path) -> Engine:
    path.parent.mkdir(parents=True, exist_ok=True)
    return create_engine(f"sqlite:///{path}", echo=False)


def init_db(engine: Engine) -> None:
    SQLModel.metadata.create_all(engine)


_engine: Engine | None = None


def get_engine() -> Engine:
    global _engine
    if _engine is None:
        settings.ensure_dirs()
        _engine = create_engine_for_path(settings.db_path)
        init_db(_engine)
    return _engine


def get_session() -> Session:
    return Session(get_engine())
```

- [ ] **Step 4: Run, confirm passes**

```powershell
pytest tests/test_storage_db.py -v
```

Expected: 1 passed.

- [ ] **Step 5: Commit**

```powershell
git add apps/sidecar/arekos/storage/db.py apps/sidecar/tests/test_storage_db.py
git commit -m "feat(sidecar): SQLite engine + session helpers"
```

---

## Phase 3 — Conversations API

### Task 8: Pydantic DTOs and `/conversations` GET/POST

**Files:**
- Create: `apps/sidecar/arekos/api/conversations.py`
- Modify: `apps/sidecar/arekos/main.py`
- Create: `apps/sidecar/tests/test_conversations.py`

- [ ] **Step 1: Write failing tests**

`apps/sidecar/tests/test_conversations.py`:

```python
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
```

- [ ] **Step 2: Run, confirm fails**

```powershell
pytest tests/test_conversations.py -v
```

Expected: FAIL (404 on POST/GET).

- [ ] **Step 3: Implement `conversations.py`**

```python
from datetime import datetime, timezone
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlmodel import Session, select

from arekos.storage.db import get_session
from arekos.storage.models import Conversation, Message

router = APIRouter(prefix="/conversations", tags=["conversations"])


class ConversationCreate(BaseModel):
    title: str


class ConversationOut(BaseModel):
    id: str
    title: str
    pinned: bool
    created_at: datetime
    updated_at: datetime


class MessageOut(BaseModel):
    id: str
    conversation_id: str
    role: str
    content: str
    created_at: datetime


def session_dep() -> Session:
    with get_session() as s:
        yield s


SessionDep = Annotated[Session, Depends(session_dep)]


@router.get("", response_model=list[ConversationOut])
def list_conversations(s: SessionDep) -> list[Conversation]:
    return s.exec(select(Conversation).order_by(Conversation.updated_at.desc())).all()


@router.post("", response_model=ConversationOut, status_code=status.HTTP_201_CREATED)
def create_conversation(payload: ConversationCreate, s: SessionDep) -> Conversation:
    c = Conversation(title=payload.title)
    s.add(c)
    s.commit()
    s.refresh(c)
    return c


@router.get("/{conv_id}/messages", response_model=list[MessageOut])
def list_messages(conv_id: str, s: SessionDep) -> list[Message]:
    conv = s.get(Conversation, conv_id)
    if conv is None:
        raise HTTPException(status_code=404, detail="conversation not found")
    return s.exec(
        select(Message).where(Message.conversation_id == conv_id).order_by(Message.created_at.asc())
    ).all()
```

- [ ] **Step 4: Wire router into `main.py`**

Replace `apps/sidecar/arekos/main.py`:

```python
from fastapi import FastAPI

from arekos.api import conversations, health

app = FastAPI(title="AreKos sidecar", version="0.1.0")
app.include_router(health.router)
app.include_router(conversations.router)


@app.get("/")
def root() -> dict[str, str]:
    return {"app": "arekos", "version": "0.1.0"}
```

- [ ] **Step 5: Run tests, confirm pass**

```powershell
pytest tests/test_conversations.py -v
```

Expected: 4 passed.

- [ ] **Step 6: Commit**

```powershell
git add apps/sidecar/arekos/api/conversations.py apps/sidecar/arekos/main.py apps/sidecar/tests/test_conversations.py
git commit -m "feat(sidecar): conversations CRUD endpoints"
```

---

## Phase 4 — Ollama integration & chat streaming

### Task 9: Ollama client wrapper with mockable interface

**Files:**
- Create: `apps/sidecar/arekos/agent/__init__.py`
- Create: `apps/sidecar/arekos/agent/ollama_client.py`
- Create: `apps/sidecar/tests/test_ollama_client.py`

- [ ] **Step 1: Write failing test**

`apps/sidecar/tests/test_ollama_client.py`:

```python
import asyncio
from collections.abc import AsyncIterator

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
```

- [ ] **Step 2: Run, confirm fails**

```powershell
pytest tests/test_ollama_client.py -v
```

Expected: ImportError.

- [ ] **Step 3: Implement client**

`apps/sidecar/arekos/agent/__init__.py` (empty):

```python
```

`apps/sidecar/arekos/agent/ollama_client.py`:

```python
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
```

- [ ] **Step 4: Run, confirm passes**

```powershell
pytest tests/test_ollama_client.py -v
```

Expected: 1 passed.

- [ ] **Step 5: Commit**

```powershell
git add apps/sidecar/arekos/agent apps/sidecar/tests/test_ollama_client.py
git commit -m "feat(sidecar): Ollama streaming client wrapper"
```

---

### Task 10: ChatService — orchestrate stream + persistence

**Files:**
- Create: `apps/sidecar/arekos/agent/chat_service.py`
- Create: `apps/sidecar/tests/test_chat_service.py`

- [ ] **Step 1: Write failing test**

`apps/sidecar/tests/test_chat_service.py`:

```python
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

    # Service must have sent prior history (just the new user message in this case) to model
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
```

- [ ] **Step 2: Run, confirm fails**

```powershell
pytest tests/test_chat_service.py -v
```

Expected: ImportError.

- [ ] **Step 3: Implement `chat_service.py`**

```python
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
        # Load history + persist user turn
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

        # Stream and accumulate
        accumulated: list[str] = []
        async for token in self._ollama.stream_chat(messages):
            accumulated.append(token)
            yield token

        # Persist assistant turn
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
```

- [ ] **Step 4: Run, confirm passes**

```powershell
pytest tests/test_chat_service.py -v
```

Expected: 2 passed.

- [ ] **Step 5: Commit**

```powershell
git add apps/sidecar/arekos/agent/chat_service.py apps/sidecar/tests/test_chat_service.py
git commit -m "feat(sidecar): ChatService orchestrates streaming + persistence"
```

---

### Task 11: `/chat` SSE streaming endpoint

**Files:**
- Create: `apps/sidecar/arekos/api/chat.py`
- Modify: `apps/sidecar/arekos/main.py`
- Create: `apps/sidecar/tests/test_chat_endpoint.py`

- [ ] **Step 1: Write failing test**

`apps/sidecar/tests/test_chat_endpoint.py`:

```python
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

    # Expect: data: {"token": "Hi"}\n\n  data: {"token": " ok"}\n\n  data: [DONE]\n\n
    payloads = [e[len("data: "):] for e in events if e.startswith("data: ")]
    tokens = []
    for p in payloads:
        if p == "[DONE]":
            continue
        tokens.append(json.loads(p)["token"])
    assert "".join(tokens) == "Hi ok"
    assert payloads[-1] == "[DONE]"
```

- [ ] **Step 2: Run, confirm fails**

```powershell
pytest tests/test_chat_endpoint.py -v
```

Expected: 404 / ImportError.

- [ ] **Step 3: Implement `chat.py`**

```python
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
```

- [ ] **Step 4: Wire into `main.py`**

Replace `apps/sidecar/arekos/main.py`:

```python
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
```

- [ ] **Step 5: Run, confirm passes**

```powershell
pytest tests/test_chat_endpoint.py -v
```

Expected: 1 passed.

- [ ] **Step 6: Run full sidecar test suite**

```powershell
pytest -v
```

Expected: all green.

- [ ] **Step 7: Commit**

```powershell
git add apps/sidecar/arekos/api/chat.py apps/sidecar/arekos/main.py apps/sidecar/tests/test_chat_endpoint.py
git commit -m "feat(sidecar): /chat SSE streaming endpoint"
```

---

## Phase 5 — Electron + Vite + React skeleton

### Task 12: Bootstrap the desktop app workspace

**Files:**
- Create: `apps/desktop/package.json`
- Create: `apps/desktop/tsconfig.json`
- Create: `apps/desktop/tsconfig.node.json`
- Create: `apps/desktop/vite.config.ts`
- Create: `apps/desktop/index.html`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "@arekos/desktop",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "dist-electron/main/index.js",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build && electron-builder",
    "preview": "vite preview",
    "preview:ui": "vite --port 5173 --open /variants",
    "test": "vitest run",
    "lint": "eslint ."
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "zustand": "^5.0.1",
    "lucide-react": "^0.456.0",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.5.4"
  },
  "devDependencies": {
    "@types/node": "^22.9.0",
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.3",
    "autoprefixer": "^10.4.20",
    "electron": "^33.1.0",
    "electron-builder": "^25.1.8",
    "postcss": "^8.4.49",
    "tailwindcss": "^3.4.14",
    "typescript": "^5.6.3",
    "vite": "^5.4.11",
    "vite-plugin-electron": "^0.28.8",
    "vite-plugin-electron-renderer": "^0.14.6",
    "vitest": "^2.1.4"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "allowSyntheticDefaultImports": true,
    "forceConsistentCasingInFileNames": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/renderer/*"],
      "@shared/*": ["src/shared/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 3: Create `tsconfig.node.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "esModuleInterop": true,
    "strict": true,
    "skipLibCheck": true,
    "types": ["node"]
  },
  "include": ["vite.config.ts", "src/main/**/*", "src/preload/**/*"]
}
```

- [ ] **Step 4: Create `vite.config.ts`**

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import electron from "vite-plugin-electron/simple";
import path from "node:path";

export default defineConfig({
  plugins: [
    react(),
    electron({
      main: { entry: "src/main/index.ts" },
      preload: { input: "src/preload/index.ts" },
      renderer: {},
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src/renderer"),
      "@shared": path.resolve(__dirname, "src/shared"),
    },
  },
  server: { port: 5173 },
});
```

- [ ] **Step 5: Create `index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AreKos AI</title>
  </head>
  <body class="bg-zinc-950 text-zinc-100">
    <div id="root"></div>
    <script type="module" src="/src/renderer/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 6: Install deps from repo root**

```powershell
cd "G:\arekos workspace\ai"
npm install
```

Expected: install succeeds, no peer-dep errors.

- [ ] **Step 7: Commit**

```powershell
git add apps/desktop/package.json apps/desktop/tsconfig*.json apps/desktop/vite.config.ts apps/desktop/index.html package-lock.json
git commit -m "chore(desktop): vite+electron+react workspace bootstrap"
```

---

### Task 13: Tailwind + shadcn primitives baseline

**Files:**
- Create: `apps/desktop/tailwind.config.ts`
- Create: `apps/desktop/postcss.config.cjs`
- Create: `apps/desktop/src/renderer/styles/globals.css`
- Create: `apps/desktop/src/renderer/lib/utils.ts`

- [ ] **Step 1: Create `tailwind.config.ts`**

```ts
import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/renderer/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(240 5% 18%)",
        background: "hsl(240 6% 6%)",
        foreground: "hsl(0 0% 96%)",
        muted: "hsl(240 4% 14%)",
        "muted-foreground": "hsl(0 0% 65%)",
        accent: "hsl(240 5% 12%)",
        primary: "hsl(20 95% 60%)",
        "primary-foreground": "hsl(0 0% 6%)",
      },
      fontFamily: {
        sans: ['"Inter"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
} satisfies Config;
```

- [ ] **Step 2: Create `postcss.config.cjs`**

```js
module.exports = {
  plugins: { tailwindcss: {}, autoprefixer: {} },
};
```

- [ ] **Step 3: Create `globals.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

html, body, #root { height: 100%; }
body { font-family: theme(fontFamily.sans); }
::selection { background: theme(colors.primary); color: theme(colors.primary-foreground); }
```

- [ ] **Step 4: Create `lib/utils.ts`**

```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 5: Commit**

```powershell
git add apps/desktop/tailwind.config.ts apps/desktop/postcss.config.cjs apps/desktop/src/renderer/styles apps/desktop/src/renderer/lib
git commit -m "chore(desktop): tailwind + cn utility"
```

---

### Task 14: React entry + routing skeleton

**Files:**
- Create: `apps/desktop/src/renderer/main.tsx`
- Create: `apps/desktop/src/renderer/App.tsx`
- Create: `apps/desktop/src/renderer/pages/Chat.tsx`
- Create: `apps/desktop/src/renderer/pages/Variants.tsx`

- [ ] **Step 1: Create `main.tsx`**

```tsx
import "./styles/globals.css";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

- [ ] **Step 2: Create `App.tsx` with hash-based routing**

```tsx
import { useEffect, useState } from "react";
import Chat from "./pages/Chat";
import Variants from "./pages/Variants";

function getRoute(): string {
  return window.location.hash.replace(/^#\/?/, "") || "chat";
}

export default function App() {
  const [route, setRoute] = useState(getRoute());

  useEffect(() => {
    const onHash = () => setRoute(getRoute());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  if (route === "variants") return <Variants />;
  return <Chat />;
}
```

- [ ] **Step 3: Create `pages/Chat.tsx` placeholder**

```tsx
export default function Chat() {
  return (
    <div className="flex h-full items-center justify-center text-muted-foreground">
      Chat UI coming next task.
    </div>
  );
}
```

- [ ] **Step 4: Create `pages/Variants.tsx` placeholder**

```tsx
export default function Variants() {
  return (
    <div className="p-8 text-foreground">
      <h1 className="mb-4 text-2xl font-semibold">UI Variants</h1>
      <p className="text-muted-foreground">3 chat-UI variants render here in Task 17.</p>
    </div>
  );
}
```

- [ ] **Step 5: Commit**

```powershell
git add apps/desktop/src/renderer/main.tsx apps/desktop/src/renderer/App.tsx apps/desktop/src/renderer/pages
git commit -m "feat(desktop): react entry + hash routing"
```

---

## Phase 6 — Electron main process & sidecar lifecycle

### Task 15: Electron main + preload (window only)

**Files:**
- Create: `apps/desktop/src/main/index.ts`
- Create: `apps/desktop/src/preload/index.ts`
- Create: `apps/desktop/src/shared/ipc-contract.ts`

- [ ] **Step 1: Create `src/shared/ipc-contract.ts`**

```ts
export type IpcChannels =
  | "sidecar:status"
  | "sidecar:get-base-url"
  | "app:open-data-dir";

export interface SidecarStatus {
  state: "starting" | "ready" | "crashed" | "stopped";
  baseUrl: string | null;
  error?: string;
}

export interface AreKosApi {
  getSidecarStatus(): Promise<SidecarStatus>;
  onSidecarStatus(cb: (s: SidecarStatus) => void): () => void;
  openDataDir(): Promise<void>;
}

declare global {
  interface Window {
    arekos: AreKosApi;
  }
}
```

- [ ] **Step 2: Create `src/main/index.ts`**

```ts
import { app, BrowserWindow, shell } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: "#0b0b0d",
    titleBarStyle: "hiddenInset",
    webPreferences: {
      preload: path.join(__dirname, "../preload/index.js"),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools({ mode: "detach" });
  } else {
    mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
```

- [ ] **Step 3: Create `src/preload/index.ts` minimal (expanded later)**

```ts
import { contextBridge, ipcRenderer } from "electron";
import type { AreKosApi, SidecarStatus } from "../shared/ipc-contract";

const api: AreKosApi = {
  getSidecarStatus: () => ipcRenderer.invoke("sidecar:status"),
  onSidecarStatus: (cb) => {
    const listener = (_: unknown, s: SidecarStatus) => cb(s);
    ipcRenderer.on("sidecar:status:update", listener);
    return () => ipcRenderer.off("sidecar:status:update", listener);
  },
  openDataDir: () => ipcRenderer.invoke("app:open-data-dir"),
};

contextBridge.exposeInMainWorld("arekos", api);
```

- [ ] **Step 4: Smoke run**

```powershell
cd "G:\arekos workspace\ai"
npm --workspace apps/desktop run dev
```

Expected: Electron window opens showing "Chat UI coming next task." (close it)

- [ ] **Step 5: Commit**

```powershell
git add apps/desktop/src/main apps/desktop/src/preload apps/desktop/src/shared
git commit -m "feat(desktop): electron main + preload + IPC contract"
```

---

### Task 16: Sidecar lifecycle from Electron main

**Files:**
- Create: `apps/desktop/src/main/sidecar.ts`
- Create: `apps/desktop/src/main/ipc.ts`
- Modify: `apps/desktop/src/main/index.ts`

- [ ] **Step 1: Create `src/main/sidecar.ts`**

```ts
import { spawn, ChildProcess } from "node:child_process";
import path from "node:path";
import { app } from "electron";
import http from "node:http";
import type { SidecarStatus } from "../shared/ipc-contract";

const HOST = "127.0.0.1";
const PORT = 8765;
const BASE_URL = `http://${HOST}:${PORT}`;

export class SidecarManager {
  private proc: ChildProcess | null = null;
  private status: SidecarStatus = { state: "stopped", baseUrl: null };
  private listeners = new Set<(s: SidecarStatus) => void>();
  private healthTimer: NodeJS.Timeout | null = null;

  getStatus(): SidecarStatus {
    return this.status;
  }

  onChange(cb: (s: SidecarStatus) => void) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private setStatus(next: SidecarStatus) {
    this.status = next;
    for (const l of this.listeners) l(next);
  }

  start() {
    if (this.proc) return;

    if (process.env.VITE_DEV_SERVER_URL) {
      // In dev mode, the developer runs the sidecar themselves via `npm run dev`.
      // Just poll for readiness.
      this.setStatus({ state: "starting", baseUrl: BASE_URL });
      this.startHealthCheck();
      return;
    }

    const cwd = path.join(process.resourcesPath, "sidecar");
    const exe = path.join(cwd, "arekos-sidecar.exe"); // packaged later
    this.proc = spawn(exe, [], { cwd, windowsHide: true });

    this.proc.on("exit", (code) => {
      this.setStatus({
        state: "crashed",
        baseUrl: null,
        error: `sidecar exited with code ${code}`,
      });
      this.proc = null;
    });

    this.setStatus({ state: "starting", baseUrl: BASE_URL });
    this.startHealthCheck();
  }

  private startHealthCheck() {
    if (this.healthTimer) return;
    const tick = () => {
      const req = http.get(`${BASE_URL}/health`, (res) => {
        if (res.statusCode === 200) {
          this.setStatus({ state: "ready", baseUrl: BASE_URL });
          if (this.healthTimer) clearInterval(this.healthTimer);
          this.healthTimer = null;
        }
        res.resume();
      });
      req.on("error", () => {
        /* still starting */
      });
    };
    tick();
    this.healthTimer = setInterval(tick, 1000);
  }

  stop() {
    if (this.healthTimer) clearInterval(this.healthTimer);
    this.healthTimer = null;
    if (this.proc) {
      this.proc.kill();
      this.proc = null;
    }
    this.setStatus({ state: "stopped", baseUrl: null });
  }
}

export const sidecar = new SidecarManager();
app.on("before-quit", () => sidecar.stop());
```

- [ ] **Step 2: Create `src/main/ipc.ts`**

```ts
import { app, ipcMain, shell, BrowserWindow } from "electron";
import path from "node:path";
import { sidecar } from "./sidecar";

export function registerIpc() {
  ipcMain.handle("sidecar:status", () => sidecar.getStatus());

  ipcMain.handle("app:open-data-dir", async () => {
    const dir = path.join(app.getPath("appData"), "AreKosAI");
    await shell.openPath(dir);
  });

  sidecar.onChange((s) => {
    for (const w of BrowserWindow.getAllWindows()) {
      w.webContents.send("sidecar:status:update", s);
    }
  });
}
```

- [ ] **Step 3: Wire into `src/main/index.ts`**

Replace its `app.whenReady().then(createWindow)` with:

```ts
import { sidecar } from "./sidecar";
import { registerIpc } from "./ipc";

app.whenReady().then(() => {
  registerIpc();
  sidecar.start();
  createWindow();
});
```

- [ ] **Step 4: Smoke run with sidecar**

In one terminal:
```powershell
cd apps/sidecar
. .venv/Scripts/Activate.ps1
uvicorn arekos.main:app --host 127.0.0.1 --port 8765
```

In another:
```powershell
npm --workspace apps/desktop run dev
```

Open DevTools console in the Electron window, run:
```js
await window.arekos.getSidecarStatus()
```

Expected: `{ state: "ready", baseUrl: "http://127.0.0.1:8765" }`.

- [ ] **Step 5: Commit**

```powershell
git add apps/desktop/src/main
git commit -m "feat(desktop): sidecar lifecycle + IPC handlers"
```

---

## Phase 7 — Localhost UI variants (per global rule)

### Task 17: Build 3 chat UI variants on `/variants`

Per the user's global rule: any UI change must be previewable on localhost with 3+ variants before implementation.

**Files:**
- Modify: `apps/desktop/src/renderer/pages/Variants.tsx`
- Create: `apps/desktop/src/renderer/components/variants/VariantA.tsx`
- Create: `apps/desktop/src/renderer/components/variants/VariantB.tsx`
- Create: `apps/desktop/src/renderer/components/variants/VariantC.tsx`

- [ ] **Step 1: Create `components/variants/VariantA.tsx` — "Claude-classic" (centered single column, soft borders, minimal sidebar)**

```tsx
export default function VariantA() {
  return (
    <div className="flex h-full bg-background text-foreground">
      <aside className="w-64 border-r border-border bg-accent/40 p-3">
        <div className="mb-3 px-2 text-xs uppercase tracking-wider text-muted-foreground">
          Conversations
        </div>
        {["Daily standup", "Refactor sandbox", "Whisper benchmarks"].map((t) => (
          <button
            key={t}
            className="mb-1 w-full rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
          >
            {t}
          </button>
        ))}
      </aside>
      <main className="flex flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-8">
          <div className="space-y-6 overflow-y-auto">
            <Bubble role="user">Summarize the spec in 3 bullets.</Bubble>
            <Bubble role="assistant">
              • Local Windows desktop assistant.{"\n"}• Offline LLM via Ollama + sandboxed tools.{"\n"}• v1
              focuses on file/transcribe/screen/shell tools.
            </Bubble>
          </div>
          <div className="mt-6">
            <ComposerStub variant="rounded" />
          </div>
        </div>
      </main>
    </div>
  );
}

function Bubble({ role, children }: { role: "user" | "assistant"; children: React.ReactNode }) {
  return (
    <div className={role === "user" ? "ml-auto max-w-[80%]" : "max-w-[80%]"}>
      <div
        className={
          role === "user"
            ? "rounded-2xl bg-primary px-4 py-3 text-primary-foreground"
            : "rounded-2xl border border-border bg-accent px-4 py-3"
        }
      >
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{children}</pre>
      </div>
    </div>
  );
}

function ComposerStub({ variant }: { variant: "rounded" | "flat" }) {
  return (
    <div
      className={
        variant === "rounded"
          ? "flex items-end gap-2 rounded-2xl border border-border bg-accent p-2"
          : "flex items-end gap-2 border-t border-border bg-background p-2"
      }
    >
      <textarea
        rows={1}
        placeholder="Ask AreKos…"
        className="flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none"
      />
      <button className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">
        Send
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Create `components/variants/VariantB.tsx` — "Terminal-inspired" (mono font, full-width, lower density)**

```tsx
export default function VariantB() {
  return (
    <div className="flex h-full bg-zinc-950 font-mono text-sm text-zinc-100">
      <aside className="w-56 border-r border-zinc-800 p-2">
        <div className="mb-2 text-xs text-zinc-500">~/conversations</div>
        {["20260510-standup", "20260509-refactor", "20260508-whisper"].map((t) => (
          <button
            key={t}
            className="block w-full truncate rounded px-2 py-1 text-left text-xs hover:bg-zinc-900"
          >
            {t}
          </button>
        ))}
      </aside>
      <main className="flex flex-1 flex-col">
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          <Line role="user" text="summarize the spec in 3 bullets" />
          <Line role="assistant" text="local windows assistant · offline llm + sandboxed tools · v1 = file/transcribe/screen/shell" />
        </div>
        <div className="border-t border-zinc-800 p-2">
          <div className="flex items-center gap-2 text-zinc-400">
            <span>{">"}</span>
            <input className="flex-1 bg-transparent outline-none" placeholder="type a message" />
          </div>
        </div>
      </main>
    </div>
  );
}

function Line({ role, text }: { role: "user" | "assistant"; text: string }) {
  return (
    <div className="flex gap-3">
      <span className={role === "user" ? "text-emerald-400" : "text-amber-400"}>
        {role === "user" ? "you" : "ai "}
      </span>
      <span className="flex-1 whitespace-pre-wrap">{text}</span>
    </div>
  );
}
```

- [ ] **Step 3: Create `components/variants/VariantC.tsx` — "Cards + glassy" (translucent panels, premium feel)**

```tsx
export default function VariantC() {
  return (
    <div className="flex h-full bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 text-foreground">
      <aside className="w-72 border-r border-white/5 bg-white/[0.02] p-4 backdrop-blur">
        <div className="mb-3 text-sm font-medium text-zinc-300">Conversations</div>
        {["Daily standup", "Refactor sandbox", "Whisper benchmarks"].map((t, i) => (
          <button
            key={t}
            className={
              "mb-2 w-full rounded-xl px-3 py-2.5 text-left text-sm transition " +
              (i === 0 ? "bg-white/[0.06] ring-1 ring-white/10" : "hover:bg-white/[0.04]")
            }
          >
            {t}
          </button>
        ))}
      </aside>
      <main className="flex flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-8 py-10">
          <div className="space-y-4 overflow-y-auto">
            <Card role="user">Summarize the spec in 3 bullets.</Card>
            <Card role="assistant">
              • Local Windows desktop assistant{"\n"}• Offline LLM via Ollama + sandboxed tools{"\n"}• v1 ships
              file / transcribe / screen / shell
            </Card>
          </div>
          <div className="mt-6 rounded-2xl border border-white/5 bg-white/[0.03] p-2 shadow-2xl backdrop-blur">
            <div className="flex items-end gap-2">
              <textarea
                rows={2}
                placeholder="Ask anything. Local, offline."
                className="flex-1 resize-none bg-transparent px-3 py-2 text-sm outline-none placeholder:text-zinc-500"
              />
              <button className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
                Send
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Card({ role, children }: { role: "user" | "assistant"; children: React.ReactNode }) {
  return (
    <div className={role === "user" ? "ml-auto max-w-[78%]" : "max-w-[78%]"}>
      <div
        className={
          role === "user"
            ? "rounded-2xl bg-primary/95 px-4 py-3 text-primary-foreground shadow-lg"
            : "rounded-2xl border border-white/5 bg-white/[0.04] px-4 py-3 backdrop-blur"
        }
      >
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{children}</pre>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Replace `pages/Variants.tsx` with switcher**

```tsx
import { useState } from "react";
import VariantA from "../components/variants/VariantA";
import VariantB from "../components/variants/VariantB";
import VariantC from "../components/variants/VariantC";

const variants = [
  { key: "A", label: "Claude-classic", node: <VariantA /> },
  { key: "B", label: "Terminal", node: <VariantB /> },
  { key: "C", label: "Glassy premium", node: <VariantC /> },
];

export default function Variants() {
  const [pick, setPick] = useState("A");
  const current = variants.find((v) => v.key === pick)!;
  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between border-b border-border bg-background px-4 py-2">
        <div className="text-sm font-medium">UI Variant Preview</div>
        <div className="flex gap-1">
          {variants.map((v) => (
            <button
              key={v.key}
              onClick={() => setPick(v.key)}
              className={
                "rounded-md px-3 py-1.5 text-xs font-medium " +
                (pick === v.key ? "bg-primary text-primary-foreground" : "bg-accent")
              }
            >
              {v.key}. {v.label}
            </button>
          ))}
        </div>
      </header>
      <div className="flex-1 overflow-hidden">{current.node}</div>
    </div>
  );
}
```

- [ ] **Step 5: Serve on localhost**

```powershell
npm --workspace apps/desktop run preview:ui
```

Open: http://localhost:5173/#/variants

Expected: 3 variants switchable via top-bar buttons. Pause and ask the user which variant to use for the production Chat UI.

- [ ] **Step 6: Commit**

```powershell
git add apps/desktop/src/renderer/components/variants apps/desktop/src/renderer/pages/Variants.tsx
git commit -m "feat(desktop): 3 chat UI variants on /variants"
```

> **CHECKPOINT:** Pause execution. Show user the localhost URL and ask them to pick A / B / C before continuing to Task 18.

---

## Phase 8 — Real chat UI

### Task 18: Build the chosen variant into the production `Chat` page

The chosen variant becomes the production layout. The example below assumes **Variant A (Claude-classic)** was picked. If the user picks B or C, mirror the structure but use that variant's visual styles.

**Files:**
- Modify: `apps/desktop/src/renderer/pages/Chat.tsx`
- Create: `apps/desktop/src/renderer/components/chat/ChatPanel.tsx`
- Create: `apps/desktop/src/renderer/components/chat/MessageList.tsx`
- Create: `apps/desktop/src/renderer/components/chat/MessageBubble.tsx`
- Create: `apps/desktop/src/renderer/components/chat/Composer.tsx`
- Create: `apps/desktop/src/renderer/components/sidebar/Sidebar.tsx`
- Create: `apps/desktop/src/renderer/components/sidebar/ConversationItem.tsx`
- Create: `apps/desktop/src/renderer/lib/store.ts`
- Create: `apps/desktop/src/renderer/lib/api.ts`
- Create: `apps/desktop/src/renderer/types.ts`

- [ ] **Step 1: Create `types.ts`**

```ts
export interface Conversation {
  id: string;
  title: string;
  pinned: boolean;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: "user" | "assistant" | "tool";
  content: string;
  created_at: string;
}
```

- [ ] **Step 2: Create `lib/api.ts`**

```ts
import type { Conversation, Message } from "../types";

const BASE = "http://127.0.0.1:8765";

async function jsonReq<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) throw new Error(`${path} → ${res.status}`);
  return res.json();
}

export const api = {
  listConversations: () => jsonReq<Conversation[]>("/conversations"),
  createConversation: (title: string) =>
    jsonReq<Conversation>("/conversations", {
      method: "POST",
      body: JSON.stringify({ title }),
    }),
  listMessages: (id: string) => jsonReq<Message[]>(`/conversations/${id}/messages`),

  async streamChat(
    conversationId: string,
    text: string,
    onToken: (t: string) => void,
    signal?: AbortSignal,
  ): Promise<void> {
    const res = await fetch(`${BASE}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversation_id: conversationId, text }),
      signal,
    });
    if (!res.body) throw new Error("no body");
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const events = buf.split("\n\n");
      buf = events.pop() ?? "";
      for (const ev of events) {
        const line = ev.trim();
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (payload === "[DONE]") return;
        try {
          const obj = JSON.parse(payload);
          if (typeof obj.token === "string") onToken(obj.token);
          if (obj.error) throw new Error(obj.error);
        } catch {
          /* ignore malformed line */
        }
      }
    }
  },
};
```

- [ ] **Step 3: Create `lib/store.ts` with zustand**

```ts
import { create } from "zustand";
import type { Conversation, Message } from "../types";
import { api } from "./api";

interface State {
  conversations: Conversation[];
  activeId: string | null;
  messages: Message[];
  streamingDraft: string;
  loading: boolean;

  loadConversations: () => Promise<void>;
  newConversation: () => Promise<string>;
  selectConversation: (id: string) => Promise<void>;
  sendMessage: (text: string) => Promise<void>;
}

export const useChatStore = create<State>((set, get) => ({
  conversations: [],
  activeId: null,
  messages: [],
  streamingDraft: "",
  loading: false,

  async loadConversations() {
    const conversations = await api.listConversations();
    set({ conversations });
    if (!get().activeId && conversations.length) {
      await get().selectConversation(conversations[0]!.id);
    }
  },

  async newConversation() {
    const c = await api.createConversation("New chat");
    set((s) => ({ conversations: [c, ...s.conversations], activeId: c.id, messages: [] }));
    return c.id;
  },

  async selectConversation(id) {
    set({ activeId: id, loading: true, messages: [], streamingDraft: "" });
    const messages = await api.listMessages(id);
    set({ messages, loading: false });
  },

  async sendMessage(text) {
    let id = get().activeId;
    if (!id) id = await get().newConversation();

    const optimisticUser: Message = {
      id: `tmp-${Date.now()}`,
      conversation_id: id,
      role: "user",
      content: text,
      created_at: new Date().toISOString(),
    };
    set((s) => ({ messages: [...s.messages, optimisticUser], streamingDraft: "" }));

    try {
      await api.streamChat(id, text, (token) => {
        set((s) => ({ streamingDraft: s.streamingDraft + token }));
      });
    } catch (e) {
      set((s) => ({ streamingDraft: s.streamingDraft + `\n[error: ${(e as Error).message}]` }));
    }

    // Reload messages from server (which now has both user + assistant persisted)
    const messages = await api.listMessages(id);
    set({ messages, streamingDraft: "" });
  },
}));
```

- [ ] **Step 4: Create `components/chat/MessageBubble.tsx`**

```tsx
import { cn } from "../../lib/utils";

export function MessageBubble({
  role,
  content,
}: {
  role: "user" | "assistant" | "tool";
  content: string;
}) {
  return (
    <div className={cn(role === "user" ? "ml-auto max-w-[80%]" : "max-w-[80%]")}>
      <div
        className={cn(
          "rounded-2xl px-4 py-3",
          role === "user"
            ? "bg-primary text-primary-foreground"
            : "border border-border bg-accent",
        )}
      >
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{content}</pre>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Create `components/chat/MessageList.tsx`**

```tsx
import { useEffect, useRef } from "react";
import { MessageBubble } from "./MessageBubble";
import { useChatStore } from "../../lib/store";

export function MessageList() {
  const messages = useChatStore((s) => s.messages);
  const draft = useChatStore((s) => s.streamingDraft);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, draft]);

  return (
    <div ref={ref} className="flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-8">
        {messages.map((m) => (
          <MessageBubble key={m.id} role={m.role} content={m.content} />
        ))}
        {draft && <MessageBubble role="assistant" content={draft} />}
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Create `components/chat/Composer.tsx`**

```tsx
import { useState } from "react";
import { useChatStore } from "../../lib/store";

export function Composer() {
  const [text, setText] = useState("");
  const send = useChatStore((s) => s.sendMessage);

  async function submit() {
    const t = text.trim();
    if (!t) return;
    setText("");
    await send(t);
  }

  return (
    <div className="border-t border-border bg-background px-6 py-4">
      <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-border bg-accent p-2">
        <textarea
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void submit();
            }
          }}
          placeholder="Ask AreKos…"
          className="flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none"
        />
        <button
          onClick={submit}
          className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
        >
          Send
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 7: Create `components/sidebar/ConversationItem.tsx`**

```tsx
import { cn } from "../../lib/utils";
import type { Conversation } from "../../types";

export function ConversationItem({
  conv,
  active,
  onClick,
}: {
  conv: Conversation;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "mb-1 w-full truncate rounded-md px-3 py-2 text-left text-sm",
        active ? "bg-muted" : "hover:bg-muted/60",
      )}
    >
      {conv.title}
    </button>
  );
}
```

- [ ] **Step 8: Create `components/sidebar/Sidebar.tsx`**

```tsx
import { useChatStore } from "../../lib/store";
import { ConversationItem } from "./ConversationItem";

export function Sidebar() {
  const conversations = useChatStore((s) => s.conversations);
  const activeId = useChatStore((s) => s.activeId);
  const select = useChatStore((s) => s.selectConversation);
  const create = useChatStore((s) => s.newConversation);

  return (
    <aside className="flex w-64 flex-col border-r border-border bg-accent/40 p-3">
      <button
        onClick={() => create()}
        className="mb-3 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
      >
        + New chat
      </button>
      <div className="mb-2 px-2 text-xs uppercase tracking-wider text-muted-foreground">
        Conversations
      </div>
      <div className="flex-1 overflow-y-auto">
        {conversations.map((c) => (
          <ConversationItem
            key={c.id}
            conv={c}
            active={c.id === activeId}
            onClick={() => select(c.id)}
          />
        ))}
      </div>
    </aside>
  );
}
```

- [ ] **Step 9: Create `components/chat/ChatPanel.tsx`**

```tsx
import { MessageList } from "./MessageList";
import { Composer } from "./Composer";

export function ChatPanel() {
  return (
    <main className="flex flex-1 flex-col">
      <MessageList />
      <Composer />
    </main>
  );
}
```

- [ ] **Step 10: Replace `pages/Chat.tsx`**

```tsx
import { useEffect } from "react";
import { Sidebar } from "../components/sidebar/Sidebar";
import { ChatPanel } from "../components/chat/ChatPanel";
import { useChatStore } from "../lib/store";

export default function Chat() {
  const load = useChatStore((s) => s.loadConversations);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="flex h-full bg-background text-foreground">
      <Sidebar />
      <ChatPanel />
    </div>
  );
}
```

- [ ] **Step 11: Smoke test end-to-end**

In one terminal:
```powershell
ollama serve
```

In another:
```powershell
ollama pull qwen2.5:7b-instruct-q4_K_M  # only first time
cd apps/sidecar
. .venv/Scripts/Activate.ps1
uvicorn arekos.main:app --host 127.0.0.1 --port 8765 --reload
```

In a third:
```powershell
npm --workspace apps/desktop run dev
```

In the Electron window:
1. Click "+ New chat".
2. Type "Say hi in one sentence" + Enter.
3. Watch tokens stream into a new assistant bubble.
4. Close and reopen the Electron app.
5. Confirm conversation + messages reload from SQLite.

- [ ] **Step 12: Commit**

```powershell
git add apps/desktop/src/renderer
git commit -m "feat(desktop): chat UI wired to streaming sidecar + persistence"
```

---

## Phase 9 — First-run guardrails

### Task 19: Sidecar status banner in renderer

**Files:**
- Create: `apps/desktop/src/renderer/components/chat/StatusBanner.tsx`
- Modify: `apps/desktop/src/renderer/pages/Chat.tsx`

- [ ] **Step 1: Create `StatusBanner.tsx`**

```tsx
import { useEffect, useState } from "react";
import type { SidecarStatus } from "@shared/ipc-contract";

export function StatusBanner() {
  const [status, setStatus] = useState<SidecarStatus | null>(null);

  useEffect(() => {
    if (!window.arekos) return;
    void window.arekos.getSidecarStatus().then(setStatus);
    return window.arekos.onSidecarStatus(setStatus);
  }, []);

  if (!status || status.state === "ready") return null;

  const text =
    status.state === "starting"
      ? "Starting local AI service…"
      : status.state === "crashed"
      ? `Sidecar crashed: ${status.error ?? "unknown"}`
      : "Sidecar stopped.";

  return (
    <div className="bg-amber-500/15 px-4 py-2 text-center text-xs text-amber-300">{text}</div>
  );
}
```

- [ ] **Step 2: Mount it at top of `Chat.tsx`**

Replace `Chat.tsx`:

```tsx
import { useEffect } from "react";
import { Sidebar } from "../components/sidebar/Sidebar";
import { ChatPanel } from "../components/chat/ChatPanel";
import { StatusBanner } from "../components/chat/StatusBanner";
import { useChatStore } from "../lib/store";

export default function Chat() {
  const load = useChatStore((s) => s.loadConversations);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="flex h-full flex-col bg-background text-foreground">
      <StatusBanner />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <ChatPanel />
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Verify behavior**

Stop the sidecar in its terminal. The Electron app should show the banner within ~1 s. Restart sidecar, banner should disappear.

- [ ] **Step 4: Commit**

```powershell
git add apps/desktop/src/renderer/components/chat/StatusBanner.tsx apps/desktop/src/renderer/pages/Chat.tsx
git commit -m "feat(desktop): sidecar status banner"
```

---

## Phase 10 — README, AV note, finish line

### Task 20: README walkthrough + sanity sweep

**Files:**
- Modify: `G:\arekos workspace\ai\README.md`

- [ ] **Step 1: Replace README with full walkthrough**

````markdown
# AreKos AI

Local-first, offline-capable Windows desktop AI assistant. Talk to a local LLM, with sandboxed file/transcribe/screen/shell tools (added in Plan 2). Everything is free + open source. No cloud, no telemetry.

> **Status — Plan 1 of 3 complete.** Chat works offline against a local LLM with persistent history. Tools, voice, and packaging come in Plans 2 and 3.

## Hardware target

- Windows 11
- 8 GB+ VRAM GPU (tested on RTX 3060 Ti)
- 16 GB+ RAM
- 10 GB free disk for models

## Setup (one-time)

1. **Install Ollama** — https://ollama.com (lets us run local LLMs).
2. **Install Python 3.11+** — https://www.python.org/downloads/
3. **Install Node 20+** — https://nodejs.org
4. From the repo root:

   ```powershell
   .\scripts\setup.ps1
   ```

   This installs node + python deps and pulls the default model (`qwen2.5:7b-instruct-q4_K_M`, ~4.7 GB).

## Run (development)

```powershell
# terminal 1 — ollama
ollama serve

# terminal 2 — sidecar
cd apps/sidecar; .\.venv\Scripts\Activate.ps1; uvicorn arekos.main:app --host 127.0.0.1 --port 8765 --reload

# terminal 3 — desktop
npm --workspace apps/desktop run dev
```

Or simply:

```powershell
npm run dev
```

(starts sidecar + desktop together; Ollama still needs to be running separately).

## Preview UI variants

```powershell
npm --workspace apps/desktop run preview:ui
# opens http://localhost:5173/#/variants
```

## Tests

```powershell
npm run test:sidecar
npm run test:desktop
```

## Data location

Everything lives in `%APPDATA%\AreKosAI\` — chats, settings, future recordings/screenshots/transcripts. To wipe state: delete that folder.

## Antivirus note (Plan 3 packaging)

After packaging, the `.exe` ships unsigned. Windows SmartScreen and some AVs may flag it on first run; whitelist the install folder. We're not paying for a code-signing cert.

## What's offline?

Everything except web search (web search is parked for v2). First launch needs internet ONCE to pull models; after that, no internet required.
````

- [ ] **Step 2: Final test pass on whole repo**

```powershell
cd "G:\arekos workspace\ai"
npm run test:sidecar
npm --workspace apps/desktop run lint
```

Expected: all green, no lint errors.

- [ ] **Step 3: Commit**

```powershell
git add README.md
git commit -m "docs: README walkthrough for Plan 1"
```

---

## Plan 1 — Definition of Done

- [ ] `npm run dev` boots sidecar + desktop with no errors.
- [ ] Status banner shows "starting" → disappears when sidecar is healthy.
- [ ] User can create a new conversation, send a message, see streamed tokens, and the assistant message persists after restart.
- [ ] Multiple conversations are stored separately and switchable from the sidebar.
- [ ] All sidecar tests pass: `pytest -v` from `apps/sidecar`.
- [ ] All renderer/main TS files compile: `tsc -b` clean.
- [ ] No console errors in Electron DevTools during normal use.
- [ ] Database file is created at `%APPDATA%\AreKosAI\chats.db` on first run.
- [ ] App works with no internet once Ollama + model are installed.

---

## Self-Review Notes

**Spec coverage check:**
- §3 v1 capability (chat with local LLM, persistent history) — ✅ Tasks 6–11, 18.
- §4 architecture (Electron + Python + Ollama) — ✅ Tasks 12–16.
- §6 storage (SQLite, AppData paths) — ✅ Tasks 5–7.
- §6.5 offline behavior — ✅ Default path (no internet calls except Ollama localhost).
- Global rule: 3+ UI variants on localhost before implementing — ✅ Task 17 (checkpoint).
- §5 tool families, §7 sandbox/safety, §11 risks 2/3, voice, tray, packaging — **deferred to Plans 2 + 3** (intentional, scope cut).

**Type consistency check:**
- `Conversation`, `Message` types match between Python (`storage/models.py`), Pydantic DTOs (`api/conversations.py`), and TypeScript (`renderer/types.ts`). ✅
- `SidecarStatus` shape matches across `shared/ipc-contract.ts`, `main/sidecar.ts`, and `StatusBanner.tsx`. ✅
- `ChatService.send(conv_id, user_text)` signature consistent across `chat_service.py` and `api/chat.py`. ✅

**Placeholder scan:** No "TBD", "TODO", or "implement later" markers. Every code-changing step has full code.

---

## Next plans (deferred)

- **Plan 2 — Tools & Agent Loop:** sandbox, file/transcribe/screen/shell tools, JSON-schema tool calling, destructive-command confirm gate.
- **Plan 3 — Voice, Tray, Packaging:** global hotkey + Whisper STT, system tray, onboarding wizard, electron-builder + pyinstaller, README AV doc.
