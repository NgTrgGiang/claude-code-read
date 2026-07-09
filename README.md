# /read — Tool tiết kiệm token cho Claude Code

Sai một **subagent chạy Sonnet** đi đọc file/dự án và trả về bản tóm tắt ngắn,
thay vì để agent chính (Opus, đắt) tự nuốt cả đống văn bản vào context.
→ Tiết kiệm chi phí, giữ context của Opus gọn.

## Tool gồm 2 file

| File | Vai trò |
|------|---------|
| `.claude/agents/reader.md`   | Khai báo subagent `reader` (model: sonnet) chuyên đọc & tóm tắt |
| `.claude/commands/read.md`   | Tạo lệnh tắt `/read` để gọi subagent đó |

## Cài đặt (cho bạn và cho người khác)

Tải/clone repo này về, rồi chạy **1 lệnh** để cài vào Claude Code (dùng được mọi dự án):

```bash
# macOS / Linux
bash install.sh
```
```powershell
# Windows (PowerShell)
powershell -ExecutionPolicy Bypass -File install.ps1
```

Script chỉ copy 2 file vào `~/.claude/agents/` và `~/.claude/commands/`. Không cài gì thêm, không cần API key.

**Hoặc dùng riêng 1 dự án:** copy thư mục `.claude/` vào gốc dự án đó — Claude Code tự nhận khi mở dự án.

> Lệnh/subagent được nạp lúc **khởi động phiên** → mở phiên mới (hoặc restart Claude Code) thì `/read` mới hiện.

## Chia sẻ cho người khác

Đẩy repo này lên GitHub rồi bảo họ:
```bash
git clone <repo-url> && cd <repo> && bash install.sh   # (Windows: install.ps1)
```
Xong — họ gõ `/read` là dùng được.

## Cách dùng

```
/read src/
/read toàn bộ dự án
/read file auth.js có những hàm gì
```

Opus sẽ giao việc đọc cho `reader` (Sonnet), chỉ nhận lại bản tóm tắt gọn kèm
`path:line` để mở đúng chỗ — không đọc nguyên file vào context của mình.

## Đổi model

Muốn rẻ hơn nữa cho việc đọc đơn giản (log, text thô), sửa `model:` trong
`.claude/agents/reader.md` thành `haiku`. Việc đọc code phức tạp thì để `sonnet`.
