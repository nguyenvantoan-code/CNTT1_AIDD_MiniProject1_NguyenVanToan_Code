// Các hàm dùng chung để định dạng tiền, ngày, tháng và chuẩn hóa mã.

function formatNumber(n) {
  const num = Math.trunc(Number(n));
  const sign = num < 0 ? '-' : '';
  const digits = String(Math.abs(num)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return sign + digits;
}

function formatMoney(n) {
  return `${formatNumber(n)} đ`;
}

function isValidMonth(ym) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(String(ym));
}

function formatMonthYear(ym) {
  const [year, month] = String(ym).split('-');
  return `${month}/${year}`;
}

function formatDayMonth(ymd) {
  const [, month, day] = String(ymd).split('-');
  return `${day}/${month}`;
}

function daysInMonth(ym) {
  const [year, month] = String(ym).split('-').map(Number);
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function normalizeCode(raw) {
  return String(raw == null ? '' : raw).trim().toLowerCase();
}

function findCategory(categories, rawCode) {
  const target = normalizeCode(rawCode);
  return categories.find((c) => normalizeCode(c.code) === target) || null;
}

module.exports = {
  formatNumber,
  formatMoney,
  isValidMonth,
  formatMonthYear,
  formatDayMonth,
  daysInMonth,
  normalizeCode,
  findCategory,
};
