import { ReactNode } from "react";

type Props = { title: string; icon?: ReactNode; aside?: ReactNode; className?: string; children?: ReactNode };

export default function Panel({ title, icon, aside, className = "", children }: Props) {
  return (
    <section className={`card panel ${className}`}>
      <div className="panel__head">
        <h2 className="panel__title">{icon}{title}</h2>
        {aside}
      </div>
      <div className="panel__body">{children}</div>
    </section>
  );
}
