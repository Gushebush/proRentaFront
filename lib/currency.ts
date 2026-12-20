// Курс = сколько рублей стоит 1 единица валюты (rate / nominal из API). Рубль — базовая валюта.
export type RateInfo = { rub: number; prev: number };

// Запасные демо-курсы, если курсы недоступны
const FALLBACK: Record<string, { name: string; rub: number; change: number }> = {
  RUB: { name: "Российский рубль", rub: 1, change: 0 },
  USD: { name: "Доллар США", rub: 92.14, change: 0.32 },
  EUR: { name: "Евро", rub: 100.58, change: -0.12 },
  CNY: { name: "Китайский юань", rub: 12.71, change: 0.08 },
  GBP: { name: "Фунт стерлингов", rub: 117.9, change: 0.41 },
  TRY: { name: "Турецкая лира", rub: 2.68, change: -0.55 },
};
export const fallbackRates = (): Record<string, RateInfo> =>
  Object.fromEntries(Object.entries(FALLBACK).map(([k, v]) => [k, { rub: v.rub, prev: v.rub / (1 + v.change / 100) }]));
export const fallbackNames = (): Record<string, string> =>
  Object.fromEntries(Object.entries(FALLBACK).map(([k, v]) => [k, v.name]));

export const PRIORITY = ["USD", "EUR", "CNY", "GBP", "TRY", "JPY", "CHF", "KZT"];
export const sortCodes = (codes: string[]) =>
  [...codes].sort((a, b) => {
    const ia = PRIORITY.indexOf(a), ib = PRIORITY.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
  });

export function convertWith(rates: Record<string, RateInfo>, v: number, from: string, to: string) {
  const fb = fallbackRates();
  const f = rates[from] ?? fb[from], t = rates[to] ?? fb[to];
  if (!f || !t) return undefined;
  return (v * f.rub) / t.rub;
}

// Уже пересчитанная сумма -> строка (русский формат: 675 900,4 $)
export function fmt(v: number | undefined, cur: string, compact = false) {
  if (v === undefined || Number.isNaN(v)) return "—";
  const s = compact
    ? v.toLocaleString("ru-RU", { notation: "compact", maximumFractionDigits: 1 })
    : v.toLocaleString("ru-RU", { maximumFractionDigits: cur !== "USD" && Math.abs(v) >= 1000 ? 0 : 2 });
  return cur === "USD" ? `${s} $` : `${s} ${cur}`;
}

export const fmtRate = (v: number) =>
  v.toLocaleString("ru-RU", { maximumFractionDigits: v >= 1 ? 2 : 4, minimumFractionDigits: v >= 1 ? 2 : 4 });

// Процент в русском формате: 1,86%
export const fmtPct = (n: number) => `${Math.abs(n).toLocaleString("ru-RU", { maximumFractionDigits: 2 })}%`;
