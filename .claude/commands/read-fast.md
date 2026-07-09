---
description: Sai subagent Haiku (rẻ nhất) đọc nhanh nội dung đơn giản (log, text, config) và trả tóm tắt ngắn.
---

Dùng subagent `reader-haiku` (chạy Haiku) để đọc và tóm tắt mục tiêu sau:

$ARGUMENTS

Yêu cầu:
- Giao TOÀN BỘ việc đọc cho subagent `reader-haiku` qua Task tool. ĐỪNG tự đọc vào context của bạn.
- Chỉ dùng cho nội dung đơn giản (log/text/config/output dài). Nếu là code phức tạp cần hiểu sâu, dùng `/read` (Sonnet) thay vì lệnh này.
- Nhận lại bản tóm tắt ngắn rồi làm bước tiếp theo.
