import { STAGES, type StageResult, type Version } from "./cpt";

export type IndexKey = "attention" | "timing" | "impulsivity" | "hyperactivity";

export const INDEX_META: Record<
  IndexKey,
  { title: string; short: string; desc: string; good: string; bad: string }
> = {
  attention: {
    title: "Diqqət",
    short: "Diqqət",
    desc: "Hədəf stimula düzgün cavabların sayı (stimul ekranda olarkən və ya sonrakı boşluq müddətində). Fasiləsiz diqqəti ölçür.",
    good: "Hədəf stimulların böyük əksəriyyətinə düzgün cavab verilib, buraxılmış cavab az olub.",
    bad: "Hədəf stimullara cavab buraxılması (omission) normadan çoxdur; diqqətin davamlılığı zəifdir.",
  },
  timing: {
    title: "Zamanlama",
    short: "Zamanlama",
    desc: "Hədəf stimul hələ ekrandayarkən verilən düzgün cavablar. Reaksiyanın vaxtında verilməsi bacarığını göstərir.",
    good: "Cavablar əsasən stimul ekrandayarkən, düzgün vaxtda verilib.",
    bad: "Düzgün cavablar gec verilib (boşluq müddətində) və ya vaxtında cavab az olub; emal sürəti və zamanlama zəifdir.",
  },
  impulsivity: {
    title: "Dürtüsellik (İmpulsivlik)",
    short: "Dürtüsellik",
    desc: "Hədəf olmayan stimul ekrandayarkən verilən cavabların sayı (komisyon xətaları).",
    good: "Hədəf olmayan stimullara cavab nəzarətdə saxlanılıb.",
    bad: "Hədəf olmayan stimullara tez-tez cavab verilib; inhibisiya (özünü saxlama) zəifdir.",
  },
  hyperactivity: {
    title: "Hiperaktivlik",
    short: "Hiperaktivlik",
    desc: "İmpulsiv sayılmayan bütün artıq cavablar: təkrar basmalar, boşluq müddətində basmalar, digər düymələrə basmalar.",
    good: "Artıq motor cavablar az olub; hərəkət nəzarəti yaxşıdır.",
    bad: "Təkrar və lazımsız basmalar çoxdur; motor aktivlik səviyyəsi yüksəkdir.",
  },
};

export const INDEX_KEYS: IndexKey[] = ["attention", "timing", "impulsivity", "hyperactivity"];

export const LEVELS = [
  { level: 1, label: "Yüksək", color: "#16a34a", bg: "#dcfce7", text: "Norma üzərində" },
  { level: 2, label: "Standart", color: "#65a30d", bg: "#ecfccb", text: "Norma daxilində" },
  { level: 3, label: "Aşağı", color: "#d97706", bg: "#fef3c7", text: "Normanın aşağı həddi" },
  { level: 4, label: "Klinik əhəmiyyətli", color: "#dc2626", bg: "#fee2e2", text: "Normadan kənar" },
];

// Yaş qrupları üzrə norma cədvəli (mərhələlər üzrə orta bal, 0–100). Nümayiş məqsədli təxmini dəyərlər.
type Norm = { mean: number; sd: number };
type NormRow = Record<IndexKey, Norm>;
const NORMS: { min: number; max: number; row: NormRow }[] = [
  { min: 0, max: 6, row: { attention: { mean: 74, sd: 14 }, timing: { mean: 52, sd: 14 }, impulsivity: { mean: 78, sd: 12 }, hyperactivity: { mean: 76, sd: 14 } } },
  { min: 7, max: 8, row: { attention: { mean: 82, sd: 11 }, timing: { mean: 62, sd: 13 }, impulsivity: { mean: 84, sd: 10 }, hyperactivity: { mean: 84, sd: 12 } } },
  { min: 9, max: 10, row: { attention: { mean: 88, sd: 9 }, timing: { mean: 70, sd: 12 }, impulsivity: { mean: 88, sd: 8 }, hyperactivity: { mean: 88, sd: 10 } } },
  { min: 11, max: 12, row: { attention: { mean: 91, sd: 7 }, timing: { mean: 76, sd: 11 }, impulsivity: { mean: 91, sd: 7 }, hyperactivity: { mean: 91, sd: 8 } } },
  { min: 13, max: 17, row: { attention: { mean: 93, sd: 6 }, timing: { mean: 80, sd: 10 }, impulsivity: { mean: 92, sd: 7 }, hyperactivity: { mean: 93, sd: 7 } } },
  { min: 18, max: 30, row: { attention: { mean: 95, sd: 5 }, timing: { mean: 83, sd: 9 }, impulsivity: { mean: 93, sd: 6 }, hyperactivity: { mean: 95, sd: 6 } } },
  { min: 31, max: 200, row: { attention: { mean: 94, sd: 5 }, timing: { mean: 80, sd: 10 }, impulsivity: { mean: 94, sd: 6 }, hyperactivity: { mean: 96, sd: 5 } } },
];

export function getNorms(age: number, gender: string): NormRow {
  const found = NORMS.find((n) => age >= n.min && age <= n.max) ?? NORMS[NORMS.length - 1];
  const adj = gender === "kisi" ? { attention: -1, timing: -1, impulsivity: -2, hyperactivity: -2 } : { attention: 0.5, timing: 0.5, impulsivity: 1, hyperactivity: 1 };
  const out = {} as NormRow;
  for (const k of INDEX_KEYS) {
    out[k] = { mean: Math.min(99, found.row[k].mean + adj[k]), sd: found.row[k].sd };
  }
  return out;
}

export function normalCdf(z: number) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

export function levelFromZ(z: number) {
  if (z >= 0) return 1;
  if (z >= -1) return 2;
  if (z >= -1.65) return 3;
  return 4;
}

export function levelFromScore360(s: number) {
  if (s >= 80) return 1;
  if (s >= 65) return 2;
  if (s >= 50) return 3;
  return 4;
}

const clamp = (n: number, a = 0, b = 100) => Math.max(a, Math.min(b, n));
const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

export type StageScores = Record<IndexKey, number>;

export function stageScores(s: StageResult): StageScores {
  const trials = s.targets + s.nonTargets;
  return {
    attention: s.targets ? (s.correct / s.targets) * 100 : 0,
    timing: s.targets ? (s.onTime / s.targets) * 100 : 0,
    impulsivity: s.nonTargets ? clamp(100 - (s.impulsive / s.nonTargets) * 100) : 100,
    hyperactivity: clamp(100 - (s.hyper / Math.max(1, trials)) * 400),
  };
}

export type IndexResult = {
  key: IndexKey;
  score: number;
  mean: number;
  sd: number;
  z: number;
  percentile: number;
  level: number;
  perStage: { stage: number; score: number; level: number }[];
};

export type Check = { ok: boolean; title: string; label: string; text: string };

export type Analysis = {
  age: number;
  gender: string;
  version: Version;
  indices: IndexResult[];
  checks: Check[];
  extra: { key: string; title: string; desc: string; score: number; level: number }[];
  totals: {
    targets: number;
    nonTargets: number;
    correct: number;
    onTime: number;
    omissions: number;
    impulsive: number;
    hyper: number;
    rtMean: number;
    rtSd: number;
  };
  distractorEffect: { baseline: number; visual: number; auditory: number; combined: number };
  summary: string;
  concernCount: number;
};

export function analyze(input: {
  version: Version;
  age: number;
  gender: string;
  stages: StageResult[];
}): Analysis {
  const { version, age, gender } = input;
  const stages = STAGES.map(
    (def) =>
      input.stages.find((s) => s.stage === def.no) ??
      ({
        stage: def.no, targets: 0, nonTargets: 0, correct: 0, onTime: 0, late: 0,
        omissions: 0, impulsive: 0, hyper: 0, rtMean: 0, rtSd: 0, presses: 0, events: [],
      } as StageResult)
  );
  const norms = getNorms(age, gender);
  const scores = stages.map(stageScores);

  const indices: IndexResult[] = INDEX_KEYS.map((key) => {
    const score = avg(scores.map((s) => s[key]));
    const { mean, sd } = norms[key];
    const z = (score - mean) / sd;
    return {
      key,
      score,
      mean,
      sd,
      z,
      percentile: Math.round(normalCdf(z) * 100),
      level: levelFromZ(z),
      perStage: stages.map((st, i) => {
        const sz = (scores[i][key] - mean) / (sd * 1.4);
        return { stage: st.stage, score: scores[i][key], level: levelFromZ(sz) };
      }),
    };
  });

  const sum = (f: (s: StageResult) => number) => stages.reduce((a, s) => a + f(s), 0);
  const rtStages = stages.filter((s) => s.rtMean > 0);
  const totals = {
    targets: sum((s) => s.targets),
    nonTargets: sum((s) => s.nonTargets),
    correct: sum((s) => s.correct),
    onTime: sum((s) => s.onTime),
    omissions: sum((s) => s.omissions),
    impulsive: sum((s) => s.impulsive),
    hyper: sum((s) => s.hyper),
    rtMean: Math.round(avg(rtStages.map((s) => s.rtMean))),
    rtSd: Math.round(avg(rtStages.map((s) => s.rtSd))),
  };

  const attOf = (nos: number[]) => avg(nos.map((n) => scores[n - 1].attention));
  const distractorEffect = {
    baseline: attOf([1, 8]),
    visual: attOf([2, 3]),
    auditory: attOf([4, 5]),
    combined: attOf([6, 7]),
  };

  // 360 göstəriciləri
  const selective = avg(
    [2, 3, 4, 5, 6, 7].map((n) => scores[n - 1].attention * 0.5 + scores[n - 1].impulsivity * 0.5)
  );
  const cvs = rtStages.map((s) => s.rtSd / s.rtMean);
  const focus = rtStages.length ? clamp(100 - avg(cvs) * 160) : 0;
  const early = avg([1, 2, 3, 4].map((n) => scores[n - 1].attention));
  const late = avg([5, 6, 7, 8].map((n) => scores[n - 1].attention));
  const persistence = clamp(avg(scores.map((s) => s.attention)) - Math.max(0, early - late) * 2);
  const extra = [
    { key: "selective", title: "Seçici diqqət", desc: "Çaşdırıcılar altında (2–7-ci mərhələ) hədəfi seçib lazımsız stimullara cavab verməmək bacarığı.", score: selective },
    { key: "focus", title: "Fokuslanma", desc: "Reaksiya vaxtlarının sabitliyi — diqqətin tapşırıq üzərində sabit saxlanması.", score: focus },
    { key: "persistence", title: "Tapşırıq davamlılığı", desc: "Test boyunca (xüsusilə son mərhələlərdə) performansın qorunması.", score: persistence },
  ].map((e) => ({ ...e, level: levelFromScore360(e.score) }));

  // Süni intellekt əlavə göstəriciləri: etibarlılıq, inamlılıq, özgünlük
  const totalTrials = totals.targets + totals.nonTargets;
  const totalPresses = sum((s) => s.presses);
  const attentionAll = totals.targets ? (totals.correct / totals.targets) * 100 : 0;
  const allRts: number[] = [];
  for (const s of stages) for (const e of s.events) if (e[1] === 1 || e[1] === 2) allRts.push(e[0]);
  const validOk = attentionAll >= 15 && totalPresses >= 5;
  const spam = totalTrials > 0 && totalPresses / totalTrials > 1.4;
  const flatRt = rtStages.length > 0 && avg(rtStages.map((s) => s.rtSd)) < 15 && totals.correct > 20;
  const anticipation = rtStages.length > 0 && avg(rtStages.map((s) => s.rtMean)) < 150;
  const reliableOk = !(spam || flatRt || anticipation);
  const extreme = indices.some((i) => i.z < -4);
  const odd = indices[0].z > 0 && indices[1].z < -3;
  const originalOk = !(extreme || odd);
  const checks: Check[] = [
    {
      ok: validOk,
      title: "Etibarlılıq (Validity)",
      label: validOk ? "Təsdiqləndi" : "Diqqət",
      text: validOk
        ? "Test iştirakçısı təlimatı başa düşüb və tapşırığı yerinə yetirib."
        : "Cavab sayı çox azdır; iştirakçı təlimatı başa düşməyə bilər. Testin təkrarı tövsiyə olunur.",
    },
    {
      ok: reliableOk,
      title: "Inamlılıq (Reliability)",
      label: reliableOk ? "Təsdiqləndi" : "Diqqət",
      text: reliableOk
        ? "Cavab nümunəsində testi manipulyasiya etmək əlaməti aşkar edilməyib."
        : "Cavab nümunəsi qeyri-təbii görünür (həddən artıq basma, eyni reaksiya vaxtı və ya qabaqlama). Test nəticəsi ehtiyatla qiymətləndirilməlidir.",
    },
    {
      ok: originalOk,
      title: "Özgünlük (Originality)",
      label: originalOk ? "Tipik" : "Qeyri-adi",
      text: originalOk
        ? "Qiymətləndirmə nəticəsi tipik profil çərçivəsindədir."
        : "Nəticə profili qeyri-adidir. Klinik müşahidə ilə birgə yoxlanılmalıdır.",
    },
  ];

  const concernCount = indices.filter((i) => i.level >= 3).length;
  const severe = indices.filter((i) => i.level === 4).map((i) => INDEX_META[i.key].short.toLowerCase());
  const weak = indices.filter((i) => i.level === 3).map((i) => INDEX_META[i.key].short.toLowerCase());
  let summary: string;
  if (!validOk) {
    summary = "Cavab sayı çox az olduğu üçün nəticə etibarlı sayıla bilməz. Testin yenidən aparılması məsləhətdir.";
  } else if (concernCount === 0) {
    summary = "Bütün göstəricilər yaş və cinsə uyğun norma daxilindədir. Diqqət, zamanlama, özünü saxlama və motor nəzarəti baxımından əhəmiyyətli çətinlik aşkar edilməyib.";
  } else {
    const parts: string[] = [];
    if (severe.length) parts.push(`${severe.join(", ")} göstəricisi(ləri) normadan əhəmiyyətli dərəcədə kənardadır (4-cü səviyyə)`);
    if (weak.length) parts.push(`${weak.join(", ")} göstəricisi(ləri) normanın aşağı həddindədir (3-cü səviyyə)`);
    summary = `${parts.join("; ")}. Nəticələr mütəxəssisin klinik müşahidəsi və müsahibə məlumatları ilə birlikdə qiymətləndirilməlidir.`;
  }
  const dropVisual = distractorEffect.baseline - distractorEffect.visual;
  const dropAud = distractorEffect.baseline - distractorEffect.auditory;
  const dropComb = distractorEffect.baseline - distractorEffect.combined;
  const worst = Math.max(dropVisual, dropAud, dropComb);
  if (validOk && worst >= 8) {
    const name = worst === dropComb ? "birləşik (görmə + eşitmə)" : worst === dropVisual ? "görmə" : "eşitmə";
    summary += ` Diqqət ən çox ${name} çaşdırıcılar zamanı pozulub (bazaya nisbətən ${Math.round(worst)} bal enmə).`;
  }

  return { age, gender, version, indices, checks, extra, totals, distractorEffect, summary, concernCount };
}
