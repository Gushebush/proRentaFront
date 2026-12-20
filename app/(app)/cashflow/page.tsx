"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Money, useCurrency } from "@/components/CurrencyProvider";
import Header from "@/components/Header";
import Panel from "@/components/Panel";
import Donut from "@/components/Donut";
import { ArrowDownToLine, ArrowUpFromLine, CalendarDays, ChevronLeft, ChevronRight, Table2, Trash2 } from "lucide-react";
import { Category, Currency, deleteTransaction, getAllTransactions, getCategories, getCurrencies, Transaction, createCategory, createTransaction, isoDate } from "@/lib/api";

const DEFAULT_CATEGORIES: Category[] = [
  { id: "", name: "Зарплата", type: "INCOME" },
  { id: "", name: "Подработка", type: "INCOME" },
  { id: "", name: "Дивиденды", type: "INCOME" },
  { id: "", name: "Кэшбэк", type: "INCOME" },
  { id: "", name: "Жильё", type: "EXPENSE" },
  { id: "", name: "Одежда", type: "EXPENSE" },
  { id: "", name: "Еда", type: "EXPENSE" },
  { id: "", name: "Здоровье", type: "EXPENSE" },
  { id: "", name: "Транспорт", type: "EXPENSE" },
  { id: "", name: "Развлечения", type: "EXPENSE" },
  { id: "", name: "Подписки", type: "EXPENSE" },
];
// The backend validates LocalDate against the container's UTC date.
const backendToday = () => new Date().toISOString().slice(0, 10);

export default function CashFlowPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [type, setType] = useState<"INCOME" | "EXPENSE">("EXPENSE");
  const [categoryId, setCategoryId] = useState("");
  const [categoryDraft, setCategoryDraft] = useState("");
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [currencyId, setCurrencyId] = useState("");
  const [amount, setAmount] = useState("");
  const [bank, setBank] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(backendToday());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { cur, convert } = useCurrency();

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [txs, categoryResponse, curs] = await Promise.all([getAllTransactions(), getCategories(), getCurrencies()]);
      const cats = [...(categoryResponse?.categories ?? [])];
      const missing = DEFAULT_CATEGORIES.filter((defaultCategory) => !cats.some((c) => c.name.toLocaleLowerCase() === defaultCategory.name.toLocaleLowerCase() && c.type === defaultCategory.type));
      const createdDefaults = await Promise.all(missing.map((category) => createCategory({ name: category.name, type: category.type })));
      cats.push(...createdDefaults);
      setTransactions(txs);
      setCategories(cats);
      setCurrencies(curs.currencies);
      setCategoryId((prev) => cats.some((c) => c.id === prev && c.type === type) ? prev : cats.find((c) => c.type === type)?.id ?? "");
      setCurrencyId(curs.currencies.find((c) => c.code === "RUB")?.id ?? "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось загрузить операции");
    } finally {
      setLoading(false);
    }
  }, [cur, type]);

  useEffect(() => { void reload(); }, [reload]);

  const income = useMemo(() => summarize(transactions, categories, "INCOME", convert), [transactions, categories, convert]);
  const expense = useMemo(() => summarize(transactions, categories, "EXPENSE", convert), [transactions, categories, convert]);
  const availableCategories = categories.filter((c) => c.type === type);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!categoryId) { setError("Выберите категорию операции."); return; }
    if (!currencyId) { setError("В бэкенде не найдена валюта RUB."); return; }
    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount < 0.01 || Math.round(parsedAmount * 100) / 100 !== parsedAmount) {
      setError("Укажите сумму от 0,01 с точностью до двух знаков после запятой.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await createTransaction({ categoryId, currencyId, amount: parsedAmount, bank: bank.trim(), description: description.trim(), createdDate: date });
      setAmount(""); setBank(""); setDescription("");
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось добавить операцию");
    } finally { setSaving(false); }
  }

  async function submitCategory(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = categoryDraft.trim();
    if (!name) return;
    setCreatingCategory(true);
    setError("");
    try {
      const created = await createCategory({ name, type });
      setCategories((current) => [...current, created]);
      setCategoryId(created.id);
      setCategoryDraft("");
      setCategoryModalOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось создать категорию");
    } finally { setCreatingCategory(false); }
  }

  async function remove(id: string) {
    setError("");
    try {
      await deleteTransaction(id);
      setTransactions((current) => current.filter((t) => t.id !== id));
    } catch (e) { setError(e instanceof Error ? e.message : "Не удалось удалить операцию"); }
  }

  return <>
    <Header title="Cash Flow" subtitle="Движение средств: доходы и расходы" />
    <section className="panels panels--even">
      <Panel title="Доходы" icon={<ArrowDownToLine size={16} />}><Donut data={income.data} center={income.total} centerLabel="всего" currency="RUB" /></Panel>
      <Panel title="Расходы" icon={<ArrowUpFromLine size={16} />}><Donut data={expense.data} center={expense.total} centerLabel="всего" currency="RUB" /></Panel>
    </section>
    <Panel title="Операции" icon={<Table2 size={16} />}>
      {error && <p role="alert" className="down">{error}</p>}
      <div className="sheet-wrap"><table className="sheet cashflow-sheet">
        <colgroup><col className="cashflow-col-type" /><col className="cashflow-col-category" /><col className="cashflow-col-amount" /><col className="cashflow-col-bank" /><col className="cashflow-col-date" /><col className="cashflow-col-comment" /><col className="cashflow-col-action" /></colgroup>
        <thead><tr><th>Тип</th><th>Категория</th><th className="num">Сумма (₽)</th><th>Банк</th><th>Дата</th><th>Комментарий</th><th aria-label="Действие" /></tr></thead>
        <tbody>
          <tr className="cashflow-entry-row">
            <td><CashflowDropdown label="Тип операции" value={type} options={[{ value: "EXPENSE", label: "Расход" }, { value: "INCOME", label: "Доход" }]} onChange={(next) => { const nextType = next as "INCOME" | "EXPENSE"; setType(nextType); setCategoryId(categories.find((c) => c.type === nextType)?.id ?? ""); }} /></td>
            <td><CashflowDropdown label="Категория" value={categoryId} options={availableCategories.map((c) => ({ value: c.id, label: c.name }))} placeholder="Выберите" onChange={setCategoryId} />
              <button type="button" className="link-btn" onClick={() => setCategoryModalOpen(true)}>+ Добавить</button>
            </td>
            <td className="num"><input form="transaction-create" aria-label="Сумма в рублях" required type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0,00 ₽" /></td>
            <td><input form="transaction-create" aria-label="Банк" value={bank} onChange={(e) => setBank(e.target.value)} placeholder="Банк" /></td>
            <td><CashflowDatePicker value={date} max={backendToday()} onChange={setDate} /></td>
            <td><input form="transaction-create" aria-label="Комментарий" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Комментарий" /></td>
            <td><form id="transaction-create" onSubmit={submit}><button className="btn" type="submit" disabled={saving || loading || !categoryId || !currencyId}>{saving ? "…" : "Добавить"}</button></form></td>
          </tr>
          {loading ? <tr><td colSpan={7} className="muted">Загружаю операции…</td></tr> : transactions.length === 0 ? <tr><td colSpan={7} className="muted">Операций пока нет.</td></tr> : transactions.map((t) => {
            const category = categories.find((c) => c.name === t.categoryName);
            const isIncome = category?.type === "INCOME";
            return <tr key={t.id}><td>{isIncome ? "Доход" : "Расход"}</td><td>{t.categoryName}</td><td className="num"><span className={isIncome ? "up" : "down"}>{isIncome ? "+" : "−"}<Money v={t.amount} from={t.currencyCode} /></span></td><td>{t.bank || "—"}</td><td>{t.createdDate}</td><td>{t.description || "—"}</td><td><button type="button" className="link-btn" onClick={() => void remove(t.id)} aria-label={`Удалить операцию ${t.categoryName}`}><Trash2 size={16} /></button></td></tr>;
          })}
        </tbody>
      </table></div>
    </Panel>
    {categoryModalOpen && <div className="cashflow-modal" onMouseDown={(e) => { if (e.target === e.currentTarget) setCategoryModalOpen(false); }}>
      <section className="card cashflow-modal__card" role="dialog" aria-modal="true" aria-labelledby="cashflow-category-title">
        <div className="panel__head"><h2 className="panel__title" id="cashflow-category-title">Новая категория</h2><button type="button" className="link-btn" onClick={() => setCategoryModalOpen(false)}>Закрыть</button></div>
        <form className="form" onSubmit={submitCategory}>
          <label className="field"><span>Тип категории</span><CashflowDropdown label="Тип категории" value={type} options={[{ value: "INCOME", label: "Доход" }, { value: "EXPENSE", label: "Расход" }]} onChange={(next) => setType(next as "INCOME" | "EXPENSE")} /></label>
          <label className="field"><span>Название</span><input autoFocus required maxLength={100} value={categoryDraft} onChange={(e) => setCategoryDraft(e.target.value)} placeholder="Например, Подарки" /></label>
          {error && <p role="alert" className="down">{error}</p>}
          <button className="btn" type="submit" disabled={creatingCategory}>{creatingCategory ? "Сохраняю…" : "Создать категорию"}</button>
        </form>
      </section>
    </div>}
  </>;
}

function summarize(txs: Transaction[], categories: Category[], type: Category["type"], convert: (v: number, from?: string, to?: string) => number | undefined) {
  const totals = new Map<string, number>();
  for (const tx of txs) {
    if (categories.find((c) => c.name === tx.categoryName)?.type !== type) continue;
    const value = convert(tx.amount, tx.currencyCode, "RUB") ?? tx.amount;
    totals.set(tx.categoryName, (totals.get(tx.categoryName) ?? 0) + value);
  }
  const data = [...totals].map(([label, value]) => ({ label, value }));
  return { data, total: data.reduce((sum, item) => sum + item.value, 0) };
}

function CashflowDropdown({ label, value, options, onChange, placeholder }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void; placeholder?: string }) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);
  return <div className="cashflow-dropdown">
    <button type="button" className="cashflow-dropdown__trigger" aria-label={label} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((current) => !current)}>
      <span>{selected?.label ?? placeholder ?? "Выберите"}</span><span className={`cashflow-category-chevron${open ? " is-open" : ""}`} aria-hidden />
    </button>
    {open && <div className="cashflow-dropdown__menu" role="listbox" aria-label={label}>
      {options.map((option) => <button type="button" role="option" aria-selected={option.value === value} key={option.value} onClick={() => { onChange(option.value); setOpen(false); }}>{option.label}</button>)}
    </div>}
  </div>;
}

function CashflowDatePicker({ value, max, onChange }: { value: string; max: string; onChange: (value: string) => void }) {
  const selectedDate = new Date(`${value}T00:00:00Z`);
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => new Date(Date.UTC(selectedDate.getUTCFullYear(), selectedDate.getUTCMonth(), 1)));
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const year = month.getUTCFullYear();
  const monthIndex = month.getUTCMonth();
  const firstWeekday = (new Date(Date.UTC(year, monthIndex, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const weekdays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
  const monthLabel = month.toLocaleDateString("ru-RU", { month: "long", year: "numeric", timeZone: "UTC" });

  function toggleCalendar(e: React.MouseEvent<HTMLButtonElement>) {
    if (open) { setOpen(false); return; }
    const rect = e.currentTarget.getBoundingClientRect();
    const width = 280, height = 330;
    setPosition({
      left: Math.max(12, Math.min(rect.left, window.innerWidth - width - 12)),
      top: rect.bottom + height + 12 < window.innerHeight ? rect.bottom + 8 : Math.max(12, rect.top - height - 8),
    });
    setMonth(new Date(Date.UTC(selectedDate.getUTCFullYear(), selectedDate.getUTCMonth(), 1)));
    setOpen(true);
  }

  return <div className="cashflow-date-picker">
    <button type="button" className="cashflow-date-trigger" aria-label="Выбрать дату" aria-expanded={open} onClick={toggleCalendar}>
      <span>{value.split("-").reverse().join(".")}</span><CalendarDays className="cashflow-date-icon" size={15} aria-hidden />
    </button>
    {open && <div className="cashflow-calendar" style={{ top: position.top, left: position.left }} role="dialog" aria-label="Календарь">
      <div className="cashflow-calendar__head">
        <button type="button" aria-label="Предыдущий месяц" onClick={() => setMonth(new Date(Date.UTC(year, monthIndex - 1, 1)))}><ChevronLeft size={17} /></button>
        <span>{monthLabel}</span>
        <button type="button" aria-label="Следующий месяц" onClick={() => setMonth(new Date(Date.UTC(year, monthIndex + 1, 1)))}><ChevronRight size={17} /></button>
      </div>
      <div className="cashflow-calendar__grid">
        {weekdays.map((day) => <span className="cashflow-calendar__weekday" key={day}>{day}</span>)}
        {Array.from({ length: firstWeekday }, (_, index) => <span key={`blank-${index}`} />)}
        {Array.from({ length: daysInMonth }, (_, index) => {
          const day = index + 1;
          const iso = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const isSelected = iso === value;
          return <button type="button" key={day} disabled={iso > max} className={isSelected ? "is-selected" : ""} onClick={() => { onChange(iso); setOpen(false); }}>{day}</button>;
        })}
      </div>
    </div>}
  </div>;
}
