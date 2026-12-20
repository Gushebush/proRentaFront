"use client";
import { CircleDollarSign, Triangle } from "lucide-react";
import Panel from "./Panel";
import { useCurrency } from "./CurrencyProvider";
import { fmtPct, fmtRate } from "@/lib/currency";

// Цена 1 единицы каждой валюты в выбранной валюте. Данные: GET /currencies и GET /currencies/{code}/rates
export default function RatesPanel() {
  const { cur, codes, rates, names, status, reload } = useCurrency();

  const rows = codes.filter((c) => c !== cur && rates[c] && rates[cur]).map((code) => {
    const now = rates[code].rub / rates[cur].rub;
    const prev = rates[code].prev / rates[cur].prev;
    const ch = prev ? Math.round((now / prev - 1) * 10000) / 100 : 0;
    return { code, now, ch };
  });

  return (
    <Panel title="Курсы валют" icon={<CircleDollarSign size={16} />}>
      <p className="muted rates__hint">цена 1 единицы в {cur}</p>
      {status === "offline" && (
        <p className="muted rates__hint">
          Курсы временно недоступны, показаны примерные значения.{" "}
          <button className="link-btn" onClick={reload}>Обновить</button>
        </p>
      )}
      {status === "loading" && <p className="muted">Загрузка курсов…</p>}
      <ul className="rates">
        {rows.map(({ code, now, ch }) => (
          <li key={code}>
            <span className="rates__code">{code}</span>
            <span className="rates__name">{names[code] ?? code}</span>
            <span className="rates__val">{fmtRate(now)}</span>
            <span className={`rates__chg ${ch >= 0 ? "up" : "down"}`}>
              <Triangle size={10} fill="currentColor" className={ch < 0 ? "flip" : ""} aria-hidden />
              {fmtPct(ch)}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
