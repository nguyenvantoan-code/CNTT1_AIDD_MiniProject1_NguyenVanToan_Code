const { readData } = require('../store');
const { today } = require('../dates');
const {
  formatMoney,
  formatNumber,
  isValidMonth,
  formatMonthYear,
  formatDayMonth,
} = require('../format');

function resolveMonth(params) {
  const ym = params.length > 0 ? String(params[0]).trim() : today().slice(0, 7);
  if (!isValidMonth(ym)) {
    return { error: `Tháng không hợp lệ: ${ym}` };
  }
  return { ym };
}

function runList(params) {
  const { ym, error } = resolveMonth(params);
  if (error) return { code: 1, errors: [error] };

  const categories = readData('categories');
  const catNames = new Map(categories.map((c) => [c.code, c.name]));
  const items = readData('transactions')
    .filter((tx) => tx.date.startsWith(`${ym}-`))
    .sort((a, b) => a.date.localeCompare(b.date) || a.code.localeCompare(b.code));

  if (items.length === 0) {
    return { code: 0, lines: [`Tháng ${formatMonthYear(ym)} chưa có khoản chi nào`] };
  }

  let total = 0;
  const lines = items.map((tx) => {
    total += tx.amount;
    const catName = catNames.get(tx.category) || tx.category;
    const note = tx.note ? tx.note : '-';
    return `${tx.code} | ${formatDayMonth(tx.date)} | ${catName} | ${formatMoney(tx.amount)} | ${note}`;
  });
  lines.push(`Tổng: ${formatMoney(total)} (${items.length} khoản)`);
  return { code: 0, lines };
}

function runTotal(params) {
  const { ym, error } = resolveMonth(params);
  if (error) return { code: 1, errors: [error] };

  const categories = readData('categories');
  const spentByCat = new Map();
  let grandTotal = 0;

  for (const tx of readData('transactions')) {
    if (!tx.date.startsWith(`${ym}-`)) continue;
    spentByCat.set(tx.category, (spentByCat.get(tx.category) || 0) + tx.amount);
    grandTotal += tx.amount;
  }

  const lines = categories.map((cat) => {
    const spent = spentByCat.get(cat.code) || 0;
    const percent = Math.round((spent * 100) / cat.limit);
    const over = spent > cat.limit ? ' vượt hạn mức' : '';
    return `${cat.name}: ${formatNumber(spent)} / ${formatMoney(cat.limit)} (${percent}%)${over}`;
  });
  lines.push(`Tổng: ${formatMoney(grandTotal)}`);
  return { code: 0, lines };
}

module.exports = { runList, runTotal };
