"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/store";
import { useWishlist } from "@/lib/wishlist";
import { useEffect, useState } from "react";
import { useFlags, useT } from "./TextsProvider";

const tabs: { href: string; key: string; icon: string; label?: string }[] = [
  { href: "/", key: "nav.home", icon: "M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V9.5z" },
  { href: "/food", key: "nav.categories", label: "Categories", icon: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" },
  { href: "/cart", key: "nav.cart", icon: "M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 7H6M10 21h.01M18 21h.01" },
  { href: "/rewards", key: "nav.rewards", label: "Rewards", icon: "M20 12v9H4v-9M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z" },
  { href: "/orders", key: "nav.orders", icon: "M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2" },
];

export default function BottomNav({ labels, showRewards = true }: { labels?: { categories: string; rewards: string }; showRewards?: boolean }) {
  const path = usePathname(); const t = useT(); const flags = useFlags();
  const count = useCart((s) => s.items.reduce((n, i) => n + i.qty, 0));
  const wish = useWishlist((s) => s.items.length);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-white/95 backdrop-blur md:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }} aria-label="Mobile">
      <div className="mx-auto flex max-w-lg items-stretch justify-around">
        {tabs.filter((x) => (flags.showWishlist || x.href !== "/wishlist") && (showRewards || x.href !== "/rewards")).map((x) => {
          const active = x.href === "/" ? path === "/" : path.startsWith(x.href);
          const badge = x.href === "/cart" ? count : x.href === "/wishlist" ? wish : 0;
          return (
            <Link key={x.href} href={x.href} className={`relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-semibold ${active ? "text-primary" : "text-gray-500"}`}>
              <svg viewBox="0 0 24 24" className={`h-6 w-6 ${x.href === "/cart" && mounted && count > 0 ? "cart-live rounded-full" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={x.icon} /></svg>
              {x.href === "/food" ? labels?.categories || x.label : x.href === "/rewards" ? labels?.rewards || x.label : t(x.key)}
              {mounted && badge > 0 && <span key={badge} className="cart-badge-pop absolute right-[18%] top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">{badge}</span>}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
