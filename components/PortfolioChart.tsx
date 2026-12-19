// Лёгкий SVG-график без зависимостей. Потом можно заменить на Recharts / lightweight-charts.
export default function PortfolioChart({ points, labels }: { points: number[]; labels: string[] }) {
  const W = 1000, H = 300, pad = 14;
  const min = Math.min(...points), max = Math.max(...points);
  const x = (i: number) => (i / (points.length - 1)) * W;
  const y = (v: number) => H - pad - ((v - min) / (max - min || 1)) * (H - pad * 2);
  const line = points.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");

  return (
    <div className="chart-box">
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Price chart">
        <defs>
          <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--accent)" stopOpacity=".28" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((t) => <line key={t} x1="0" x2={W} y1={H * t} y2={H * t} className="chart__grid" />)}
        <path d={`${line} L${W},${H} L0,${H} Z`} fill="url(#fill)" />
        <path d={line} className="chart__line" />
      </svg>
      <div className="chart__x" aria-hidden>
        {labels.map((l, i) => <span key={l} className={i % 2 ? "hide-sm" : ""}>{l}</span>)}
      </div>
    </div>
  );
}
