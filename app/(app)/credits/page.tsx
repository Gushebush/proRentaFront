import { Money } from "@/components/CurrencyProvider";
import Header from "@/components/Header";
import StatCard from "@/components/StatCard";
import Panel from "@/components/Panel";
import Donut from "@/components/Donut";
import Sheet from "@/components/Sheet";
import LineChartPanel from "@/components/LineChartPanel";
import { CreditCard, CalendarClock, Wallet, PieChart, Table2, TrendingDown } from "lucide-react";
import { credits, debtTotal, monthlyTotal, debtForecast, monthsFromDec } from "@/lib/data";

export default function CreditsPage() {
  return (
    <>
      <Header title="Кредиты" subtitle="аналитика по кредитам" />
      <section className="stats">
        <StatCard label="Общий долг" value={<Money v={debtTotal} />} icon={<CreditCard />} />
        <StatCard label="Платёж в месяц" value={<Money v={monthlyTotal} />} icon={<Wallet />} />
        <StatCard label="Ближайший платёж" value={credits[0].next} icon={<CalendarClock />} />
      </section>
      <section className="panels panels--even">
        <Panel title="Долг по кредитам" icon={<PieChart size={16} />}>
          <Donut data={credits.map((c) => ({ label: c.name, value: c.left }))} center={debtTotal} centerLabel="остаток" />
        </Panel>
        <LineChartPanel title="Прогноз погашения" icon={<TrendingDown size={16} />}
          headline={<Money v={debtForecast[11]} />} delta="через 12 мес." points={debtForecast} labels={monthsFromDec} />
      </section>
      <Panel title="Мои кредиты" icon={<Table2 size={16} />}>
        <Sheet
          columns={[
            { key: "name", label: "Кредит" }, { key: "bank", label: "Банк" }, { key: "left", label: "Остаток", num: true },
            { key: "rate", label: "Ставка", num: true }, { key: "payment", label: "Платёж", num: true }, { key: "next", label: "Ближайший платёж" },
          ]}
          rows={credits.map((c) => ({ ...c, left: <Money v={c.left} />, rate: `${c.rate.toLocaleString("ru-RU")}%`, payment: <Money v={c.payment} /> }))}
        />
      </Panel>
    </>
  );
}
