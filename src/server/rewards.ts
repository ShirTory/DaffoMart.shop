import { db } from "./db";
import { resolveFront } from "@/lib/front";
import type { Order } from "@/lib/types";

const OUT = new Set(["cancelled", "returned"]);
/** Points = delivered orders (1 point per `perTaka` ৳ of the order total) minus points already used on live orders. */
export async function rewardSummary(phone: string, front: unknown) {
  const rw = resolveFront(front).rewards;
  const orders = await db.find<Order>("orders", "phone", phone);
  const earnedOf = (o: Order) => (o.status === "delivered" ? Math.floor(o.total / Math.max(1, rw.perTaka)) : 0);
  const usedOf = (o: Order) => (OUT.has(o.status) ? 0 : o.pointsUsed || 0);
  const earned = orders.reduce((n, o) => n + earnedOf(o), 0);
  const used = orders.reduce((n, o) => n + usedOf(o), 0);
  const history = orders.filter((o) => earnedOf(o) > 0 || usedOf(o) > 0).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 30)
    .map((o) => ({ orderNo: o.orderNo, createdAt: o.createdAt, earned: earnedOf(o), used: usedOf(o) }));
  return { enabled: rw.enabled, points: Math.max(0, earned - used), perTaka: rw.perTaka, pointValue: rw.pointValue, tier: rw.tier, history };
}
