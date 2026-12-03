import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { assessments, clients } from "@/db/schema";
import { TestRunner } from "@/components/TestRunner";
import { Logo } from "@/components/Logo";

export const metadata = { title: "Fokus qiymətləndirməsi" };
export const dynamic = "force-dynamic";

function Message({ emoji, title, text }: { emoji: string; title: string; text: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 to-fuchsia-50 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-xl">
        <Link href="/" className="flex justify-center"><Logo /></Link>
        <div className="mt-6 text-6xl">{emoji}</div>
        <h1 className="mt-3 text-2xl font-extrabold">{title}</h1>
        <p className="mt-2 text-slate-600">{text}</p>
      </div>
    </div>
  );
}

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const rows = await db
    .select({ a: assessments, c: clients })
    .from(assessments)
    .innerJoin(clients, eq(assessments.clientId, clients.id))
    .where(eq(assessments.token, token))
    .limit(1);
  const row = rows[0];
  if (!row) return <Message emoji="🔍" title="Link tapılmadı" text="Bu test linki etibarsızdır və ya silinib. Mütəxəssisinizlə əlaqə saxlayın." />;
  if (row.a.status === "tamamlandi") return <Message emoji="✅" title="Test artıq tamamlanıb" text="Bu qiymətləndirmə artıq başa çatıb. Nəticələr mütəxəssisinizə təqdim edilib." />;
  return <TestRunner version={row.a.version as "usaq" | "boyuk"} token={token} participant={row.c.fullName.split(" ")[0]} />;
}
