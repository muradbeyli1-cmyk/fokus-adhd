import Link from "next/link";
import { STAGES, KIND_COLORS } from "@/lib/cpt";

export const metadata = { title: "Fokus nədir? — Fokus" };

export default function FokusNedir() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <p className="rounded-3xl bg-indigo-50 p-8 text-xl font-semibold leading-relaxed text-indigo-950">
        Fokus Diqqət və Koqnitiv Qiymətləndirməsi — diqqət, zamanlama, dürtüsellik və hiperaktivlik performansını ölçən, mütəxəssislər tərəfindən tətbiq olunan, rəy və duyğu daxil etməyən onlayn qiymətləndirmədir.
      </p>
      <p className="mt-6 text-lg leading-relaxed text-slate-600">
        Fokus diqqət, zamanlama, dürtüsellik və hiperaktivlik performans səviyyələrinin ölçülməsində çox təsirli tapılıb; lakin qiymətləndirmənin sürətlə artan populyarlığı <b>Fokusda olan əvəzsiz Çaşdırıcı Sistemindən</b> qaynaqlanır.
      </p>

      <h2 className="mt-14 text-3xl font-extrabold">Fokus Nədir?</h2>
      <p className="mt-4 text-lg leading-relaxed text-slate-600">
        Sadə görünən Fokus tapşırığına diqqət yetirə bilmək üçün, fərdin gündəlik həyatda etməli olduğu kimi, qiymətləndirmədə olan <b>görmə və eşitmə çaşdırıcılarını nəzərə almaması lazımdır.</b> Fərd bunu bacarmaq üçün çaşdırıcıların aktiv inhibisiyasını təmin etməlidir; bu da qiymətləndirməni daha çətin və qiymətləndirmənin ayırd edici keyfiyyətlərini bir o qədər yüksək səviyyəyə çatdırır.
      </p>

      <h2 className="mt-14 text-3xl font-extrabold">Test necə keçir?</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-emerald-50 p-6 ring-1 ring-emerald-200"><div className="text-5xl">🐶</div><p className="mt-3 text-slate-700"><b>Hədəf</b> görünəndə Boşluq (Space) düyməsinə bir dəfə, mümkün qədər tez basılır.</p></div>
        <div className="rounded-2xl bg-rose-50 p-6 ring-1 ring-rose-200"><div className="text-5xl">🐱🐰🦊</div><p className="mt-3 text-slate-700"><b>Hədəf olmayan</b> stimullara cavab verilmir.</p></div>
      </div>
      <p className="mt-4 text-slate-600">Hər mərhələdə 53 (uşaq) və ya 59 (böyük) stimul göstərilir. Stimul 0,5, 1 və ya 3–4 saniyə ekranda qalır, ardınca eyni müddətdə boş ekran gəlir.</p>

      <h2 className="mt-14 text-3xl font-extrabold">8 mərhələ</h2>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STAGES.map((s) => (
          <div key={s.no} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold text-white" style={{ background: KIND_COLORS[s.kind] }}>{s.no}</span><b>{s.label}</b></div>
            <p className="mt-2 text-sm text-slate-500">{s.desc}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-14 text-3xl font-extrabold">Dörd göstərici</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {[
          ["Diqqət", "Hədəfə düzgün cavabların sayı; buraxılmış cavablar (omission) diqqət çatışmazlığını göstərir."],
          ["Zamanlama", "Hədəf ekrandayarkən (vaxtında) verilən düzgün cavablar."],
          ["Dürtüsellik", "Hədəf olmayan stimula verilən cavablar (komisyon xətaları)."],
          ["Hiperaktivlik", "Təkrar basmalar, boşluqda basmalar və başqa düymələrə basma."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><h3 className="text-lg font-bold text-indigo-700">{t}</h3><p className="mt-1 text-slate-600">{d}</p></div>
        ))}
      </div>

      <h2 className="mt-14 text-3xl font-extrabold">Fokus Hesabat Nümunəsi</h2>
      <p className="mt-3 text-slate-600">Nümunə hesabatları mütəxəssis panelində demo danışanlar üzərində görə bilərsiniz (demo giriş məlumatları giriş səhifəsində göstərilib), və ya oyunu özünüz oynayıb dərhal hesabat ala bilərsiniz.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/oyun" className="rounded-xl bg-fuchsia-600 px-6 py-3 font-bold text-white hover:bg-fuchsia-700">🎮 Oyunu sına</Link>
        <Link href="/giris" className="rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white hover:bg-indigo-700">Panelə giriş</Link>
      </div>
      <p className="mt-10 text-sm text-slate-500">* Fokus Qiymətləndirməsi aidiyyəti sahə mütəxəssisləri tərəfindən tətbiq olunur.</p>
    </div>
  );
}
