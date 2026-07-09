---
description: Sai subagent Sonnet đi đọc file/dự án và trả tóm tắt ngắn, thay vì để Opus tự đọc (tiết kiệm token).
---

Dùng subagent `reader` (chạy Sonnet) để đọc và tóm tắt mục tiêu sau:

$ARGUMENTS

Yêu cầu:
- Giao TOÀN BỘ việc đọc cho subagent `reader` qua Task tool. ĐỪNG tự đọc nguyên file vào context của bạn.
- Chỉ nhận lại bản tóm tắt ngắn từ subagent, rồi dựa vào đó để làm bước tiếp theo (hoặc chỉ trình bày lại cho tôi nếu tôi chỉ muốn hiểu).
- Nếu tôi có kèm câu hỏi cụ thể (ví dụ "hàm nào xử lý login"), chuyển nguyên câu hỏi đó cho subagent để nó trả lời đúng trọng tâm.
