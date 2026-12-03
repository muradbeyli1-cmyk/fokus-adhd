import { buildTrials, trialStarts, STAGES, type StageResult, type Version } from "./cpt";

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Profile = {
  pCorrect: number; // bazada hədəfə cavab ehtimalı
  distractorDrop: number; // çaşdırıcıda enmə
  pOnTime: number; // düzgün cavabın vaxtında olması
  rt: number;
  rtSd: number;
  pImp: number;
  pHyper: number;
};

export const PROFILES: Record<string, Profile> = {
  normal: { pCorrect: 0.97, distractorDrop: 0.02, pOnTime: 0.9, rt: 520, rtSd: 120, pImp: 0.03, pHyper: 0.015 },
  dehb: { pCorrect: 0.85, distractorDrop: 0.12, pOnTime: 0.7, rt: 680, rtSd: 260, pImp: 0.22, pHyper: 0.1 },
};

/** Real testin yaratdığı formatda sintetik nəticə (nümayiş verilənləri üçün). */
export function simulateStages(version: Version, profile: Profile, seed: number): StageResult[] {
  const rnd = rng(seed);
  const trials = buildTrials(version);
  const { starts } = trialStarts(trials);
  return STAGES.map((def) => {
    const pc = Math.max(0.05, profile.pCorrect - (def.kind === "none" ? 0 : profile.distractorDrop * (def.load === 2 ? 1.4 : 1)));
    const res: StageResult = {
      stage: def.no, targets: 0, nonTargets: 0, correct: 0, onTime: 0, late: 0,
      omissions: 0, impulsive: 0, hyper: 0, rtMean: 0, rtSd: 0, presses: 0, events: [],
    };
    const rts: number[] = [];
    trials.forEach((tr, i) => {
      const s = starts[i];
      if (tr.target) {
        res.targets++;
        if (rnd() < pc) {
          const onTime = rnd() < profile.pOnTime;
          let rt = Math.max(180, profile.rt + (rnd() + rnd() + rnd() - 1.5) * 2 * profile.rtSd);
          if (onTime) rt = Math.min(rt, tr.dur - 40);
          else rt = tr.dur + 60 + rnd() * (tr.dur - 120);
          res.correct++;
          res.presses++;
          if (onTime) {
            res.onTime++;
            rts.push(rt);
            res.events.push([Math.round(s + rt), 1, i]);
          } else {
            res.late++;
            res.events.push([Math.round(s + rt), 2, i]);
          }
          if (rnd() < profile.pHyper) {
            res.hyper++;
            res.presses++;
            res.events.push([Math.round(s + rt + 150 + rnd() * 200), 4, i]);
          }
        } else res.omissions++;
      } else {
        res.nonTargets++;
        if (rnd() < profile.pImp) {
          res.impulsive++;
          res.presses++;
          res.events.push([Math.round(s + 200 + rnd() * (tr.dur - 250)), 3, i]);
        } else if (rnd() < profile.pHyper) {
          res.hyper++;
          res.presses++;
          res.events.push([Math.round(s + tr.dur + rnd() * tr.dur * 0.9), 5, i]);
        }
      }
    });
    if (rts.length) {
      res.rtMean = Math.round(rts.reduce((a, b) => a + b, 0) / rts.length);
      res.rtSd = Math.round(Math.sqrt(rts.reduce((a, b) => a + (b - res.rtMean) ** 2, 0) / rts.length));
    }
    res.events.sort((a, b) => a[0] - b[0]);
    return res;
  });
}
