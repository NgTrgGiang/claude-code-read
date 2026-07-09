# cc-token-saver — cài vào là tự động tiết kiệm token cho Claude Code

Một bộ công cụ cho [Claude Code](https://claude.com/claude-code): **cài 1 lệnh**, sau đó nó
**tự động cắt bớt token bị phí** và cho bạn công cụ **đẩy việc nặng sang model rẻ hơn**.
Node thuần, **không dependency**, không cần API key.

> Ý tưởng cốt lõi: Claude tính tiền theo *toàn bộ context nạp lại mỗi lượt*. Phần đốt nhiều nhất
> thường là **đọc cả file/khối output khổng lồ** và **dùng model đắt (Opus) cho việc rẻ (đọc)**.
> Tool này nhắm đúng hai chỗ đó.

---

## Nó làm gì

### 🤖 Tier 1 — Tự động (hook, không cần bạn làm gì)
| Cơ chế | Hoạt động |
|--------|-----------|
| **cap-read** | Khi Claude định đọc file lớn (> `capLines`, mặc định 1500) mà không giới hạn → tự chèn `limit`, chỉ đọc phần đầu. |
| **dedup** | Chặn đọc lại file đã đọc trong phiên **và chưa thay đổi** (so mtime). File đổi thì cho đọc lại. |
| **cap-bash** | Phát hiện lệnh xả nhiều output (`grep -r`, `cat` file to, `find`, `ls -R`…) → **chỉ nhắc** (không sửa lệnh, an toàn tuyệt đối). |
| **budget** | Ước tính chi phí phiên; vượt `warnUSD` → cảnh báo; vượt `blockUSD` → dừng (mặc định tắt chặn). |

### 💸 Tier 2 — Đẩy việc đọc sang model rẻ
| Lệnh / file | Hoạt động |
|-------------|-----------|
| `/read <mục tiêu>` | Subagent `reader` (**Sonnet**) đọc & tóm tắt thay Opus. |
| `/read-fast <mục tiêu>` | Subagent `reader-haiku` (**Haiku**) cho nội dung đơn giản (log/text). |
| `routing-policy.md` | Đoạn dán vào `~/.claude/CLAUDE.md` để Opus **tự** giao việc đọc-lớn cho model rẻ. |

### 🎛️ Tier 3 & 4 — Điều khiển & đo lường
| Lệnh | Hoạt động |
|------|-----------|
| statusline | Thanh dưới màn hình: % context (đổi màu + ⚠), cache hit, chi phí $, hạn mức 5h. |
| `ccts cheap\|balanced\|deep` | Đổi nhanh model + effort. `cheap`=haiku+low, `deep`=opus+xhigh. |
| `ccts report` | Báo cáo token/cost/cache theo phiên·model (offline, **không tốn token**). |
| `ccts doctor` | Kiểm tra cài đặt. |

---

## Cài đặt

```bash
git clone https://github.com/NgTrgGiang/claude-code-read
cd claude-code-read
bash install.sh          # Windows: powershell -ExecutionPolicy Bypass -File install.ps1
```

Installer sẽ: copy script vào `~/.claude/cc-token-saver/`, gắn hook + statusline vào
`~/.claude/settings.json` (**có backup, idempotent**), và copy lệnh `/read`, `/read-fast`.
Cần **Node.js** trên PATH.

> Hook & lệnh nạp lúc khởi động → **mở phiên Claude Code mới** sau khi cài.

Gỡ: `bash uninstall.sh` (Windows: `uninstall.ps1`) — tháo hook, khôi phục statusline cũ, xóa file.

---

## Có ảnh hưởng dự án của tôi không?

**Không.** Tool chỉ sửa cấu hình trong `~/.claude/` (có backup + gỡ được). Nó **không ghi/xóa/sửa
file mã nguồn** nào của bạn. Chỉ ảnh hưởng *cách* Claude làm việc, và đã chọn phương án an toàn:
- **cap-bash chỉ nhắc, không sửa lệnh** → không bao giờ làm hỏng lệnh terminal.
- **cap-read** cắt file lớn nhưng ngưỡng cao + Claude vẫn đọc tiếp được với `offset`.
- **budget** mặc định chỉ cảnh báo (không tự chặn).
- Mọi thao tác ghi log `~/.claude/cc-token-saver/actions.log`; lỗi thì **fail-safe** (để nguyên).

---

## Cấu hình (tùy chọn)

Tạo `~/.claude/cc-token-saver.config.json` để chỉnh hoặc tắt từng phần (chồng lên mặc định):

```json
{
  "read":   { "enabled": true, "capLines": 1500, "dedup": true, "allowlist": [] },
  "bash":   { "enabled": true, "mode": "warn", "capHeadLines": 200 },
  "budget": { "enabled": true, "warnUSD": 5, "blockUSD": null },
  "statusline": { "enabled": true }
}
```
- `read.allowlist`: danh sách chuỗi đường dẫn được miễn cap.
- `bash.mode`: `"warn"` (mặc định, chỉ nhắc) hoặc `"rewrite"` (tự chèn `| head`, chỉ cho lệnh đọc an toàn).
- `budget.blockUSD`: đặt số để **chặn** khi vượt (mặc định `null` = chỉ cảnh báo).

---

## Giới hạn (nói thẳng)
- Hook **không ép được** Claude đổi model/effort theo từng tác vụ → phần "model rẻ" là lệnh/subagent + `routing-policy` (hiệu quả tùy bạn có dùng).
- **Ước tính chi phí** là client-side, có thể lệch hóa đơn thật (bảng giá trong `src/pricing.js`, sửa được).
- Cần **Node.js** trên PATH.

## Cấu trúc
```
src/            cap-read · cap-bash · budget · statusline · report · pricing
                transcript · config · settings-merge · cli · hookio
.claude/        agents/{reader,reader-haiku} · commands/{read,read-fast}
install.* · uninstall.* · ccts · routing-policy.md · cc-token-saver.config.default.json
```

MIT © NgTrgGiang
