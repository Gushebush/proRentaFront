"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { getCurrencies, getRates, isoDate } from "@/lib/api";
import { PRIORITY, RateInfo, convertWith, fallbackNames, fallbackRates, fmt, sortCodes } from "@/lib/currency";

type Status = "loading" | "live" | "offline";
type Source = "backend" | "cbr" | "demo";
type Ctx = {
  cur: string; setCur: (c: string) => void;
  codes: string[]; names: Record<string, string>; rates: Record<string, RateInfo>;
  status: Status; source: Source; error?: string; reload: () => void;
  convert: (v: number, from?: string, to?: string) => number | undefined;
};

const Context = createContext<Ctx>({
  cur: "USD", setCur: () => {}, codes: [], names: {}, rates: {}, status: "loading", source: "demo", reload: () => {},
  convert: (v) => v,
});
export const useCurrency = () => useContext(Context);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState("USD");
  const [rates, setRates] = useState<Record<string, RateInfo>>(fallbackRates);
  const [names, setNames] = useState<Record<string, string>>(fallbackNames);
  const [status, setStatus] = useState<Status>("loading");
  const [source, setSource] = useState<Source>("demo");
  const [error, setError] = useState<string>();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    try { const s = localStorage.getItem("currency"); if (s) setSaved(s); } catch {}
  }, []);

  // 1) бэк: GET /currencies + GET /currencies/{code}/rates (последний и предыдущий курс)
  // 2) если в БД бэка курсов нет — тихо берём курсы ЦБ через наш сервер Next (/cbr/daily), без уведомлений
  // 3) если и это не вышло — демо-курсы
  useEffect(() => {
    let dead = false;
    setStatus("loading");
    (async () => {
      const next: Record<string, RateInfo> = { RUB: { rub: 1, prev: 1 } };
      const nm: Record<string, string> = { RUB: "Российский рубль" };
      let allowed: string[] | null = null;
      let backendErr = "";
      try {
        const { currencies } = await getCurrencies();
        allowed = currencies.map((c) => c.code);
        const start = isoDate(-30), end = isoDate(2); // курс ЦБ может быть выставлен на завтра
        await Promise.allSettled(
          currencies.filter((c) => c.code !== "RUB").map(async (c) => {
            const { rates: list } = await getRates(c.code, start, end);
            const s = [...list].sort((a, b) => a.date.localeCompare(b.date));
            const last = s[s.length - 1];
            if (!last) throw new Error("нет курса");
            const prev = s[s.length - 2] ?? last;
            next[c.code] = { rub: last.rate / (last.nominal ?? 1), prev: prev.rate / (prev.nominal ?? 1) }; // nominal бывает null
            nm[c.code] = c.name;
          })
        );
      } catch (e) {
        backendErr = e instanceof Error ? e.message : String(e);
      }
      if (Object.keys(next).length >= 2) {
        if (!dead) { setRates(next); setNames(nm); setSource("backend"); setStatus("live"); setError(undefined); }
        return;
      }
      try {
        const res = await fetch("/cbr/daily");
        const j = await res.json();
        if (!res.ok) throw new Error(j.message ?? `cbr: ${res.status}`);
        const wanted = allowed ?? PRIORITY;
        for (const [code, v] of Object.entries<{ name: string; rub: number; prev: number }>(j.rates)) {
          if (wanted.includes(code)) { next[code] = { rub: v.rub, prev: v.prev }; nm[code] = v.name; }
        }
        if (Object.keys(next).length < 2) throw new Error("ЦБ не вернул нужных валют");
        if (!dead) { setRates(next); setNames(nm); setSource("cbr"); setStatus("live"); setError(undefined); }
      } catch (e) {
        if (!dead) {
          setRates(fallbackRates()); setNames(fallbackNames()); setSource("demo");
          setStatus("offline"); setError([backendErr, e instanceof Error ? e.message : String(e)].filter(Boolean).join("; "));
        }
      }
    })();
    return () => { dead = true; };
  }, [tick]);

  const codes = useMemo(() => sortCodes(Object.keys(rates)), [rates]);
  const cur = codes.includes(saved) ? saved : "USD";

  const setCur = useCallback((c: string) => {
    setSaved(c);
    try { localStorage.setItem("currency", c); } catch {}
  }, []);
  const convert = useCallback(
    (v: number, from = "USD", to = cur) => convertWith(rates, v, from, to),
    [rates, cur]
  );
  const reload = useCallback(() => setTick((t) => t + 1), []);

  const value = useMemo(
    () => ({ cur, setCur, codes, names, rates, status, source, error, reload, convert }),
    [cur, setCur, codes, names, rates, status, source, error, reload, convert]
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

// Любая денежная сумма: <Money v={100} from="RUB" /> (по умолчанию from = USD) — пересчитывается при смене валюты
export function Money({ v, from = "USD", compact }: { v: number; from?: string; compact?: boolean }) {
  const { cur, convert } = useCurrency();
  return <>{fmt(convert(v, from, cur), cur, compact)}</>;
}

export function CurrencySelect({ className = "cur" }: { className?: string }) {
  const { cur, setCur, codes, names } = useCurrency();
  return (
    <select className={className} value={cur} onChange={(e) => setCur(e.target.value)} aria-label="Валюта">
      {codes.map((c) => <option key={c} value={c} title={names[c]}>{c}</option>)}
    </select>
  );
}
