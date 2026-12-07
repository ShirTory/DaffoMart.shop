import { db } from "@/server/db";
import { requireAdmin } from "@/server/auth";
import { ApiError, handle, ok, readJson } from "@/server/http";
export const dynamic = "force-dynamic";
type Rx = { id: string; status: string; createdAt: string };

export const GET = handle(async () => { await requireAdmin(); return ok((await db.list<Rx>("prescriptions")).sort((a, b) => b.createdAt.localeCompare(a.createdAt))); });
export const PATCH = handle(async (req) => {
  await requireAdmin();
  const b = (await readJson(req)) as { id?: string; status?: string };
  const cur = b.id ? await db.get<Rx>("prescriptions", b.id) : null;
  if (!cur || !["new", "contacted", "done"].includes(b.status || "")) throw new ApiError(400, "Invalid request");
  await db.put("prescriptions", { ...cur, status: b.status }); return ok({ id: cur.id });
});
export const DELETE = handle(async (req) => {
  await requireAdmin();
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!id) throw new ApiError(400, "Missing id");
  await db.remove("prescriptions", id); return ok({ id });
});
