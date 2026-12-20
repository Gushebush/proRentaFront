import { ReactNode } from "react";
import { Triangle } from "lucide-react";

type Props = { label: string; value: ReactNode; delta?: ReactNode; down?: boolean; positive?: boolean; icon: ReactNode };

export default function StatCard({ label, value, delta, down, positive, icon }: Props) {
  return (
    <article className="card stat">
      <div className="stat__body">
        <p className="stat__label">{label}</p>
        <p className={`stat__value ${positive ? "up" : ""}`}>{value}</p>
        {delta && <p className={`${down ? "down" : "up"} stat__delta`}><Triangle size={12} fill="currentColor" className={down ? "flip" : ""} aria-hidden /> {delta}</p>}
      </div>
      <div className="stat__icon" aria-hidden>{icon}</div>
    </article>
  );
}
