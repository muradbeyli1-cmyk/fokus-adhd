import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fokus — Diqqət və Koqnitiv Qiymətləndirmə",
  description:
    "Fokus: diqqət, zamanlama, dürtüsellik və hiperaktivlik performansını ölçən, çaşdırıcı sistemli onlayn qiymətləndirmə platforması.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="az">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
