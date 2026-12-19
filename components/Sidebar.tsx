"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Landmark, TrendingUp, CreditCard, ArrowLeftRight, User } from "lucide-react";
import AdSlot from "./AdSlot";

// Добавить раздел = добавить строку сюда
const nav = [
  { label: "Dashboard", href: "/dashboard", icon: House },
  { label: "Deposits", href: "/deposits", icon: Landmark },
  { label: "Investments", href: "/investments", icon: TrendingUp },
  { label: "Credits", href: "/credits", icon: CreditCard },
  { label: "Cash Flow", href: "/cashflow", icon: ArrowLeftRight },
  { label: "Profile", href: "/profile", icon: User },
];

export default function Sidebar() {
  const path = usePathname();
  return (
    <aside className="side">
      <div className="card side__nav">
        <Link href="/dashboard" className="logo" aria-label="b_d">b_d</Link>
        <nav aria-label="Main">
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
