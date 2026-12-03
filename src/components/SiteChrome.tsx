import Link from "next/link";
import { getUser } from "@/lib/auth";
import { Logo } from "./Logo";

const NAV = [
  { href: "/", label: "Ana səhifə" },
  { href: "/fokus-nedir", label: "Fokus nədir?" },
  { href: "/usaqlar-ucun", label: "Uşaqlar üçün" },
  { href: "/boyuklar-ucun", label: "Böyüklər üçün" },
  { href: "/merkez-olun", label: "Mərkəz olun" },
];

export async function SiteHeader() {
  const user = await getUser();
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/"><Logo /></Link>
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700">{n.label}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Link href="/oyun" className="rounded-xl bg-fuchsia-50 px-4 py-2 text-sm font-bold text-fuchsia-700 hover:bg-fuchsia-100">🎮 Oyunu sına</Link>
          {user ? (
            <Link href="/panel" className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700">Panelə keç</Link>
          ) : (
            <Link href="/giris" className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700">Mütəxəssis girişi</Link>
          )}
        </div>
        <details className="relative lg:hidden">
          <summary className="cursor-pointer list-none rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold">☰ Menyu</summary>
          <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="block rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-indigo-50">{n.label}</Link>
            ))}
            <Link href="/oyun" className="block rounded-lg px-3 py-2 text-sm font-bold text-fuchsia-700 hover:bg-fuchsia-50">🎮 Oyunu sına</Link>
            <Link href={user ? "/panel" : "/giris"} className="mt-1 block rounded-lg bg-indigo-600 px-3 py-2 text-center text-sm font-bold text-white">{user ? "Panelə keç" : "Mütəxəssis girişi"}</Link>
          </div>
        </details>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
            Fokus — diqqət, zamanlama, dürtüsellik və hiperaktivlik performansını ölçən, mütəxəssislər tərəfindən tətbiq olunan, çaşdırıcı sistemli onlayn koqnitiv qiymətləndirmə platformasıdır.
          </p>
        </div>
        <div>
          <h4 className="mb-3 font-bold text-white">Səhifələr</h4>
          <ul className="space-y-2 text-sm">
            {NAV.map((n) => <li key={n.href}><Link href={n.href} className="hover:text-white">{n.label}</Link></li>)}
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-bold text-white">Mütəxəssislər</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/giris" className="hover:text-white">Panelə giriş</Link></li>
            <li><Link href="/qeydiyyat" className="hover:text-white">Qeydiyyat</Link></li>
            <li><Link href="/oyun" className="hover:text-white">Oyunu sına</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Fokus. Qiymətləndirmə mütəxəssis tərəfindən tətbiq olunur və tək başına diaqnoz qoymur.
      </div>
    </footer>
  );
}
