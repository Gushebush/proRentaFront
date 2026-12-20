// Типы и вызовы строго по api_documentation.md
export type Currency = { id: string; code: string; name: string; symbol: string };
export type Rate = { date: string; rate: number; nominal: number };
export type Category = { id: string; name: string; type: "INCOME" | "EXPENSE" };
export type Transaction = {
  id: string; categoryName: string; currencyCode: string; amount: number;
  bank: string; description: string; createdDate: string;
};
type TransactionsPage = { transactions: Transaction[]; pageNumber: number; elementToPage: number; countPage: number; countTransactions: number };

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function api<T>(path: string, params?: Record<string, string | number | undefined>, init?: RequestInit): Promise<T> {
  const qs = params
    ? "?" + Object.entries(params).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`).join("&")
    : "";
  const res = await fetch(`/api/v1${path}${qs}`, { ...init, headers: { Accept: "application/json", ...(init?.body ? { "Content-Type": "application/json" } : {}), ...init?.headers } });
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    try {
      const payload = await res.json();
      const details = payload.details && typeof payload.details === "object"
        ? Object.entries(payload.details as Record<string, unknown>).map(([field, detail]) => `${field}: ${String(detail)}`).join("; ")
        : "";
      msg = [payload.message ?? msg, details].filter(Boolean).join(" — ");
    }
    catch { if (res.status >= 500) msg = `${res.status}: бэк не отвечает, проверьте API_URL`; }
    throw new ApiError(res.status, `${path}: ${msg}`);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export const getCurrencies = () => api<{ currencies: Currency[] }>("/currencies");
export const getRates = (code: string, startDate: string, endDate: string) =>
  api<{ rates: Rate[] }>(`/currencies/${encodeURIComponent(code)}/rates`, { startDate, endDate });
export const getCategories = () => api<{ categories: Category[] }>("/categories");
export const createCategory = (input: { name: string; type: Category["type"] }) =>
  api<Category>("/categories", undefined, { method: "POST", body: JSON.stringify(input) });
export const createTransaction = (input: { categoryId: string; currencyId: string; amount: number; bank: string; description: string; createdDate: string }) =>
  api<Transaction>("/transactions", undefined, { method: "POST", body: JSON.stringify(input) });
export const deleteTransaction = (id: string) =>
  api<void>(`/transactions/${encodeURIComponent(id)}`, undefined, { method: "DELETE" });

// Забираем все страницы транзакций
export async function getAllTransactions(pageSize = 50) {
  const all: Transaction[] = [];
  let page = 0, pages = 1;
  while (page < pages && page < 50) {
    const r = await api<TransactionsPage>("/transactions", {
      page, pageSize, startCreatedDate: "2000-01-01", endCreatedDate: isoDate(366),
    });
    all.push(...r.transactions);
    pages = r.countPage;
    page++;
  }
  return all;
}

export const isoDate = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
