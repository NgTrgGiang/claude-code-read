#!/usr/bin/env bash
# Gỡ cc-token-saver: tháo hook/statusline khỏi settings.json (khôi phục cái cũ) + xóa file.
set -e
DEST="$HOME/.claude"
CCTS="$DEST/cc-token-saver"

if [ -f "$CCTS/settings-merge.js" ]; then
  node "$CCTS/settings-merge.js" uninstall
fi

rm -f "$DEST/agents/reader.md" "$DEST/agents/reader-haiku.md" \
      "$DEST/commands/read.md" "$DEST/commands/read-fast.md"
rm -rf "$CCTS"

echo "✅ Đã gỡ cc-token-saver. (settings.json đã tháo hook, có backup.)"
echo "→ Mở phiên Claude Code mới để áp dụng."
