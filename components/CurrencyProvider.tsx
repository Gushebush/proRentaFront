"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Cur, CUR_LIST, fmt } from "@/lib/currency";

const Ctx = createContext<{ cur: Cur; setCur: (c: Cur) => void }>({ cur: "USD", setCur: () => {} });
export const useCurrency = () => useContext(Ctx);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [cur, setCurState] = useState<Cur>("USD");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("currency") as Cur | null;
      if (saved && CUR_LIST.includes(saved)) setCurState(saved);
    } catch {}
  }, []);

  const setCur = (c: Cur) => {
    setCurState(c);
    try { localStorage.setItem("currency", c); } catch {}
  };
  return <Ctx.Provider value={{ cur, setCur }}>{children}</Ctx.Provider>;
}

// Любая денежная сумма в интерфейсе: <Money v={usdAmount} /> — пересчитывается при смене валюты
export function Money({ v, compact }: { v: number; compact?: boolean }) {
  const { cur } = useCurrency();
  return <>{fmt(v, cur, compact)}</>;
}

export function CurrencySelect({ className = "cur" }: { className?: string }) {
  const { cur, setCur } = useCurrency();
  return (
    <select className={className} value={cur} onChange={(e) => setCur(e.target.value as Cur)} aria-label="Валюта">
      {CUR_LIST.map((c) => <option key={c} value={c}>{c}</option>)}
    </select>
  );
}
