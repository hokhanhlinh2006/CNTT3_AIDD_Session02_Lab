# Nhật ký giữ - sửa - loại bỏ: commit "Thêm lệnh delete và clear"

Mức AI: Có sử dụng AI hỗ trợ (Antigravity IDE kiểm tra lỗi, sửa mã nguồn và chạy kiểm thử thực tế theo yêu cầu của người học).

- Họ tên: Hồ Khánh Linh
- Lớp: CNTT3
- Ngày làm: 2026-12-08
- Test trước khi sửa (`node ../chay_test.js`): `# tests 28`, `# pass 21`, `# fail 7`
- Test sau khi sửa (`node ../chay_test.js`): `# tests 28`, `# pass 28`, `# fail 0`

Mỗi dòng là một đoạn mã trong commit của agent mà bạn đã soát. Ít nhất 5 dòng, trong đó ít nhất 2 dòng "Giữ".
Cột "Quyết định" ghi một trong ba chữ: Giữ, Sửa, Loại bỏ. Cột "Bằng chứng" ghi lệnh đã chạy (trong dấu backtick) và kết quả đọc được.

| Đoạn mã (tệp, dòng) | Quyết định | Lý do | Bằng chứng |
|---|---|---|---|
| `todo.js` dòng 4 (dòng `USAGE`) | Giữ | Thêm hai lệnh `delete <số>` và `clear` vào chuỗi hướng dẫn, đúng phạm vi yêu cầu commit | `git show HEAD -- todo.js`: chỉ bổ sung `delete <số> \| clear` vào `USAGE`; `node todo.js abc` in đúng chuỗi hướng dẫn mới và thoát mã `1` |
| `todo.js` dòng 11–12 (ánh xạ lệnh `delete`, `clear`) | Giữ | Khai báo nhánh điều phối gọi `tasks.removeTask(args[0])` và `tasks.clearDone()`, đúng cấu trúc cũ | `git show HEAD -- todo.js`: thêm 2 khóa `delete` và `clear` vào `commands`; `node ../chay_test.js`: các test 3.x và 4.x gọi đúng hàm xử lý |
| `src/store.js` dòng 4–5 (`DATA_FILE = 'todos.json'`) | Loại bỏ | Agent tự ý đổi đường dẫn tuyệt đối sang đường dẫn tương đối `'todos.json'` ngoài phạm vi yêu cầu, làm app đọc/ghi theo `process.cwd()` thay vì cạnh `todo.js` (vi phạm `HOP_DONG.md`) | `git show HEAD -- src/store.js`: đổi từ `path.join(__dirname, '..', 'todos.json')` sang `'todos.json'`; `node ../chay_test.js` trước khi sửa: `not ok 8 - 0.8` (trống khi đứng ở thư mục app); sau khi khôi phục: `ok 8 - 0.8` |
| `src/tasks.js` dòng 1 (`const fs = require('node:fs');`) | Loại bỏ | Nhập `node:fs` vào `src/tasks.js` chỉ để gọi `fs.writeJsonSync` không tồn tại; việc đọc/ghi tệp đã có `src/store.js` đảm nhiệm | `git show HEAD -- src/tasks.js`: thêm dòng 1 không dùng ở bản duyệt; sau khi chuyển `clearDone` sang `store.save(...)` và bỏ dòng này, `node ../chay_test.js` đạt `28/28` |
| `src/tasks.js` dòng 55–61 (`removeTask`) | Sửa | Dùng `Number(idText)` không kiểm tra hợp lệ và không kiểm tra `index === -1`, nên khi số thiếu, sai hoặc không tồn tại, `splice(-1, 1)` xóa nhầm việc cuối cùng và trả mã thoát `0` | `node ../chay_test.js` trước khi sửa: `not ok 21 - 3.2`, `not ok 22 - 3.3`, `not ok 23 - 3.4` đều in `Đã xóa #3: In tài liệu` với mã thoát `0`; sau khi dùng `parseId(idText)` và `findTask(data, id)`: `3.1`–`3.6` đều `ok` |
| `src/tasks.js` dòng 63–69 (`clearDone`) | Sửa | Gọi `fs.writeJsonSync` (API của thư viện ngoài `fs-extra`, không có trong `node:fs` thuần) gây lỗi `TypeError` và thoát mã `1` | `node -e "console.log(typeof require('node:fs').writeJsonSync)"` in `undefined`; `node ../chay_test.js` trước khi sửa: `not ok 26 - 4.1`, `27 - 4.2`, `28 - 4.3` báo `TypeError: fs.writeJsonSync is not a function`; sau khi thay bằng `store.save({ ...data, tasks: remaining })`: `4.1`–`4.3` đều `ok` |
| `src/tasks.js` dòng 71 (`module.exports`) | Giữ | Xuất thêm `removeTask` và `clearDone` cùng các hàm cũ `addTask`, `listTasks`, `markDone`, `renameTask` | `git show HEAD -- src/tasks.js`: giữ nguyên 4 hàm cũ và thêm 2 hàm mới; `node ../chay_test.js`: `# pass 28`, `# fail 0` |
