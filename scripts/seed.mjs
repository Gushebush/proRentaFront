// Наполняет бэк демо-данными через его же API:  npm run seed   (API_URL по умолчанию http://localhost:8081)
// Работает и с настоящим finance-service (профиль local), и с npm run mock.
const BASE = process.env.API_URL ?? "http://localhost:8081";
const iso = (off = 0) => { const d = new Date(); d.setDate(d.getDate() - off); return d.toISOString().slice(0, 10); };

async function call(path, opts = {}) {
  const r = await fetch(`${BASE}/api/v1${path}`, { headers: { "Content-Type": "application/json" }, ...opts });
  const text = await r.text();
  if (!r.ok) throw new Error(`${opts.method ?? "GET"} ${path} → ${r.status} ${text}`);
  return text ? JSON.parse(text) : null;
}

const { currencies } = await call("/currencies");
const cur = Object.fromEntries(currencies.map((c) => [c.code, c.id]));

const existing = await call("/transactions?page=0&pageSize=1");
if (existing.countTransactions > 0) { console.log(`Уже есть ${existing.countTransactions} транзакций — пропускаю.`); process.exit(0); }

const wanted = [
  ["Зарплата", "INCOME"], ["Подработка", "INCOME"], ["Дивиденды", "INCOME"], ["Кэшбэк", "INCOME"],
  ["Еда", "EXPENSE"], ["Жильё", "EXPENSE"], ["Транспорт", "EXPENSE"], ["Развлечения", "EXPENSE"], ["Здоровье", "EXPENSE"],
];
const { categories: have } = await call("/categories");
const cat = Object.fromEntries(have.map((c) => [c.name, c.id]));
for (const [name, type] of wanted) if (!cat[name]) cat[name] = (await call("/categories", { method: "POST", body: JSON.stringify({ name, type }) })).id;

// [категория, валюта, сумма, банк, описание, сколько дней назад]
const rows = [
  ["Зарплата", "RUB", 180000, "Sber", "Зарплата за ноябрь", 19],
  ["Жильё", "RUB", 55000, "Sber", "Аренда квартиры", 18],
  ["Еда", "RUB", 6400, "T-Bank", "Продукты", 15],
  ["Транспорт", "RUB", 3200, "T-Bank", "Проездной", 14],
  ["Дивиденды", "USD", 310.4, "Alfa", "Дивиденды по акциям", 12],
  ["Развлечения", "RUB", 7200, "Alfa", "Кино и ужин", 10],
  ["Подработка", "EUR", 450, "Alfa", "Фриланс-заказ", 8],
  ["Еда", "RUB", 9100, "Sber", "Супермаркет", 6],
  ["Кэшбэк", "RUB", 2760, "T-Bank", "Кэшбэк за месяц", 5],
  ["Здоровье", "RUB", 12000, "VTB", "Стоматолог", 3],
  ["Транспорт", "RUB", 4500, "Sber", "Такси", 1],
  ["Еда", "RUB", 2100, "Sber", "Обед", 0],
];
for (const [c, code, amount, bank, description, ago] of rows)
  await call("/transactions", { method: "POST", body: JSON.stringify({ categoryId: cat[c], currencyId: cur[code], amount, bank, description, createdDate: iso(ago) }) });
console.log(`Готово: ${wanted.length} категорий, ${rows.length} транзакций → ${BASE}`);
