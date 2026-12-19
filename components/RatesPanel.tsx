"use client";
import { CircleDollarSign, Triangle } from "lucide-react";
import Panel from "./Panel";
import { useCurrency } from "./CurrencyProvider";
import { CUR_LIST, currencies, fmtRate, rateOf } from "@/lib/currency";

// Цена 1 единицы каждой валюты в выбранной пользователем валюте
export default function RatesPanel() {
  const { cur } = useCurrency();
  return (
    <Panel title="Currency rates" icon={<CircleDollarSign size={16} />}>
      <p className="muted rates__hint">цена 1 единицы в {cur}</p>
      <ul className="rates">
        {CUR_LIST.filter((c) => c !== cur).map((code) => {
          const ch = currencies[code].change;
          return (
            <li key={code}>
              <span className="rates__code">{code}</span>
              <span className="rates__name">{currencies[code].name}</span>
              <span className="rates__val">{fmtRate(rateOf(code, cur))}</span>
              <span className={`rates__chg ${ch >= 0 ? "up" : "down"}`}>
                <Triangle size={10} fill="currentColor" className={ch < 0 ? "flip" : ""} aria-hidden />
                {Math.abs(ch)}%
              </span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
