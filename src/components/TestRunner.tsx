"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  buildDistractors,
  buildTrials,
  KIND_COLORS,
  NON_TARGETS,
  STAGES,
  TARGET,
  trialStarts,
  type PlacedDistractor,
  type StageResult,
  type Trial,
  type Version,
} from "@/lib/cpt";
import { beep, playDistractorSound } from "@/lib/sounds";

type Props = {
  version: Version;
  quick?: boolean;
  participant?: string;
  token?: string;
  onComplete?: (stages: StageResult[]) => void;
  onExit?: () => void;
};

type Engine = {
  idx: number;
  trials: Trial[];
  starts: number[];
  end: number;
  dist: PlacedDistractor[];
  t0: number;
  ptr: number;
  resp: number[];
  res: StageResult;
  rts: number[];
  played: Set<number>;
  masters: GainNode[];
  raf: number;
  lastSym: string | null;
  lastKey: string;
  lastProg: number;
  ended: boolean;
};

type Phase = "intro" | "countdown" | "running" | "break" | "saving" | "done" | "error";

const QUICK_TRIALS = 14;

const POS_CLASS: Record<PlacedDistractor["pos"], string> = {
  left: "left-[4%] top-1/2 -translate-y-1/2",
  right: "right-[4%] top-1/2 -translate-y-1/2",
  up: "top-[12%] left-1/2 -translate-x-1/2",
  down: "bottom-[6%] left-1/2 -translate-x-1/2",
};

export function TestRunner({ version, quick, participant, token, onComplete, onExit }: Props) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [stageIdx, setStageIdx] = useState(0);
  const [count, setCount] = useState(3);
  const [shown, setShown] = useState<string | null>(null);
  const [active, setActive] = useState<PlacedDistractor[]>([]);
  const [progress, setProgress] = useState(0);
  const [errMsg, setErrMsg] = useState("");
  const engine = useRef<Engine | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const results = useRef<StageResult[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);

  const ensureAudio = useCallback(() => {
    if (!audio.current) {
      try {
        const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audio.current = new Ctor();
      } catch {
        audio.current = null;
      }
    }
    audio.current?.resume();
    return audio.current;
  }, []);

  const advance = (e: Engine, el: number) => {
    while (e.ptr + 1 < e.trials.length && el >= e.starts[e.ptr + 1]) e.ptr++;
  };

  const finishStage = useCallback(() => {
    const e = engine.current;
    if (!e || e.ended) return;
    e.ended = true;
    cancelAnimationFrame(e.raf);
    e.masters.forEach((m) => {
      try {
        m.disconnect();
      } catch {}
    });
    const r = e.res;
    r.omissions = r.targets - r.correct;
    if (e.rts.length) {
      r.rtMean = Math.round(e.rts.reduce((a, b) => a + b, 0) / e.rts.length);
      r.rtSd = Math.round(Math.sqrt(e.rts.reduce((a, b) => a + (b - r.rtMean) ** 2, 0) / e.rts.length));
    }
    results.current.push(r);
    engine.current = null;
    setShown(null);
    setActive([]);
    if (e.idx < STAGES.length - 1) {
      setPhase("break");
    } else {
      const all = results.current.slice();
      onComplete?.(all);
      if (token) void submit(all);
      else setPhase("done");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, onComplete]);

  const submit = async (all: StageResult[]) => {
    setPhase("saving");
    try {
      const res = await fetch(`/api/test/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stages: all, quick: !!quick }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Xəta baş verdi");
      setPhase("done");
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : "Nəticələr göndərilə bilmədi");
      setPhase("error");
    }
  };

  const startStage = useCallback(
    (idx: number) => {
      const trials = buildTrials(version, quick ? QUICK_TRIALS : undefined);
      const { starts, end } = trialStarts(trials);
      const def = STAGES[idx];
      const e: Engine = {
        idx,
        trials,
        starts,
        end,
        dist: buildDistractors(version, def, end),
        t0: performance.now(),
        ptr: 0,
        resp: new Array(trials.length).fill(0),
        res: {
          stage: def.no,
          targets: trials.filter((t) => t.target).length,
          nonTargets: trials.filter((t) => !t.target).length,
          correct: 0, onTime: 0, late: 0, omissions: 0, impulsive: 0, hyper: 0,
          rtMean: 0, rtSd: 0, presses: 0, events: [],
        },
        rts: [],
        played: new Set(),
        masters: [],
        raf: 0,
        lastSym: null,
        lastKey: "",
        lastProg: 0,
        ended: false,
      };
      engine.current = e;
      setStageIdx(idx);
      setPhase("running");
      const ctx = audio.current;
      const tick = () => {
        if (e.ended) return;
        const el = performance.now() - e.t0;
        advance(e, el);
        let sym: string | null = null;
        if (el >= e.starts[0] && el < e.starts[e.ptr] + e.trials[e.ptr].dur) sym = e.trials[e.ptr].symbol;
        if (sym !== e.lastSym) {
          e.lastSym = sym;
          setShown(sym);
        }
        const act: PlacedDistractor[] = [];
        e.dist.forEach((d, i) => {
          if (el >= d.start && el < d.start + d.dur) {
            act.push(d);
            if (d.audio && ctx && !e.played.has(i)) {
              e.played.add(i);
              e.masters.push(playDistractorSound(ctx, d.id, d.dur));
            }
          }
        });
        const key = act.map((d) => `${d.id}${d.start}`).join("|");
        if (key !== e.lastKey) {
          e.lastKey = key;
          setActive(act);
        }
        if (el - e.lastProg > 250) {
          e.lastProg = el;
          setProgress(Math.min(1, el / e.end));
        }
        if (el >= e.end) {
          setProgress(1);
          finishStage();
          return;
        }
        e.raf = requestAnimationFrame(tick);
      };
      e.raf = requestAnimationFrame(tick);
    },
    [version, quick, finishStage]
  );

  const handlePress = useCallback((kind: "space" | "other") => {
    const e = engine.current;
    if (!e || e.ended) return;
    const el = performance.now() - e.t0;
    advance(e, el);
    e.res.presses++;
    const t = Math.round(el);
    if (kind === "other") {
      e.res.hyper++;
      e.res.events.push([t, 6, e.ptr]);
      return;
    }
    if (el < e.starts[0]) {
      e.res.hyper++;
      e.res.events.push([t, 5, -1]);
      return;
    }
    const ci = e.ptr;
    const tr = e.trials[ci];
    const rel = el - e.starts[ci];
    const inStim = rel < tr.dur;
    const prior = e.resp[ci]++;
    if (prior > 0) {
      e.res.hyper++;
      e.res.events.push([t, 4, ci]);
    } else if (tr.target) {
      e.res.correct++;
      if (inStim) {
        e.res.onTime++;
        e.rts.push(rel);
        e.res.events.push([t, 1, ci]);
      } else {
        e.res.late++;
        e.res.events.push([t, 2, ci]);
      }
    } else if (inStim) {
      e.res.impulsive++;
      e.res.events.push([t, 3, ci]);
    } else {
      e.res.hyper++;
      e.res.events.push([t, 5, ci]);
    }
  }, []);

  useEffect(() => {
    if (phase !== "running") return;
    const ignore = new Set(["Shift", "Control", "Alt", "Meta", "CapsLock", "Escape", "Tab", "OS"]);
    const onKey = (ev: KeyboardEvent) => {
      if (ev.repeat) {
        ev.preventDefault();
        return;
      }
      if (ignore.has(ev.key) || /^F\d+$/.test(ev.key)) return;
      if (ev.code === "Space") {
        ev.preventDefault();
        handlePress("space");
      } else {
        ev.preventDefault();
        handlePress("other");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, handlePress]);

  useEffect(() => {
    if (phase !== "countdown") return;
    setCount(3);
    let c = 3;
    const id = setInterval(() => {
      c--;
      if (c <= 0) {
        clearInterval(id);
        startStage(stageIdx);
      } else setCount(c);
    }, 900);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  useEffect(() => {
    return () => {
      if (engine.current) cancelAnimationFrame(engine.current.raf);
      audio.current?.close().catch(() => {});
    };
  }, []);

  const begin = () => {
    ensureAudio();
    try {
      rootRef.current?.requestFullscreen?.().catch(() => {});
    } catch {}
    results.current = [];
    setStageIdx(0);
    setPhase("countdown");
  };

  const next = () => {
    ensureAudio();
    setStageIdx((i) => i + 1);
    setPhase("countdown");
  };

  const def = STAGES[stageIdx];
  const total = quick ? "~4 dəqiqə" : version === "usaq" ? "~15 dəqiqə" : "~18 dəqiqə";

  return (
    <div ref={rootRef} className="fixed inset-0 z-50 select-none overflow-hidden bg-slate-900 text-white">
      {/* İzahat */}
      {phase === "intro" && (
        <div className="flex h-full items-center justify-center overflow-y-auto p-4">
          <div className="w-full max-w-2xl rounded-3xl bg-white p-6 text-slate-800 shadow-2xl sm:p-8">
            <div className="text-sm font-semibold text-indigo-600">Fokus · Diqqət və koqnitiv qiymətləndirmə</div>
            <h1 className="mt-1 text-2xl font-extrabold">{participant ? `Salam, ${participant}!` : "Testə hazırlıq"}</h1>
            <p className="mt-3 text-slate-600">
              Test 8 mərhələdən ibarətdir ({total}). Ekranın ortasında şəkillər görünəcək. Aşağıdakı qaydalara əməl edin:
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-emerald-50 p-4 text-center ring-1 ring-emerald-200">
                <div className="text-6xl">{TARGET}</div>
                <p className="mt-2 text-sm font-semibold text-emerald-800">İt şəklini görəndə <kbd className="rounded bg-white px-2 py-0.5 ring-1 ring-emerald-300">Boşluq (Space)</kbd> düyməsinə <b>yalnız bir dəfə</b>, mümkün qədər tez basın</p>
              </div>
              <div className="rounded-2xl bg-rose-50 p-4 text-center ring-1 ring-rose-200">
                <div className="text-4xl tracking-wide">{NON_TARGETS.join(" ")}</div>
                <p className="mt-2 text-sm font-semibold text-rose-800">Digər heyvanları görəndə heç nəyə basmayın</p>
              </div>
            </div>
            <ul className="mt-5 list-disc space-y-1 pl-5 text-sm text-slate-600">
              <li>Test zamanı ekranda başqa şəkillər və səslər (çaşdırıcılar) ola bilər. Onlara fikir verməyin.</li>
              <li>Başqa düymələrə basmayın. Planşetdə ekrana toxunmaq da «Boşluq» sayılır.</li>
              <li>Hər mərhələdən sonra qısa fasilə olacaq. Test boyunca fasiləsiz diqqətli olun.</li>
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button onClick={begin} className="rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white shadow transition hover:bg-indigo-700">▶ Testə başla</button>
              <button onClick={() => { const c = ensureAudio(); if (c) beep(c); }} className="rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-200">🔊 Səsi yoxla</button>
              {onExit && <button onClick={onExit} className="ml-auto text-sm font-semibold text-slate-500 hover:text-slate-800">← Geri</button>}
            </div>
          </div>
        </div>
      )}

      {phase === "countdown" && (
        <div className="flex h-full flex-col items-center justify-center">
          <div className="text-sm font-semibold uppercase tracking-widest text-indigo-300">Mərhələ {stageIdx + 1} / 8</div>
          <div className="mt-4 text-[10rem] font-black leading-none text-white">{count}</div>
          <p className="mt-4 text-slate-300">Hazır olun — {TARGET} görəndə Boşluğa basın</p>
        </div>
      )}

      {phase === "running" && (
        <div
          className="relative h-full w-full cursor-pointer"
          onPointerDown={(ev) => {
            ev.preventDefault();
            handlePress("space");
          }}
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center gap-4 p-4">
            <div className="text-sm font-semibold text-slate-300">Mərhələ {stageIdx + 1} / 8</div>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-indigo-400 transition-all duration-300" style={{ width: `${progress * 100}%` }} />
            </div>
          </div>
          {def.kind !== "none" && <span className="sr-only">{def.desc}</span>}
          {active.filter((d) => d.visual).map((d) => (
            <div key={`${d.id}${d.start}`} className={`pointer-events-none absolute ${POS_CLASS[d.pos]}`} style={{ filter: `drop-shadow(0 0 20px ${KIND_COLORS[def.kind]}66)` }}>
              <div className={`fk-d fk-d-${d.id} text-[min(16vh,8rem)] leading-none`}>{d.id === "birds" ? "🐦🐦🐦" : d.emoji}</div>
            </div>
          ))}
          <div className="absolute inset-0 flex items-center justify-center">
            {shown ? (
              <div className="flex h-[min(46vh,22rem)] w-[min(46vh,22rem)] items-center justify-center rounded-[2.5rem] bg-white shadow-2xl">
                <span className="text-[min(30vh,15rem)] leading-none">{shown}</span>
              </div>
            ) : (
              <div className="h-3 w-3 rounded-full bg-white/10" />
            )}
          </div>
        </div>
      )}

      {phase === "break" && (
        <div className="flex h-full items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center text-slate-800 shadow-2xl">
            <div className="text-5xl">☕</div>
            <h2 className="mt-3 text-2xl font-extrabold">Mərhələ {stageIdx + 1} tamamlandı</h2>
            <p className="mt-2 text-slate-600">Qısa fasilə verə bilərsiniz. Hazır olduqda davam edin.</p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-indigo-500" style={{ width: `${((stageIdx + 1) / 8) * 100}%` }} /></div>
            <p className="mt-1 text-xs text-slate-400">{stageIdx + 1} / 8</p>
            <button onClick={next} className="mt-6 w-full rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white hover:bg-indigo-700">Növbəti mərhələ →</button>
          </div>
        </div>
      )}

      {phase === "saving" && (
        <div className="flex h-full items-center justify-center text-lg text-slate-300">Nəticələr yadda saxlanılır…</div>
      )}

      {phase === "error" && (
        <div className="flex h-full items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center text-slate-800">
            <div className="text-5xl">⚠️</div>
            <p className="mt-3 font-semibold">{errMsg}</p>
            <button onClick={() => submit(results.current.slice())} className="mt-5 rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white">Yenidən cəhd et</button>
          </div>
        </div>
      )}

      {phase === "done" && token && (
        <div className="flex h-full items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center text-slate-800 shadow-2xl">
            <div className="text-6xl">🎉</div>
            <h2 className="mt-3 text-2xl font-extrabold">Təşəkkür edirik!</h2>
            <p className="mt-2 text-slate-600">Test uğurla tamamlandı. Nəticələr mütəxəssisinizə təqdim olunacaq. Bu pəncərəni bağlaya bilərsiniz.</p>
            {document.fullscreenElement && (
              <button onClick={() => document.exitFullscreen()} className="mt-5 rounded-xl bg-slate-100 px-5 py-2 text-sm font-semibold">Tam ekrandan çıx</button>
            )}
          </div>
        </div>
      )}

      {phase === "done" && !token && (
        <div className="flex h-full items-center justify-center text-slate-300">Nəticələr hazırlanır…</div>
      )}
    </div>
  );
}
