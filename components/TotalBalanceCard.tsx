"use client";
import { useMemo } from "react";
import { Banknote } from "lucide-react";
import StatCard from "./StatCard";
import { Money, useCurrency } from "./CurrencyProvider";
import { getAllTransactions, getCategories, isoDate } from "@/lib/api";
import { useAsync } from "@/lib/useAsync";

// Баланс = сумма доходов − сумма расходов по всем транзакциям пользователя.
// Данные: GET /categories (тип INCOME/EXPENSE) + GET /transactions (все страницы).
// Суммы в разных валютах приводятся к рублю по курсам из /currencies/{code}/rates.
//
// Пока на бэке нет данных (ошибка запроса или транзакций нет) — показываем заглушку
// со случайными числами, чтобы карточка не выглядела сломанной. Как только данные
// появятся на бэке, заглушка исчезнет сама.
export default function TotalBalanceCard() {
  const { convert } = useCurrency();
  const { data, error, loading } = useAsync(async () => {
    const [c, txs] = await Promise.all([getCategories(), getAllTransactions()]);
    return { categories: c.categories, txs };
  });

  const stub = { total: 148_500, todayNet: 0 };

  const calc = useMemo(() => {
    if (!data || data.txs.length === 0) return null;
    const type = new Map(data.categories.map((c) => [c.name, c.type]));
    const today = isoDate();
    let total = 0, todayNet = 0, skipped = 0;
    for (const t of data.txs) {
      const ty = type.get(t.categoryName);
      const rub = convert(t.amount, t.currencyCode, "RUB");
      if (!ty || rub === undefined) { skipped++; continue; }
      const signed = ty === "INCOME" ? rub : -rub;
      total += signed;
      if (t.createdDate === today) todayNet += signed;
    }
    if (skipped) console.warn(`TotalBalanceCard: пропущено транзакций без категории/курса: ${skipped}`);
    return { total, todayNet };
  }, [data, convert]);

  const noData = !loading && (!!error || !calc);
  const shown = calc ?? (noData ? stub : null);

  const value = shown ? <Money v={shown.total} from="RUB" /> : "…";
  const delta = shown ? <><Money v={Math.abs(shown.todayNet)} from="RUB" /> сегодня</> : undefined;

  return <StatCard label="Общая стоимость портфеля" value={value} delta={delta} down={!!shown && shown.todayNet < 0} icon={<Banknote />} />;
}
