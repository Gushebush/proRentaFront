import { ReactNode } from "react";

type Col = { key: string; label: string; num?: boolean };

// Таблица «как в Excel»: колонки + строки-объекты
export default function Sheet({ columns, rows, topRow, className = "" }: { columns: Col[]; rows: Record<string, ReactNode>[]; topRow?: ReactNode; className?: string }) {
  return (
    <div className="sheet-wrap">
      <table className={`sheet ${className}`}>
        <thead>
          <tr>{columns.map((c) => <th key={c.key} className={c.num ? "num" : ""}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {topRow}
          {rows.map((r, i) => (
            <tr key={i}>{columns.map((c) => <td key={c.key} className={c.num ? "num" : ""}>{r[c.key]}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
