import { Money } from "@/components/CurrencyProvider";
import Header from "@/components/Header";
import Panel from "@/components/Panel";
import Donut from "@/components/Donut";
import Sheet from "@/components/Sheet";
import { ArrowDownToLine, ArrowUpFromLine, Table2 } from "lucide-react";
import { byCategory, records } from "@/lib/data";

export default function CashFlowPage() {
  const income = byCategory("income");
  const expense = byCategory("expense");
  const sum = (a: { value: number }[]) => a.reduce((s, x) => s + x.value, 0);

  const rows = records.map((r) => ({
    category: r.category,
    amount: <span className={r.type === "income" ? "up" : "down"}>{r.type === "income" ? "+" : "-"}<Money v={r.amount} /></span>,
    bank: r.bank, date: r.date, comment: r.comment,
  }));

  return (
    <>
      <Header title="Cash Flow" subtitle="движение средств: доходы и расходы" action="+ Add record" />
      <section className="panels panels--even">
        <Panel title="Доходы" icon={<ArrowDownToLine size={16} />}>
          <Donut data={income} center={sum(income)} centerLabel="за месяц" />
        </Panel>
        <Panel title="Расходы" icon={<ArrowUpFromLine size={16} />}>
          <Donut data={expense} center={sum(expense)} centerLabel="за месяц" />
        </Panel>
      </section>
      <Panel title="Операции" icon={<Table2 size={16} />}>
        <Sheet
          columns={[
            { key: "category", label: "Категория" }, { key: "amount", label: "Сумма", num: true },
            { key: "bank", label: "Банк" }, { key: "date", label: "Дата" }, { key: "comment", label: "Комментарий" },
          ]}
          rows={rows}
        />
      </Panel>
    </>
  );
}
