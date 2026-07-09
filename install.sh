#!/usr/bin/env bash
# Cài lệnh /read (subagent Sonnet đọc thay Opus) vào Claude Code global.
# Dùng: bash install.sh
set -e

DEST="${HOME}/.claude"
SRC="$(cd "$(dirname "$0")" && pwd)"

mkdir -p "$DEST/agents" "$DEST/commands"
cp "$SRC/.claude/agents/reader.md"  "$DEST/agents/"
cp "$SRC/.claude/commands/read.md"  "$DEST/commands/"

echo "✅ Đã cài vào $DEST"
echo "   - agents/reader.md"
echo "   - commands/read.md"
echo "→ Mở một phiên Claude Code MỚI rồi gõ:  /read src/"
