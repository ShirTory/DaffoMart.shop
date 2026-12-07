"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";

type Sum = { points: number; history: { orderNo: string; createdAt: string; earned: number; used: number }[] };
type Coupon = { id: string; title: string; code: string; text: string };

export default function RewardsClient({ coupons, site, perTaka, pointValue, tier, referralText }: { coupons: Coupon[]; site: string; perTaka: number; pointValue: number; tier: number; referralText: string }) {
  const [phone, setPhone] = useState(""); const [d, setD] = useState<Sum | null>(null);
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [copied, setCopied] = useState(false);
  const load = async (ph: string) => {
    setBusy(true); setErr("");
    try { setD(await api<Sum>(`/api/rewards?phone=${encodeURIComponent(ph.trim())}`)); localStorage.setItem("dm-phone", ph.trim()); }
    catch (e) { setD(null); setErr(e instanceof Error ? e.message : "Could not load points"); }
    setBusy(false);
  };
  useEffect(() => { const p = localStorage.getItem("dm-phone"); if (p) { setPhone(p); void load(p); } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const points = d?.points ?? 0;
  const pct = Math.min(100, Math.round(((points % tier) / tier) * 100));
  const base = site || (typeof window !== "undefined" ? window.location.origin : "");
  const link = `${base}/?ref=${encodeURIComponent(phone.trim() || "friend")}`;
  const msg = encodeURIComponent(`Order grocery, medicine and food on DaffoMart, even at night: ${link}`);
  return (
    <div>
      <h1 className="flex items-center gap-3 text-3xl font-extrabold text-primary-deeper"><span aria-hidden>🎁</span>Rewards<span className="text-base font-medium text-gray-500">Shop more, earn more!</span></h1>
      <form className="mt-4 flex max-w-md gap-2" onSubmit={(e) => { e.preventDefault(); void load(phone); }}>
        <input className="input" inputMode="tel" placeholder="Your phone (01XXXXXXXXX)" value={phone} onChange={(e) => setPhone(e.target.value)} aria-label="Phone number" />
        <button className="btn-primary rounded-xl px-5" disabled={busy}>{busy ? "…" : "Show points"}</button>
      </form>
      {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <div className="overflow-hidden rounded-2xl bg-primary text-white shadow-card">
          <div className="p-5"><p className="font-semibold">Your Points Balance</p><p className="mt-1 text-6xl font-extrabold">{d ? points : "—"} <span className="text-2xl font-bold">Points</span></p>{d && <p className="mt-1 text-sm text-white/80">Worth ৳{points * pointValue} off your next order</p>}</div>
          <div className="bg-white p-5 text-primary-deeper"><p className="font-bold">Next milestone: {tier} points</p>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-gray-200"><div className="h-full rounded-full bg-accent" style={{ width: `${d ? pct : 0}%` }} /></div>
            <p className="mt-2 text-sm text-gray-600">🏆 Earn 1 point per ৳{perTaka} spent. 1 point = ৳{pointValue}. Use points at checkout.</p></div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-primary-light to-primary-soft p-5">
          <h2 className="text-2xl font-extrabold text-primary-deeper">Invite a friend!</h2><p className="text-sm text-gray-600">{referralText}</p>
          <div className="mt-3 flex overflow-hidden rounded-xl border-2 border-dashed border-primary bg-white"><input readOnly className="min-w-0 flex-1 px-3 text-xs" value={link} aria-label="Referral link" />
            <button type="button" className="bg-primary px-4 text-sm font-bold text-white" onClick={async () => { await navigator.clipboard?.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? "Copied" : "Copy Link"}</button></div>
          <div className="mt-3 flex items-center gap-2 text-sm font-semibold">Share via:
            <a className="rounded-full bg-green-500 px-3 py-1 text-white" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${msg}`}>WhatsApp</a>
            <a className="rounded-full bg-primary px-3 py-1 text-white" target="_blank" rel="noopener noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`}>Facebook</a></div>
        </div>
        <div className="card p-4"><h2 className="font-bold text-primary-deeper">🎟 Available Coupons</h2>
          {coupons.length === 0 ? <p className="mt-3 text-sm text-gray-500">No coupons right now. Check back soon.</p> : (
            <ul className="mt-3 space-y-2">{coupons.map((c) => <li key={c.id} className="rounded-xl bg-primary-soft p-3"><b className="text-primary">{c.title}</b><p className="text-xs text-gray-600">{c.text}</p>{c.code && <p className="mt-1 text-xs">Use code: <b className="font-mono text-primary-deeper">{c.code}</b></p>}</li>)}</ul>)}
          <Link href="/products?sale=1" className="mt-3 inline-block text-sm font-bold text-primary">See all offers →</Link>
        </div>
      </div>
      <section className="card mt-5 overflow-x-auto p-4"><h2 className="font-bold text-primary-deeper">🕘 Points History</h2>
        {!d ? <p className="mt-3 text-sm text-gray-500">Enter your phone number to see your points.</p> : d.history.length === 0 ? <p className="mt-3 text-sm text-gray-500">No points yet. You earn points after an order is delivered.</p> : (
          <table className="mt-3 w-full text-sm"><thead><tr className="bg-primary-soft text-left"><th className="p-2">Date</th><th className="p-2">Order</th><th className="p-2 text-right">Earned</th><th className="p-2 text-right">Used</th></tr></thead>
            <tbody>{d.history.map((o) => <tr key={o.orderNo} className="border-t"><td className="p-2">{new Date(o.createdAt).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</td><td className="p-2">#{o.orderNo}</td>
              <td className="p-2 text-right">{o.earned > 0 ? <span className="rounded-full bg-green-100 px-2 py-0.5 font-bold text-green-700">+{o.earned}</span> : "—"}</td><td className="p-2 text-right">{o.used > 0 ? <span className="rounded-full bg-red-100 px-2 py-0.5 font-bold text-red-600">−{o.used}</span> : "—"}</td></tr>)}</tbody></table>)}
      </section>
    </div>
  );
}
