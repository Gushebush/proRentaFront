// Временные моки для защиты. Позже заменяются на запросы к Java-бэку.
export const user = { name: "Kong" };

export const balance = {
  total: 675900.4,
  totalDelta: 2340.56,
  todayPnl: 5857.8,
  todayPnlPct: 1.86,
  cash: 544200,
};

export const exchanges: Record<string, { last: number; change: number; points: number[] }> = {
  MOEX:   { last: 3215.4,  change: 1.12,  points: [2810, 2860, 2830, 2920, 2900, 2980, 3010, 2970, 3080, 3120, 3190, 3215] },
  NASDAQ: { last: 19840.2, change: -0.34, points: [17200, 17650, 18100, 17900, 18400, 18900, 18700, 19200, 19500, 19900, 19950, 19840] },
  NYSE:   { last: 20310.7, change: 0.58,  points: [18400, 18300, 18700, 19000, 18850, 19200, 19500, 19400, 19700, 20000, 20190, 20310] },
};
export const months = ["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"];

// активы, вложенные в категории (без кэша)
export const assets = [
  { label: "Акции", value: 58400 },
  { label: "Облигации", value: 27300 },
  { label: "Крипто", value: 24100 },
  { label: "Золото", value: 14000 },
  { label: "Фонды", value: 7900 },
];

export type Rec = {
  type: "income" | "expense";
  category: string; amount: number; bank: string; date: string; comment: string;
};

export const records: Rec[] = [
  { type: "income",  category: "Зарплата",    amount: 2400,  bank: "Сбер",   date: "01.12.2026", comment: "Зарплата за ноябрь" },
  { type: "expense", category: "Жильё",       amount: 850,   bank: "Сбер",   date: "02.12.2026", comment: "Аренда квартиры" },
  { type: "expense", category: "Еда",         amount: 64.5,  bank: "Т-Банк", date: "03.12.2026", comment: "Продукты" },
  { type: "expense", category: "Транспорт",   amount: 38,    bank: "Т-Банк", date: "04.12.2026", comment: "Проездной" },
  { type: "income",  category: "Дивиденды",   amount: 310.4, bank: "Альфа",   date: "05.12.2026", comment: "Дивиденды по акциям" },
  { type: "expense", category: "Развлечения", amount: 72,    bank: "Альфа",   date: "06.12.2026", comment: "Кино и ужин" },
  { type: "expense", category: "Подписки",    amount: 19.9,  bank: "Т-Банк", date: "08.12.2026", comment: "Музыка и облако" },
  { type: "income",  category: "Подработка",  amount: 540,   bank: "Сбер",   date: "09.12.2026", comment: "Фриланс-заказ" },
  { type: "expense", category: "Еда",         amount: 91.2,  bank: "Сбер",   date: "11.12.2026", comment: "Супермаркет" },
  { type: "income",  category: "Кэшбэк",      amount: 27.6,  bank: "Т-Банк", date: "12.12.2026", comment: "Кэшбэк за месяц" },
  { type: "expense", category: "Здоровье",    amount: 120,   bank: "ВТБ",    date: "13.12.2026", comment: "Стоматолог" },
  { type: "expense", category: "Одежда",      amount: 210,   bank: "Альфа",   date: "14.12.2026", comment: "Куртка" },
  { type: "expense", category: "Транспорт",   amount: 45,    bank: "Сбер",   date: "15.12.2026", comment: "Такси" },
];

export const byCategory = (type: Rec["type"]) => {
  const m = new Map<string, number>();
  records.filter((r) => r.type === type).forEach((r) => m.set(r.category, (m.get(r.category) ?? 0) + r.amount));
  return [...m].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
};


export const signedPct = (n: number) => `${n >= 0 ? "+" : "-"}${Math.abs(n).toLocaleString("ru-RU")}%`;

// ---- вклады ----
export const deposits = [
  { bank: "Сбер",   amount: 220000, rate: 5.2, term: "12 мес.", end: "14.03.2027", accrued: 8930 },
  { bank: "Т-Банк", amount: 150000, rate: 5.6, term: "18 мес.", end: "02.08.2027", accrued: 5120 },
  { bank: "Альфа",   amount: 90000,  rate: 4.9, term: "6 мес.",  end: "20.02.2027", accrued: 2210 },
  { bank: "ВТБ",    amount: 40000,  rate: 4.5, term: "12 мес.", end: "11.10.2027", accrued: 1480 },
];
export const depositsTotal = deposits.reduce((s, d) => s + d.amount, 0);
const yearlyInterest = deposits.reduce((s, d) => s + (d.amount * d.rate) / 100, 0);
export const depositsAvgRate = +((yearlyInterest / depositsTotal) * 100).toFixed(2);
export const interestForecast = Array.from({ length: 12 }, (_, i) => Math.round((yearlyInterest / 12) * (i + 1)));

// ---- инвестиции ----
export const positions = [
  { ticker: "AAPL", category: "Акции", qty: 120,  price: 231.5,  pnl: 12.4 },
  { ticker: "MSFT", category: "Акции", qty: 45,   price: 428,    pnl: 8.1 },
  { ticker: "NVDA", category: "Акции", qty: 80,   price: 142,    pnl: 34.7 },
  { ticker: "TLT",  category: "Облигации",  qty: 300,  price: 91,     pnl: -2.3 },
  { ticker: "BTC",  category: "Крипто", qty: 0.25, price: 96400,  pnl: 41.2 },
  { ticker: "GLD",  category: "Золото",   qty: 50,   price: 280,    pnl: 9.6 },
  { ticker: "VNQ",  category: "Фонды",  qty: 100,  price: 79,     pnl: -1.1 },
];
export const investHistory = [104, 107, 106, 111, 113, 112, 118, 121, 120, 126, 129, 131.7].map((v) => v * 1000);

// ---- кредиты ----
export const credits = [
  { name: "Ипотека",         bank: "Сбер",   left: 84000, rate: 6.2,  payment: 1100, next: "20.12.2026" },
  { name: "Автокредит",      bank: "ВТБ",    left: 12500, rate: 9.5,  payment: 480,  next: "25.12.2026" },
  { name: "Кредитная карта", bank: "Т-Банк", left: 1900,  rate: 24.9, payment: 150,  next: "28.12.2026" },
];
export const debtTotal = credits.reduce((s, c) => s + c.left, 0);
export const monthlyTotal = credits.reduce((s, c) => s + c.payment, 0);
export const debtForecast = Array.from({ length: 12 }, (_, i) => Math.max(debtTotal - Math.round(monthlyTotal * 0.92 * i), 0));
export const monthsFromDec = ["Дек", "Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя"];

// ---- профиль ----
export const profile = { name: "Kong", email: "kong@example.com", phone: "+7 900 000-00-00", currency: "USD", lang: "Русский" };
export const banks = ["Сбер", "Т-Банк", "Альфа", "ВТБ"];
