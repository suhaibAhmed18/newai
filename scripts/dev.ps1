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
