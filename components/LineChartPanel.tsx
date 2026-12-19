import { ReactNode } from "react";
import { Triangle } from "lucide-react";
import Panel from "./Panel";
import PortfolioChart from "./PortfolioChart";

type Props = { title: string; icon?: ReactNode; headline: ReactNode; delta?: string; down?: boolean; points: number[]; labels: string[] };

export default function LineChartPanel({ title, icon, headline, delta, down, points, labels }: Props) {
  return (
    <Panel title={title} icon={icon} className="chart-panel">
      <p className="chart__now">
        {headline}
        {delta && (
          <span className={down ? "down" : "up"}>
            <Triangle size={12} fill="currentColor" className={down ? "flip" : ""} aria-hidden /> {delta}
          </span>
        )}
      </p>
      <PortfolioChart points={points} labels={labels} />
    </Panel>
  );
}
