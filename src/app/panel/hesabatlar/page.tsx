import Link from "next/link";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { assessments, clients } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { analyze, LEVELS } from "@/lib/analysis";
import type { StageResult } from "@/lib/cpt";

export default async function Page() {
  const user = await requireUser();
  const rows = await db
    .select({ a: assessments, c: clients })
    .from(assessments)
    .innerJoin(clients, eq(assessments.clientId, clients.id))
    .where(and(eq(assessments.userId, user.id), eq(assessments.status, "tamamlandi")))
    .orderBy(desc(assessments.completedAt));
  return (
    <div className="p-4 sm:p-8">
      <h1 className="text-2xl font-extrabold">Hesabatlar</h1>
      <div className="mt-5 overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full min-w-[680px] text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr><th className="px-4 py-3">Danışan</th><th className="px-3 py-3">Tarix</th><th className="px-3 py-3">Versiya</th><th className="px-3 py-3">Diqqət / Zamanlama / Dürtüsellik / Hiperaktivlik</th><th className="px-3 py-3" /></tr>
          </thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-400">Tamamlanmış hesabat yoxdur.</td></tr>}
            {rows.map(({ a, c }) => {
              const an = analyze({ version: a.version as "usaq" | "boyuk", age: a.ageAtTest, gender: c.gender, stages: (a.stages ?? []) as StageResult[] });
              return (
                <tr key={a.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-semibold">{c.fullName}</td>
                  <td className="px-3 py-3 text-slate-600">{a.completedAt?.toLocaleDateString("az-AZ")}</td>
                  <td className="px-3 py-3 text-slate-600">{a.version === "usaq" ? "Uşaq" : "Böyük"} · {a.ageAtTest}</td>
                  <td className="px-3 py-3"><div className="flex gap-1.5">{an.indices.map((i) => <span key={i.key} className="flex h-7 min-w-7 items-center justify-center rounded-md px-1 text-xs font-bold text-white" style={{ background: LEVELS[i.level - 1].color }}>{i.level}</span>)}</div></td>
                  <td className="px-3 py-3 text-right"><Link href={`/panel/hesabat/${a.id}`} className="font-semibold text-indigo-600 hover:underline">Aç →</Link></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
