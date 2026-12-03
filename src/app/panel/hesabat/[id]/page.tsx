import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { assessments, clients } from "@/db/schema";
import { ReportView } from "@/components/ReportView";
import { requireUser } from "@/lib/auth";
import type { StageResult } from "@/lib/cpt";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const aid = Number(id);
  if (!Number.isInteger(aid)) notFound();
  const rows = await db
    .select({ a: assessments, c: clients })
    .from(assessments)
    .innerJoin(clients, eq(assessments.clientId, clients.id))
    .where(and(eq(assessments.id, aid), eq(assessments.userId, user.id)))
    .limit(1);
  const row = rows[0];
  if (!row || row.a.status !== "tamamlandi" || !row.a.stages) notFound();
  const { a, c } = row;
  return (
    <div>
      <div className="no-print px-4 pt-4 sm:px-8"><Link href={`/panel/danisanlar/${c.id}`} className="text-sm font-semibold text-indigo-600">← {c.fullName}</Link></div>
      <ReportView
        data={{
          clientName: c.fullName,
          age: a.ageAtTest,
          gender: c.gender,
          version: a.version as "usaq" | "boyuk",
          quick: a.quick,
          date: a.completedAt,
          specialist: user.fullName,
          organization: user.organization,
          stages: a.stages as StageResult[],
        }}
      />
    </div>
  );
}
