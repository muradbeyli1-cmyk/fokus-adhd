import { LeadForm } from "@/components/Forms";

export const metadata = { title: "Fokus Mərkəzi Olun — Fokus" };

export default function Page() {
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-2">
      <div>
        <h1 className="text-4xl font-extrabold text-slate-900">Fokus Mərkəzi Olun</h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-600">Klinikanızda və ya mərkəzinizdə Fokus qiymətləndirməsini tətbiq edin: danışanlarınızı obyektiv məlumatlarla tanıyın, ailələri qrafiklə məlumatlandırın.</p>
        <ul className="mt-6 space-y-3">
          {["Danışan idarəetməsi və qiymətləndirmə linkləri", "Dərhal hazır olan ətraflı hesabat", "Süni intellekt əsaslı etibarlılıq, inamlılıq və özgünlük yoxlaması", "Uşaq (5–12) və böyük (13–65) versiyaları", "Çap və PDF imkanı"].map((t) => (
            <li key={t} className="flex gap-3"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">✓</span><span className="text-slate-700">{t}</span></li>
          ))}
        </ul>
      </div>
      <div className="rounded-3xl bg-white p-8 shadow-lg ring-1 ring-slate-200">
        <h2 className="mb-5 text-xl font-bold">Müraciət formu</h2>
        <LeadForm />
      </div>
    </div>
  );
}
