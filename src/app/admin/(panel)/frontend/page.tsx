"use client";
import type { ReactNode } from "react";
import { ErrorBox, Field, ImageUpload, PageHeader, PageLoader, Toggle, useList } from "@/components/admin/ui";
import { useSettingsForm } from "@/components/admin/useSettingsForm";
import { resolveFront } from "@/lib/front";
import type { FrontConfig } from "@/lib/front";
import type { Category } from "@/lib/types";

const Sec = ({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) => (
  <section className="card p-5"><h2 className="text-lg font-bold text-primary-deeper">{title}</h2>{hint && <p className="text-xs text-gray-500">{hint}</p>}<div className="mt-3 grid gap-3 sm:grid-cols-2">{children}</div></section>
);
const Txt = ({ label, value, onChange, hint, className }: { label: string; value: string; onChange: (v: string) => void; hint?: string; className?: string }) => (
  <Field label={label} hint={hint} className={className}><input className="input" value={value} onChange={(e) => onChange(e.target.value)} /></Field>
);
const Num = ({ label, value, onChange, hint }: { label: string; value: number; onChange: (v: number) => void; hint?: string }) => (
  <Field label={label} hint={hint}><input className="input" type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} /></Field>
);

export default function FrontBuilderPage() {
  const { f, set, save, busy, loading, error, reload } = useSettingsForm(["front"]);
  const cats = useList<Category[]>("/api/categories");
  if (loading || !f) return <PageLoader />;
  if (error) return <ErrorBox msg={error} retry={reload} />;
  const fc = resolveFront(f.front);
  const upd = (fn: (c: FrontConfig) => void) => { const c = structuredClone(fc); fn(c); set("front", c); };
  const shopCats = (cats.data || []).filter((c) => c.kind !== "medicine");
  return (
    <div className="space-y-5">
      <PageHeader title="Front Builder" subtitle="Control the new storefront look from here: texts, photos, hours, cards, rewards. Press Save and it is live.">
        <a href="/" target="_blank" rel="noopener noreferrer" className="btn-outline px-4 py-2">Open website ↗</a>
        <button type="button" className="btn-outline px-4 py-2" onClick={() => { if (confirm("Reset the Front Builder to the default look? (Press Save afterwards)")) set("front", undefined); }}>Reset</button>
        <button type="button" className="btn-primary px-5 py-2" disabled={busy} onClick={() => save()}>{busy ? "Saving…" : "Save"}</button>
      </PageHeader>

      <Sec title="1. Night strip and location" hint="The blue strip above the header, and the 📍 area chip.">
        <div className="sm:col-span-2"><Toggle checked={fc.nightStrip.show} onChange={(v) => upd((c) => { c.nightStrip.show = v; })} label="Show the night delivery strip" /></div>
        <Num label="Night delivery starts (hour, 0–23)" value={fc.nightStrip.from} onChange={(v) => upd((c) => { c.nightStrip.from = v; })} hint="20 = 8 PM" />
        <Num label="Night delivery ends (hour, 0–23)" value={fc.nightStrip.to} onChange={(v) => upd((c) => { c.nightStrip.to = v; })} hint="3 = 3 AM" />
        <Txt label="Text while active" value={fc.nightStrip.activeText} onChange={(v) => upd((c) => { c.nightStrip.activeText = v; })} />
        <Txt label="Text while not active" value={fc.nightStrip.idleText} onChange={(v) => upd((c) => { c.nightStrip.idleText = v; })} />
        <Txt label="Delivery area name" value={fc.area} onChange={(v) => upd((c) => { c.area = v; })} />
        <div className="self-end"><Toggle checked={fc.showArea} onChange={(v) => upd((c) => { c.showArea = v; })} label="Show the area chip in the header" /></div>
      </Sec>

      <Sec title="2. Category bar" hint="The bar under the header (All Categories, Groceries, Medicines, Food).">
        <Toggle checked={fc.nav.show} onChange={(v) => upd((c) => { c.nav.show = v; })} label="Show the category bar" />
        <Toggle checked={fc.nav.showFee} onChange={(v) => upd((c) => { c.nav.showFee = v; })} label="Show “Delivery Fee / FREE above” note" />
      </Sec>

      <Sec title="3. Hero" hint="Shown on the home page when no banner is added in Appearance. Add a photo of your rider and a customer for the best look.">
        <div className="sm:col-span-2"><Toggle checked={fc.hero.show} onChange={(v) => upd((c) => { c.hero.show = v; })} label="Use this hero on the home page" /></div>
        <Txt label="Headline" value={fc.hero.line1} onChange={(v) => upd((c) => { c.hero.line1 = v; })} />
        <Txt label="Highlighted line (orange)" value={fc.hero.accent} onChange={(v) => upd((c) => { c.hero.accent = v; })} />
        <Txt label="Bangla line" value={fc.hero.bangla} onChange={(v) => upd((c) => { c.hero.bangla = v; })} />
        <Txt label="Button text" value={fc.hero.cta} onChange={(v) => upd((c) => { c.hero.cta = v; })} />
        <Txt label="Button link" value={fc.hero.ctaHref} onChange={(v) => upd((c) => { c.hero.ctaHref = v; })} hint="/food, /medicine, /products …" />
        <Txt label="Floating chip 1" value={fc.hero.chipA} onChange={(v) => upd((c) => { c.hero.chipA = v; })} />
        <Txt label="Floating chip 2" value={fc.hero.chipB} onChange={(v) => upd((c) => { c.hero.chipB = v; })} />
        {[0, 1, 2].map((i) => <Txt key={i} label={`Trust point ${i + 1}`} value={fc.hero.trust[i] || ""} onChange={(v) => upd((c) => { c.hero.trust[i] = v; })} />)}
        <div className="sm:col-span-2"><ImageUpload kind="banner" label="Hero photo (right side)" hint="Landscape photo, about 4:3." aspect="aspect-[4/3]" value={fc.hero.image} onChange={(url) => upd((c) => { c.hero.image = url; })} /></div>
      </Sec>

      <Sec title="4. Service cards" hint="Grocery / Medicine / Food cards under the hero. Add a photo or keep the emoji.">
        {fc.services.map((s, i) => (
          <div key={i} className="space-y-3 rounded-xl border p-3 sm:col-span-2">
            <Toggle checked={s.show} onChange={(v) => upd((c) => { c.services[i].show = v; })} label={`Card ${i + 1} visible`} />
            <div className="grid gap-3 sm:grid-cols-4">
              <Txt label="Emoji" value={s.icon} onChange={(v) => upd((c) => { c.services[i].icon = v; })} />
              <Txt label="Title" value={s.title} onChange={(v) => upd((c) => { c.services[i].title = v; })} />
              <Txt label="Text" value={s.text} onChange={(v) => upd((c) => { c.services[i].text = v; })} />
              <Txt label="Link" value={s.href} onChange={(v) => upd((c) => { c.services[i].href = v; })} />
            </div>
            <ImageUpload kind="category" label="Photo (optional)" aspect="aspect-square" value={s.image} onChange={(url) => upd((c) => { c.services[i].image = url; })} />
          </div>
        ))}
      </Sec>

      <Sec title="5. Night delivery banner">
        <div className="sm:col-span-2"><Toggle checked={fc.band.show} onChange={(v) => upd((c) => { c.band.show = v; })} label="Show the dark blue banner" /></div>
        <Txt label="First line" value={fc.band.line1} onChange={(v) => upd((c) => { c.band.line1 = v; })} />
        <Txt label="Highlighted line" value={fc.band.accent} onChange={(v) => upd((c) => { c.band.accent = v; })} />
      </Sec>

      <Sec title="6. Prescription upload card" hint="Customers upload a photo. You see it in Admin → Prescriptions.">
        <div className="sm:col-span-2"><Toggle checked={fc.rx.show} onChange={(v) => upd((c) => { c.rx.show = v; })} label="Show on home page (always shown on the Medicine page)" /></div>
        <Txt label="Title" value={fc.rx.title} onChange={(v) => upd((c) => { c.rx.title = v; })} />
        <Txt label="Text" value={fc.rx.text} onChange={(v) => upd((c) => { c.rx.text = v; })} />
      </Sec>

      <Sec title="6b. Medicine highlight" hint="Make medicine stand out: the Medicines link in the bar, a Quick Medicine row on the home page, and a trust strip on the Medicine page.">
        <Toggle checked={fc.medicine.highlightNav} onChange={(v) => upd((c) => { c.medicine.highlightNav = v; })} label="Highlight “Medicines” in the category bar" />
        <Toggle checked={fc.medicine.quick} onChange={(v) => upd((c) => { c.medicine.quick = v; })} label="Show “Quick Medicine” row on the home page" />
        <Txt label="Quick Medicine title" value={fc.medicine.quickTitle} onChange={(v) => upd((c) => { c.medicine.quickTitle = v; })} />
        <Toggle checked={fc.medicine.strip} onChange={(v) => upd((c) => { c.medicine.strip = v; })} label="Show trust strip on the Medicine page" />
        <Txt label="Trust strip text" value={fc.medicine.stripText} onChange={(v) => upd((c) => { c.medicine.stripText = v; })} className="sm:col-span-2" />
      </Sec>

      <Sec title="7. How it works">
        <div className="sm:col-span-2"><Toggle checked={fc.how.show} onChange={(v) => upd((c) => { c.how.show = v; })} label="Show this section" /></div>
        <Txt label="Section title" value={fc.how.title} onChange={(v) => upd((c) => { c.how.title = v; })} className="sm:col-span-2" />
        {fc.how.steps.map((s, i) => (
          <div key={i} className="grid gap-3 sm:col-span-2 sm:grid-cols-3">
            <Txt label={`Step ${i + 1} emoji`} value={s.icon} onChange={(v) => upd((c) => { c.how.steps[i].icon = v; })} />
            <Txt label="Title" value={s.title} onChange={(v) => upd((c) => { c.how.steps[i].title = v; })} />
            <Txt label="Text" value={s.text} onChange={(v) => upd((c) => { c.how.steps[i].text = v; })} />
          </div>
        ))}
      </Sec>

      <Sec title="8. Rewards" hint="Points are earned when an order is delivered. Customers can use them at checkout.">
        <Toggle checked={fc.rewards.enabled} onChange={(v) => upd((c) => { c.rewards.enabled = v; })} label="Rewards system on (page, checkout, menu)" />
        <Toggle checked={fc.rewards.bannerShow} onChange={(v) => upd((c) => { c.rewards.bannerShow = v; })} label="Show rewards banner on home page" />
        <Num label="Earn 1 point per ৳ …" value={fc.rewards.perTaka} onChange={(v) => upd((c) => { c.rewards.perTaka = Math.max(1, v); })} hint="10 = 1 point for every ৳10 spent" />
        <Num label="1 point is worth ৳ …" value={fc.rewards.pointValue} onChange={(v) => upd((c) => { c.rewards.pointValue = Math.max(0, v); })} hint="Discount value when the customer uses points. 0 turns redeeming off." />
        <Num label="Progress bar milestone (points)" value={fc.rewards.tier} onChange={(v) => upd((c) => { c.rewards.tier = Math.max(1, v); })} />
        <Txt label="Banner title" value={fc.rewards.title} onChange={(v) => upd((c) => { c.rewards.title = v; })} />
        <Txt label="Banner text" value={fc.rewards.text} onChange={(v) => upd((c) => { c.rewards.text = v; })} />
        <Txt label="Banner button" value={fc.rewards.cta} onChange={(v) => upd((c) => { c.rewards.cta = v; })} />
        <Txt label="Invite-a-friend text" value={fc.rewards.referralText} onChange={(v) => upd((c) => { c.rewards.referralText = v; })} className="sm:col-span-2" />
      </Sec>

      <Sec title="9. Food tab and mobile menu" hint="Choose which categories belong to the “Food” tab on the Food & Grocery page. Nothing selected = categories with food-like names.">
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          {shopCats.map((c) => { const on = fc.foodCatIds.includes(c.id); return (
            <button key={c.id} type="button" className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${on ? "border-primary bg-primary text-white" : "text-gray-600"}`} onClick={() => upd((x) => { x.foodCatIds = on ? x.foodCatIds.filter((i) => i !== c.id) : [...x.foodCatIds, c.id]; })}>{c.emoji} {c.name}</button>
          ); })}
          {shopCats.length === 0 && <p className="text-sm text-gray-500">No categories yet. Add some in Admin → Categories.</p>}
        </div>
        <Txt label="Mobile menu: “Categories” label" value={fc.bottomNav.categories} onChange={(v) => upd((c) => { c.bottomNav.categories = v; })} />
        <Txt label="Mobile menu: “Rewards” label" value={fc.bottomNav.rewards} onChange={(v) => upd((c) => { c.bottomNav.rewards = v; })} />
      </Sec>

      <div className="sticky bottom-3 flex justify-end"><button type="button" className="btn-primary px-8 py-3 shadow-pop" disabled={busy} onClick={() => save()}>{busy ? "Saving…" : "Save changes"}</button></div>
    </div>
  );
}
