import Link from "next/link";
import { User } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { CurrencySelect } from "./CurrencyProvider";

type Props = { title: string; subtitle: string; action?: string };

// 6. Иконка пользователя + переключатель темы
export default function Header({ title, subtitle, action }: Props) {
  return (
    <header className="head">
      <div className="head__title">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action && <button className="btn head__action" type="button">{action}</button>}
      <CurrencySelect className="cur" />
      <ThemeToggle />
      <Link className="avatar" href="/profile" aria-label="Профиль"><User size={22} /></Link>
    </header>
  );
}
