// Sổ chi tiêu cá nhân. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { runList, runTotal } = require('./commands/report');
const { runAdd } = require('./commands/add');
const { runDelete } = require('./commands/delete');
const { runRemain } = require('./commands/remain');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]   ghi một khoản chi',
  '  node src/app.js list [YYYY-MM]                                 các khoản chi của tháng',
  '  node src/app.js total [YYYY-MM]                                tổng theo danh mục so với hạn mức',
  '  node src/app.js delete <mã khoản chi>                          xóa một khoản chi của tháng này',
  '  node src/app.js remain [mã danh mục]                         số tiền còn được tiêu mỗi ngày trong tháng',
];

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['list', '2026-12'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
function run(params) {
  const [cmd, ...rest] = params || [];
  if (cmd === 'add') return runAdd(rest);
  if (cmd === 'list') return runList(rest);
  if (cmd === 'total') return runTotal(rest);
  if (cmd === 'delete') return runDelete(rest);
  if (cmd === 'remain') return runRemain(rest);
  return { code: 1, errors: USAGE };
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
