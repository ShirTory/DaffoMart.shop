"use client";
import Link from "next/link";
import { useCart } from "@/lib/store";
import { lineKey } from "@/lib/cartRules";
import { useMounted } from "@/lib/hooks";

/** Live cart sidebar for the Food & Grocery page. */
export default function CartPanel({ fee, freeOver }: { fee: number; freeOver: number }) {
  const mounted = useMounted();
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const list = mounted ? items : [];
  const sub = list.reduce((n, i) => n + i.price * i.qty, 0);
  const delivery = list.length === 0 ? 0 : freeOver > 0 && sub >= freeOver ? 0 : fee;
  const left = Math.max(0, freeOver - sub);
  const pct = freeOver > 0 ? Math.min(100, Math.round((sub / freeOver) * 100)) : 100;
  return (
    <aside className="card sticky top-24 h-fit p-4" aria-label="Your cart">
      <h2 className="flex items-center gap-2 font-bold text-primary-deeper">🛒 Your Cart</h2>
      {list.length === 0 ? <p className="mt-4 text-sm text-gray-500">Your cart is empty. Add something tasty.</p> : (
        <ul className="mt-3 divide-y">
          {list.map((i) => { const k = lineKey(i); return (
            <li key={k} className="flex gap-3 py-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-primary-soft text-2xl">
                {i.image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={i.image} alt="" className="h-full w-full object-cover" /> : i.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{i.name}</p>
                <p className="text-sm font-bold text-primary">৳{i.price}</p>
                <div className="mt-1 flex items-center gap-2">
                  <button type="button" className="h-6 w-6 rounded border text-sm" onClick={() => setQty(k, i.qty - 1)} aria-label="Decrease">−</button>
                  <span className="w-5 text-center text-sm">{i.qty}</span>
                  <button type="button" className="h-6 w-6 rounded border text-sm" onClick={() => setQty(k, i.qty + 1)} aria-label="Increase">+</button>
                  <button type="button" className="ml-auto text-xs text-red-500" onClick={() => remove(k)}>Remove</button>
                </div>
              </div>
            </li>
          ); })}
        </ul>
      )}
      <dl className="mt-2 space-y-1 border-t pt-3 text-sm">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>৳{sub}</dd></div>
        <div className="flex justify-between"><dt>Delivery Fee</dt><dd>{delivery === 0 && list.length ? "FREE" : `৳${delivery}`}</dd></div>
        <div className="flex justify-between border-t pt-2 text-base font-extrabold"><dt>Total</dt><dd>৳{sub + delivery}</dd></div>
      </dl>
      {list.length > 0 && freeOver > 0 && (
        <div className="mt-3 rounded-xl bg-primary-soft p-3 text-xs font-semibold text-primary-deeper">
          {left > 0 ? `🎁 Add ৳${left} more for FREE delivery!` : "🎉 You get FREE delivery!"}
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-green-500" style={{ width: `${pct}%` }} /></div>
        </div>
      )}
      <Link href={list.length ? "/checkout" : "/food"} className="btn-accent mt-3 w-full rounded-xl py-2.5">{list.length ? "Checkout →" : "Start shopping"}</Link>
    </aside>
  );
}
