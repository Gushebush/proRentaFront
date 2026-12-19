// База хранения — USD. perUsd = сколько единиц валюты в 1 USD.
// Курсы согласованы с блоком Currency rates (92.14 ₽ за $, 100.58 ₽ за € и т.д.).
// Позже курсы приходят с бэка — достаточно заменить этот объект.
const RUB_PER_USD = 92.14;

export const currencies = {
  USD: { name: "US Dollar",    suffix: "$",    perUsd: 1,                      change: 0.32 },
  EUR: { name: "Euro",         suffix: " EUR", perUsd: RUB_PER_USD / 100.58,   change: -0.12 },
  RUB: { name: "Ruble",        suffix: " RUB", perUsd: RUB_PER_USD,            change: -0.32 },
  CNY: { name: "Yuan",         suffix: " CNY", perUsd: RUB_PER_USD / 12.71,    change: 0.08 },
  GBP: { name: "Pound",        suffix: " GBP", perUsd: RUB_PER_USD / 117.9,    change: 0.41 },
  TRY: { name: "Turkish Lira", suffix: " TRY", perUsd: RUB_PER_USD / 2.68,     change: -0.55 },
} as const;

export type Cur = keyof typeof currencies;
export const CUR_LIST = Object.keys(currencies) as Cur[];

// Сумма в USD -> строка в выбранной валюте (суффикс, как в макете: 675,900.4$)
export function fmt(usd: number, cur: Cur, compact = false) {
  const c = currencies[cur];
  const v = usd * c.perUsd;
  const s = compact
    ? v.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 })
    : v.toLocaleString("en-US", { maximumFractionDigits: cur !== "USD" && Math.abs(v) >= 1000 ? 0 : 2 });
  return `${s}${c.suffix}`;
}

// Цена 1 единицы валюты `of` в валюте `in`
export function rateOf(of: Cur, inCur: Cur) {
  return currencies[inCur].perUsd / currencies[of].perUsd;
}
export const fmtRate = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: v >= 1 ? 2 : 4, minimumFractionDigits: v >= 1 ? 2 : 4 });
