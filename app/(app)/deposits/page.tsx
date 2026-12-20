import { Money } from "@/components/CurrencyProvider";
import Header from "@/components/Header";
import StatCard from "@/components/StatCard";
import Panel from "@/components/Panel";
import Donut from "@/components/Donut";
import Sheet from "@/components/Sheet";
import LineChartPanel from "@/components/LineChartPanel";
import { PiggyBank, Percent, CalendarClock, PieChart, Table2, Landmark } from "lucide-react";
import { deposits, depositsTotal, depositsAvgRate, interestForecast, monthsFromDec } from "@/lib/data";

export default function DepositsPage() {
  const accrued = deposits.reduce((s, d) => s + d.accrued, 0);
  return (
    <>
      <Header title="Вклады" subtitle="аналитика по вкладам" />
      <section className="stats">
        <StatCard label="Всего во вкладах" value={<Money v={depositsTotal} />} icon={<PiggyBank />} />
        <StatCard label="Средняя ставка" value={`${depositsAvgRate.toLocaleString("ru-RU")}%`} icon={<Percent />} />
        <StatCard label="Начислено процентов" value={<Money v={accrued} />} positive icon={<CalendarClock />} />
      </section>
      <section className="panels panels--even">
        <Panel title="Вклады по банкам" icon={<PieChart size={16} />}>
          <Donut data={deposits.map((d) => ({ label: d.bank, value: d.amount }))} center={depositsTotal} centerLabel="всего" />
        </Panel>
        <LineChartPanel title="Прогноз процентов на год" icon={<Landmark size={16} />}
          headline={<Money v={interestForecast[11]} />} delta="за 12 мес." points={interestForecast} labels={monthsFromDec} />
      </section>
      <Panel title="Мои вклады" icon={<Table2 size={16} />}>
        <Sheet
          columns={[
            { key: "bank", label: "Банк" }, { key: "amount", label: "Сумма", num: true }, { key: "rate", label: "Ставка", num: true },
            { key: "term", label: "Срок" }, { key: "end", label: "Окончание" }, { key: "accrued", label: "Начислено", num: true },
          ]}
          rows={deposits.map((d) => ({ ...d, amount: <Money v={d.amount} />, rate: `${d.rate.toLocaleString("ru-RU")}%`, accrued: <span className="up">+<Money v={d.accrued} /></span> }))}
        />
      </Panel>
    </>
  );
}
