import { normPhone } from "@/lib/format";
import { ApiError, clientIp, handle, ok, rateLimit } from "@/server/http";
import { rewardSummary } from "@/server/rewards";
import { getSettings } from "@/server/services";
export const dynamic = "force-dynamic";

/** Public: reward points for a phone number. */
export const GET = handle(async (req) => {
  rateLimit(`rewards:${clientIp(req)}`, 20, 10 * 60_000);
  const phone = normPhone((new URL(req.url).searchParams.get("phone") ?? "").trim());
  if (!/^01[3-9]\d{8}$/.test(phone)) throw new ApiError(400, "Enter a valid mobile number (01XXXXXXXXX)");
  return ok(await rewardSummary(phone, (await getSettings()).front));
});
