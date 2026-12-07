import Link from "next/link";
import PrescriptionCard from "./PrescriptionCard";
import type { FrontConfig } from "@/lib/front";

/* eslint-disable @next/next/no-img-element */
export function HeroV2({ cfg }: { cfg: FrontConfig["hero"] }) {
  return (
    <section className="mt-4 grid items-center gap-6 overflow-hidden rounded-3xl bg-gradient-to-br from-primary-soft via-white to-primary-light p-6 sm:p-10 md:grid-cols-[1.1fr_.9fr]">
      <div>
        <h1 className="text-3xl font-extrabold leading-tight text-primary-deeper sm:text-5xl">{cfg.line1}<br /><span className="text-accent">{cfg.accent}</span></h1>
        {cfg.bangla && <p className="mt-3 text-xl font-bold text-primary-deeper underline decoration-accent decoration-4 underline-offset-8">{cfg.bangla}</p>}
        <Link href={cfg.ctaHref || "/food"} className="btn-accent mt-6 rounded-xl px-6 py-3 text-base">{cfg.cta} →</Link>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-primary-deeper">{cfg.trust.filter(Boolean).map((t) => <span key={t}>{t}</span>)}</div>
      </div>
      <div className="relative grid min-h-[230px] place-items-center overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary-deeper text-8xl text-white sm:min-h-[300px] sm:text-9xl">
        {cfg.image ? <img src={cfg.image} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <><span className="absolute right-5 top-4 text-4xl" aria-hidden>🌙</span><span aria-hidden>🛵</span></>}
        {cfg.chipA && <span className="absolute bottom-5 left-4 rounded-2xl bg-white px-3 py-2 text-sm font-bold text-primary-deeper shadow-pop">{cfg.chipA}</span>}
        {cfg.chipB && <span className="absolute bottom-16 right-4 rounded-2xl bg-white px-3 py-2 text-sm font-bold text-primary-deeper shadow-pop">{cfg.chipB}</span>}
      </div>
    </section>
  );
}

const BG = ["from-green-50 to-white", "from-primary-soft to-white", "from-accent-soft to-white"];
export function HomeServices({ front, showMedicine = true, whatsapp, fee, freeOver }: { front: FrontConfig; showMedicine?: boolean; whatsapp?: string; fee: number; freeOver: number }) {
  const cards = front.services.map((c, i) => ({ ...c, bg: BG[i % 3] })).filter((c) => c.show && (showMedicine || c.href !== "/medicine"));
  return (
    <section className="mt-5">
      {cards.length > 0 && <div className={`grid gap-3 sm:gap-4 ${cards.length >= 3 ? "sm:grid-cols-3" : cards.length === 2 ? "sm:grid-cols-2" : ""}`}>
        {cards.map((c) => (
          <Link key={c.title + c.href} href={c.href} className={`card group flex items-center gap-4 bg-gradient-to-br ${c.bg} p-5 transition hover:-translate-y-0.5 hover:shadow-pop`}>
            {c.image ? <img src={c.image} alt="" className="h-24 w-32 shrink-0 rounded-xl object-cover" /> : <span className="text-6xl transition group-hover:scale-110" aria-hidden>{c.icon}</span>}
            <div><h3 className="text-xl font-extrabold text-primary-deeper">{c.title}</h3><p className="text-sm text-gray-600">{c.text}</p><span className="mt-2 inline-block text-sm font-bold text-primary">Explore →</span></div>
          </Link>
        ))}
      </div>}
      {front.band.show && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-primary-deeper via-primary-dark to-primary px-6 py-5 text-white sm:px-8">
          <div className="flex items-center gap-4"><span className="text-5xl" aria-hidden>🌙</span><h2 className="text-xl font-extrabold sm:text-2xl">{front.band.line1} <span className="text-[#FFB066]">{front.band.accent}</span></h2></div>
          <div className="rounded-xl bg-white/10 px-4 py-2 text-center text-sm">Delivery Fee: ৳{fee}<br /><b className="text-green-300">FREE Delivery</b> above ৳{freeOver}</div>
        </div>
      )}
      {showMedicine && front.rx.show && <PrescriptionCard whatsapp={whatsapp} title={front.rx.title} text={front.rx.text} className="mt-4" />}
    </section>
  );
}

export function HomeHowItWorks({ front }: { front: FrontConfig }) {
  const rw = front.rewards;
  return (
    <>
      {front.how.show && (
        <section className="mt-8">
          <h2 className="mb-3 text-xl font-extrabold text-primary-deeper">{front.how.title}</h2>
          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-primary-soft p-4 sm:grid-cols-4">
            {front.how.steps.map((s, n) => (
              <div key={n} className="flex items-center gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-white">{n + 1}</span><span className="text-3xl" aria-hidden>{s.icon}</span><div><b className="block text-sm text-primary-deeper">{s.title}</b><span className="text-xs text-gray-600">{s.text}</span></div></div>
            ))}
          </div>
        </section>
      )}
      {rw.enabled && rw.bannerShow && (
        <section className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-accent-soft to-white p-5">
          <div className="flex items-center gap-4"><span className="text-5xl" aria-hidden>🎁</span><div><b className="text-lg text-primary-deeper">{rw.title}</b><p className="text-sm text-gray-600">{rw.text}</p></div></div>
          <Link href="/rewards" className="btn-accent rounded-xl px-5 py-2.5">{rw.cta}</Link>
        </section>
      )}
    </>
  );
}
