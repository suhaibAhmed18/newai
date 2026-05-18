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
Write-Host "Pulling Qwen 2.5 7B Instruct (~4.7GB) - first run only..." -ForegroundColor Yellow
ollama pull qwen2.5:7b-instruct-q4_K_M

Write-Host "Setup complete. Run: npm run dev" -ForegroundColor Green
