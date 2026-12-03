"use client";

import Link from "next/link";
import { useState } from "react";
import { TestRunner } from "./TestRunner";
import { ReportView } from "./ReportView";
import { Logo } from "./Logo";
import { versionForAge, type StageResult } from "@/lib/cpt";

export function DemoGame() {
  const [step, setStep] = useState<"setup" | "play" | "report">("setup");
  const [name, setName] = useState("Nümayiş iştirakçısı");
  const [age, setAge] = useState(10);
  const [gender, setGender] = useState("kisi");
  const [quick, setQuick] = useState(true);
  const [stages, setStages] = useState<StageResult[]>([]);
  const [runKey, setRunKey] = useState(0);
  const version = versionForAge(age);

  if (step === "play") {
    return (
      <TestRunner
        key={runKey}
        version={version}
        quick={quick}
        participant={name}
        onComplete={(s) => {
          setStages(s);
          setStep("report");
          if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        }}
        onExit={() => setStep("setup")}
      />
    );
  }

  if (step === "report") {
    return (
      <div className="min-h-screen bg-slate-100">
        <div className="no-print sticky top-0 z-20 flex items-center justify-between gap-3 border-b bg-white/90 px-4 py-3 backdrop-blur">
          <Link href="/"><Logo /></Link>
          <div className="flex gap-2">
            <button onClick={() => { setRunKey((k) => k + 1); setStep("setup"); }} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">↻ Yenidən oyna</button>
            <Link href="/giris" className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200">Panelə giriş</Link>
          </div>
        </div>
        <ReportView
          demo
          data={{ clientName: name, age, gender, version, quick, date: new Date(), specialist: "Fokus nümayişi", stages }}
        />
      </div>
    );
  }

  const field = "w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-fuchsia-50 p-4">
      <div className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-xl ring-1 ring-slate-200">
        <Link href="/"><Logo /></Link>
        <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Fokus oyununu sına</h1>
        <p className="mt-1 text-sm text-slate-600">Qiymətləndirmə oyununu özün oyna və nəticənin hesabatını dərhal gör. Bu rejimdə nəticə yadda saxlanılmır.</p>
        <div className="mt-6 space-y-4">
          <div><label className="mb-1 block text-sm font-semibold text-slate-700">Ad</label><input className={field} value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">Yaş (5–65)</label>
              <input className={field} type="number" min={5} max={65} value={age} onChange={(e) => setAge(Math.max(5, Math.min(65, Number(e.target.value) || 5)))} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">Cins</label>
              <select className={field} value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="kisi">Kişi / Oğlan</option>
                <option value="qadin">Qadın / Qız</option>
              </select>
            </div>
          </div>
          <div className="rounded-xl bg-indigo-50 px-4 py-3 text-sm text-indigo-800">
            Seçilən versiya: <b>{version === "usaq" ? "Uşaq (5–12 yaş)" : "Böyük (13–65 yaş)"}</b>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setQuick(true)} className={`rounded-xl border-2 p-3 text-left transition ${quick ? "border-indigo-600 bg-indigo-50" : "border-slate-200"}`}>
              <div className="font-bold">⚡ Sürətli nümayiş</div><div className="text-xs text-slate-500">8 mərhələ · ~4 dəqiqə</div>
            </button>
            <button type="button" onClick={() => setQuick(false)} className={`rounded-xl border-2 p-3 text-left transition ${!quick ? "border-indigo-600 bg-indigo-50" : "border-slate-200"}`}>
              <div className="font-bold">🧠 Tam test</div><div className="text-xs text-slate-500">8 mərhələ · {version === "usaq" ? "~15" : "~18"} dəqiqə</div>
            </button>
          </div>
          <button onClick={() => { setRunKey((k) => k + 1); setStep("play"); }} className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-5 py-3 font-bold text-white shadow hover:opacity-90">▶ Oyuna başla</button>
        </div>
      </div>
    </div>
  );
}
