import Link from "next/link";
import Header from "@/components/Header";
import Panel from "@/components/Panel";
import { CurrencySelect } from "@/components/CurrencyProvider";
import { User, Landmark, Settings } from "lucide-react";
import { profile as p, banks } from "@/lib/data";

export default function ProfilePage() {
  return (
    <>
      <Header title="Profile" subtitle="данные аккаунта и настройки" />
      <section className="panels panels--even">
        <Panel title="Личные данные" icon={<User size={16} />}>
          <form className="form">
            <div className="profile__id">
              <div className="avatar avatar--lg"><User size={34} /></div>
              <div><p className="profile__name">{p.name}</p><p className="muted">{p.email}</p></div>
            </div>
            <label className="field"><span>Имя</span><input defaultValue={p.name} /></label>
            <label className="field"><span>Email</span><input type="email" defaultValue={p.email} /></label>
            <label className="field"><span>Телефон</span><input type="tel" defaultValue={p.phone} /></label>
            <button className="btn" type="button">Сохранить</button>
          </form>
        </Panel>

        <div className="stack">
          <Panel title="Подключённые банки" icon={<Landmark size={16} />}>
            <ul className="banks">
              {banks.map((b) => (<li key={b}><span>{b}</span><span className="up">connected</span></li>))}
            </ul>
          </Panel>
          <Panel title="Настройки" icon={<Settings size={16} />}>
            <label className="setting"><span>Валюта</span>
              <CurrencySelect className="select" />
            </label>
            <label className="setting"><span>Уведомления о платежах</span><input type="checkbox" defaultChecked /></label>
            <Link href="/" className="btn btn--ghost">Выйти</Link>
          </Panel>
        </div>
      </section>
    </>
  );
}
