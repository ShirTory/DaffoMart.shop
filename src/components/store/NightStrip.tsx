"use client";
import { useEffect, useState } from "react";
import { hour12, isNight } from "@/lib/front";
import type { FrontConfig } from "@/lib/front";

/** Thin strip above the header. Texts and hours come from Admin → Front Builder. */
export default function NightStrip({ cfg }: { cfg: FrontConfig["nightStrip"] }) {
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => { const tick = () => setOn(isNight(cfg.from, cfg.to)); tick(); const id = setInterval(tick, 60000); return () => clearInterval(id); }, [cfg.from, cfg.to]);
  if (!cfg.show || on === null) return null;
  return (
    <div className="bg-primary text-center text-xs font-semibold text-white sm:text-sm">
      <div className="px-3 py-1.5"><span className="text-[#FFD166]">🌙 {on ? cfg.activeText : cfg.idleText}</span> · {on ? `Open until ${hour12(cfg.to)}` : `Starts at ${hour12(cfg.from)}`}</div>
    </div>
  );
}
