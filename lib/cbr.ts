// Запасной источник курсов: официальный XML ЦБ (тот же, что читает finance-service).
// Нужен, когда в БД бэка ещё нет курсов (их кладёт планировщик по будням в 15:00 МСК).
// Работает только на сервере Next (браузеру cbr.ru недоступен из-за CORS).
const BASE = "https://www.cbr.ru/scripts/XML_daily.asp";

export type CbrRates = { date: string; rates: Record<string, { name: string; rub: number }> };

export function parseCbr(xml: string): CbrRates {
  const date = /<ValCurs[^>]*Date="([^"]+)"/.exec(xml)?.[1] ?? "";
  const rates: CbrRates["rates"] = {};
  for (const m of xml.matchAll(/<Valute[^>]*>([\s\S]*?)<\/Valute>/g)) {
    const b = m[1];
    const code = /<CharCode>(.*?)<\/CharCode>/.exec(b)?.[1];
    const nominal = Number(/<Nominal>(.*?)<\/Nominal>/.exec(b)?.[1]);
    const name = /<Name>(.*?)<\/Name>/.exec(b)?.[1] ?? code;
    const value = Number((/<Value>(.*?)<\/Value>/.exec(b)?.[1] ?? "").replace(",", "."));
    if (code && nominal > 0 && value > 0) rates[code] = { name: name!, rub: value / nominal };
  }
  return { date, rates };
}

async function fetchDay(dateReq?: string) {
  const res = await fetch(dateReq ? `${BASE}?date_req=${dateReq}` : BASE, { next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`cbr.ru ответил ${res.status}`);
  return parseCbr(new TextDecoder("windows-1251").decode(await res.arrayBuffer()));
}

const ddmmyyyy = (d: Date) =>
  `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;

// Текущие курсы + «предыдущие» (первый из прошлых дней, где курс доллара отличался) — для процента изменения
export async function loadCbr() {
  const today = await fetchDay();
  const prev: Record<string, number> = {};
  const ref = today.rates.USD?.rub;
  for (let i = 1; i <= 7 && ref; i++) {
    const d = new Date(); d.setDate(d.getDate() - i);
    try {
      const day = await fetchDay(ddmmyyyy(d));
      if (day.rates.USD && day.rates.USD.rub !== ref) {
        for (const [c, v] of Object.entries(day.rates)) prev[c] = v.rub;
        break;
      }
    } catch { break; }
  }
  return {
    date: today.date,
    rates: Object.fromEntries(Object.entries(today.rates).map(([c, v]) => [c, { name: v.name, rub: v.rub, prev: prev[c] ?? v.rub }])),
  };
}
