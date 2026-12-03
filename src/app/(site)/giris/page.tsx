import { redirect } from "next/navigation";
import { LoginForm } from "@/components/Forms";
import { getUser } from "@/lib/auth";
import { DEMO_EMAIL, DEMO_PASSWORD, ensureSeed } from "@/lib/seed";

export const metadata = { title: "Mütəxəssis girişi — Fokus" };
export const dynamic = "force-dynamic";

export default async function Page() {
  await ensureSeed();
  if (await getUser()) redirect("/panel");
  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16">
      <div className="rounded-3xl bg-white p-8 shadow-xl ring-1 ring-slate-200">
        <h1 className="text-2xl font-extrabold">Mütəxəssis girişi</h1>
        <p className="mt-1 text-sm text-slate-500">Fokus paneline daxil olun.</p>
        <div className="mt-6"><LoginForm /></div>
      </div>
      <div className="mt-4 rounded-2xl bg-indigo-50 p-4 text-sm text-indigo-900">
        <b>Demo giriş:</b> {DEMO_EMAIL} / {DEMO_PASSWORD}
        <div className="mt-1 text-indigo-700">Nümunə danışanlar və hazır hesabatlar daxildir.</div>
      </div>
    </div>
  );
}
