import Header from "@/components/Header";
import StatCard from "@/components/StatCard";
import Panel from "@/components/Panel";
import Donut from "@/components/Donut";
import ExchangePanel from "@/components/ExchangePanel";
import { Coins, Wallet, PieChart } from "lucide-react";
import { balance as b, user, assets } from "@/lib/data";
import { Money } from "@/components/CurrencyProvider";
import RatesPanel from "@/components/RatesPanel";
import TotalBalanceCard from "@/components/TotalBalanceCard";
import { fmtPct } from "@/lib/currency";

export default function DashboardPage() {
  const invested = assets.reduce((s, a) => s + a.value, 0);
  return (
    <>
      <Header title={`С возвращением, ${user.name}!`} subtitle="сегодня ваш портфель в хорошей форме" />

      <section className="stats">
        <TotalBalanceCard />
        <StatCard label="Прибыль за сегодня" value={<>+<Money v={b.todayPnl} /></>} positive delta={fmtPct(b.todayPnlPct)} icon={<Coins />} />
        <StatCard label="Денежные средства" value={<Money v={b.cash} />} icon={<Wallet />} />
      </section>

      <section className="panels">
        <RatesPanel />
        <Panel title="Активы по категориям" icon={<PieChart size={16} />}>
          <Donut data={assets} center={invested} centerLabel="вложено" />
        </Panel>
      </section>

      <ExchangePanel />
    </>
  );
}
