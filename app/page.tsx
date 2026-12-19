import Link from "next/link";
import { Landmark, TrendingUp, CreditCard, ArrowLeftRight } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import RegisterForm from "@/components/RegisterForm";

const feats = [
  { icon: Landmark, title: "Вклады", text: "Ставки, сроки и начисленные проценты по всем банкам." },
  { icon: TrendingUp, title: "Инвестиции", text: "Портфель, доходность и график выбранной биржи." },
  { icon: CreditCard, title: "Кредиты", text: "Остаток долга, платежи и прогноз погашения." },
  { icon: ArrowLeftRight, title: "Движение средств", text: "Доходы и расходы по категориям и банкам." },
];

export default function Landing() {
  return (
    <div className="land">
      <header className="land__top">
        <span className="logo logo--sm">b_d</span>
        <div className="land__actions">
          <ThemeToggle />
          <Link href="/dashboard" className="nav__link is-active">Войти</Link>
        </div>
      </header>

      <section className="land__hero">
        <div className="land__text">
          <h1>Все ваши деньги в одном окне</h1>
          <p>b_d собирает вклады, инвестиции, кредиты и ежедневные траты в одном дашборде и показывает, откуда деньги приходят и куда уходят.</p>
          <ul className="feats">
            {feats.map(({ icon: Icon, title, text }) => (
              <li key={title} className="card feat">
                <Icon size={22} aria-hidden />
                <div><h3>{title}</h3><p>{text}</p></div>
              </li>
            ))}
          </ul>
        </div>
        <RegisterForm />
      </section>
    </div>
  );
}
