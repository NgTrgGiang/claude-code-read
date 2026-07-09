# Routing policy (tùy chọn) — dán vào ~/.claude/CLAUDE.md

Dán đoạn dưới đây vào `~/.claude/CLAUDE.md` (hoặc CLAUDE.md của dự án) nếu muốn
agent chính **tự** giao việc đọc-lớn cho model rẻ mà không cần gõ `/read` mỗi lần.
Đây là "luật đứng" cho agent chính, không phải nhắc nhở người dùng.

---

## Tiết kiệm token — quy tắc định tuyến

- Khi cần **đọc/khảo sát nhiều file, cả thư mục, hoặc file dài để HIỂU** (không phải để sửa trực tiếp),
  hãy giao cho subagent `reader` (Sonnet) qua Task tool và chỉ nhận bản tóm tắt — đừng tự đọc nguyên khối vào context.
- Với nội dung **đơn giản** (log, text thô, output dài, file cấu hình), giao cho `reader-haiku` (Haiku).
- Chỉ tự đọc trực tiếp khi: file nhỏ, hoặc cần đọc **chính xác từng dòng để sửa code** ngay tại đó.
- Việc **viết máy móc** (sinh test, viết doc, refactor lặp, boilerplate) → cân nhắc giao cho subagent model rẻ.
- Ưu tiên `Grep`/`Glob` để định vị trước khi `Read`; đọc theo `offset/limit` thay vì cả file.

---

> Gỡ: xóa đoạn trên khỏi CLAUDE.md là xong (installer không tự thêm/sửa CLAUDE.md).
