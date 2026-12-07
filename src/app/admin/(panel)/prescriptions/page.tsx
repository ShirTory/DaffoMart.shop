"use client";
import { api } from "@/lib/api";
import { ErrorBox, PageHeader, PageLoader, useList, useToast } from "@/components/admin/ui";

type Rx = { id: string; name: string; phone: string; note?: string; image: string; status: "new" | "contacted" | "done"; createdAt: string };

/* eslint-disable @next/next/no-img-element */
export default function PrescriptionsPage() {
  const toast = useToast();
  const { data, loading, error, reload } = useList<Rx[]>("/api/admin/prescriptions");
  if (loading) return <PageLoader />;
  if (error || !data) return <ErrorBox msg={error || "Could not load"} retry={reload} />;
  const setStatus = async (id: string, status: string) => { try { await api("/api/admin/prescriptions", { method: "PATCH", body: { id, status } }); reload(); } catch (e) { toast(e instanceof Error ? e.message : "Failed", "err"); } };
  const del = async (id: string) => { if (!confirm("Delete this prescription?")) return; try { await api(`/api/admin/prescriptions?id=${encodeURIComponent(id)}`, { method: "DELETE" }); reload(); } catch (e) { toast(e instanceof Error ? e.message : "Failed", "err"); } };
  return (
    <div>
      <PageHeader title="Prescriptions" subtitle="Photos sent by customers from the Medicine page. Call the customer, then mark it as contacted / done." />
      {data.length === 0 ? <p className="card p-8 text-center text-gray-500">No prescriptions yet.</p> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((r) => (
            <div key={r.id} className="card overflow-hidden">
              <a href={r.image} target="_blank" rel="noopener noreferrer"><img src={r.image} alt="Prescription" className="h-56 w-full bg-gray-100 object-contain" /></a>
              <div className="space-y-2 p-4 text-sm">
                <div className="flex justify-between gap-2"><b>{r.name || "Customer"}</b><span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleString("en-GB")}</span></div>
                <div className="flex gap-3 text-primary"><a href={`tel:${r.phone}`}>📞 {r.phone}</a><a target="_blank" rel="noopener noreferrer" href={`https://wa.me/88${r.phone}`}>WhatsApp</a></div>
                {r.note && <p className="text-gray-600">{r.note}</p>}
                <div className="flex items-center gap-2">
                  <select className="input" value={r.status} onChange={(e) => setStatus(r.id, e.target.value)}><option value="new">New</option><option value="contacted">Contacted</option><option value="done">Done</option></select>
                  <button type="button" className="btn-outline px-3 py-2 text-red-600" onClick={() => del(r.id)}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
