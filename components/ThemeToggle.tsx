"use client";
import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle() {
  const [light, setLight] = useState(false);
  useEffect(() => setLight(document.documentElement.dataset.theme === "light"), []);

  const toggle = () => {
    const next = light ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
    setLight(!light);
  };

  return (
    <button type="button" role="switch" aria-checked={light} aria-label="Светлая тема" className="theme" onClick={toggle}>
      <Sun size={14} aria-hidden /><Moon size={14} aria-hidden />
      <span className="theme__thumb" />
    </button>
  );
}
