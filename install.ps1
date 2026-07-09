# Cài lệnh /read (subagent Sonnet đọc thay Opus) vào Claude Code global.
# Dùng:  powershell -ExecutionPolicy Bypass -File install.ps1
$ErrorActionPreference = "Stop"

$dest = Join-Path $HOME ".claude"
$src  = Split-Path -Parent $MyInvocation.MyCommand.Path

New-Item -ItemType Directory -Force -Path (Join-Path $dest "agents")   | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $dest "commands") | Out-Null

Copy-Item (Join-Path $src ".claude\agents\reader.md")  (Join-Path $dest "agents")   -Force
Copy-Item (Join-Path $src ".claude\commands\read.md")  (Join-Path $dest "commands") -Force

Write-Host "OK - Da cai vao $dest"
Write-Host "   - agents\reader.md"
Write-Host "   - commands\read.md"
Write-Host "-> Mo mot phien Claude Code MOI roi go:  /read src/"
