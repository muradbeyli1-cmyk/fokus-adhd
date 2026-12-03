import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { assessments, clients } from "@/db/schema";
import { createAssessmentAction, deleteAssessmentAction, deleteClientAction } from "@/app/actions";
import { CopyLink } from "@/components/CopyLink";
import { requireUser } from "@/lib/auth";
import { ageFromBirthDate } from "@/lib/cpt";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const cid = Number(id);
  if (!Number.isInteger(cid)) notFound();
  const rows = await db.select().from(clients).where(and(eq(clients.id, cid), eq(clients.userId, user.id))).limit(1);
  const c = rows[0];
  if (!c) notFound();
  const list = await db.select().from(assessments).where(eq(assessments.clientId, c.id)).orderBy(desc(assessments.createdAt));
  const age = ageFromBirthDate(c.birthDate);

  return (
    <div className="p-4 sm:p-8">
      <Link href="/panel/danisanlar" className="text-sm font-semibold text-indigo-600">← Danışanlar</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-2xl font-bold text-white">{c.fullName[0]}</div>
          <div>
            <h1 className="text-2xl font-extrabold">{c.fullName}</h1>
            <p className="text-slate-500">{age} yaş · {c.gender === "kisi" ? "Kişi / Oğlan" : "Qadın / Qız"} · {c.birthDate}</p>
            <p className="mt-1 text-sm font-semibold text-indigo-700">Versiya: {age <= 12 ? "Uşaq (5–12)" : "Böyük (13–65)"}</p>
          </div>
        </div>
        <form action={deleteClientAction}>
          <input type="hidden" name="id" value={c.id} />
          <button className="rounded-lg px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50">Danışanı sil</button>
        </form>
      </div>
      {c.notes && <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200"><b>Qeydlər:</b> {c.notes}</p>}

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-lg font-bold">Qiymətləndirmələr</h2>
        <form action={createAssessmentAction}>
          <input type="hidden" name="clientId" value={c.id} />
          <button className="rounded-xl bg-indigo-600 px-5 py-2.5 font-bold text-white hover:bg-indigo-700">+ Yeni qiymətləndirmə</button>
        </form>
      </div>

      <div className="mt-4 space-y-3">
        {list.length === 0 && <div className="rounded-2xl bg-white p-8 text-center text-slate-400 ring-1 ring-slate-200">Hələ qiymətləndirmə yaradılmayıb.</div>}
        {list.map((a) => (
          <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold">#{a.id} · {a.version === "usaq" ? "Uşaq" : "Böyük"} versiyası</span>
                {a.status === "tamamlandi" ? <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">Tamamlandı</span> : <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">Gözləyir</span>}
              </div>
              <div className="mt-1 text-xs text-slate-500">Yaradılıb: {a.createdAt.toLocaleDateString("az-AZ")}{a.completedAt ? ` · Tamamlanıb: ${a.completedAt.toLocaleDateString("az-AZ")}` : ""}</div>
              {a.status !== "tamamlandi" && <div className="mt-1 break-all text-xs text-slate-400">/test/{a.token}</div>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {a.status === "tamamlandi" ? (
                <Link href={`/panel/hesabat/${a.id}`} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700">📑 Hesabata bax</Link>
              ) : (
                <>
                  <a href={`/test/${a.token}`} target="_blank" rel="noreferrer" className="rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-bold text-white hover:bg-fuchsia-700">▶ Testi aç (yeni səhifə)</a>
                  <CopyLink path={`/test/${a.token}`} />
                </>
              )}
              <form action={deleteAssessmentAction}>
                <input type="hidden" name="id" value={a.id} /><input type="hidden" name="clientId" value={c.id} />
                <button className="rounded-lg px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50">Sil</button>
              </form>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-slate-500">Test linkini danışana göndərin və ya «Testi aç» ilə ayrıca səhifədə başladın. Test bitən kimi hesabat avtomatik hazırlanır.</p>
    </div>
  );
}
