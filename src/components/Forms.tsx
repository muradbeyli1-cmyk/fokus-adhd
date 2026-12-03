"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  createClientAction,
  loginAction,
  registerAction,
  submitLeadAction,
  type FormState,
} from "@/app/actions";

const input =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";
const label = "mb-1 block text-sm font-semibold text-slate-700";
const btn =
  "w-full rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-5 py-3 font-bold text-white shadow transition hover:opacity-90 disabled:opacity-60";

function Err({ state }: { state: FormState }) {
  if (!state?.error) return null;
  return <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200">{state.error}</div>;
}

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <Err state={state} />
      <div>
        <label className={label} htmlFor="email">E-poçt</label>
        <input id="email" name="email" type="email" required className={input} placeholder="ad@klinika.az" defaultValue="demo@fokus.az" />
      </div>
      <div>
        <label className={label} htmlFor="password">Parol</label>
        <input id="password" name="password" type="password" required className={input} placeholder="••••••••" defaultValue="fokus123" />
      </div>
      <button className={btn} disabled={pending}>{pending ? "Giriş edilir…" : "Daxil ol"}</button>
      <p className="text-center text-sm text-slate-500">
        Hesabınız yoxdur? <Link href="/qeydiyyat" className="font-semibold text-indigo-600 hover:underline">Qeydiyyatdan keçin</Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <Err state={state} />
      <div>
        <label className={label} htmlFor="fullName">Ad, soyad</label>
        <input id="fullName" name="fullName" required className={input} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="title">Peşə</label>
          <select id="title" name="title" className={input} defaultValue="Klinik psixoloq">
            <option>Klinik psixoloq</option>
            <option>Psixiatr</option>
            <option>Nevroloq</option>
            <option>Uşaq psixiatrı</option>
            <option>Psixoloji məsləhətçi</option>
            <option>Digər mütəxəssis</option>
          </select>
        </div>
        <div>
          <label className={label} htmlFor="organization">Klinika / Mərkəz</label>
          <input id="organization" name="organization" className={input} />
        </div>
      </div>
      <div>
        <label className={label} htmlFor="email">E-poçt</label>
        <input id="email" name="email" type="email" required className={input} />
      </div>
      <div>
        <label className={label} htmlFor="password">Parol (ən azı 6 simvol)</label>
        <input id="password" name="password" type="password" required minLength={6} className={input} />
      </div>
      <button className={btn} disabled={pending}>{pending ? "Yaradılır…" : "Hesab yarat"}</button>
      <p className="text-center text-sm text-slate-500">
        Artıq hesabınız var? <Link href="/giris" className="font-semibold text-indigo-600 hover:underline">Daxil olun</Link>
      </p>
    </form>
  );
}

export function ClientForm() {
  const [state, action, pending] = useActionState(createClientAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <Err state={state} />
      <div>
        <label className={label} htmlFor="fullName">Ad, soyad</label>
        <input id="fullName" name="fullName" required className={input} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="birthDate">Doğum tarixi</label>
          <input id="birthDate" name="birthDate" type="date" required className={input} />
        </div>
        <div>
          <label className={label} htmlFor="gender">Cins</label>
          <select id="gender" name="gender" className={input} defaultValue="kisi">
            <option value="kisi">Kişi / Oğlan</option>
            <option value="qadin">Qadın / Qız</option>
          </select>
        </div>
      </div>
      <div>
        <label className={label} htmlFor="notes">Qeydlər (şikayətlər, müşahidələr)</label>
        <textarea id="notes" name="notes" rows={3} className={input} />
      </div>
      <button className={btn} disabled={pending}>{pending ? "Əlavə edilir…" : "Danışanı əlavə et"}</button>
      <p className="text-xs text-slate-500">5–12 yaş üçün uşaq, 13–65 yaş üçün böyük versiyası avtomatik seçilir.</p>
    </form>
  );
}

export function LeadForm() {
  const [state, action, pending] = useActionState(submitLeadAction, undefined);
  if (state?.ok) {
    return (
      <div className="rounded-2xl bg-emerald-50 p-8 text-center ring-1 ring-emerald-200">
        <div className="text-5xl">✅</div>
        <h3 className="mt-3 text-xl font-bold text-emerald-800">Müraciətiniz qəbul edildi</h3>
        <p className="mt-1 text-emerald-700">Komandamız tezliklə sizinlə əlaqə saxlayacaq.</p>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4">
      <Err state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className={label} htmlFor="l-fullName">Ad, soyad</label><input id="l-fullName" name="fullName" required className={input} /></div>
        <div><label className={label} htmlFor="l-phone">Telefon</label><input id="l-phone" name="phone" required className={input} placeholder="+994 50 000 00 00" /></div>
        <div><label className={label} htmlFor="l-email">E-poçt</label><input id="l-email" name="email" type="email" className={input} /></div>
        <div><label className={label} htmlFor="l-city">Şəhər</label><input id="l-city" name="city" className={input} /></div>
      </div>
      <div><label className={label} htmlFor="l-org">Klinika / Mərkəz adı</label><input id="l-org" name="organization" className={input} /></div>
      <div><label className={label} htmlFor="l-msg">Mesaj</label><textarea id="l-msg" name="message" rows={3} className={input} /></div>
      <button className={btn} disabled={pending}>{pending ? "Göndərilir…" : "Müraciət göndər"}</button>
    </form>
  );
}
