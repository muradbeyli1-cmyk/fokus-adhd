import Link from "next/link";
import type { ReactNode } from "react";
import { logoutAction } from "@/app/actions";
import { Logo } from "@/components/Logo";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/panel", label: "Panel", icon: "📊" },
  { href: "/panel/danisanlar", label: "Danışanlar", icon: "👥" },
  { href: "/panel/hesabatlar", label: "Hesabatlar", icon: "📑" },
  { href: "/oyun", label: "Oyunu sına", icon: "🎮" },
];

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      <aside className="no-print border-b border-slate-200 bg-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between p-4 lg:block">
          <Link href="/"><Logo /></Link>
          <form action={logoutAction} className="lg:hidden"><button className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold">Çıxış</button></form>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:pb-0">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700">
              <span>{n.icon}</span>{n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden border-t border-slate-200 p-4 lg:absolute lg:bottom-0 lg:block lg:w-64">
          <div className="text-sm font-bold text-slate-800">{user.fullName}</div>
          <div className="text-xs text-slate-500">{user.title}{user.organization ? ` · ${user.organization}` : ""}</div>
          <form action={logoutAction}><button className="mt-3 w-full rounded-xl bg-slate-100 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200">Çıxış</button></form>
        </div>
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
