import Link from "next/link";

export function AudiencePage({
  emoji,
  title,
  lead,
  intro,
  symptoms,
  symptomsTitle,
  how,
  duration,
}: {
  emoji: string;
  title: string;
  lead: string;
  intro: string;
  symptomsTitle: string;
  symptoms: string[];
  how: string;
  duration: string;
}) {
  return (
    <div>
      <section className="bg-gradient-to-br from-indigo-900 to-fuchsia-700 py-16 text-white">
        <div className="mx-auto max-w-5xl px-4">
          <div className="text-6xl">{emoji}</div>
          <h1 className="mt-4 text-4xl font-extrabold">{title}</h1>
          <p className="mt-4 text-xl font-semibold text-indigo-100">{lead}</p>
        </div>
      </section>
      <div className="mx-auto max-w-5xl px-4 py-14">
        <p className="text-lg leading-relaxed text-slate-600">{intro}</p>
        <h2 className="mt-12 text-3xl font-extrabold">{symptomsTitle}</h2>
        <h3 className="mt-2 text-lg font-semibold text-indigo-700">Mütəxəssisinizdən Fokus Qiymətləndirməsini istəyin!</h3>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {symptoms.map((s) => (
            <li key={s} className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">✓</span><span className="text-slate-700">{s}</span></li>
          ))}
        </ul>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[["Obyektivdir", "📏"], ["Onlayn tətbiq olunur", "🌐"], ["Çaşdırıcıları ilə dünyada təkdir", "🔔"], ["Nəticələri anında verir", "⚡"]].map(([t, e]) => (
            <div key={t} className="rounded-2xl bg-indigo-50 p-5 text-center"><div className="text-3xl">{e}</div><div className="mt-2 font-bold text-indigo-900">Fokus {t}</div></div>
          ))}
        </div>

        <h2 className="mt-12 text-3xl font-extrabold">Necə?</h2>
        <p className="mt-3 text-lg leading-relaxed text-slate-600">{how}</p>
        <div className="mt-4 rounded-2xl bg-slate-100 p-5 text-slate-700">⏱ Test müddəti: <b>{duration}</b> · 8 mərhələ · görmə, eşitmə və birləşik çaşdırıcılar</div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/oyun" className="rounded-xl bg-fuchsia-600 px-6 py-3 font-bold text-white hover:bg-fuchsia-700">🎮 Oyunu sına</Link>
          <Link href="/giris" className="rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white hover:bg-indigo-700">Mütəxəssis girişi</Link>
        </div>
        <p className="mt-8 text-sm text-slate-500">*Mənbə: Türkiyə Dikkat Eksikliği Hiperaktivite Bozukluğu Tanı və Müalicə Konsensus Hesabatı – 2022</p>
      </div>
    </div>
  );
}
