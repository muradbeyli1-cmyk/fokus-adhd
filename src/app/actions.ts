"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { assessments, clients, leads, users } from "@/db/schema";
import {
  createSession,
  destroySession,
  hashPassword,
  newToken,
  requireUser,
  verifyPassword,
} from "@/lib/auth";
import { ensureSeed } from "@/lib/seed";
import { ageFromBirthDate, versionForAge } from "@/lib/cpt";

export type FormState = { error?: string; ok?: boolean } | undefined;

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function loginAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await ensureSeed();
  const email = str(fd, "email").toLowerCase();
  const password = str(fd, "password");
  if (!email || !password) return { error: "E-poçt və parolu daxil edin." };
  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const user = rows[0];
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return { error: "E-poçt və ya parol yanlışdır." };
  }
  await createSession(user.id);
  redirect("/panel");
}

export async function registerAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const fullName = str(fd, "fullName");
  const email = str(fd, "email").toLowerCase();
  const password = str(fd, "password");
  const organization = str(fd, "organization");
  const title = str(fd, "title") || "Mütəxəssis";
  if (fullName.length < 3) return { error: "Ad və soyadı daxil edin." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "E-poçt ünvanı düzgün deyil." };
  if (password.length < 6) return { error: "Parol ən azı 6 simvol olmalıdır." };
  const exists = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (exists.length) return { error: "Bu e-poçt artıq qeydiyyatdan keçib." };
  const [u] = await db
    .insert(users)
    .values({ fullName, email, passwordHash: hashPassword(password), organization, title })
    .returning();
  await createSession(u.id);
  redirect("/panel");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

export async function createClientAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const fullName = str(fd, "fullName");
  const birthDate = str(fd, "birthDate");
  const gender = str(fd, "gender");
  const notes = str(fd, "notes");
  if (fullName.length < 3) return { error: "Danışanın adını və soyadını daxil edin." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return { error: "Doğum tarixini seçin." };
  if (gender !== "kisi" && gender !== "qadin") return { error: "Cinsi seçin." };
  const age = ageFromBirthDate(birthDate);
  if (age < 5 || age > 65) return { error: "Qiymətləndirmə yalnız 5–65 yaş arası üçün nəzərdə tutulub." };
  const [c] = await db
    .insert(clients)
    .values({ userId: user.id, fullName, birthDate, gender, notes })
    .returning();
  revalidatePath("/panel", "layout");
  redirect(`/panel/danisanlar/${c.id}`);
}

export async function createAssessmentAction(fd: FormData) {
  const user = await requireUser();
  const clientId = Number(fd.get("clientId"));
  const rows = await db
    .select()
    .from(clients)
    .where(and(eq(clients.id, clientId), eq(clients.userId, user.id)))
    .limit(1);
  const c = rows[0];
  if (!c) redirect("/panel/danisanlar");
  const age = ageFromBirthDate(c.birthDate);
  await db.insert(assessments).values({
    clientId: c.id,
    userId: user.id,
    token: newToken(),
    version: versionForAge(age),
    ageAtTest: age,
  });
  revalidatePath("/panel", "layout");
  redirect(`/panel/danisanlar/${c.id}`);
}

export async function deleteAssessmentAction(fd: FormData) {
  const user = await requireUser();
  const id = Number(fd.get("id"));
  const clientId = Number(fd.get("clientId"));
  await db.delete(assessments).where(and(eq(assessments.id, id), eq(assessments.userId, user.id)));
  revalidatePath("/panel", "layout");
  redirect(clientId ? `/panel/danisanlar/${clientId}` : "/panel/hesabatlar");
}

export async function deleteClientAction(fd: FormData) {
  const user = await requireUser();
  const id = Number(fd.get("id"));
  await db.delete(clients).where(and(eq(clients.id, id), eq(clients.userId, user.id)));
  revalidatePath("/panel", "layout");
  redirect("/panel/danisanlar");
}

export async function submitLeadAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const fullName = str(fd, "fullName");
  const phone = str(fd, "phone");
  if (fullName.length < 3) return { error: "Ad və soyadı daxil edin." };
  if (phone.replace(/\D/g, "").length < 7) return { error: "Telefon nömrəsini düzgün daxil edin." };
  await db.insert(leads).values({
    fullName,
    phone,
    email: str(fd, "email"),
    city: str(fd, "city"),
    organization: str(fd, "organization"),
    message: str(fd, "message"),
  });
  return { ok: true };
}
