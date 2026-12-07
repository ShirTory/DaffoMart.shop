"use client";
import { useEffect, useState } from "react";
import { hour12, isNight } from "@/lib/front";

export default function NightPill({ className = "", from = 20, to = 3 }: { className?: string; from?: number; to?: number }) {
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => { const tick = () => setOn(isNight(from, to)); tick(); const id = setInterval(tick, 60000); return () => clearInterval(id); }, [from, to]);
  if (on === null) return null;
  return (
    <span className={`items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${on ? "bg-[#0F1B3D] text-[#FFB066]" : "bg-black/10"} ${className}`}>
      🌙 {on ? `Night delivery active · until ${hour12(to)}` : `Night delivery from ${hour12(from)}`}
    </span>
  );
}
