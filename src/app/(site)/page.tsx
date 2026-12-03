import Link from "next/link";
import { LEVELS } from "@/lib/analysis";

function MockReport() {
  const bars = [88, 72, 64, 58, 52, 47, 41, 66];
  return (
    <div className="fk-float relative mx-auto w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl ring-1 ring-slate-200">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs font-semibold text-indigo-600">Fokus hesabatı</div>
          <div className="text-lg font-extrabold text-slate-900">Diqqət profili</div>
        </div>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">✓ Etibarlı</span>
      </div>
      <div className="mt-4 grid grid-cols-4 gap-2 text-center">
        {[["Diqqət", 2], ["Zamanlama", 3], ["Dürtüsellik", 4], ["Hiperaktivlik", 2]].map(([t, l]) => (
          <div key={t as string} className="rounded-xl bg-slate-50 p-2">
            <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl text-lg font-extrabold text-white" style={{ background: LEVELS[(l as number) - 1].color }}>{l}</div>
            <div className="mt-1 text-[10px] font-semibold text-slate-600">{t}</div>
          </div>
        ))}
      </div>
      <svg viewBox="0 0 320 120" className="mt-4 w-full">
        {bars.map((b, i) => (
          <g key={i}>
            <rect x={8 + i * 39} y={110 - b} width="26" height={b} rx="6" fill={b > 60 ? "#6366f1" : b > 50 ? "#f59e0b" : "#ef4444"} opacity="0.9" />
          </g>
        ))}
        <line x1="0" x2="320" y1="38" y2="38" stroke="#a855f7" strokeDasharray="4 4" />
      </svg>
      <div className="mt-1 flex justify-between text-[9px] text-slate-400"><span>Baza 1</span><span>Görmə</span><span>Eşitmə</span><span>Birləşik</span><span>Baza 2</span></div>
    </div>
  );
}

const TESTIMONIALS = [
  "Başqa hansı obyektiv onlayn qiymətləndirmə sizə 20 dəqiqəyə diqqət çatışmazlığınız var-yoxdur sualına cavab verir, varsa hansı səviyyədə olduğunu, görmə yoxsa eşitmə çaşdırıcıları ilə pozulduğunu deyə bilər.",
  "Danışanımı ilk seansda ətraflı tanımağa kömək edir, qrafiki paylaşmaq etimad münasibətini gücləndirir.",
  "Çox təcrübəliyəm; diaqnozu klinik olaraq qoymuş olsam belə Fokus ilə təsdiqləyib ailəni müalicəyə inandırmaqda faydalanıram.",
  "Bu qiymətləndirmə bizə bütün frontal lob icra funksiyalarını 20 dəqiqəyə qarşımıza qoyur.",
  "Ailələri diaqnoza və ardınca müalicəyə inandırmaqda çətinlik çəkəndə Fokus qrafik çıxışı mənə çox kömək edir.",
  "Kompüterdə qiymətləndirmə aparılarkən danışanı izləmək belə mənə çox mühüm diaqnostik ipuçları verir.",
];

const PUBLICATIONS = [
  "The Correlation Between Distractor-Incorporated Continuous Performance Test and Neuropsychological Test Battery Results of Children With ADHD",
  "Sex differences in predicting ADHD clinical diagnosis and pharmacological treatment",
  "A computer-assisted rehabilitation program improves self-management, cognition and quality of life in epilepsy: a randomized controlled trial",
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-800 to-fuchsia-700 text-white">
        <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-fuchsia-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-indigo-400/30 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 lg:grid-cols-2 lg:py-28">
          <div className="fk-slide-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold ring-1 ring-white/25">✓ Mütəxəssislər üçün peşəkar qiymətləndirmə platforması</span>
            <h1 className="mt-6 text-4xl font-extrabold leading-tight sm:text-5xl">Fokus ilə Diqqət və Koqnitiv Qiymətləndirmədə <span className="text-fuchsia-300">Yepyeni Bir Dövr</span> Başlayır</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-indigo-100">Klinik diaqnoz və koqnitiv profilləməni tək qiymətləndirmədə birləşdirən Fokus, diqqət və icra funksiyalarını 360 dərəcə bütöv baxışla qiymətləndirir.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/merkez-olun" className="rounded-xl bg-white px-6 py-3.5 font-bold text-indigo-800 shadow-lg transition hover:bg-indigo-50">Fokus Mərkəzi Olun</Link>
              <Link href="/oyun" className="rounded-xl bg-fuchsia-500 px-6 py-3.5 font-bold text-white shadow-lg transition hover:bg-fuchsia-400">🎮 Oyunu sına</Link>
              <Link href="/giris" className="rounded-xl px-6 py-3.5 font-bold text-white ring-2 ring-white/40 transition hover:bg-white/10">Mütəxəssis girişi</Link>
            </div>
          </div>
          <MockReport />
        </div>
      </section>

      {/* Daha əhatəli */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900">Fokus ilə Daha Əhatəli, Daha Mənalı Nəticələr</h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">Fokus, fərdin diqqət və koqnitiv performansını bütöv şəkildə təhlil edərək diaqnoz, izləmə və şərh proseslərinə obyektiv məlumat dəstəyi verir.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {["Diqqət", "Zamanlama", "Dürtüsellik", "Hiperaktivlik"].map((t) => (
              <div key={t} className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100 font-bold text-indigo-700">✓</span><span className="font-semibold">{t}</span></div>
            ))}
          </div>
        </div>
        <div className="rounded-3xl bg-gradient-to-br from-indigo-100 to-fuchsia-100 p-8">
          <div className="grid grid-cols-3 gap-3 text-center">
            {[["🐶", "Hədəf"], ["🐱", "Hədəf deyil"], ["🔔", "Çaşdırıcı"]].map(([e, t]) => (
              <div key={t} className="rounded-2xl bg-white p-5 shadow"><div className="text-5xl">{e}</div><div className="mt-2 text-xs font-bold text-slate-600">{t}</div></div>
            ))}
          </div>
          <p className="mt-5 text-center text-sm text-slate-600">Kompüter oyununa bənzər dizayn: hədəfi tanı, çaşdırıcılara fikir vermə.</p>
        </div>
      </section>

      {/* Dünya standartı */}
      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 lg:grid-cols-2">
          <div className="order-2 grid grid-cols-2 gap-4 lg:order-1">
            <div className="rounded-3xl bg-indigo-600 p-8 text-white"><div className="text-5xl font-black">5–12</div><div className="mt-2 font-semibold">yaş uşaqlar üçün</div></div>
            <div className="rounded-3xl bg-fuchsia-600 p-8 text-white"><div className="text-5xl font-black">13–65</div><div className="mt-2 font-semibold">yaş böyüklər üçün</div></div>
            <div className="col-span-2 rounded-3xl bg-slate-900 p-6 text-white">Real həyatı simulyasiya edən stimul və çaşdırıcılar daxil edən yeganə onlayn qiymətləndirmə.</div>
          </div>
          <div className="order-1 lg:order-2">
            <h2 className="text-3xl font-extrabold text-slate-900">Diqqət Ölçümündə Dünya Standartı</h2>
            <p className="mt-4 text-lg leading-relaxed text-slate-600">Fokus, 5–12 yaş arası uşaqlar və 13–65 yaş arası yetkinlər üçün xüsusi hazırlanıb. Mütəxəssislər üçün DEHB diaqnozunda və müşahidə proseslərində köməkçi vasitə rolunu oynayır. Fokus, real həyatı simulyasiya edən stimul və çaşdırıcılar ehtiva edən yeganə onlayn qiymətləndirmədir.</p>
            <Link href="/fokus-nedir" className="mt-6 inline-block rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white hover:bg-indigo-700">Ətraflı məlumat →</Link>
          </div>
        </div>
      </section>

      {/* AI 3 nöqtə */}
      <section className="mx-auto max-w-7xl px-4 py-20">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-slate-900">Fokusda Süni İntellektlə Nəticəyə Əlavə Olunan Üç Mühüm Nöqtə</h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">Bu üç göstərici hesabatda ayrıca qeyd olunur.</p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            ["Etibarlılıq", "Validity", "Şəxsin təlimatı başa düşüb-düşmədiyi", "🧩"],
            ["İnamlılıq", "Reliability", "Şəxsin qiymətləndirmə zamanı nəticəni manipulyasiya edib-etmədiyi", "🛡️"],
            ["Özgünlük", "Originality", "Qiymətləndirmə nəticəsinin qeyri-adi olub-olmadığı", "🔍"],
          ].map(([t, en, d, e]) => (
            <div key={t} className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-lg">
              <div className="text-4xl">{e}</div>
              <h3 className="mt-4 text-xl font-bold">{t} <span className="text-sm font-medium text-slate-400">({en})</span></h3>
              <p className="mt-2 text-slate-600">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* DEHB ailə */}
      <section className="bg-gradient-to-r from-emerald-50 to-teal-50 py-20">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <div className="text-5xl">👨‍👩‍👧</div>
          <h2 className="mt-4 text-3xl font-extrabold text-slate-900">DEHB Olan Fərdlərin və Ailələrinin Həyat Keyfiyyətini Önəmsəyirik</h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-600">Diqqət Çatışmazlığı Hiperaktivlik Pozuntusunun diaqnozuna kömək etmək qədər, şəxsin diqqət xüsusiyyətlərini tanımaq da vacibdir. Yaxşı idarə olunan DEHB şəxsin və ailəsinin həyat keyfiyyətini artırır.</p>
        </div>
      </section>

      {/* 360 modullar */}
      <section className="mx-auto max-w-7xl px-4 py-20">
        <h2 className="text-center text-3xl font-extrabold text-slate-900">Fokus 360 — Üç Əlavə Baxış</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            ["Seçici diqqət", "Çaşdırıcılar altında hədəfi seçmək və lazımsız stimulları süzmək bacarığı.", "from-sky-500 to-indigo-600", "🎯"],
            ["Fokuslanma", "Tapşırıq üzərində sabit reaksiya vaxtı ilə diqqəti saxlamaq.", "from-fuchsia-500 to-pink-600", "🔭"],
            ["Tapşırıq davamlılığı", "Test boyunca performansın qorunması, yorğunluğun təsiri.", "from-emerald-500 to-teal-600", "⏱️"],
          ].map(([t, d, g, e]) => (
            <div key={t} className={`rounded-3xl bg-gradient-to-br ${g} p-8 text-white shadow-lg`}>
              <div className="text-5xl">{e}</div>
              <h3 className="mt-4 text-2xl font-bold">{t}</h3>
              <p className="mt-2 text-white/90">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Xidmətlər */}
      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 md:grid-cols-3">
          {[
            ["/usaqlar-ucun", "Uşaqlar üçün Diqqət və DEHB", "5–12 yaş arası uşaqlar üçün görmə, səsli və kombinə çaşdırıcılı qiymətləndirmə.", "🧒"],
            ["/boyuklar-ucun", "Böyüklər üçün Diqqət və DEHB", "13–65 yaş arası yetkinlər üçün 18 dəqiqəlik, 8 mərhələli qiymətləndirmə.", "🧑"],
            ["/giris", "Mütəxəssis Portalı & Daha Çoxu", "Danışanları idarə edin, test linki göndərin, hesabatları dərhal görün.", "🩺"],
          ].map(([h, t, d, e]) => (
            <Link key={h} href={h} className="group rounded-3xl border border-slate-200 bg-slate-50 p-8 transition hover:border-indigo-300 hover:bg-indigo-50">
              <div className="text-5xl">{e}</div>
              <h3 className="mt-4 text-xl font-bold text-slate-900">{t}</h3>
              <p className="mt-2 text-slate-600">{d}</p>
              <span className="mt-4 inline-block font-bold text-indigo-600 group-hover:translate-x-1">Keç →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Statistika */}
      <section className="bg-slate-900 py-16 text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 text-center lg:grid-cols-4">
          {[["8", "mərhələ — çaşdırıcısız, görmə, eşitmə və birləşik"], ["4", "performans göstəricisi: diqqət, zamanlama, dürtüsellik, hiperaktivlik"], ["6–8", "müxtəlif real həyat çaşdırıcısı"], ["15–18", "dəqiqəyə tam qiymətləndirmə"]].map(([n, t]) => (
            <div key={n}><div className="text-5xl font-black text-fuchsia-300">{n}</div><div className="mt-2 text-sm text-slate-300">{t}</div></div>
          ))}
        </div>
      </section>

      {/* Üstünlüklər */}
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-20 md:grid-cols-3">
        {[
          ["Sürətli və Etibarlı Nəticə", "Test bitən kimi hesabat avtomatik hazırlanır — gözləmə yoxdur."],
          ["Online Tətbiq", "Danışana test linki göndərin: istənilən kompüter və ya planşetdən, ayrıca səhifədə aparılır."],
          ["Obyektiv və Dəqiq", "Rəy və duyğu deyil, ölçülmüş cavab və reaksiya vaxtları əsasında yaş-cins normasına görə qiymətləndirmə."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200"><h3 className="text-lg font-bold text-indigo-700">{t}</h3><p className="mt-2 text-slate-600">{d}</p></div>
        ))}
      </section>

      {/* Rəylər */}
      <section className="bg-gradient-to-b from-indigo-50 to-white py-20">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-center text-3xl font-extrabold text-slate-900">Diaqnoz və Müalicə Yolunda Fokus Mütəxəssislərinin Rəyləri</h2>
          <p className="mt-2 text-center text-sm text-slate-500">Nümunə rəylər</p>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <figure key={i} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <div className="text-3xl text-fuchsia-400">“</div>
                <blockquote className="text-slate-700">{t}</blockquote>
                <figcaption className="mt-4 text-sm font-bold text-indigo-700">— Fokus tətbiqçisi</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Nəşrlər */}
      <section className="mx-auto max-w-7xl px-4 py-20">
        <h2 className="text-center text-3xl font-extrabold text-slate-900">Elmi Ədəbiyyat və Nəşrlər</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {PUBLICATIONS.map((p) => (
            <a key={p} target="_blank" rel="noreferrer" href={`https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(p)}`} className="block rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-lg">
              <div className="text-3xl">📄</div>
              <p className="mt-3 font-semibold text-slate-800">{p}</p>
              <span className="mt-3 inline-block text-sm font-bold text-indigo-600">PubMed-də bax ↗</span>
            </a>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-4">
        <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 p-10 text-center text-white shadow-xl">
          <h2 className="text-3xl font-extrabold">Fokus Mərkəzi Olun</h2>
          <p className="mx-auto mt-3 max-w-xl text-indigo-100">Danışanlarınızı obyektiv məlumatla qiymətləndirin, ailələrə qrafiklə izah edin.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/merkez-olun" className="rounded-xl bg-white px-6 py-3 font-bold text-indigo-700">Müraciət et</Link>
            <Link href="/giris" className="rounded-xl px-6 py-3 font-bold ring-2 ring-white/50 hover:bg-white/10">Panelə giriş</Link>
          </div>
        </div>
      </section>
    </>
  );
}
