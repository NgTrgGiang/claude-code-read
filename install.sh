#!/usr/bin/env bash
# Cài cc-token-saver: hook tự động tiết kiệm token + lệnh /read + statusline + CLI.
# Dùng: bash install.sh
set -e

SRC="$(cd "$(dirname "$0")" && pwd)"
DEST="$HOME/.claude"
CCTS="$DEST/cc-token-saver"

command -v node >/dev/null 2>&1 || { echo "❌ Cần Node.js trên PATH. Cài Node rồi chạy lại."; exit 1; }

mkdir -p "$CCTS" "$DEST/agents" "$DEST/commands"
cp "$SRC/src/"*.js                              "$CCTS/"
cp "$SRC/cc-token-saver.config.default.json"    "$CCTS/"
cp "$SRC/.claude/agents/"*.md                   "$DEST/agents/"
cp "$SRC/.claude/commands/"*.md                 "$DEST/commands/"
cp "$SRC/ccts"                                  "$CCTS/" 2>/dev/null || true

node "$CCTS/settings-merge.js" install

echo ""
echo "✅ Đã cài cc-token-saver vào $DEST"
echo "   • Tự động: cap-read (cắt file lớn), cap-bash (chỉ nhắc), dedup, budget, statusline"
echo "   • Lệnh:    /read (Sonnet)   /read-fast (Haiku)"
echo "   • CLI:     node \"$CCTS/cli.js\" report   (hoặc: ccts report nếu thêm vào PATH)"
echo ""
echo "→ Mở phiên Claude Code MỚI để hook & lệnh có hiệu lực."
echo "→ (Tùy chọn) dán nội dung routing-policy.md vào ~/.claude/CLAUDE.md để agent tự định tuyến."
echo "→ Chỉnh ngưỡng/tắt từng phần: tạo ~/.claude/cc-token-saver.config.json"
