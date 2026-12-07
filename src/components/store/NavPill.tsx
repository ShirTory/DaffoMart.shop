"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Category-bar link. `highlight` makes it stand out (Medicine); it turns solid blue while that page is open. */
export default function NavPill({ href, children, highlight = false, activePrefix }: { href: string; children: ReactNode; highlight?: boolean; activePrefix?: string }) {
  const path = usePathname() || "";
  const on = !!activePrefix && path.startsWith(activePrefix);
  const base = "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition";
  const look = on ? "bg-primary text-white shadow-card" : highlight ? "bg-white text-primary ring-2 ring-accent/50 hover:ring-accent" : "text-primary-deeper hover:bg-white";
  return <Link href={href} className={`${base} ${look}`}>{children}</Link>;
}
