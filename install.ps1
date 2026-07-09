# Cài cc-token-saver: hook tự động tiết kiệm token + lệnh /read + statusline + CLI.
# Dùng:  powershell -ExecutionPolicy Bypass -File install.ps1
$ErrorActionPreference = "Stop"

$src  = Split-Path -Parent $MyInvocation.MyCommand.Path
$dest = Join-Path $HOME ".claude"
$ccts = Join-Path $dest "cc-token-saver"

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host "Can Node.js tren PATH. Cai Node roi chay lai."; exit 1
}

New-Item -ItemType Directory -Force -Path $ccts, (Join-Path $dest "agents"), (Join-Path $dest "commands") | Out-Null

Copy-Item (Join-Path $src "src\*.js")                           $ccts -Force
Copy-Item (Join-Path $src "cc-token-saver.config.default.json") $ccts -Force
Copy-Item (Join-Path $src ".claude\agents\*.md")               (Join-Path $dest "agents")   -Force
Copy-Item (Join-Path $src ".claude\commands\*.md")            (Join-Path $dest "commands") -Force
if (Test-Path (Join-Path $src "ccts")) { Copy-Item (Join-Path $src "ccts") $ccts -Force }

node (Join-Path $ccts "settings-merge.js") install

Write-Host ""
Write-Host "OK - Da cai cc-token-saver vao $dest"
Write-Host "   - Tu dong: cap-read, cap-bash (chi nhac), dedup, budget, statusline"
Write-Host "   - Lenh:    /read (Sonnet)   /read-fast (Haiku)"
Write-Host "   - CLI:     node `"$ccts\cli.js`" report"
Write-Host ""
Write-Host "-> Mo phien Claude Code MOI de hook & lenh co hieu luc."
Write-Host "-> (Tuy chon) dan routing-policy.md vao ~/.claude/CLAUDE.md."
