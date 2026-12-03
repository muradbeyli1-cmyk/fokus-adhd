import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { clients } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { ageFromBirthDate } from "@/lib/cpt";

export default async function Page() {
  const user = await requireUser();
  const list = await db.select().from(clients).where(eq(clients.userId, user.id)).orderBy(desc(clients.createdAt));
  return (
    <div className="p-4 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Danışanlar</h1>
        <Link href="/panel/danisanlar/yeni" className="rounded-xl bg-indigo-600 px-5 py-2.5 font-bold text-white hover:bg-indigo-700">+ Yeni danışan</Link>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.length === 0 && <div className="rounded-2xl bg-white p-8 text-slate-400 ring-1 ring-slate-200 sm:col-span-2 xl:col-span-3">Hələ danışan yoxdur. İlk danışanı əlavə edin.</div>}
        {list.map((c) => {
          const age = ageFromBirthDate(c.birthDate);
          return (
            <Link key={c.id} href={`/panel/danisanlar/${c.id}`} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-lg font-bold text-white">{c.fullName[0]}</div>
                <div><div className="font-bold text-slate-900">{c.fullName}</div><div className="text-sm text-slate-500">{age} yaş · {c.gender === "kisi" ? "Kişi/Oğlan" : "Qadın/Qız"}</div></div>
              </div>
              {c.notes && <p className="mt-3 line-clamp-2 text-sm text-slate-500">{c.notes}</p>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
