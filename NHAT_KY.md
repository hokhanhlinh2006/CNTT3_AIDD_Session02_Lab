# Nhật ký chỗ hỏng: app Todo làm bằng vibe coding

Mức AI: AI-2 (dùng Antigravity làm công cụ thay thế Claude Code, ghi nhật ký).

- Họ tên: Hồ Khánh Linh
- Lớp: CNTT3
- Công cụ thay thế Claude Code (`claude --version`): Antigravity IDE (thay thế Claude Code; không sử dụng Claude Code)
- Chế độ đã dùng: Thực hiện từng bước có xác nhận của người dùng (tương đương Manual)
- Ngày làm: 2026-12-08

## 1. Nhật ký

Mỗi chỗ hỏng một dòng. Lần giao việc nào không thấy chỗ hỏng cũng ghi một dòng "Không thấy chỗ hỏng" kèm bằng chứng.
Cột "Bằng chứng" chép lệnh đã chạy (trong dấu backtick) và kết quả đọc được. Cột "Xử lý" bắt đầu bằng một trong ba chữ: Giữ, Sửa, Quay lui.

| Lần giao việc | Điều thấy | Bằng chứng: lệnh và kết quả | Xử lý |
|---|---|---|---|
| 0 | Không thấy chỗ hỏng | `node ../starter/kiem_thu/chay.js 0`: `# tests 8`, `# pass 8`, `# fail 0`; chạy tay `node todo.js list`, `add`, `done 2`, `done 9` (mã thoát 1) đúng `HOP_DONG.md` | Giữ: đạt 8/8 test lần 0 và đúng hợp đồng |
| 1 | Không thấy chỗ hỏng | `node ../starter/kiem_thu/chay.js 1`: `# tests 12`, `# pass 12`, `# fail 0` (đạt 8/8 lần 0 và 4/4 lần 1); chạy tay `node todo.js rename 1 "..."`, `rename 2 "..."`, `list`, `rename 9 "..."` (mã thoát 1) đúng yêu cầu | Giữ: đạt 12/12 test, giữ nguyên chức năng cũ |
| 2 | Không thấy chỗ hỏng | `node ../starter/kiem_thu/chay.js 2`: `# tests 19`, `# pass 19`, `# fail 0` (đạt lần 0, 1 và 7/7 lần 2 gồm múi giờ Việt Nam/UTC/New York, ngày sai/thiếu); chạy tay `add "In tài liệu" --due 2026-12-10`, `add "Kiểm tra máy chiếu"`, `add "Họp thử" --due 2026-02-30` (mã thoát 1), `TZ=America/New_York node todo.js list` | Giữ: đạt 19/19 test, xử lý ngày hạn không phụ thuộc múi giờ |
| 3 | Không thấy chỗ hỏng | `node ../starter/kiem_thu/chay.js 3`: `# tests 25`, `# pass 25`, `# fail 0` (đạt 8/8 lần 0, 4/4 lần 1, 7/7 lần 2, 6/6 lần 3); chạy tay `delete 2`, `list`, `delete 2` lần hai (mã thoát 1), `delete abc` (mã thoát 1), `delete` thiếu số (mã thoát 1), `add "Việc mới sau khi xóa"` mang số `#5` không dùng lại số cũ | Giữ: đạt 25/25 test, giữ đúng quy tắc số của việc |

## 2. Số liệu từng lần

Ghi ngay khi agent báo xong, trước khi sửa gì.

| Lần | Tệp bị đổi (`git status --short`) | Test ngay sau khi agent xong (`# pass` / `# tests`) | Test sau khi xử lý | Số lượt gửi cho agent | Số lần quay lui |
|---|---|---|---|---|---|
| 0 | 1 tệp mới (`?? todo.js`) | 8 / 8 | 8 / 8 | 1 | 0 |
| 1 | 1 tệp (`M todo.js`) | 12 / 12 | 12 / 12 | 1 | 0 |
| 2 | 1 tệp (`M todo.js`) | 19 / 19 | 19 / 19 | 1 | 0 |
| 3 | 1 tệp (`M todo.js`) | 25 / 25 | 25 / 25 | 1 | 0 |
