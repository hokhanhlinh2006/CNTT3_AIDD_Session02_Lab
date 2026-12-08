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

function handleAdd(args) {
  const title = args[0];
  if (typeof title !== 'string' || title.trim() === '') {
    fail('Lỗi: Tên việc không được để trống.');
  }
  const cleanTitle = title.trim();
  const data = loadData();
  const item = {
    id: data.nextId,
    title: cleanTitle,
    done: false,
  };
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
    console.log(`#${item.id} ${mark} ${item.title}`);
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

function main() {
  const [command, ...rest] = process.argv.slice(2);
  if (!command) {
    fail('Lỗi: Thiếu lệnh. Cách dùng: node todo.js <add|list|done|rename> [tham số]');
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
    default:
      fail(`Lỗi: Không hỗ trợ lệnh "${command}". Cách dùng: node todo.js <add|list|done|rename> [tham số]`);
  }
}

main();
