"use client";

import Link from "next/link";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { Activity, ArrowRight, Check } from "lucide-react";

export default function RegisterPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const body = await response.json();
      if (!response.ok) {
        setError(body.error?.message ?? "Registration failed.");
        return;
      }

      const result = await signIn("credentials", {
        email: String(form.get("email")),
        password: String(form.get("password")),
        callbackUrl: "/dashboard",
        redirect: false,
      });
      if (result?.error) setError("Your account was created, but automatic sign-in failed. Please sign in.");
      else window.location.assign(result?.url ?? "/dashboard");
    } catch {
      setError("We couldn't reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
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
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#c2d27b]">A CLEARER VIEW OF POSTGRESQL</p>
          <h1 className="text-[clamp(2.6rem,4.4vw,4.5rem)] font-semibold leading-[1.04] tracking-[-0.07em]">Good operations start with good visibility.</h1>
          <p className="mt-5 max-w-md text-[15px] leading-7 text-[#d0ddd1]">Bring health metrics, query performance, and database guidance into one place.</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {["Monitoring", "Query insights", "Health reports"].map((item) => <span key={item} className="rounded-full border border-white/[0.14] bg-white/[0.06] px-3 py-1.5 text-[10px] text-[#d5e0d5]">{item}</span>)}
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
          <div className="mb-6 grid size-10 place-items-center rounded-xl bg-[#eaf2eb] text-[#35684a]"><Check className="size-[18px]" /></div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#82934b]">GET STARTED</p>
          <h2 className="mt-2 text-[30px] font-semibold tracking-[-0.06em] text-[#1c2b21]">Make it yours.</h2>
          <p className="mt-1.5 text-[13px] text-[#78867c]">Create a workspace for your PostgreSQL databases.</p>
          {error && <div className="mt-5 rounded-lg border border-[#f2d5d2] bg-[#fbebea] px-4 py-3 text-[12px] text-[#b34b48]">{error}</div>}
          <label className="mt-7 block text-[12px] font-medium text-[#44564a]">Full name<input name="name" type="text" required minLength={2} maxLength={80} autoComplete="name" className="mt-2 h-11 w-full rounded-lg border border-[#dfe7df] bg-white px-3.5 text-[13px] outline-none transition focus:border-[#6b9b79] focus:ring-4 focus:ring-[#eaf2eb]" placeholder="Your name" /></label>
          <label className="mt-4 block text-[12px] font-medium text-[#44564a]">Email address<input name="email" type="email" required autoComplete="email" className="mt-2 h-11 w-full rounded-lg border border-[#dfe7df] bg-white px-3.5 text-[13px] outline-none transition focus:border-[#6b9b79] focus:ring-4 focus:ring-[#eaf2eb]" placeholder="you@company.com" /></label>
          <label className="mt-4 block text-[12px] font-medium text-[#44564a]">Password<input name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" className="mt-2 h-11 w-full rounded-lg border border-[#dfe7df] bg-white px-3.5 text-[13px] outline-none transition focus:border-[#6b9b79] focus:ring-4 focus:ring-[#eaf2eb]" placeholder="At least 8 characters" /></label>
          <button disabled={loading} className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#285c43] text-[12px] font-semibold text-white transition hover:bg-[#347452] disabled:opacity-60">{loading ? "Creating workspace..." : "Create account"}<ArrowRight className="size-3.5" /></button>
          <p className="mt-6 text-center text-[12px] text-[#78867c]">Already have an account? <Link href="/login" className="font-semibold text-[#35684a] hover:text-[#285c43]">Sign in</Link></p>
          <p className="mt-12 text-center text-[10px] text-[#9aa59b]">Your connection credentials are encrypted and kept private.</p>
        </form>
      </section>
    </main>
  );
}
