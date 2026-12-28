const { readData, writeData } = require('../store');
const { today, isDate, formatDate } = require('../dates');
const { formatMoney, findCategory } = require('../format');

function nextCode(transactions) {
  let maxNum = 0;
  for (const tx of transactions) {
    const match = /^GD(\d+)$/i.exec(String(tx.code || ''));
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `GD${String(maxNum + 1).padStart(3, '0')}`;
}

function runAdd(params) {
  if (params.length < 3) {
    return {
      code: 1,
      errors: ['Cách dùng: node src/app.js add <ngày> <số tiền> <mã danh mục> [ghi chú]'],
    };
  }

  const [rawDate, rawAmount, rawCat, ...noteParts] = params;
  const date = String(rawDate).trim();
  if (!isDate(date)) {
    return { code: 1, errors: [`Ngày không hợp lệ: ${date}`] };
  }

  if (date > today()) {
    return { code: 1, errors: [`Không ghi khoản chi cho ngày sau hôm nay: ${formatDate(date)}`] };
  }

  const amountStr = String(rawAmount).trim();
  if (!/^\d+$/.test(amountStr) || Number(amountStr) <= 0) {
    return { code: 1, errors: [`Số tiền không hợp lệ: ${amountStr}`] };
  }
  const amount = Number(amountStr);

  const categories = readData('categories');
  const trimmedCat = String(rawCat).trim();
  const cat = findCategory(categories, trimmedCat);
  if (!cat) {
    return { code: 1, errors: [`Không có danh mục ${trimmedCat}`] };
  }

  const transactions = readData('transactions');
  const code = nextCode(transactions);
  const note = noteParts.join(' ');
  transactions.push({
    code,
    date,
    amount,
    category: cat.code,
    note,
  });
  writeData('transactions', transactions);

  return {
    code: 0,
    lines: [`Đã thêm ${code}: ${formatDate(date)}, ${cat.name}, ${formatMoney(amount)}`],
  };
}

module.exports = { runAdd };
