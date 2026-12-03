import { eq } from "drizzle-orm";
import { db } from "@/db";
import { assessments, clients, users } from "@/db/schema";
import { hashPassword, newToken } from "./auth";
import { simulateStages, PROFILES } from "./simulate";

export const DEMO_EMAIL = "demo@fokus.az";
export const DEMO_PASSWORD = "fokus123";

export async function ensureSeed() {
  const existing = await db.select().from(users).where(eq(users.email, DEMO_EMAIL)).limit(1);
  if (existing.length) return;
  const [u] = await db
    .insert(users)
    .values({
      fullName: "Dr. Aygün Məmmədova",
      email: DEMO_EMAIL,
      passwordHash: hashPassword(DEMO_PASSWORD),
      organization: "Fokus Nümunə Klinikası",
      title: "Klinik psixoloq",
    })
    .onConflictDoNothing()
    .returning();
  if (!u) return;

  const [c1] = await db
    .insert(clients)
    .values({ userId: u.id, fullName: "Elnur Həsənov", birthDate: "2015-03-12", gender: "kisi", notes: "Məktəbdə diqqətini toplamaqda çətinlik, ev tapşırıqlarını yarımçıq qoyur." })
    .returning();
  const [c2] = await db
    .insert(clients)
    .values({ userId: u.id, fullName: "Leyla Quliyeva", birthDate: "1992-09-04", gender: "qadin", notes: "Unutqanlıq, işə başlamaqda çətinlik." })
    .returning();
  const [c3] = await db
    .insert(clients)
    .values({ userId: u.id, fullName: "Nigar Əliyeva", birthDate: "2013-11-21", gender: "qadin", notes: "" })
    .returning();

  await db.insert(assessments).values([
    {
      clientId: c1.id, userId: u.id, token: newToken(), version: "usaq", ageAtTest: 10,
      status: "tamamlandi", stages: simulateStages("usaq", PROFILES.dehb, 77), completedAt: new Date(),
    },
    {
      clientId: c2.id, userId: u.id, token: newToken(), version: "boyuk", ageAtTest: 33,
      status: "tamamlandi", stages: simulateStages("boyuk", PROFILES.normal, 99), completedAt: new Date(),
    },
    {
      clientId: c3.id, userId: u.id, token: "demo-usaq-link", version: "usaq", ageAtTest: 12, status: "gozleyir",
    },
  ]);
}
