import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RewardsClient from "@/components/store/RewardsClient";
import { resolveFront } from "@/lib/front";
import { getOffers, getSettings } from "@/server/queries";
export const revalidate = 60;
export const metadata: Metadata = { title: "Rewards", description: "Earn points on every DaffoMart order." };

export default async function RewardsPage() {
  const [offers, s] = await Promise.all([getOffers(), getSettings()]);
  const rw = resolveFront(s.front).rewards;
  if (!rw.enabled) notFound();
  const coupons = offers.filter((o) => o.code).slice(0, 6).map((o) => ({
    id: o.id, title: o.discountType === "percent" ? `${o.discountValue}% OFF` : `৳${o.discountValue} OFF`, code: o.code || "",
    text: o.minOrder > 0 ? `On orders above ৳${o.minOrder}` : o.title,
  }));
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  return <RewardsClient coupons={coupons} site={site} perTaka={rw.perTaka} pointValue={rw.pointValue} tier={rw.tier} referralText={rw.referralText} />;
}
