import type { Metadata } from "next";
import Link from "next/link";
import ProductCard from "@/components/store/ProductCard";
import CartPanel from "@/components/store/CartPanel";
import { isFoodCat } from "@/lib/brand";
import { resolveFront } from "@/lib/front";
import { getActiveProducts, getCategories, getSettings } from "@/server/queries";
export const revalidate = 60;
export const metadata: Metadata = { title: "Food & Grocery", description: "Fresh and essential items, delivered to your door, even at night." };

type SP = { tab?: string; cat?: string; sort?: string; max?: string; q?: string };

export default async function FoodGroceryPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const tab = sp.tab === "food" ? "food" : "grocery";
  const [all, categories, s] = await Promise.all([getActiveProducts(), getCategories(), getSettings()]);
  const front = resolveFront(s.front);
  const isFood = (c: { id: string; name: string }) => (front.foodCatIds.length ? front.foodCatIds.includes(c.id) : isFoodCat(c));
  const tabCats = categories.filter((c) => c.kind !== "medicine" && isFood(c) === (tab === "food"));
  const ids = new Set(tabCats.map((c) => c.id));
  const cat = sp.cat && ids.has(sp.cat) ? sp.cat : "";
  const q = (sp.q || "").toLowerCase();
  const list = all.filter((p) => ids.has(p.categoryId) && (!cat || p.categoryId === cat) && (!sp.max || p.price <= Number(sp.max)) && (!q || p.name.toLowerCase().includes(q)));
  if (sp.sort === "price_asc") list.sort((a, b) => a.price - b.price);
  else if (sp.sort === "price_desc") list.sort((a, b) => b.price - a.price);
  else list.sort((a, b) => b.sold - a.sold || b.createdAt.localeCompare(a.createdAt));
  const link = (o: Record<string, string>) => {
    const p = new URLSearchParams(Object.entries({ tab, cat, sort: sp.sort || "", max: sp.max || "", q: sp.q || "", ...o }).filter(([k, v]) => v && !(k === "tab" && v === "grocery")) as [string, string][]);
    const str = p.toString(); return `/food${str ? `?${str}` : ""}`;
  };
  const chip = (on: boolean) => `block rounded-lg px-3 py-2 text-sm font-medium transition ${on ? "bg-primary text-white" : "text-gray-700 hover:bg-primary-soft"}`;
  const tabCls = (on: boolean) => `inline-flex items-center gap-2 rounded-full px-8 py-3 text-lg font-bold transition ${on ? "bg-primary text-white shadow-card" : "text-primary-deeper hover:bg-white"}`;
  return (
    <div>
      <nav className="text-sm text-gray-500" aria-label="Breadcrumb"><Link href="/" className="text-primary">Home</Link> › Food &amp; Grocery</nav>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-3xl font-extrabold text-primary-deeper">Food &amp; Grocery</h1><p className="text-gray-500">Fresh and essential items, delivered to your door.</p></div>
        <div className="flex gap-1 rounded-full bg-primary-soft p-1.5"><Link href={link({ tab: "grocery", cat: "" })} className={tabCls(tab === "grocery")}>🛒 Grocery</Link><Link href={link({ tab: "food", cat: "" })} className={tabCls(tab === "food")}>🍔 Food</Link></div>
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-[220px_1fr] xl:grid-cols-[220px_1fr_290px]">
        <aside className="card h-fit p-4">
          <h2 className="mb-2 font-bold text-primary-deeper">Categories</h2>
          <Link href={link({ cat: "" })} className={chip(!cat)}>All</Link>
          {tabCats.map((c) => <Link key={c.id} href={link({ cat: c.id })} className={chip(cat === c.id)}>{c.emoji} {c.name}</Link>)}
          <h2 className="mb-2 mt-4 font-bold text-primary-deeper">Price Range</h2>
          <div className="flex flex-wrap gap-1.5">{["", "100", "300", "500", "1000"].map((m) => <Link key={m} href={link({ max: m })} className={`rounded-full border px-3 py-1 text-xs font-semibold ${(sp.max || "") === m ? "border-primary bg-primary text-white" : "text-gray-600"}`}>{m ? `≤ ৳${m}` : "Any"}</Link>)}</div>
        </aside>
        <section>
          <div className="mb-3 flex flex-wrap items-center gap-2 text-sm"><span className="font-semibold text-gray-600">Sort by:</span>
            {[["", "Popularity"], ["price_asc", "Price: low to high"], ["price_desc", "Price: high to low"]].map(([v, l]) => <Link key={v} href={link({ sort: v })} className={`rounded-full border px-3 py-1.5 font-semibold ${(sp.sort || "") === v ? "border-primary bg-primary-soft text-primary" : "text-gray-600"}`}>{l}</Link>)}
          </div>
          {list.length === 0 ? (
            <p className="card p-8 text-center text-gray-500">{tabCats.length === 0 ? (tab === "food" ? "No Food category yet. In Admin → Categories, add a category with “Food” in its name (e.g. Biriyani, Burgers, Tea & Coffee)." : "No grocery items yet.") : "No items found. Try another category or price."}</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-4">{list.map((p) => <ProductCard key={p.id} p={p} whatsapp={s.whatsapp} />)}</div>
          )}
        </section>
        <div className="hidden xl:block"><CartPanel fee={s.deliveryInside} freeOver={s.freeDeliveryOver} /></div>
      </div>
    </div>
  );
}
