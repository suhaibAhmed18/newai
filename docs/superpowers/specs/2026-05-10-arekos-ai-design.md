# AreKos AI — Design Spec

**Date:** 2026-05-10
**Status:** Draft → pending user review
**Owner:** development@arekos.com

---

## 1. Goal

A local-first, offline-capable Windows desktop AI assistant the user can talk to like Claude, that can also *do things* on the machine: read files, transcribe video/audio, take screenshots and OCR them, record the screen, and run PowerShell commands — all sandboxed away from the `C:\` drive.

**Non-goals (v1):** TTS speech-back, web search, plugin system, multi-user accounts, auto-update, mobile companion, image generation, vision-LLM screenshot understanding, calendar/email integrations.

---

## 2. Constraints

- **100 % free / open source** — no paid APIs, no cloud subscriptions, no signed cert.
- **Offline-capable** — every feature except web search works with no internet. First launch needs internet once to pull models.
- **Sandbox** — `C:\` drive is off-limits to all tools (file ops, shell working dir).
- **Hardware target** — Ryzen 5 5600 + RTX 3060 Ti 8 GB VRAM + 16 GB RAM.

---

## 3. v1 Capability Scope

The user picked "AI + tools (full agent)" as the v1 must-have. Tools in v1:

1. **File access** — read / list / search / write (sandboxed, no `C:\`).
2. **Transcribe video/audio** — local Whisper.
3. **Screen capture bundle** — screenshot + OCR + screen recording.
4. **Shell commands** — PowerShell with destructive-command confirm gate.
5. **Voice input** — global-hotkey mic → Whisper STT → text into chat (no AI-speaks-back in v1).

---

## 4. Architecture

Three-layer process model:

```
┌─────────────────────────────────────────────────────────────┐
│  Electron App (desktop window)                               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  React UI  (Claude-like chat, sidebar, settings)        │ │
│  └────────────────────────────────────────────────────────┘ │
│                          ↕ IPC                               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Electron main: spawn sidecar · global hotkey · tray    │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                           ↕ HTTP (localhost:8765)
┌─────────────────────────────────────────────────────────────┐
│  Python sidecar (FastAPI)                                    │
│  Agent loop · Whisper · Tesseract OCR · ffmpeg · file/shell │
└─────────────────────────────────────────────────────────────┘
                           ↕ HTTP
┌─────────────────────────────────────────────────────────────┐
│  Ollama (background service, user-installed)                 │
│  Hosts Qwen 2.5 7B Instruct (~4.7 GB)                        │
└─────────────────────────────────────────────────────────────┘
```

**Why three layers**

- **Electron** owns the things Node.js does well: window, global hotkey, tray, IPC, packaging.
- **Python sidecar** owns the AI ecosystem: Ollama client, faster-whisper, mss, pytesseract, ffmpeg-python.
- **Ollama** is a swappable LLM runtime — model can be changed without code changes.

**Default model:** `qwen2.5:7b-instruct-q4_K_M` (best 7B tool-caller for 8 GB VRAM). User can override in settings.

---

## 5. Tools (Agent Capabilities)

Each tool exposes a JSON schema. The LLM decides what to call. The Python agent loop validates JSON, executes, returns results to the LLM, repeats until the LLM produces a final answer.

### 5.1 File access (`fs.*`)

| Function | Purpose |
|----------|---------|
| `fs.list(path)` | List files/folders in a directory. |
| `fs.read(path)` | Read text file (5 MB cap). |
| `fs.write(path, content)` | Write file. First write per drive per session prompts the user. |
| `fs.search(root, query)` | Recursive grep across files. |

**Sandbox rules** — see §7.

### 5.2 Transcribe (`media.transcribe`)

- Engine: `faster-whisper`, `medium` model, `int8_float16` quantization.
- Input: any path to mp4/mp3/wav/mkv/etc.
- Output: full transcript + per-segment timestamps.
- Cached by file SHA-256 in `transcripts\` so repeat calls are instant.

### 5.3 Screen capture (`screen.*`)

| Function | Purpose |
|----------|---------|
| `screen.shot(region?)` | Full or region screenshot → PNG, returns path. |
| `screen.ocr(image_path)` | Tesseract OCR → returns text. |
| `screen.record_start({mic, system_audio, region})` | Start ffmpeg + dshow recording. |
| `screen.record_stop()` | Stop, save MP4, return path. |

### 5.4 Shell (`shell.run`)

- Runs PowerShell, returns stdout / stderr / exit code.
- Working directory locked away from `C:\` unless user explicitly toggles "allow C:\\Users\\me only".
- Destructive-command gate — see §7.

### 5.5 Voice input (`voice.transcribe_mic`) — internal

- Triggered by global hotkey **Ctrl+Shift+Space** (rebindable).
- Hotkey held → mic record → release → Whisper STT → text appears in chat input.
- Raw audio discarded after transcription.

---

## 6. Data, Persistence & State

### 6.1 On-disk layout

```
%APPDATA%\AreKosAI\
├── config.json
├── chats.db                 # SQLite — conversations, messages, tool calls
├── recordings\              # default screen recordings folder
├── screenshots\             # default screenshots folder
├── transcripts\             # cached transcripts (keyed by file SHA-256)
└── logs\
    ├── app.log              # Electron + general
    └── sidecar.log          # Python errors
```

### 6.2 SQLite schema (`chats.db`)

```
conversations
  id (uuid)  title  created_at  updated_at  pinned (bool)

messages
  id  conversation_id  role (user/assistant/tool)  content (text)  created_at
  tool_calls (json, nullable)
  tool_results (json, nullable)

settings_kv
  key  value  updated_at
```

### 6.3 What is NOT stored

- Raw mic audio (transcribed → text → discarded).
- Screenshot pixels (only the file path is referenced in chat).
- Anything outside `%APPDATA%\AreKosAI` — no telemetry, no cloud, no analytics, ever.

### 6.4 Context handling

When a conversation approaches Qwen 2.5's ~32k token window, older messages are summarized into a single "memory" message; user sees a small marker "↑ earlier messages summarized."

### 6.5 Offline behavior

- Everything except web search (which is parked for v2) works fully offline.
- First launch needs internet **once** to pull Ollama model (~4.7 GB) and Whisper `medium` model (~1.5 GB). After that: 100 % offline.

---

## 7. Safety & Sandboxing

### 7.1 C:\ sandbox

Every path passed to any tool runs through a normalizer:

1. Resolve to absolute path.
2. Reject if it starts with `C:\`, `\\?\C:`, `\\.\C:`, any UNC mapped to C, or the resolved real target lands under `C:\` (covers symlinks, junctions, `subst`).
3. Reject paths containing unresolved `..` after normalization that escape the intended root.
4. Reject symlinks whose target points into `C:\`.

These rules are unit-tested with a fixed adversarial path list.

### 7.2 Destructive-command gate (shell tool)

A command is "destructive" if **either**:

- It matches a regex list (`Remove-Item`, `rm`, `del`, `format`, `Stop-Computer`, `shutdown`, `Clear-`, `> $null`-style overwrites, etc.), **OR**
- The LLM, asked separately "is this destructive?", says yes.

Destructive → UI confirm dialog showing the literal command + working dir + reason flagged. User must click Allow. Every shell invocation is logged to `sidecar.log` regardless.

### 7.3 LLM-output validation

Every tool call from the LLM is validated against the tool's JSON schema. On schema violation, the error is fed back to the LLM (up to 3 retries) before surfacing failure to the user.

---

## 8. Project Structure

```
G:\arekos workspace\ai\
├── apps\
│   ├── desktop\                  # Electron + React
│   │   ├── src\
│   │   │   ├── main\             # Electron main process (Node)
│   │   │   │   ├── index.ts      # window, lifecycle, sidecar spawn
│   │   │   │   ├── hotkey.ts     # global Ctrl+Shift+Space
│   │   │   │   ├── tray.ts       # system tray icon + menu
│   │   │   │   └── ipc.ts        # bridge to renderer
│   │   │   ├── preload\          # safe IPC bridge
│   │   │   └── renderer\         # React app (UI)
│   │   │       ├── components\   # shadcn + custom (chat, sidebar, ...)
│   │   │       ├── pages\        # Chat, Settings, History
│   │   │       ├── hooks\
│   │   │       ├── lib\          # api client (talks to Python sidecar)
│   │   │       └── styles\
│   │   ├── electron-builder.yml  # packaging config
│   │   ├── vite.config.ts
│   │   └── package.json
│   │
│   └── sidecar\                  # Python FastAPI service
│       ├── arekos\
│       │   ├── main.py           # FastAPI app entry
│       │   ├── agent\            # LLM tool loop
│       │   │   ├── loop.py
│       │   │   ├── ollama.py
│       │   │   └── prompts.py
│       │   ├── tools\
│       │   │   ├── fs.py
│       │   │   ├── shell.py
│       │   │   ├── transcribe.py
│       │   │   ├── screen.py
│       │   │   ├── ocr.py
│       │   │   └── voice.py
│       │   ├── safety\
│       │   │   ├── sandbox.py    # C:\ blocker, path normalizer
│       │   │   └── confirm.py    # destructive-command gate
│       │   ├── storage\
│       │   │   ├── db.py         # SQLite (chats)
│       │   │   └── config.py
│       │   └── api\              # FastAPI routes
│       ├── pyproject.toml
│       └── tests\
│
├── docs\superpowers\specs\        # design docs land here
├── scripts\
│   ├── setup.ps1                  # one-time install + model pull
│   ├── dev.ps1                    # dev mode
│   └── package.ps1                # build installer
├── .gitignore
├── README.md
└── package.json                   # workspace root (npm workspaces)
```

---

## 9. Dev Workflow

```powershell
# one-time
.\scripts\setup.ps1                # node deps, python venv, pull models

# day-to-day
npm run dev                        # sidecar (uvicorn --reload) + electron + vite

# UI preview (per global rule: show 3+ variants before implementing)
npm run preview:ui                 # http://localhost:5173/variants

# production installer
npm run package                    # → dist\AreKosAI-Setup-1.0.0.exe
```

---

## 10. Dependencies

**Frontend (Electron / React)**
- `electron`, `electron-builder`
- `react`, `react-dom`, `vite`, `@vitejs/plugin-react`
- `tailwindcss`, `@radix-ui/*`, `shadcn/ui`, `lucide-react`
- `zustand` (UI state)

**Sidecar (Python)**
- `fastapi`, `uvicorn[standard]`
- `ollama` (Python client)
- `faster-whisper`
- `mss` (screen capture)
- `pytesseract`
- `ffmpeg-python`
- `sqlmodel`
- `pydantic`
- `pynput` (mic record gate from hotkey)

**External (user installs once)**
- Ollama — https://ollama.com
- Tesseract — UB Mannheim build for Windows
- ffmpeg — gyan.dev or BtbN build

All free. All open source.

---

## 11. Risks & Mitigations

| # | Risk | Mitigation |
|---|------|------------|
| 1 | Local 7B LLM occasionally botches tool-call JSON | Schema validation + 3-retry feedback loop. |
| 2 | C:\ sandbox bypass via symlinks / `..` / `\\?\C:\` / UNC / `subst` | Normalizer resolves real paths and rejects every variant. Adversarial unit tests. |
| 3 | Shell command does damage even with confirm dialog | Two-stage detection (regex + LLM judgment), confirm shows literal command + cwd, every shell call logged. |
| 4 | Ollama not running at app launch | Detect on startup, banner with one-click `ollama serve` button. |
| 5 | First-run download is 6+ GB | Onboarding wizard with progress bars, allow skip on Whisper, pause/resume. |
| 6 | Whisper + Ollama compete for VRAM on 8 GB card | Whisper `medium` at `int8_float16` fits; CPU fallback if tight. |
| 7 | Electron + Python packaging fiddly on Windows; AV false-positives | `pyinstaller --onedir`, document AV exception in README. Unsigned installer (no paid cert). |
| 8 | Global hotkey conflict | Rebindable in settings. Default Ctrl+Shift+Space rarely clashes. |

---

## 12. Defaults (Picked, Open to Override)

- **App name:** AreKos AI
- **LLM:** `qwen2.5:7b-instruct-q4_K_M`
- **Whisper:** `medium`
- **Theme:** Dark default, light available. Claude-inspired neutral palette.
- **History retention:** persistent SQLite, user-managed deletion only in v1.

---

## 13. Out of Scope for v1

TTS / AI-speaks-back · web search · plugin system · multi-user · auto-update · mobile · image generation · vision-LLM screenshot understanding · calendar/email integrations.

---

## 14. Definition of Done (v1)

1. App installs from a single Windows installer (.exe).
2. First launch successfully pulls models with visible progress.
3. User can chat with the local LLM offline.
4. AI can call all five tool families (file, transcribe, screen, shell, voice) end-to-end.
5. C:\ sandbox passes adversarial test suite.
6. Destructive shell commands always trigger confirm dialog.
7. Conversations persist across app restarts.
8. Global hotkey voice input round-trips text into chat in <2 s on user's hardware.
9. Production build runs with zero console errors.
10. README documents install, first-run, AV exception, and how to swap models.
