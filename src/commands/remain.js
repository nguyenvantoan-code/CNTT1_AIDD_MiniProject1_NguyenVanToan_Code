const { readData } = require('../store');
const { today } = require('../dates');
const { formatMoney, formatMonthYear, daysInMonth, findCategory } = require('../format');

function formatRemainLine(label, spent, limit, daysLeft) {
  if (spent > limit) {
    return `${label}: vượt ${formatMoney(spent - limit)}`;
  }
  const rem = limit - spent;
  const perDay = Math.floor(rem / daysLeft / 1000) * 1000;
  return `${label}: còn ${formatMoney(rem)} (${formatMoney(perDay)}/ngày)`;
}

function runRemain(params) {
  if (params.length > 1) {
    return {
      code: 1,
      errors: ['Cách dùng: node src/app.js remain [mã danh mục]'],
    };
  }

  const categories = readData('categories');
  let targetCats = categories;

  if (params.length === 1) {
    const rawCat = String(params[0]).trim();
    const cat = findCategory(categories, rawCat);
    if (!cat) {
      return { code: 1, errors: [`Không có danh mục ${rawCat}`] };
    }
    targetCats = [cat];
  }

  const cur = today();
  const ym = cur.slice(0, 7);
  const daysLeft = daysInMonth(ym) - Number(cur.slice(8, 10)) + 1;

  const spentByCat = new Map();
  let totalSpent = 0;
  for (const tx of readData('transactions')) {
    if (!tx.date.startsWith(`${ym}-`)) continue;
    spentByCat.set(tx.category, (spentByCat.get(tx.category) || 0) + tx.amount);
    totalSpent += tx.amount;
  }

  const lines = [`Còn ${daysLeft} ngày trong tháng ${formatMonthYear(ym)}:`];
  for (const cat of targetCats) {
    const spent = spentByCat.get(cat.code) || 0;
    lines.push(formatRemainLine(cat.name, spent, cat.limit, daysLeft));
  }

  if (params.length === 0) {
    const totalLimit = categories.reduce((sum, c) => sum + c.limit, 0);
    lines.push(formatRemainLine('Tổng', totalSpent, totalLimit, daysLeft));
  }

  return { code: 0, lines };
}

module.exports = { runRemain };
