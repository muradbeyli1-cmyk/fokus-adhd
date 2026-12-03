import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/Forms";
import { getUser } from "@/lib/auth";

export const metadata = { title: "Qeydiyyat — Fokus" };
export const dynamic = "force-dynamic";

export default async function Page() {
  if (await getUser()) redirect("/panel");
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <div className="rounded-3xl bg-white p-8 shadow-xl ring-1 ring-slate-200">
        <h1 className="text-2xl font-extrabold">Mütəxəssis qeydiyyatı</h1>
        <p className="mt-1 text-sm text-slate-500">Hesab yaradın və danışanlarınızı qiymətləndirməyə başlayın.</p>
        <div className="mt-6"><RegisterForm /></div>
      </div>
    </div>
  );
}
