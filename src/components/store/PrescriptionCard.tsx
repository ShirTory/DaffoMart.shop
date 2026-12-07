"use client";
import { useRef, useState } from "react";

/** Upload Prescription: the customer picks/takes a photo, it is saved for the pharmacist (Admin → Prescriptions). */
export default function PrescriptionCard({ whatsapp, title = "Upload Prescription", text = "Send a photo of your prescription. Our pharmacist will confirm your order.", className = "" }: { whatsapp?: string; title?: string; text?: string; className?: string }) {
  const cam = useRef<HTMLInputElement>(null); const gal = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null); const [phone, setPhone] = useState(""); const [name, setName] = useState("");
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(""); const [done, setDone] = useState(false);
  const wa = (whatsapp || "").replace(/\D/g, "");
  const send = async () => {
    if (!file) return setMsg("Choose a photo first.");
    setBusy(true); setMsg("");
    try {
      const fd = new FormData(); fd.append("file", file); fd.append("phone", phone); fd.append("name", name);
      const r = await fetch("/api/prescriptions", { method: "POST", body: fd }); const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j?.error || j?.message || "Could not send. Please try again.");
      setDone(true); setFile(null);
    } catch (e) { setMsg(e instanceof Error ? e.message : "Could not send. Please try again."); }
    setBusy(false);
  };
  return (
    <div className={`rounded-2xl border-2 border-dashed border-primary/40 bg-primary-soft p-5 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4"><span className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-3xl shadow-card" aria-hidden>℞</span>
          <div><h3 className="text-lg font-bold text-primary-deeper">{title}</h3><p className="text-sm text-gray-600">{text}</p></div></div>
        {!done && <div className="flex gap-2">
          <button type="button" className="btn-accent rounded-xl px-4 py-2.5 text-sm" onClick={() => cam.current?.click()}>📷 Camera</button>
          <button type="button" className="btn-outline rounded-xl px-4 py-2.5 text-sm" onClick={() => gal.current?.click()}>🖼 Gallery</button>
        </div>}
      </div>
      <input ref={cam} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { setFile(e.target.files?.[0] || null); setMsg(""); }} />
      <input ref={gal} type="file" accept="image/*" className="hidden" onChange={(e) => { setFile(e.target.files?.[0] || null); setMsg(""); }} />
      {done ? <p className="mt-3 rounded-xl bg-green-50 p-3 text-sm font-semibold text-green-700">✅ Prescription received. Our pharmacist will call you soon.</p> : file && (
        <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <input className="input" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
          <input className="input" inputMode="tel" placeholder="Phone (01XXXXXXXXX)" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <button type="button" className="btn-primary rounded-xl px-5" disabled={busy} onClick={send}>{busy ? "Sending…" : "Send"}</button>
          <p className="text-xs text-gray-500 sm:col-span-3">Selected: {file.name}</p>
        </div>
      )}
      {msg && <p className="mt-2 text-sm text-red-600">{msg}</p>}
      {wa && !done && <p className="mt-3 text-xs text-gray-500">Prefer WhatsApp? <a className="font-semibold text-primary underline" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${wa}?text=${encodeURIComponent("Hello, I want to send my prescription.")}`}>Send it there</a></p>}
    </div>
  );
}
