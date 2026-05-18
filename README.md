# AreKos AI

Local-first, offline-capable Windows desktop AI assistant. Runs entirely on your machine — Electron front-end, Python FastAPI sidecar, Ollama for inference. No paid APIs, no telemetry, no cloud.

## Status

**Plan 1 of 3 — Foundation** is implemented: chat with a local LLM (Qwen 2.5 7B), conversation history persisted to SQLite. Tools/agent capabilities arrive in Plan 2. Voice + tray + installer arrive in Plan 3.

- Plan 1: `docs/superpowers/plans/2026-05-10-arekos-ai-foundation.md`
- Design spec: `docs/superpowers/specs/2026-05-10-arekos-ai-design.md`

## Requirements

- Windows 10/11
- Node.js 20+
- Python 3.11
- Ollama (installed and on PATH)
- ~6 GB free disk for the default Qwen model
- NVIDIA GPU recommended (works on CPU; slower)

## First-time setup

From the repo root:

```powershell
.\scripts\setup.ps1
```

This installs npm workspaces, creates the Python venv under `apps\sidecar\.venv`, installs sidecar dependencies, and pulls the default model `qwen2.5:7b-instruct-q4_K_M` via Ollama (~4.7 GB).

## Run in development

```powershell
.\scripts\dev.ps1
```

Spawns the sidecar (`http://127.0.0.1:8765`) and launches Electron with Vite HMR.

### Browser-only UI preview

For iterating on the renderer without launching Electron:

```powershell
npm run preview:ui
```

Opens `http://localhost:5173/#/variants` — the three glassy UI variants — and `http://localhost:5173/#/chat` for the production chat surface. The sidecar must be running separately for the chat to function.

### Sidecar by itself

```powershell
cd apps\sidecar
.\.venv\Scripts\Activate.ps1
uvicorn arekos.main:app --host 127.0.0.1 --port 8765
```

## Data location

All state lives under `%APPDATA%\AreKosAI\`:

- `chats.db` — SQLite conversations and messages
- `recordings\`, `screenshots\`, `transcripts\` — reserved for Plan 2
- `logs\` — sidecar logs

Nothing is written outside this directory. Deleting it resets the app.

## Tests

Sidecar:

```powershell
cd apps\sidecar
.\.venv\Scripts\python.exe -m pytest -q
```

Desktop type-check:

```powershell
cd apps\desktop
npx tsc --noEmit
```

## What's next

- **Plan 2 — Tools & Agent:** file/folder access (sandboxed to non-C:\), video/audio transcription, screen capture + OCR, PowerShell tool with a destructive-command confirmation gate, JSON-schema tool calling.
- **Plan 3 — Voice / Tray / Packaging:** global hotkey + Whisper STT, system tray, onboarding wizard, `electron-builder` + `pyinstaller` installer.

## License

Personal project. All bundled models follow their own upstream licenses (Qwen 2.5 → Apache 2.0).
