import { analyze, INDEX_META, LEVELS, type IndexResult } from "@/lib/analysis";
import {
  buildDistractors,
  buildTrials,
  EVENT_LABELS,
  KIND_COLORS,
  STAGES,
  trialStarts,
  type StageResult,
  type Version,
} from "@/lib/cpt";
import { Logo } from "./Logo";
import { PrintButton } from "./PrintButton";

export type ReportData = {
  clientName: string;
  age: number;
  gender: string;
  version: Version;
  quick: boolean;
  date: Date | string | null;
  specialist?: string;
  organization?: string;
  stages: StageResult[];
};

const genderLabel = (g: string) => (g === "kisi" ? "Kişi" : "Qadın");

function LevelBadge({ level, big }: { level: number; big?: boolean }) {
  const l = LEVELS[level - 1];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold ${big ? "px-4 py-1.5 text-sm" : "px-2.5 py-0.5 text-xs"}`}
      style={{ background: l.bg, color: l.color }}
    >
      <span className="font-bold">{level}</span> {l.label}
    </span>
  );
}

function LevelScale({ level }: { level: number }) {
  return (
    <div className="flex gap-1">
      {LEVELS.map((l) => (
        <div key={l.level} className="flex-1">
          <div
            className="h-2.5 rounded-full"
            style={{ background: l.level === level ? l.color : "#e2e8f0", opacity: l.level === level ? 1 : 0.9 }}
          />
          <div className="mt-1 text-center text-[10px] text-slate-400">{l.level}</div>
        </div>
      ))}
    </div>
  );
}

function IndexCard({ idx }: { idx: IndexResult }) {
  const meta = INDEX_META[idx.key];
  const l = LEVELS[idx.level - 1];
  return (
    <div className="break-inside-avoid rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="text-lg font-bold text-slate-900">{meta.title}</h4>
          <p className="mt-0.5 text-xs text-slate-500">Norma: {idx.mean.toFixed(0)} ± {idx.sd.toFixed(0)}</p>
        </div>
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl font-extrabold text-white"
          style={{ background: l.color }}
        >
          {idx.level}
        </div>
      </div>
      <div className="mt-4 flex items-end gap-4">
        <div>
          <div className="text-3xl font-extrabold text-slate-900">{idx.score.toFixed(0)}<span className="text-base font-semibold text-slate-400">/100</span></div>
          <div className="text-xs text-slate-500">Ümumi bal</div>
        </div>
        <div className="text-sm text-slate-600">
          <div>Standart sapma: <b>{idx.z >= 0 ? "+" : ""}{idx.z.toFixed(2)}</b></div>
          <div>Persentil: <b>{idx.percentile}</b></div>
        </div>
      </div>
      <div className="mt-4"><LevelScale level={idx.level} /></div>
      <div className="mt-3 flex items-center gap-2"><LevelBadge level={idx.level} /><span className="text-xs text-slate-500">{l.text}</span></div>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">{idx.level >= 3 ? meta.bad : meta.good}</p>
    </div>
  );
}

function StageBars({ idx }: { idx: IndexResult }) {
  const W = 640, H = 240, L = 34, B = 46, T = 16, R = 8;
  const cw = (W - L - R) / 8;
  const y = (v: number) => T + (H - T - B) * (1 - v / 100);
  const meta = INDEX_META[idx.key];
  return (
    <div className="break-inside-avoid rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="font-bold text-slate-900">{meta.title} — mərhələlər üzrə</h4>
        <span className="text-xs text-slate-400">Yüksək bal = daha yaxşı nəticə</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={meta.title}>
        {[0, 25, 50, 75, 100].map((g) => (
          <g key={g}>
            <line x1={L} x2={W - R} y1={y(g)} y2={y(g)} stroke="#e2e8f0" strokeWidth="1" />
            <text x={L - 6} y={y(g) + 3} textAnchor="end" fontSize="9" fill="#94a3b8">{g}</text>
          </g>
        ))}
        {STAGES.map((st, i) => {
          const ps = idx.perStage[i];
          const x = L + i * cw;
          const bw = cw * 0.56;
          const bx = x + (cw - bw) / 2;
          return (
            <g key={st.no}>
              <rect x={x + 2} y={T} width={cw - 4} height={H - T - B} fill={KIND_COLORS[st.kind]} opacity="0.06" rx="6" />
              <rect x={bx} y={y(ps.score)} width={bw} height={Math.max(1, H - B - y(ps.score))} rx="5" fill={LEVELS[ps.level - 1].color} />
              <text x={x + cw / 2} y={y(ps.score) - 5} textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">{Math.round(ps.score)}</text>
              <text x={x + cw / 2} y={H - B + 14} textAnchor="middle" fontSize="9.5" fill="#475569">{st.label}</text>
              <rect x={bx} y={H - B + 22} width={bw} height="4" rx="2" fill={KIND_COLORS[st.kind]} />
            </g>
          );
        })}
        <line x1={L} x2={W - R} y1={y(idx.mean)} y2={y(idx.mean)} stroke="#4f46e5" strokeDasharray="5 4" strokeWidth="1.5" />
        <text x={W - R} y={y(idx.mean) - 4} textAnchor="end" fontSize="9" fill="#4f46e5">norma ortası</text>
      </svg>
    </div>
  );
}

function BehaviorChart({ stages, version, quick }: { stages: StageResult[]; version: Version; quick: boolean }) {
  const trials = buildTrials(version, quick ? 14 : undefined);
  const { starts, end } = trialStarts(trials);
  const X = (t: number) => (t / end) * 1000;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
        <span className="flex items-center gap-1"><i className="inline-block h-2.5 w-4 rounded-sm bg-emerald-300" /> Hədəf (🐶)</span>
        <span className="flex items-center gap-1"><i className="inline-block h-2.5 w-4 rounded-sm bg-slate-300" /> Hədəf olmayan</span>
        {Object.entries(EVENT_LABELS).map(([k, v]) => (
          <span key={k} className="flex items-center gap-1"><i className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: v.color }} /> {v.label}</span>
        ))}
      </div>
      <div className="space-y-2">
        {STAGES.map((def) => {
          const st = stages.find((s) => s.stage === def.no);
          const dist = buildDistractors(version, def, end);
          return (
            <div key={def.no} className="flex items-center gap-3">
              <div className="w-20 shrink-0 text-xs font-semibold text-slate-600">{def.label}</div>
              <svg viewBox="0 0 1000 52" className="h-12 w-full rounded-lg bg-slate-50" preserveAspectRatio="none">
                {dist.map((d, i) => (
                  <rect key={i} x={X(d.start)} y={d.track === 0 ? 1 : 5} width={X(Math.min(d.dur, end - d.start))} height="3" fill={KIND_COLORS[def.kind]} opacity="0.8" />
                ))}
                {trials.map((tr, i) => (
                  <rect key={i} x={X(starts[i])} y="12" width={Math.max(1.5, X(tr.dur))} height="16" fill={tr.target ? "#6ee7b7" : "#cbd5e1"} />
                ))}
                {st?.events.map((e, i) => (
                  <ellipse key={i} cx={X(e[0])} cy="40" rx="3.2" ry="4.5" fill={EVENT_LABELS[e[1]]?.color ?? "#000"} />
                ))}
              </svg>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex gap-4 text-xs text-slate-500">
        {(["visual", "auditory", "combined"] as const).map((k) => (
          <span key={k} className="flex items-center gap-1"><i className="inline-block h-1 w-5" style={{ background: KIND_COLORS[k] }} />{k === "visual" ? "Görmə çaşdırıcısı" : k === "auditory" ? "Eşitmə çaşdırıcısı" : "Birləşik çaşdırıcı"}</span>
        ))}
      </div>
    </div>
  );
}

export function ReportView({ data, demo }: { data: ReportData; demo?: boolean }) {
  const a = analyze({ version: data.version, age: data.age, gender: data.gender, stages: data.stages });
  const dateStr = data.date ? new Date(data.date).toLocaleDateString("az-AZ", { day: "2-digit", month: "long", year: "numeric" }) : "";
  const maxDrop = Math.max(a.distractorEffect.baseline, 1);
  return (
    <div className="mx-auto max-w-5xl space-y-8 p-4 sm:p-8">
      {/* Başlıq */}
      <header className="overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-violet-700 to-fuchsia-600 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Logo light />
            <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">Fokus Diqqət və Koqnitiv Qiymətləndirmə Hesabatı</h1>
            <p className="mt-1 text-sm text-indigo-100">
              {data.version === "usaq" ? "Uşaq versiyası (5–12 yaş)" : "Böyük versiyası (13–65 yaş)"} · 8 mərhələ{data.quick ? " · sürətli nümayiş" : ""}
            </p>
          </div>
          <div className="no-print flex gap-2"><PrintButton /></div>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-white/10 p-4 text-sm sm:grid-cols-4">
          <div><dt className="text-indigo-200">Ad, soyad</dt><dd className="font-semibold">{data.clientName}</dd></div>
          <div><dt className="text-indigo-200">Yaş / Cins</dt><dd className="font-semibold">{data.age} / {genderLabel(data.gender)}</dd></div>
          <div><dt className="text-indigo-200">Tarix</dt><dd className="font-semibold">{dateStr || "—"}</dd></div>
          <div><dt className="text-indigo-200">Mütəxəssis</dt><dd className="font-semibold">{data.specialist ?? "—"}{data.organization ? ` · ${data.organization}` : ""}</dd></div>
        </dl>
      </header>

      {demo && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Bu, nümayiş (demo) oyunun nəticəsidir və yadda saxlanılmır. Real qiymətləndirmələr üçün mütəxəssis panelindən danışan əlavə edin.
        </div>
      )}

      {/* Yekun */}
      <section className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5">
        <h2 className="text-lg font-bold text-indigo-900">Ümumi qiymətləndirmə</h2>
        <p className="mt-2 leading-relaxed text-indigo-950/80">{a.summary}</p>
      </section>

      {/* 4 göstərici */}
      <section>
        <h2 className="mb-1 text-xl font-bold text-slate-900">Koqnitiv hesabat</h2>
        <p className="mb-4 text-sm text-slate-500">Nəticələr yaş və cinsə uyğun norma ilə müqayisə olunur. Səviyyələr: 1 — yüksək, 2 — standart, 3 — aşağı, 4 — klinik əhəmiyyətli.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {a.indices.map((i) => <IndexCard key={i.key} idx={i} />)}
        </div>
      </section>

      {/* AI 3 nöqtə */}
      <section>
        <h2 className="mb-1 text-xl font-bold text-slate-900">Süni intellektlə əlavə olunan üç mühüm nöqtə</h2>
        <p className="mb-4 text-sm text-slate-500">Etibarlılıq: təlimat başa düşülüb? · İnamlılıq: nəticə manipulyasiya edilib? · Özgünlük: nəticə qeyri-adidir?</p>
        <div className="grid gap-4 sm:grid-cols-3">
          {a.checks.map((c) => (
            <div key={c.title} className={`break-inside-avoid rounded-2xl border p-5 ${c.ok ? "border-emerald-200 bg-emerald-50" : "border-amber-300 bg-amber-50"}`}>
              <div className="flex items-center gap-2">
                <span className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold text-white ${c.ok ? "bg-emerald-500" : "bg-amber-500"}`}>{c.ok ? "✓" : "!"}</span>
                <h4 className="font-bold text-slate-900">{c.title}</h4>
              </div>
              <div className={`mt-2 text-sm font-semibold ${c.ok ? "text-emerald-700" : "text-amber-700"}`}>{c.label}</div>
              <p className="mt-1 text-sm text-slate-600">{c.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 360 */}
      <section>
        <h2 className="mb-4 text-xl font-bold text-slate-900">Fokus 360 — əlavə profil</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {a.extra.map((e) => {
            const l = LEVELS[e.level - 1];
            return (
              <div key={e.key} className="break-inside-avoid rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between"><h4 className="font-bold text-slate-900">{e.title}</h4><LevelBadge level={e.level} /></div>
                <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${Math.round(e.score)}%`, background: l.color }} /></div>
                <div className="mt-1 text-right text-sm font-bold text-slate-700">{Math.round(e.score)}/100</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{e.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Çaşdırıcı təsiri */}
      <section className="break-inside-avoid rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-1 text-xl font-bold text-slate-900">Çaşdırıcıların diqqətə təsiri</h2>
        <p className="mb-4 text-sm text-slate-500">Çaşdırıcı növünə görə orta diqqət balı (hədəflərə düzgün cavab faizi).</p>
        <div className="space-y-3">
          {([
            ["Çaşdırıcısız (Baza 1 + 2)", a.distractorEffect.baseline, KIND_COLORS.none],
            ["Görmə çaşdırıcıları", a.distractorEffect.visual, KIND_COLORS.visual],
            ["Eşitmə çaşdırıcıları", a.distractorEffect.auditory, KIND_COLORS.auditory],
            ["Birləşik çaşdırıcılar", a.distractorEffect.combined, KIND_COLORS.combined],
          ] as [string, number, string][]).map(([label, v, c]) => (
            <div key={label} className="flex items-center gap-3 text-sm">
              <div className="w-44 shrink-0 text-slate-600">{label}</div>
              <div className="h-4 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${Math.min(100, (v / Math.max(maxDrop, 100)) * 100)}%`, background: c }} /></div>
              <div className="w-12 text-right font-bold text-slate-700">{Math.round(v)}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Mərhələlər üzrə qrafiklər */}
      <section>
        <h2 className="mb-1 text-xl font-bold text-slate-900">Mərhələlər üzrə nəticələr</h2>
        <p className="mb-4 text-sm text-slate-500">Mərhələlər: Baza 1 → Görmə 1–2 → Eşitmə 1–2 → Birləşik 1–2 → Baza 2. Rəng səviyyəni göstərir (yaşıl — yüksək, sarı-yaşıl — standart, narıncı — aşağı, qırmızı — klinik).</p>
        <div className="grid gap-4 lg:grid-cols-2">
          {a.indices.map((i) => <StageBars key={i.key} idx={i} />)}
        </div>
      </section>

      {/* Davranış qrafiki */}
      <section>
        <h2 className="mb-1 text-xl font-bold text-slate-900">Davranış qrafiki</h2>
        <p className="mb-4 text-sm text-slate-500">Test boyunca hər mərhələdə stimulların, çaşdırıcıların və iştirakçının hər bir basmasının zaman xətti.</p>
        <BehaviorChart stages={data.stages} version={data.version} quick={data.quick} />
      </section>

      {/* Cədvəl */}
      <section className="break-inside-avoid">
        <h2 className="mb-4 text-xl font-bold text-slate-900">Detallı rəqəmlər</h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Mərhələ</th><th className="px-3 py-3">Çaşdırıcı</th><th className="px-3 py-3 text-right">Hədəf</th>
                <th className="px-3 py-3 text-right">Düzgün</th><th className="px-3 py-3 text-right">Vaxtında</th><th className="px-3 py-3 text-right">Buraxılmış</th>
                <th className="px-3 py-3 text-right">İmpulsiv</th><th className="px-3 py-3 text-right">Artıq basma</th><th className="px-3 py-3 text-right">Orta RV (ms)</th>
              </tr>
            </thead>
            <tbody>
              {STAGES.map((def) => {
                const s = data.stages.find((x) => x.stage === def.no);
                return (
                  <tr key={def.no} className="border-t border-slate-100">
                    <td className="px-4 py-2.5 font-semibold text-slate-800">{def.no}. {def.label}</td>
                    <td className="px-3 py-2.5"><span className="inline-flex items-center gap-1.5 text-slate-600"><i className="inline-block h-2 w-2 rounded-full" style={{ background: KIND_COLORS[def.kind] }} />{def.desc}</span></td>
                    <td className="px-3 py-2.5 text-right">{s?.targets ?? 0}</td>
                    <td className="px-3 py-2.5 text-right">{s?.correct ?? 0}</td>
                    <td className="px-3 py-2.5 text-right">{s?.onTime ?? 0}</td>
                    <td className="px-3 py-2.5 text-right">{s?.omissions ?? 0}</td>
                    <td className="px-3 py-2.5 text-right">{s?.impulsive ?? 0}</td>
                    <td className="px-3 py-2.5 text-right">{s?.hyper ?? 0}</td>
                    <td className="px-3 py-2.5 text-right">{s?.rtMean || "—"}</td>
                  </tr>
                );
              })}
              <tr className="border-t-2 border-slate-200 bg-slate-50 font-bold">
                <td className="px-4 py-3" colSpan={2}>Cəmi</td>
                <td className="px-3 py-3 text-right">{a.totals.targets}</td><td className="px-3 py-3 text-right">{a.totals.correct}</td>
                <td className="px-3 py-3 text-right">{a.totals.onTime}</td><td className="px-3 py-3 text-right">{a.totals.omissions}</td>
                <td className="px-3 py-3 text-right">{a.totals.impulsive}</td><td className="px-3 py-3 text-right">{a.totals.hyper}</td>
                <td className="px-3 py-3 text-right">{a.totals.rtMean || "—"}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-slate-500">RV — reaksiya vaxtı (stimul ekrana çıxandan basmağa qədər, vaxtında düzgün cavablar üzrə). Orta sapma: {a.totals.rtSd || "—"} ms.</p>
      </section>

      <footer className="rounded-2xl bg-slate-100 p-4 text-xs leading-relaxed text-slate-500">
        Fokus — diqqət, zamanlama, dürtüsellik və hiperaktivlik performansını ölçən, mütəxəssis tərəfindən tətbiq olunan onlayn qiymətləndirmədir. Hesabat tək başına diaqnoz qoymur; DEHB üzrə klinik qərar yalnız mütəxəssisin müsahibə, müşahidə və digər testlərlə birlikdə verdiyi qiymətləndirmə əsasında verilir. Norma cədvəlləri nümayiş məqsədli təxmini dəyərlərdir.
      </footer>
    </div>
  );
}
