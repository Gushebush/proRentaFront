"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterForm() {
  const router = useRouter();
  return (
    <form className="card reg" onSubmit={(e) => { e.preventDefault(); router.push("/dashboard"); }}>
      <h2>Создать аккаунт</h2>
      <label className="field"><span>Имя</span><input name="name" autoComplete="name" required placeholder="Как к вам обращаться" /></label>
      <label className="field"><span>Email</span><input name="email" type="email" autoComplete="email" required placeholder="you@mail.com" /></label>
      <label className="field"><span>Пароль</span><input name="password" type="password" autoComplete="new-password" minLength={8} required placeholder="Минимум 8 символов" /></label>
      <button className="btn" type="submit">Зарегистрироваться</button>
      <p className="reg__note">Уже есть аккаунт? <Link href="/dashboard">Войти</Link></p>
    </form>
  );
}
