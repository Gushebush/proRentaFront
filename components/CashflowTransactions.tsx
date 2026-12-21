"use client";

import { FormEvent, ReactNode, useMemo, useState } from "react";
import { Money } from "@/components/CurrencyProvider";
import Sheet from "@/components/Sheet";
import { Rec, records as initialRecords } from "@/lib/data";

type Category = { name: string; type: Rec["type"] };
export type CashflowTransaction = Rec & { id: string };
type NewTransaction = Omit<CashflowTransaction, "id">;

const initialCategories: Category[] = Array.from(
  new Map(initialRecords.map((record) => [`${record.type}:${record.category}`, { name: record.category, type: record.type }])).values(),
);

const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const displayDate = (date: string) => {
  const [year, month, day] = date.split("-");
  return `${day}.${month}.${year}`;
};

const sortableDate = (date: string) => {
  const [day, month, year] = date.split(".");
  return `${year}-${month}-${day}`;
};

export default function CashflowTransactions({
  transactions,
  onAdd,
  onDelete,
}: {
  transactions: CashflowTransaction[];
  onAdd: (transaction: NewTransaction) => void;
  onDelete: (id: string) => void;
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [type, setType] = useState<Rec["type"]>("expense");
  const [category, setCategory] = useState(initialCategories.find((item) => item.type === "expense")?.name ?? "");
  const [amount, setAmount] = useState("");
  const [bank, setBank] = useState("");
  const [date, setDate] = useState(today);
  const [comment, setComment] = useState("");
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [newCategoryType, setNewCategoryType] = useState<Rec["type"]>("expense");
  const [formError, setFormError] = useState("");

  const availableCategories = useMemo(() => categories.filter((item) => item.type === type), [categories, type]);

  const changeType = (nextType: Rec["type"]) => {
    setType(nextType);
    setCategory(categories.find((item) => item.type === nextType)?.name ?? "");
  };

  const addTransaction = () => {
    const numericAmount = Number(amount);
    if (!category || !Number.isFinite(numericAmount) || numericAmount <= 0 || !bank.trim() || !date) {
      setFormError("Выбери категорию, укажи положительную сумму, банк и дату.");
      return;
    }

    onAdd({
      type,
      category,
      amount: numericAmount,
      bank: bank.trim(),
      date: displayDate(date),
      comment: comment.trim(),
    });
    setAmount("");
    setBank("");
    setDate(today());
    setComment("");
    setFormError("");
  };

  const saveCategory = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = newCategory.trim();
    if (!name || categories.some((item) => item.type === newCategoryType && item.name.toLowerCase() === name.toLowerCase())) return;

    setCategories((current) => [...current, { name, type: newCategoryType }]);
    if (newCategoryType === type) setCategory(name);
    setNewCategory("");
    setCategoryModalOpen(false);
  };

  const rows = [...transactions]
    .sort((a, b) => sortableDate(b.date).localeCompare(sortableDate(a.date)))
    .map((record) => ({
    type: record.type === "income" ? "Доход" : "Расход",
    category: record.category,
    amount: <span className={record.type === "income" ? "up" : "down"}>{record.type === "income" ? "+" : "−"}<Money v={record.amount} /></span>,
    bank: record.bank,
    date: record.date,
    comment: record.comment || "—",
    action: record.id.startsWith("local-") ? (
      <button className="row-remove" type="button" onClick={() => onDelete(record.id)} aria-label={`Удалить операцию ${record.category} от ${record.date}`}>×</button>
    ) : "",
    }));

  const draft: ReactNode = (
    <tr className="sheet__draft">
      <td>
        <select className="table-control" aria-label="Тип операции" value={type} onChange={(event) => changeType(event.target.value as Rec["type"])}>
          <option value="income">Доход</option><option value="expense">Расход</option>
        </select>
      </td>
      <td>
        <div className="category-control">
          <select className="table-control" aria-label="Категория" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="" disabled>Выберите</option>
            {availableCategories.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}
          </select>
          <button type="button" className="category-add" onClick={() => { setNewCategoryType(type); setCategoryModalOpen(true); }}>+ Добавить</button>
        </div>
      </td>
      <td><input className="table-control table-control--amount" aria-label="Сумма" type="number" min="0.01" step="0.01" placeholder="0.00" value={amount} onChange={(event) => setAmount(event.target.value)} /></td>
      <td><input className="table-control" aria-label="Банк" placeholder="Банк" value={bank} onChange={(event) => setBank(event.target.value)} /></td>
      <td><input className="table-control" aria-label="Дата" type="date" value={date} onChange={(event) => setDate(event.target.value)} /></td>
      <td><input className="table-control" aria-label="Комментарий" placeholder="Комментарий" value={comment} onChange={(event) => setComment(event.target.value)} /></td>
      <td><button className="btn table-submit" type="button" onClick={addTransaction}>Добавить</button></td>
    </tr>
  );

  return (
    <>
      <Sheet
        className="sheet--cashflow"
        columns={[
          { key: "type", label: "Тип" }, { key: "category", label: "Категория" }, { key: "amount", label: "Сумма", num: true },
          { key: "bank", label: "Банк" }, { key: "date", label: "Дата" }, { key: "comment", label: "Комментарий" }, { key: "action", label: "" },
        ]}
        rows={rows}
        topRow={draft}
      />
      {formError && <p className="form-error" role="alert">{formError}</p>}
      {categoryModalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCategoryModalOpen(false); }}>
          <section className="category-modal card" role="dialog" aria-modal="true" aria-labelledby="category-modal-title">
            <button type="button" className="modal-close" aria-label="Закрыть" onClick={() => setCategoryModalOpen(false)}>×</button>
            <h2 id="category-modal-title">Новая категория</h2>
            <p className="muted">Она будет добавлена к выбранному типу операции.</p>
            <form className="category-form" onSubmit={saveCategory}>
              <label className="field"><span>Название</span><input autoFocus required maxLength={40} value={newCategory} onChange={(event) => setNewCategory(event.target.value)} placeholder="Например, продукты" /></label>
              <label className="field"><span>Тип</span><select className="select" value={newCategoryType} onChange={(event) => setNewCategoryType(event.target.value as Rec["type"])}><option value="income">Доход</option><option value="expense">Расход</option></select></label>
              <div className="modal-actions"><button className="btn btn--ghost" type="button" onClick={() => setCategoryModalOpen(false)}>Отмена</button><button className="btn" type="submit">Создать</button></div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}

