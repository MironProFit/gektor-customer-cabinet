import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "./globals.css";

export const metadata: Metadata = {
  title: "Заявка № 853933 — Кабинет покупателя | Гектор",
  description:
    "Прототип кабинета покупателя: статус обработки заявки, подобранные товарные позиции и учебный счёт PDF.",
};

const themeScript = `(function(){try{var key="gektor-theme";var stored=localStorage.getItem(key);var dark=stored==="dark"||(!stored&&window.matchMedia("(prefers-color-scheme: dark)").matches);var root=document.documentElement;root.classList.toggle("dark",dark);root.style.colorScheme=dark?"dark":"light";}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
