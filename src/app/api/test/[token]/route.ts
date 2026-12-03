import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { assessments } from "@/db/schema";
import type { StageResult } from "@/lib/cpt";

export async function POST(req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  let body: { stages?: StageResult[]; quick?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Yanlış sorğu" }, { status: 400 });
  }
  const rows = await db.select().from(assessments).where(eq(assessments.token, token)).limit(1);
  const a = rows[0];
  if (!a) return NextResponse.json({ error: "Test tapılmadı" }, { status: 404 });
  if (a.status === "tamamlandi") return NextResponse.json({ error: "Test artıq tamamlanıb" }, { status: 409 });
  const stages = body.stages;
  if (!Array.isArray(stages) || stages.length !== 8) {
    return NextResponse.json({ error: "Mərhələ məlumatları natamamdır" }, { status: 400 });
  }
  const num = (v: unknown) => (typeof v === "number" && isFinite(v) && v >= 0 ? v : 0);
  const clean: StageResult[] = stages.map((s, i) => ({
    stage: i + 1,
    targets: num(s.targets),
    nonTargets: num(s.nonTargets),
    correct: num(s.correct),
    onTime: num(s.onTime),
    late: num(s.late),
    omissions: num(s.omissions),
    impulsive: num(s.impulsive),
    hyper: num(s.hyper),
    rtMean: num(s.rtMean),
    rtSd: num(s.rtSd),
    presses: num(s.presses),
    events: Array.isArray(s.events)
      ? s.events
          .filter((e) => Array.isArray(e) && e.length === 3)
          .slice(0, 2000)
          .map((e) => [num(e[0]), num(e[1]), typeof e[2] === "number" ? e[2] : 0] as [number, number, number])
      : [],
  }));
  await db
    .update(assessments)
    .set({ stages: clean, status: "tamamlandi", completedAt: new Date(), quick: !!body.quick })
    .where(eq(assessments.id, a.id));
  return NextResponse.json({ ok: true });
}
