"use client";

import { useState } from "react";
import { ArrowDownToLine, ArrowUpFromLine, Table2 } from "lucide-react";
import CashflowTransactions, { CashflowTransaction } from "@/components/CashflowTransactions";
import Donut from "@/components/Donut";
import Panel from "@/components/Panel";
import { Rec, records } from "@/lib/data";

const initialTransactions: CashflowTransaction[] = records.map((record, index) => ({
  ...record,
  id: `sample-${index}`,
}));

function categoryTotals(transactions: CashflowTransaction[], type: Rec["type"]) {
  const totals = new Map<string, number>();
  transactions.filter((transaction) => transaction.type === type).forEach((transaction) => {
    totals.set(transaction.category, (totals.get(transaction.category) ?? 0) + transaction.amount);
  });
  return [...totals].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}

export default function CashflowWorkspace() {
  const [transactions, setTransactions] = useState(initialTransactions);
  const income = categoryTotals(transactions, "income");
  const expense = categoryTotals(transactions, "expense");
  const sum = (items: { value: number }[]) => items.reduce((total, item) => total + item.value, 0);

  const addTransaction = (transaction: Omit<CashflowTransaction, "id">) => {
    setTransactions((current) => [{ ...transaction, id: `local-${crypto.randomUUID()}` }, ...current]);
  };

  const deleteTransaction = (id: string) => {
    setTransactions((current) => current.filter((transaction) => transaction.id !== id));
  };

  return (
    <>
      <section className="panels panels--even">
        <Panel title="Доходы" icon={<ArrowDownToLine size={16} />}>
          <Donut data={income} center={sum(income)} centerLabel="за месяц" />
        </Panel>
        <Panel title="Расходы" icon={<ArrowUpFromLine size={16} />}>
          <Donut data={expense} center={sum(expense)} centerLabel="за месяц" />
        </Panel>
      </section>
      <Panel title="Операции" icon={<Table2 size={16} />}>
        <CashflowTransactions transactions={transactions} onAdd={addTransaction} onDelete={deleteTransaction} />
      </Panel>
    </>
  );
}
