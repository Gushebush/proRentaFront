import Header from "@/components/Header";
import StatCard from "@/components/StatCard";
import Panel from "@/components/Panel";
import Donut from "@/components/Donut";
import ExchangePanel from "@/components/ExchangePanel";
import { Banknote, Coins, Wallet, PieChart } from "lucide-react";
import { balance as b, user, assets } from "@/lib/data";
import { Money } from "@/components/CurrencyProvider";
import RatesPanel from "@/components/RatesPanel";

export default function DashboardPage() {
  const invested = assets.reduce((s, a) => s + a.value, 0);
  return (
    <>
      <Header title={`Welcome back, ${user.name}!`} subtitle="your portfolio performing well today" action="+ Add Asset" />

      <section className="stats">
        <StatCard label="Total portfolio value" value={<Money v={b.total} />} delta={<Money v={b.totalDelta} />} icon={<Banknote />} />
        <StatCard label="Today's P&L" value={<>+<Money v={b.todayPnl} /></>} positive delta={`${b.todayPnlPct}%`} icon={<Coins />} />
        <StatCard label="Cash balance" value={<Money v={b.cash} />} icon={<Wallet />} />
      </section>

      <section className="panels">
        <RatesPanel />
        <Panel title="Assets by category" icon={<PieChart size={16} />}>
          <Donut data={assets} center={invested} centerLabel="invested" />
        </Panel>
      </section>

      <ExchangePanel />
    </>
  );
}
