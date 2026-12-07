import { db } from "@/server/db";
import { normPhone } from "@/lib/format";
import { saveImage, MAX_UPLOAD_BYTES } from "@/server/storage";
import { ApiError, clientIp, handle, ok, rateLimit } from "@/server/http";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Public: a customer sends a prescription photo. multipart/form-data: file, phone, name?, note? */
export const POST = handle(async (req) => {
  rateLimit(`rx:${clientIp(req)}`, 5, 10 * 60_000);
  const form = await req.formData().catch(() => { throw new ApiError(400, "Send the photo as multipart/form-data"); });
  const file = form.get("file");
  if (!(file instanceof File)) throw new ApiError(400, "Choose a photo of your prescription");
  if (file.size > MAX_UPLOAD_BYTES) throw new ApiError(413, `Photo is too large (max ${MAX_UPLOAD_BYTES / 1024 / 1024} MB)`);
  const phone = normPhone(String(form.get("phone") ?? "").trim());
  if (!/^01[3-9]\d{8}$/.test(phone)) throw new ApiError(400, "Enter a valid mobile number (01XXXXXXXXX)");
  const img = await saveImage(Buffer.from(await file.arrayBuffer()), "general");
  const id = `rx_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  await db.put("prescriptions", { id, phone, name: String(form.get("name") ?? "").trim().slice(0, 80), note: String(form.get("note") ?? "").trim().slice(0, 300), image: img.url, status: "new", createdAt: new Date().toISOString() });
  return ok({ id }, 201);
});
