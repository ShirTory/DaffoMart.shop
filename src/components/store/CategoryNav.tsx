import Link from "next/link";
import type { Category, StoreSettings } from "@/lib/types";
import type { FrontConfig } from "@/lib/front";
import NavPill from "./NavPill";

/** Second bar under the header: All Categories menu, Groceries / Medicines / Food, delivery fee note. */
export default function CategoryNav({ settings: s, categories, cfg, highlightMed = true }: { settings: StoreSettings; categories: Category[]; cfg: FrontConfig["nav"]; highlightMed?: boolean }) {
  if (!cfg.show) return null;
  return (
    <div className="hidden border-b bg-primary-soft md:block">
      <div className="page-w mx-auto flex items-center gap-1 px-4 py-2">
        <details className="group relative mr-2">
          <summary className="btn-primary cursor-pointer list-none rounded-xl px-4 py-2 text-sm">☰ All Categories ▾</summary>
          <div className="absolute left-0 top-full z-40 mt-1 max-h-80 w-64 overflow-auto rounded-xl border bg-white p-2 shadow-pop">
            {categories.map((c) => <Link key={c.id} href={`/products?cat=${c.id}`} className="block rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-primary-soft">{c.emoji} {c.name}</Link>)}
          </div>
        </details>
        <NavPill href="/food">🛒 Groceries</NavPill>
        {s.showMedicine !== false && <NavPill href="/medicine" highlight={highlightMed} activePrefix="/medicine">💊 Medicines</NavPill>}
        <NavPill href="/food?tab=food">🍴 Food</NavPill>
        {cfg.showFee && <span className="ml-auto whitespace-nowrap rounded-lg bg-white/70 px-3 py-1.5 text-xs text-primary-dark">🚚 Delivery Fee: ৳{s.deliveryInside} · <b className="text-green-600">FREE</b> above ৳{s.freeDeliveryOver}</span>}
      </div>
    </div>
  );
}
