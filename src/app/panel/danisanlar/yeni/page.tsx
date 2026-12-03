import { ClientForm } from "@/components/Forms";

export default function Page() {
  return (
    <div className="mx-auto max-w-xl p-4 sm:p-8">
      <h1 className="text-2xl font-extrabold">Yeni danışan</h1>
      <div className="mt-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <ClientForm />
      </div>
    </div>
  );
}
