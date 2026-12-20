// Мини-эмуляция finance-service (порт 8081, как профиль local):  npm run mock
// Стартует с ПУСТЫМИ категориями и транзакциями, как реальная H2-база. Наполнить: npm run seed
import http from "node:http";
import { randomUUID } from "node:crypto";

const iso = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return d.toISOString().slice(0, 10); };
const currencies = [
  { code: "RUB", name: "Российский рубль", symbol: "₽" },
  { code: "USD", name: "Доллар США", symbol: "$", base: 92.14, nominal: 1 },
  { code: "EUR", name: "Евро", symbol: "€", base: 100.58, nominal: 1 },
  { code: "CNY", name: "Китайский юань", symbol: "¥", base: 12.71, nominal: 1 },
  { code: "GBP", name: "Британский фунт", symbol: "£", base: 117.9, nominal: 1 },
  { code: "JPY", name: "Японская иена", symbol: "¥", base: 59.4, nominal: 100 },
].map((c) => ({ id: randomUUID(), ...c }));
const categories = [];
const transactions = [];

const send = (res, code, body) => {
  res.writeHead(code, { "Content-Type": "application/json" });
  res.end(body === undefined ? "" : JSON.stringify(body));
};
const err = (res, code, message) => send(res, code, { status: code === 404 ? "NOT_FOUND" : "BAD_REQUEST", message, zonedDateTime: new Date().toISOString() });
const body = (req) => new Promise((ok) => { let s = ""; req.on("data", (c) => (s += c)); req.on("end", () => ok(s ? JSON.parse(s) : {})); });
const tx = (t) => ({ id: t.id, categoryName: categories.find((c) => c.id === t.categoryId)?.name, currencyCode: currencies.find((c) => c.id === t.currencyId)?.code, amount: t.amount, bank: t.bank, description: t.description, createdDate: t.createdDate });

http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://x");
  const p = u.pathname;
  let m;
  if (req.method === "GET" && p === "/api/v1/currencies")
    return send(res, 200, { currencies: currencies.map(({ id, code, name, symbol }) => ({ id, code, name, symbol })) });
  if (req.method === "GET" && (m = p.match(/^\/api\/v1\/currencies\/([^/]+)\/rates$/))) {
    const c = currencies.find((x) => x.code === m[1]);
    if (!c) return err(res, 404, `Валюта с code=${m[1]} не найдена`);
    const s = u.searchParams.get("startDate"), e = u.searchParams.get("endDate");
    if (!s || !e) return err(res, 400, "startDate и endDate обязательны");
    if (e < s) return err(res, 400, "Дата окончания не может быть раньше даты начала");
    const rates = [];
    if (c.base) for (let off = -12; off <= 0; off++) {
      const date = iso(off);
      if (date >= s && date <= e) rates.push({ date, rate: +(c.base * c.nominal * (1 + Math.sin(off / 2 + c.base) * 0.012)).toFixed(4), nominal: c.nominal });
    }
    return send(res, 200, { rates });
  }
  if (p === "/api/v1/categories") {
    if (req.method === "GET") return send(res, 200, { categories });
    if (req.method === "POST") {
      const b = await body(req);
      if (!b.name || !["INCOME", "EXPENSE"].includes(b.type)) return err(res, 400, "Название и тип категории обязательны");
      const c = { id: randomUUID(), name: b.name, type: b.type };
      categories.push(c);
      return send(res, 201, c);
    }
  }
  if (p === "/api/v1/transactions") {
    if (req.method === "POST") {
      const b = await body(req);
      if (!categories.some((c) => c.id === b.categoryId)) return err(res, 404, "Категория не найдена");
      if (!currencies.some((c) => c.id === b.currencyId)) return err(res, 404, "Валюта не найдена");
      if (!(b.amount >= 0.01)) return err(res, 400, "Сумма должна быть больше нуля");
      if (!b.createdDate || b.createdDate > iso(0)) return err(res, 400, "Дата не может быть в будущем");
      const t = { id: randomUUID(), ...b };
      transactions.push(t);
      return send(res, 201, tx(t));
    }
    if (req.method === "GET") {
      const page = +(u.searchParams.get("page") ?? 0), size = +(u.searchParams.get("pageSize") ?? 10);
      if (size > 100) return err(res, 400, "Размер страницы не может превышать 100");
      if (size < 1 || page < 0) return err(res, 400, "Некорректная пагинация");
      const dir = (u.searchParams.get("sortDirection") ?? "asc").toLowerCase();
      if (!["asc", "desc"].includes(dir)) return err(res, 400, "Направление сортировки должно быть 'asc' или 'desc'");
      const s = u.searchParams.get("startCreatedDate"), e = u.searchParams.get("endCreatedDate");
      if (s && e && s > e) return err(res, 400, "Дата начала поиска не должна быть позже даты окончания");
      const all = transactions.filter((t) => (!s || t.createdDate >= s) && (!e || t.createdDate <= e))
        .sort((a, b) => (a.createdDate < b.createdDate ? -1 : 1) * (dir === "asc" ? 1 : -1));
      const slice = all.slice(page * size, page * size + size);
      return send(res, 200, { transactions: slice.map(tx), pageNumber: page, elementToPage: size, countPage: Math.ceil(all.length / size), countTransactions: all.length });
    }
  }
  err(res, 404, "Not found");
}).listen(8081, () => console.log("mock finance-service on http://localhost:8081"));
