import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/store/ProductCard";
import PrescriptionCard from "@/components/store/PrescriptionCard";
import { resolveFront } from "@/lib/front";
import EmptyState from "@/components/store/EmptyState";
import { pageMeta, withSeo } from "@/lib/seo";
import { getActiveProducts, getCategories, getSeoMap, getSettings } from "@/server/queries";
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta(withSeo({ title: "Medicine & Healthcare", path: "/medicine" }, (await getSeoMap()).medicine));
}

type SP = { q?: string; cat?: string; rx?: string; sort?: string };
export default async function MedicinePage({ searchParams }: { searchParams: Promise<SP> }) {
  const { q = "", cat = "", rx = "", sort = "" } = await searchParams;
  const [all, categories, s] = await Promise.all([getActiveProducts(), getCategories(), getSettings()]);
  if (!s.showMedicine) notFound();
  const medCats = categories.filter((c) => c.kind === "medicine"); const ids = new Set(medCats.map((c) => c.id));
  const needle = q.toLowerCase().trim();
  let list = all.filter((p) => ids.has(p.categoryId) && (!cat || p.categoryId === cat) && (!rx || (rx === "1" ? p.prescriptionRequired : !p.prescriptionRequired))
    && (!needle || `${p.name} ${p.genericName ?? ""} ${p.manufacturer ?? ""}`.toLowerCase().includes(needle)));
  if (sort === "price_asc") list.sort((a, b) => a.price - b.price); else if (sort === "price_desc") list.sort((a, b) => b.price - a.price); else list.sort((a, b) => a.name.localeCompare(b.name));
  const link = (o: Record<string, string>) => { const p = new URLSearchParams(Object.entries({ q, cat, rx, sort, ...o }).filter(([, v]) => v) as [string, string][]); const t = p.toString(); return `/medicine${t ? `?${t}` : ""}`; };
  const chip = (on: boolean) => `rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${on ? "bg-primary text-white" : "bg-white text-primary-dark ring-1 ring-primary-light hover:bg-primary-soft"}`;
  return (
    <div>
      <section className="rounded-3xl bg-gradient-to-br from-primary-dark to-primary p-6 text-white shadow-card sm:p-9">
        <p className="text-sm font-semibold text-primary-light">💊 {s.storeName} Pharmacy</p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-4xl">{s.medicineTitle}</h1>
        {s.medicineSubtitle && <p className="mt-2 max-w-2xl text-primary-soft/90">{s.medicineSubtitle}</p>}
        <form action="/medicine" className="mt-5 flex max-w-xl gap-2"><input name="q" defaultValue={q} placeholder="Search medicine, generic name or company…" className="w-full rounded-full border-0 px-5 py-3 text-sm text-gray-900 outline-none ring-2 ring-transparent focus:ring-primary-light" /><button className="btn bg-accent px-6 text-white hover:bg-accent-dark">Search</button></form>
      </section>
      {s.medicineNotice && <p className="mt-4 rounded-xl bg-primary-soft p-3 text-sm text-primary-deeper ring-1 ring-primary-light">ℹ️ {s.medicineNotice}</p>}
      {resolveFront(s.front).medicine.strip && <div className="mt-4 flex items-center gap-3 rounded-2xl bg-primary-soft px-4 py-3 text-sm font-semibold text-primary-deeper"><span className="text-2xl" aria-hidden>🛡</span>{resolveFront(s.front).medicine.stripText}</div>}
      <PrescriptionCard whatsapp={s.whatsapp} title={resolveFront(s.front).rx.title} text={resolveFront(s.front).rx.text} className="mt-3" />
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Link href={link({ cat: "" })} className={chip(!cat)}>All</Link>{medCats.map((c) => <Link key={c.id} href={link({ cat: c.id })} className={chip(cat === c.id)}>{c.emoji} {c.name}</Link>)}
        <span className="mx-1 hidden h-6 w-px bg-gray-200 sm:block" />
        <Link href={link({ rx: rx === "0" ? "" : "0" })} className={chip(rx === "0")}>No prescription needed</Link><Link href={link({ rx: rx === "1" ? "" : "1" })} className={chip(rx === "1")}>Rx only</Link>
      </div>
      <p className="mt-4 text-sm text-gray-500">{list.length} product{list.length === 1 ? "" : "s"}</p>
      {list.length === 0 ? <div className="mt-3"><EmptyState kind={ids.size && all.some((p) => ids.has(p.categoryId)) ? "search" : "none"} settings={s} actionHref="/medicine" /></div> :
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">{list.map((p) => <ProductCard key={p.id} p={p} whatsapp={s.whatsapp} />)}</div>}
    </div>
  );
}
