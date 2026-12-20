import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { CurrencyProvider } from "@/components/CurrencyProvider";

// Единый пиксельный шрифт (Comic Sans MS Pixel, есть кириллица)
const pixel = localFont({
  src: "./fonts/Comic_Sans_MS_Pixel.ttf",
  variable: "--font-pixel",
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = { title: "b_d", description: "Портфель, вклады, кредиты и денежный поток" };

// Ставим тему до первой отрисовки, чтобы не мигало
const themeScript = `try{var t=localStorage.getItem('theme');document.documentElement.dataset.theme=t==='light'?'light':'dark'}catch(e){document.documentElement.dataset.theme='dark'}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" data-theme="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className={pixel.variable}><CurrencyProvider>{children}</CurrencyProvider></body>
    </html>
  );
}
