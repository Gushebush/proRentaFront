import { Money } from "./CurrencyProvider";

type Slice = { label: string; value: number };

// Круговая диаграмма на чистом SVG, цвета берутся из --c1..--c6 (зависят от темы)
export default function Donut({ data, center, centerLabel, currency = "USD" }: { data: Slice[]; center: number; centerLabel: string; currency?: string }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = 70, C = 2 * Math.PI * r, gap = 3;
  let offset = 0;

  return (
    <div className="donut">
      <svg viewBox="0 0 200 200" className="donut__svg" role="img" aria-label={centerLabel} shapeRendering="crispEdges">
        <g transform="rotate(-90 100 100)">
          {data.map((d, i) => {
            const len = (d.value / total) * C;
            const dash = Math.max(len - gap, 0);
            const el = (
              <circle key={d.label} cx="100" cy="100" r={r} fill="none" strokeWidth="28"
                stroke={`var(--c${(i % 6) + 1})`} strokeDasharray={`${dash} ${C - dash}`} strokeDashoffset={-offset} />
            );
            offset += len;
            return el;
          })}
        </g>
        <text x="100" y="98" textAnchor="middle" className="donut__num"><Money v={center} from={currency} compact /></text>
        <text x="100" y="118" textAnchor="middle" className="donut__cap">{centerLabel}</text>
      </svg>

      <ul className="legend">
        {data.map((d, i) => (
          <li key={d.label}>
            <i style={{ background: `var(--c${(i % 6) + 1})` }} aria-hidden />
            <span className="legend__name">{d.label}</span>
            <span className="legend__val"><Money v={d.value} from={currency} /></span>
            <span className="legend__pct">{Math.round((d.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
