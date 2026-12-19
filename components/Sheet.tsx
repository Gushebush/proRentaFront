import { ReactNode } from "react";

type Col = { key: string; label: string; num?: boolean };

// Таблица «как в Excel»: колонки + строки-объекты
export default function Sheet({ columns, rows }: { columns: Col[]; rows: Record<string, ReactNode>[] }) {
  return (
    <div className="sheet-wrap">
      <table className="sheet">
        <thead>
          <tr>{columns.map((c) => <th key={c.key} className={c.num ? "num" : ""}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>{columns.map((c) => <td key={c.key} className={c.num ? "num" : ""}>{r[c.key]}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
