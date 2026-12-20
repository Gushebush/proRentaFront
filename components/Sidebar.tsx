"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Landmark, TrendingUp, CreditCard, ArrowLeftRight, User } from "lucide-react";
import AdSlot from "./AdSlot";

// Добавить раздел = добавить строку сюда
const nav = [
  { label: "Главная", href: "/dashboard", icon: House },
  { label: "Вклады", href: "/deposits", icon: Landmark },
  { label: "Инвестиции", href: "/investments", icon: TrendingUp },
  { label: "Кредиты", href: "/credits", icon: CreditCard },
  { label: "Денежный поток", href: "/cashflow", icon: ArrowLeftRight },
  { label: "Профиль", href: "/profile", icon: User },
];

export default function Sidebar() {
  const path = usePathname();
  return (
    <aside className="side">
      <div className="card side__nav">
        <Link href="/dashboard" className="logo" aria-label="b_d">b_d</Link>
        <nav aria-label="Основное меню">
          <ul>
            {nav.map(({ label, href, icon: Icon }) => {
              const active = path === href;
              return (
                <li key={href}>
                  <Link href={href} className={`nav__link ${active ? "is-active" : ""}`} aria-label={label} aria-current={active ? "page" : undefined}>
                    <Icon size={18} aria-hidden /><span>{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      <AdSlot className="ad--side" />
    </aside>
  );
}
