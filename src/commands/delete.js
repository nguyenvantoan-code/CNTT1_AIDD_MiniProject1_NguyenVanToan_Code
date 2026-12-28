const { readData, writeData } = require('../store');
const { today } = require('../dates');
const { normalizeCode, formatMonthYear } = require('../format');

function runDelete(params) {
  if (params.length < 1 || !String(params[0]).trim()) {
    return {
      code: 1,
      errors: ['Cách dùng: node src/app.js delete <mã khoản chi>'],
    };
  }

  const rawCode = String(params[0]).trim();
  const target = normalizeCode(rawCode);
  const transactions = readData('transactions');
  const idx = transactions.findIndex((tx) => normalizeCode(tx.code) === target);

  if (idx === -1) {
    return { code: 1, errors: [`Không có khoản chi ${rawCode}`] };
  }

  const tx = transactions[idx];
  const txMonth = tx.date.slice(0, 7);
  const curMonth = today().slice(0, 7);
  if (txMonth !== curMonth) {
    return {
      code: 1,
      errors: [`Không xóa được ${tx.code}: khoản chi tháng ${formatMonthYear(txMonth)} đã chốt`],
    };
  }

  const updated = transactions.filter((_, i) => i !== idx);
  writeData('transactions', updated);

  return { code: 0, lines: [`Đã xóa ${tx.code}`] };
}

module.exports = { runDelete };
