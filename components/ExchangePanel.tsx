"use client";
import { useState } from "react";
import { TrendingUp, Triangle } from "lucide-react";
import Panel from "./Panel";
import PortfolioChart from "./PortfolioChart";
import { exchanges, months } from "@/lib/data";
import { fmtPct } from "@/lib/currency";

export default function ExchangePanel() {
  const names = Object.keys(exchanges);
  const [active, setActive] = useState(names[0]);
  const ex = exchanges[active];
  const up = ex.change >= 0;

  const tabs = (
    <div className="tabs" role="tablist" aria-label="Биржа">
      {names.map((n) => (
        <button key={n} role="tab" aria-selected={n === active} className={n === active ? "is-active" : ""} onClick={() => setActive(n)}>
          {n}
        </button>
      ))}
    </div>
  );

  return (
    <Panel title={`Индекс ${active}`} icon={<TrendingUp size={16} />} aside={tabs} className="chart-panel">
      <p className="chart__now">
        {ex.last.toLocaleString("ru-RU", { minimumFractionDigits: 2 })}
        <span className={up ? "up" : "down"}>
          <Triangle size={12} fill="currentColor" className={up ? "" : "flip"} aria-hidden /> {fmtPct(ex.change)}
        </span>
      </p>
      <PortfolioChart points={ex.points} labels={months} />
    </Panel>
  );
}
