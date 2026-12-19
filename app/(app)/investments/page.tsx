import { Money } from "@/components/CurrencyProvider";
import Header from "@/components/Header";
import StatCard from "@/components/StatCard";
import Panel from "@/components/Panel";
import Donut from "@/components/Donut";
import Sheet from "@/components/Sheet";
import LineChartPanel from "@/components/LineChartPanel";
import { Briefcase, Coins, Gauge, PieChart, Table2, TrendingUp } from "lucide-react";
import { positions, assets, investHistory, months, signedPct } from "@/lib/data";

export default function InvestmentsPage() {
  const invested = assets.reduce((s, a) => s + a.value, 0);
  const first = investHistory[0], last = investHistory[investHistory.length - 1];
  const growth = +(((last - first) / first) * 100).toFixed(1);

  return (
    <>
      <Header title="Investments" subtitle="аналитика по инвестициям" action="+ Add asset" />
      <section className="stats">
        <StatCard label="Invested" value={<Money v={invested} />} icon={<Briefcase />} />
        <StatCard label="Profit for year" value={<>+<Money v={last - first} /></>} positive icon={<Coins />} />
        <StatCard label="Yield" value={signedPct(growth)} positive icon={<Gauge />} />
      </section>
      <section className="panels panels--even">
        <Panel title="Структура портфеля" icon={<PieChart size={16} />}>
          <Donut data={assets} center={invested} centerLabel="invested" />
        </Panel>
        <LineChartPanel title="Стоимость портфеля" icon={<TrendingUp size={16} />}
          headline={<Money v={last} />} delta={`${growth}%`} points={investHistory} labels={months} />
      </section>
      <Panel title="Позиции" icon={<Table2 size={16} />}>
        <Sheet
          columns={[
            { key: "ticker", label: "Тикер" }, { key: "category", label: "Категория" }, { key: "qty", label: "Кол-во", num: true },
            { key: "price", label: "Цена", num: true }, { key: "value", label: "Стоимость", num: true }, { key: "pnl", label: "Доход", num: true },
          ]}
          rows={positions.map((p) => ({
            ticker: p.ticker, category: p.category, qty: p.qty, price: <Money v={p.price} />, value: <Money v={p.qty * p.price} />,
            pnl: <span className={p.pnl >= 0 ? "up" : "down"}>{signedPct(p.pnl)}</span>,
          }))}
        />
      </Panel>
    </>
  );
}
