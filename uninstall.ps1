# Gỡ cc-token-saver khỏi Claude Code.
# Dùng:  powershell -ExecutionPolicy Bypass -File uninstall.ps1
$ErrorActionPreference = "Stop"
$dest = Join-Path $HOME ".claude"
$ccts = Join-Path $dest "cc-token-saver"

if (Test-Path (Join-Path $ccts "settings-merge.js")) {
  node (Join-Path $ccts "settings-merge.js") uninstall
}

Remove-Item -Force -ErrorAction SilentlyContinue `
  (Join-Path $dest "agents\reader.md"), (Join-Path $dest "agents\reader-haiku.md"), `
  (Join-Path $dest "commands\read.md"), (Join-Path $dest "commands\read-fast.md")
Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $ccts

Write-Host "OK - Da go cc-token-saver (settings.json da thao hook, co backup)."
Write-Host "-> Mo phien Claude Code moi de ap dung."
