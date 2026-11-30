import Link from "next/link";
import {
  ArrowUpRight,
  Activity,
  BarChart3,
  Check,
  ChevronRight,
  CircleGauge,
  Database,
  LockKeyhole,
  ScanSearch,
} from "lucide-react";

const capabilities = [
  {
    icon: Activity,
    title: "Know when something changes",
    description: "Track connections, transactions, cache efficiency, and database size in one clear view.",
  },
  {
    icon: ScanSearch,
    title: "Get to the query behind it",
    description: "Inspect query history, review execution plans, and safely run read-only SQL.",
  },
  {
    icon: BarChart3,
    title: "Turn signals into action",
    description: "Keep alerts, health reports, and practical database guidance close to your metrics.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f4f6f2] text-[#17231c]">
      <header className="relative z-10 mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label="DBPulse home">
          <span className="grid size-9 place-items-center rounded-xl bg-[#285c43] text-white"><Activity className="size-[18px]" /></span>
          <span className="text-[17px] font-semibold tracking-[-0.05em]">dbpulse<span className="text-[#82934b]">.</span></span>
        </Link>
        <nav className="flex items-center gap-3">
          <Link href="/login" className="rounded-lg px-3 py-2 text-[13px] font-medium text-[#5e6f63] transition hover:text-[#285c43]">Sign in</Link>
          <Link href="/register" className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#285c43] px-4 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#347452]">
            Get started <ArrowUpRight className="size-3.5" />
          </Link>
        </nav>
      </header>

      <section className="relative mx-auto grid max-w-[1240px] items-center gap-12 px-5 pb-20 pt-10 sm:px-8 sm:pt-16 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16 lg:pb-28 lg:pt-20">
        <div className="relative z-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#dce6d9] bg-white/80 px-3 py-1.5 text-[11px] font-medium text-[#55705c]">
            <span className="size-1.5 rounded-full bg-[#78a36f]" />
            PostgreSQL observability, without the noise
          </div>
          <h1 className="max-w-[620px] text-[clamp(2.8rem,6vw,5.25rem)] font-semibold leading-[1.02] tracking-[-0.075em] text-[#17231c]">
            Your database, <span className="text-[#477458]">in focus.</span>
          </h1>
          <p className="mt-6 max-w-[500px] text-[16px] leading-7 text-[#65746a] sm:text-[17px]">
            A thoughtful workspace for PostgreSQL health, query performance, and the details that keep your systems running smoothly.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/register" className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#285c43] px-5 text-[13px] font-semibold text-white shadow-[0_6px_18px_rgba(40,92,67,.16)] transition hover:-translate-y-0.5 hover:bg-[#347452]">
              Open your workspace <ChevronRight className="size-4" />
            </Link>
            <Link href="/login" className="inline-flex h-11 items-center rounded-lg border border-[#dce4db] bg-white/70 px-5 text-[13px] font-medium text-[#43564a] transition hover:bg-white">
              I already have an account
            </Link>
          </div>
          <div className="mt-9 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-[#77867b]">
            {["Encrypted credentials", "Read-only query runs", "Live PostgreSQL metrics"].map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5"><Check className="size-3.5 text-[#60856a]" />{item}</span>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[610px] lg:ml-auto">
          <div className="absolute -right-12 -top-14 size-64 rounded-full bg-[#e6eddc] blur-3xl" />
          <div className="absolute -bottom-14 -left-10 size-52 rounded-full bg-[#e0ece3] blur-3xl" />
          <div className="relative rotate-[1deg] rounded-[18px] border border-[#dce5da] bg-white p-2.5 shadow-[0_28px_90px_rgba(39,66,47,.12)]">
            <div className="overflow-hidden rounded-[12px] border border-[#edf1ec] bg-[#f8faf7]">
              <div className="flex h-12 items-center justify-between border-b border-[#e8ede7] bg-white px-4">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-7 place-items-center rounded-lg bg-[#eaf2eb] text-[#35684a]"><Database className="size-3.5" /></span>
                  <div><p className="text-[11px] font-semibold text-[#2c3d31]">System overview</p><p className="text-[9px] text-[#8b978d]">Local workspace</p></div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf4eb] px-2.5 py-1 text-[9px] font-medium text-[#4c7654]"><span className="size-1.5 rounded-full bg-[#75a56f]" />Connected</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5 p-3.5">
                {[
                  { name: "Connections", value: "08", change: "within capacity" },
                  { name: "Cache hit ratio", value: "99.2%", change: "healthy" },
                  { name: "Query latency", value: "24 ms", change: "last 5 minutes" },
                ].map((item) => (
                  <div key={item.name} className="rounded-lg border border-[#e8ede7] bg-white p-3">
                    <p className="text-[9px] text-[#829087]">{item.name}</p>
                    <p className="mt-2 text-[21px] font-semibold tracking-[-0.06em] text-[#263a2d]">{item.value}</p>
                    <p className="mt-1 text-[8px] text-[#7b927e]">{item.change}</p>
                  </div>
                ))}
              </div>
              <div className="mx-3.5 mb-3.5 rounded-lg border border-[#e8ede7] bg-white p-3.5">
                <div className="flex items-center justify-between">
                  <div><p className="text-[10px] font-semibold text-[#34473a]">Database activity</p><p className="mt-0.5 text-[8px] text-[#8d998f]">Transactions per second</p></div>
                  <div className="flex items-center gap-1 text-[8px] text-[#748178]"><span className="size-1.5 rounded-full bg-[#54896a]" />Transactions</div>
                </div>
                <div className="relative mt-3 h-[118px] overflow-hidden">
                  <div className="absolute inset-0 flex flex-col justify-between">
                    {[0, 1, 2, 3].map((line) => <div key={line} className="border-t border-dashed border-[#edf1ec]" />)}
                  </div>
                  <svg viewBox="0 0 520 118" preserveAspectRatio="none" className="absolute inset-0 size-full">
                    <defs><linearGradient id="activity-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#79a184" stopOpacity=".25" /><stop offset="100%" stopColor="#79a184" stopOpacity="0" /></linearGradient></defs>
                    <path d="M0 91 C24 83 32 91 56 73 S92 69 111 75 S143 49 165 61 S201 76 221 49 S255 55 274 39 S309 49 329 35 S363 45 383 29 S414 51 438 31 S477 39 520 16 L520 118 L0 118 Z" fill="url(#activity-fill)" />
                    <path d="M0 91 C24 83 32 91 56 73 S92 69 111 75 S143 49 165 61 S201 76 221 49 S255 55 274 39 S309 49 329 35 S363 45 383 29 S414 51 438 31 S477 39 520 16" fill="none" stroke="#54896a" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <div className="absolute inset-x-0 bottom-0 flex justify-between text-[8px] text-[#a0aaa2]"><span>09:00</span><span>09:15</span><span>09:30</span><span>09:45</span><span>10:00</span></div>
                </div>
              </div>
              <div className="flex items-center gap-2 border-t border-[#e8ede7] bg-white px-4 py-2.5">
                <CircleGauge className="size-3.5 text-[#6c8c70]" />
                <p className="text-[9px] text-[#748178]">Monitoring is active</p>
                <span className="ml-auto text-[8px] text-[#9aa59b]">Preview dashboard</span>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-5 -left-5 hidden items-center gap-2.5 rounded-xl border border-[#e2e9df] bg-white px-3.5 py-3 shadow-[0_12px_30px_rgba(27,45,33,.08)] sm:flex">
            <span className="grid size-8 place-items-center rounded-lg bg-[#f0f3df] text-[#839344]"><LockKeyhole className="size-4" /></span>
            <div><p className="text-[10px] font-semibold text-[#35473a]">Security-first by design</p><p className="mt-0.5 text-[9px] text-[#87948a]">Credentials encrypted at rest</p></div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#e5eae3] bg-[#fbfcfa]">
        <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 sm:py-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-[#82934b]">One clear picture</p><h2 className="mt-3 max-w-lg text-3xl font-semibold leading-tight tracking-[-0.055em] text-[#1d2b21]">The tools you need to understand database health.</h2></div>
            <p className="max-w-sm text-[13px] leading-6 text-[#718075]">Less time searching across dashboards. More time fixing what matters.</p>
          </div>
          <div className="mt-9 grid gap-3 md:grid-cols-3">
            {capabilities.map(({ icon: Icon, title, description }, index) => (
              <article key={title} className="rounded-xl border border-[#e4e9e3] bg-white p-5 transition hover:border-[#cddbcf] hover:shadow-[0_10px_28px_rgba(27,45,33,.045)]">
                <div className="flex items-center justify-between"><span className="grid size-9 place-items-center rounded-lg bg-[#eaf2eb] text-[#3d7651]"><Icon className="size-[17px]" /></span><span className="font-mono text-[10px] text-[#a4afa5]">0{index + 1}</span></div>
                <h3 className="mt-5 text-[14px] font-semibold text-[#2a3a2f]">{title}</h3>
                <p className="mt-2 text-[12px] leading-5 text-[#78867c]">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1240px] flex-col gap-3 px-5 py-6 text-[11px] text-[#89958b] sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <span className="font-medium tracking-[-0.02em] text-[#516257]">dbpulse<span className="text-[#82934b]">.</span></span>
        <span>PostgreSQL observability for teams that value clarity.</span>
        <Link href="/login" className="inline-flex items-center gap-1 font-medium text-[#5d7462] hover:text-[#285c43]">Open workspace <ArrowUpRight className="size-3" /></Link>
      </footer>
    </main>
  );
}
