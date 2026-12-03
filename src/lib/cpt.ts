// Fokus CPT (Continuous Performance Test) — ortaq konfiqurasiya və cədvəllər
// Həm server, həm də brauzer tərəfindən istifadə olunur.

export type Version = "usaq" | "boyuk";
export type DistractorKind = "none" | "visual" | "auditory" | "combined";

export type StageDef = {
  no: number;
  label: string;
  kind: DistractorKind;
  load: 0 | 1 | 2;
  desc: string;
};

export const STAGES: StageDef[] = [
  { no: 1, label: "Baza 1", kind: "none", load: 0, desc: "Çaşdırıcısız" },
  { no: 2, label: "Görmə 1", kind: "visual", load: 1, desc: "Görmə çaşdırıcısı (1 ədəd)" },
  { no: 3, label: "Görmə 2", kind: "visual", load: 2, desc: "Görmə çaşdırıcısı (2 ədəd)" },
  { no: 4, label: "Eşitmə 1", kind: "auditory", load: 1, desc: "Eşitmə çaşdırıcısı (1 ədəd)" },
  { no: 5, label: "Eşitmə 2", kind: "auditory", load: 2, desc: "Eşitmə çaşdırıcısı (2 ədəd)" },
  { no: 6, label: "Birləşik 1", kind: "combined", load: 1, desc: "Görmə + eşitmə (1 ədəd)" },
  { no: 7, label: "Birləşik 2", kind: "combined", load: 2, desc: "Görmə + eşitmə (2 ədəd)" },
  { no: 8, label: "Baza 2", kind: "none", load: 0, desc: "Çaşdırıcısız" },
];

export const KIND_COLORS: Record<DistractorKind, string> = {
  none: "#94a3b8",
  visual: "#3b82f6",
  auditory: "#f59e0b",
  combined: "#8b5cf6",
};

export const TARGET = "🐶";
export const NON_TARGETS = ["🐱", "🐰", "🦊", "🐼", "🐸", "🐵"];

export type Trial = { target: boolean; symbol: string; dur: number };

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: T[], rnd: () => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function trialCount(version: Version) {
  return version === "usaq" ? 53 : 59;
}

/** Bütün mərhələlərdə eyni olan stimul ardıcıllığı. */
export function buildTrials(version: Version, limit?: number): Trial[] {
  const rnd = mulberry32(version === "usaq" ? 1234 : 4321);
  const child = version === "usaq";
  const targets = child ? 33 : 34;
  const non = child ? 20 : 25;
  const total = targets + non;
  const durs: number[] = [];
  const nHalf = child ? 4 : 6;
  const nLong = child ? 3 : 4;
  const longMs = child ? 3000 : 4000;
  for (let i = 0; i < nHalf; i++) durs.push(500);
  for (let i = 0; i < nLong; i++) durs.push(longMs);
  while (durs.length < total) durs.push(1000);
  const shuffledDurs = shuffle(durs, rnd);
  // Hədəf/qeyri-hədəf ardıcıllığı: ardıcıl 4-dən çox eyni olmasın
  let kinds: boolean[] = [];
  for (let attempt = 0; attempt < 50; attempt++) {
    const base: boolean[] = [
      ...Array(targets).fill(true),
      ...Array(non).fill(false),
    ];
    kinds = shuffle(base, rnd);
    let run = 1;
    let ok = true;
    for (let i = 1; i < kinds.length; i++) {
      run = kinds[i] === kinds[i - 1] ? run + 1 : 1;
      if (run > 4) {
        ok = false;
        break;
      }
    }
    if (ok) break;
  }
  const trials: Trial[] = kinds.map((target, i) => ({
    target,
    symbol: target ? TARGET : NON_TARGETS[Math.floor(rnd() * NON_TARGETS.length)],
    dur: shuffledDurs[i],
  }));
  return limit ? trials.slice(0, limit) : trials;
}

export const LEAD_IN_MS = 1500;

export function trialStarts(trials: Trial[]) {
  const starts: number[] = [];
  let t = LEAD_IN_MS;
  for (const tr of trials) {
    starts.push(t);
    t += tr.dur * 2;
  }
  return { starts, end: t };
}

export type Distractor = {
  id: string;
  emoji: string;
  name: string;
  dur: number;
};

const CHILD_DISTRACTORS: Distractor[] = [
  { id: "gong", emoji: "🔔", name: "Qonq", dur: 6800 },
  { id: "bowling", emoji: "🎳", name: "Bouling topu", dur: 3500 },
  { id: "birds", emoji: "🐦", name: "Quşlar", dur: 9250 },
  { id: "warrior", emoji: "🥷", name: "Döyüşçü", dur: 14800 },
  { id: "saber", emoji: "⚔️", name: "Qılınc", dur: 6800 },
  { id: "plane", emoji: "✈️", name: "Təyyarə", dur: 8600 },
];

const ADULT_EXTRA: Distractor[] = [
  { id: "dog", emoji: "🐕", name: "İt hürüşü", dur: 4500 },
  { id: "car", emoji: "🚗", name: "Avtomobil siqnalı", dur: 5200 },
];

export function distractorSet(version: Version): Distractor[] {
  return version === "usaq" ? CHILD_DISTRACTORS : [...CHILD_DISTRACTORS, ...ADULT_EXTRA];
}

export type PlacedDistractor = Distractor & {
  start: number;
  pos: "up" | "down" | "left" | "right";
  visual: boolean;
  audio: boolean;
  track: number;
};

/** Mərhələ üçün sabit çaşdırıcı cədvəli. */
export function buildDistractors(
  version: Version,
  stage: StageDef,
  endMs: number
): PlacedDistractor[] {
  if (stage.kind === "none") return [];
  const set = distractorSet(version);
  const out: PlacedDistractor[] = [];
  const posA: PlacedDistractor["pos"][] = ["left", "right", "up", "down"];
  const posB: PlacedDistractor["pos"][] = ["right", "left", "down", "up"];
  const tracks = stage.load === 2 ? 2 : 1;
  for (let tr = 0; tr < tracks; tr++) {
    let t = tr === 0 ? 3000 : 5500;
    let i = tr === 0 ? stage.no % set.length : (stage.no + 3) % set.length;
    let k = 0;
    while (t < endMs - 1500) {
      const d = set[i % set.length];
      out.push({
        ...d,
        start: t,
        pos: (tr === 0 ? posA : posB)[k % 4],
        visual: stage.kind === "visual" || stage.kind === "combined",
        audio: stage.kind === "auditory" || stage.kind === "combined",
        track: tr,
      });
      t += d.dur + 500;
      i += tr === 0 ? 1 : 2;
      k++;
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

export type StageResult = {
  stage: number;
  targets: number;
  nonTargets: number;
  correct: number;
  onTime: number;
  late: number;
  omissions: number;
  impulsive: number;
  hyper: number;
  rtMean: number;
  rtSd: number;
  presses: number;
  /** [t_ms, kod, trial] — kod: 1 vaxtında düz, 2 gec düz, 3 impulsiv, 4 çoxlu basma, 5 boşluqda basma, 6 digər düymə */
  events: [number, number, number][];
};

export const EVENT_LABELS: Record<number, { label: string; color: string }> = {
  1: { label: "Vaxtında düzgün cavab", color: "#16a34a" },
  2: { label: "Gec düzgün cavab", color: "#84cc16" },
  3: { label: "İmpulsiv cavab", color: "#dc2626" },
  4: { label: "Təkrar basma", color: "#f97316" },
  5: { label: "Boşluqda / lazımsız basma", color: "#eab308" },
  6: { label: "Digər düymə", color: "#a855f7" },
};

export function ageFromBirthDate(birthDate: string, ref = new Date()): number {
  const b = new Date(birthDate + "T00:00:00");
  let age = ref.getFullYear() - b.getFullYear();
  const m = ref.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && ref.getDate() < b.getDate())) age--;
  return age;
}

export function versionForAge(age: number): Version {
  return age <= 12 ? "usaq" : "boyuk";
}
