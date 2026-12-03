import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { assessments, clients } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { analyze, LEVELS } from "@/lib/analysis";
import type { StageResult } from "@/lib/cpt";

export default async function PanelHome() {
  const user = await requireUser();
  const cl = await db.select().from(clients).where(eq(clients.userId, user.id));
  const rows = await db
    .select({ a: assessments, c: clients })
    .from(assessments)
    .innerJoin(clients, eq(assessments.clientId, clients.id))
    .where(eq(assessments.userId, user.id))
    .orderBy(desc(assessments.createdAt))
    .limit(8);
  const all = await db.select({ status: assessments.status }).from(assessments).where(eq(assessments.userId, user.id));
  const done = all.filter((x) => x.status === "tamamlandi").length;
  const pending = all.length - done;

  return (
    <div className="p-4 sm:p-8">
      <h1 className="text-2xl font-extrabold text-slate-900">Xoş gəldiniz, {user.fullName}</h1>
      <p className="text-slate-500">Fokus mütəxəssis paneli</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[["Danışanlar", cl.length, "👥", "from-indigo-500 to-indigo-700"], ["Tamamlanmış qiymətləndirmə", done, "✅", "from-emerald-500 to-teal-600"], ["Gözləyən", pending, "⏳", "from-amber-500 to-orange-600"]].map(([t, n, e, g]) => (
          <div key={t as string} className={`rounded-2xl bg-gradient-to-br ${g} p-5 text-white shadow`}>
            <div className="text-3xl">{e}</div>
            <div className="mt-2 text-4xl font-black">{n}</div>
            <div className="text-sm text-white/90">{t}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/panel/danisanlar/yeni" className="rounded-xl bg-indigo-600 px-5 py-2.5 font-bold text-white hover:bg-indigo-700">+ Yeni danışan</Link>
        <Link href="/oyun" className="rounded-xl bg-fuchsia-600 px-5 py-2.5 font-bold text-white hover:bg-fuchsia-700">🎮 Oyunu sına</Link>
      </div>

      <h2 className="mt-10 text-lg font-bold">Son qiymətləndirmələr</h2>
      <div className="mt-3 overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr><th className="px-4 py-3">Danışan</th><th className="px-3 py-3">Versiya</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Göstəricilər (D / Z / Dü / H)</th><th className="px-3 py-3" /></tr>
          </thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">Hələ qiymətləndirmə yoxdur.</td></tr>}
            {rows.map(({ a, c }) => {
              const lv = a.status === "tamamlandi" && a.stages
                ? analyze({ version: a.version as "usaq" | "boyuk", age: a.ageAtTest, gender: c.gender, stages: a.stages as StageResult[] }).indices.map((i) => i.level)
                : null;
              return (
                <tr key={a.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-semibold"><Link href={`/panel/danisanlar/${c.id}`} className="hover:text-indigo-700">{c.fullName}</Link></td>
                  <td className="px-3 py-3 text-slate-600">{a.version === "usaq" ? "Uşaq" : "Böyük"} · {a.ageAtTest} yaş</td>
                  <td className="px-3 py-3">{a.status === "tamamlandi" ? <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">Tamamlandı</span> : <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">Gözləyir</span>}</td>
                  <td className="px-3 py-3">{lv ? <div className="flex gap-1">{lv.map((l, i) => <span key={i} className="flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold text-white" style={{ background: LEVELS[l - 1].color }}>{l}</span>)}</div> : <span className="text-slate-300">—</span>}</td>
                  <td className="px-3 py-3 text-right">{a.status === "tamamlandi" ? <Link href={`/panel/hesabat/${a.id}`} className="font-semibold text-indigo-600 hover:underline">Hesabat →</Link> : <Link href={`/panel/danisanlar/${c.id}`} className="font-semibold text-slate-500 hover:underline">Aç →</Link>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
