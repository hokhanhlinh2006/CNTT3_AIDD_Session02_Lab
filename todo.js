const fs = require('node:fs');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, 'todos.json');

/**
 * Báo lỗi một dòng và thoát chương trình với mã 1.
 */
function fail(message) {
  console.error(message);
  process.exit(1);
}

/**
 * Đọc dữ liệu công việc từ tệp todos.json.
 */
function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    return { nextId: 1, todos: [] };
  }
  const raw = fs.readFileSync(DATA_FILE, 'utf8').trim();
  if (!raw) {
    return { nextId: 1, todos: [] };
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    fail('Lỗi: Tệp todos.json không đúng định dạng JSON.');
  }
  if (!parsed || !Array.isArray(parsed.todos) || typeof parsed.nextId !== 'number') {
    fail('Lỗi: Cấu trúc dữ liệu trong todos.json không hợp lệ.');
  }
  return parsed;
}

/**
 * Lưu dữ liệu công việc ra tệp todos.json.
 */
function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

/**
 * Kiểm tra và chuyển chuỗi tham số thành số nguyên dương hợp lệ.
 */
function parseId(rawId) {
  if (!rawId || !/^[1-9]\d*$/.test(rawId)) {
    fail('Lỗi: Số của việc phải là số nguyên dương.');
  }
  return Number(rawId);
}

/**
 * Kiểm tra và chuẩn hóa ngày hạn theo định dạng YYYY-MM-DD (không phụ thuộc múi giờ).
 */
function parseDueDate(rawDue) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(rawDue);
  if (!match) {
    fail('Lỗi: Ngày hạn phải có dạng YYYY-MM-DD.');
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    fail('Lỗi: Ngày hạn không hợp lệ.');
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCFullYear(year);
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    fail('Lỗi: Ngày hạn không tồn tại trong lịch.');
  }
  return rawDue;
}

function handleAdd(args) {
  const positional = [];
  let due = null;

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--due') {
      if (due !== null) {
        fail('Lỗi: Chỉ được truyền một lần --due.');
      }
      if (i + 1 >= args.length || args[i + 1].trim() === '') {
        fail('Lỗi: Thiếu ngày hạn sau --due.');
      }
      due = parseDueDate(args[i + 1].trim());
      i += 1;
    } else if (arg.startsWith('--')) {
      fail(`Lỗi: Không hỗ trợ tùy chọn "${arg}".`);
    } else {
      positional.push(arg);
    }
  }

  const title = positional[0];
  if (typeof title !== 'string' || title.trim() === '') {
    fail('Lỗi: Tên việc không được để trống.');
  }
  if (positional.length > 1) {
    fail('Lỗi: Tham số không hợp lệ cho lệnh add.');
  }

  const cleanTitle = title.trim();
  const data = loadData();
  const item = {
    id: data.nextId,
    title: cleanTitle,
    done: false,
  };
  if (due !== null) {
    item.due = due;
  }
  data.nextId += 1;
  data.todos.push(item);
  saveData(data);
  console.log(`Đã thêm #${item.id}: ${item.title}`);
}

function handleList() {
  const data = loadData();
  if (data.todos.length === 0) {
    console.log('Chưa có việc nào.');
    return;
  }
  const sorted = [...data.todos].sort((a, b) => a.id - b.id);
  for (const item of sorted) {
    const mark = item.done ? '[x]' : '[ ]';
    const dueSuffix = item.due ? ` (hạn ${item.due})` : '';
    console.log(`#${item.id} ${mark} ${item.title}${dueSuffix}`);
  }
}

function handleDone(args) {
  const id = parseId(args[0]);
  const data = loadData();
  const item = data.todos.find((t) => t.id === id);
  if (!item) {
    fail(`Lỗi: Không tìm thấy việc #${id}.`);
  }
  item.done = true;
  saveData(data);
  console.log(`Đã xong #${item.id}: ${item.title}`);
}

function handleRename(args) {
  const id = parseId(args[0]);
  const newTitle = args[1];
  if (typeof newTitle !== 'string' || newTitle.trim() === '') {
    fail('Lỗi: Tên mới không được để trống.');
  }
  const cleanTitle = newTitle.trim();
  const data = loadData();
  const item = data.todos.find((t) => t.id === id);
  if (!item) {
    fail(`Lỗi: Không tìm thấy việc #${id}.`);
  }
  item.title = cleanTitle;
  saveData(data);
  console.log(`Đã đổi tên #${item.id}: ${item.title}`);
}

function handleDelete(args) {
  const id = parseId(args[0]);
  const data = loadData();
  const index = data.todos.findIndex((t) => t.id === id);
  if (index === -1) {
    fail(`Lỗi: Không tìm thấy việc #${id}.`);
  }
  const [removed] = data.todos.splice(index, 1);
  saveData(data);
  console.log(`Đã xóa #${removed.id}: ${removed.title}`);
}

function main() {
  const [command, ...rest] = process.argv.slice(2);
  if (!command) {
    fail('Lỗi: Thiếu lệnh. Cách dùng: node todo.js <add|list|done|rename|delete> [tham số]');
  }
  switch (command) {
    case 'add':
      handleAdd(rest);
      break;
    case 'list':
      handleList();
      break;
    case 'done':
      handleDone(rest);
      break;
    case 'rename':
      handleRename(rest);
      break;
    case 'delete':
      handleDelete(rest);
      break;
    default:
      fail(`Lỗi: Không hỗ trợ lệnh "${command}". Cách dùng: node todo.js <add|list|done|rename|delete> [tham số]`);
  }
}

main();
