"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Activity, ArrowRight, Check, LockKeyhole } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    setError("");
    const result = await signIn("credentials", {
      email: String(form.get("email")),
      password: String(form.get("password")),
      redirect: false,
    });
    setLoading(false);
    if (result?.error) setError("Email or password is incorrect.");
    else router.push("/dashboard");
  }

  return (
    <main className="grid min-h-screen bg-[#f4f6f2] lg:grid-cols-[1fr_0.82fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-[#214d38] px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div className="absolute -right-36 top-24 size-[520px] rounded-full border border-white/[0.08]" />
        <div className="absolute -right-20 top-40 size-[360px] rounded-full border border-white/[0.08]" />
        <div className="absolute -bottom-48 -left-32 size-[520px] rounded-full bg-[#416b4a]/35 blur-3xl" />
        <Link href="/" className="relative flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-white/[0.13]"><Activity className="size-[18px]" /></span>
          <span className="text-[17px] font-semibold tracking-[-0.05em]">dbpulse<span className="text-[#c2d27b]">.</span></span>
        </Link>
        <div className="relative max-w-[500px]">
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#c2d27b]">POSTGRESQL OBSERVABILITY</p>
          <h1 className="text-[clamp(2.6rem,4.4vw,4.5rem)] font-semibold leading-[1.04] tracking-[-0.07em]">See the whole picture. Find the next move.</h1>
          <p className="mt-5 max-w-md text-[15px] leading-7 text-[#d0ddd1]">Database health, query insights, and operational signals—together in a workspace built for clarity.</p>
          <div className="mt-8 space-y-3">
            {["Metrics from your own PostgreSQL databases", "Safe, read-only query analysis", "Encrypted connection credentials"].map((item) => <p key={item} className="flex items-center gap-2.5 text-[12px] text-[#d5e0d5]"><span className="grid size-5 place-items-center rounded-full bg-white/[0.12]"><Check className="size-3 text-[#c2d27b]" /></span>{item}</p>)}
          </div>
        </div>
        <p className="relative text-[10px] tracking-wide text-[#bbcebd]">YOUR DATABASE SIGNALS, WITHOUT THE NOISE.</p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-12 sm:px-8">
        <form onSubmit={submit} className="w-full max-w-[370px]">
          <Link href="/" className="mb-12 inline-flex items-center gap-2.5 lg:hidden">
            <span className="grid size-9 place-items-center rounded-xl bg-[#285c43] text-white"><Activity className="size-[18px]" /></span>
            <span className="text-[17px] font-semibold tracking-[-0.05em]">dbpulse<span className="text-[#82934b]">.</span></span>
          </Link>
          <div className="mb-6 grid size-10 place-items-center rounded-xl bg-[#eaf2eb] text-[#35684a]"><LockKeyhole className="size-[18px]" /></div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#82934b]">YOUR WORKSPACE</p>
          <h2 className="mt-2 text-[30px] font-semibold tracking-[-0.06em] text-[#1c2b21]">Welcome back.</h2>
          <p className="mt-1.5 text-[13px] text-[#78867c]">Sign in to pick up where you left off.</p>
          {error && <div className="mt-5 rounded-lg border border-[#f2d5d2] bg-[#fbebea] px-4 py-3 text-[12px] text-[#b34b48]">{error}</div>}
          <label className="mt-7 block text-[12px] font-medium text-[#44564a]">Email address<input name="email" type="email" required autoComplete="email" className="mt-2 h-11 w-full rounded-lg border border-[#dfe7df] bg-white px-3.5 text-[13px] outline-none transition placeholder:text-[#a4afa5] focus:border-[#6b9b79] focus:ring-4 focus:ring-[#eaf2eb]" placeholder="you@company.com" /></label>
          <label className="mt-4 block text-[12px] font-medium text-[#44564a]">Password<input name="password" type="password" required minLength={8} autoComplete="current-password" className="mt-2 h-11 w-full rounded-lg border border-[#dfe7df] bg-white px-3.5 text-[13px] outline-none transition focus:border-[#6b9b79] focus:ring-4 focus:ring-[#eaf2eb]" /></label>
          <button disabled={loading} className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#285c43] text-[12px] font-semibold text-white transition hover:bg-[#347452] disabled:opacity-60">{loading ? "Signing in..." : "Sign in"}<ArrowRight className="size-3.5" /></button>
          <p className="mt-6 text-center text-[12px] text-[#78867c]">New to DBPulse? <Link href="/register" className="font-semibold text-[#35684a] hover:text-[#285c43]">Create an account</Link></p>
          <p className="mt-12 text-center text-[10px] text-[#9aa59b]">Secure access · Encrypted credentials · PostgreSQL monitoring</p>
        </form>
      </section>
    </main>
  );
}
