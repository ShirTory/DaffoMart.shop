/** Front Builder: everything the storefront shows on the new DaffoMart look, editable in Admin → Front Builder. */
export interface FrontService { show: boolean; icon: string; image?: string; title: string; text: string; href: string }
export interface FrontStep { icon: string; title: string; text: string }
export interface FrontConfig {
  nightStrip: { show: boolean; from: number; to: number; activeText: string; idleText: string };
  area: string; showArea: boolean;
  nav: { show: boolean; showFee: boolean };
  hero: { show: boolean; line1: string; accent: string; bangla: string; cta: string; ctaHref: string; image?: string; trust: string[]; chipA: string; chipB: string };
  services: FrontService[];
  band: { show: boolean; line1: string; accent: string };
  rx: { show: boolean; title: string; text: string };
  how: { show: boolean; title: string; steps: FrontStep[] };
  rewards: { enabled: boolean; bannerShow: boolean; title: string; text: string; cta: string; perTaka: number; pointValue: number; tier: number; referralText: string };
  medicine: { highlightNav: boolean; quick: boolean; quickTitle: string; strip: boolean; stripText: string };
  foodCatIds: string[];
  bottomNav: { categories: string; rewards: string };
}

export const FRONT_DEFAULTS: FrontConfig = {
  nightStrip: { show: true, from: 20, to: 3, activeText: "Night Delivery Active", idleText: "Night Delivery" },
  area: "DIU Area, Ashulia", showArea: true,
  nav: { show: true, showFee: true },
  hero: { show: true, line1: "Grocery, Medicine & Food.", accent: "Even at Night.", bangla: "ঘরে বসেই অর্ডার করুন", cta: "Order Now", ctaHref: "/food", trust: ["⚡ Fast Delivery", "🛡 Licensed Pharmacies", "🌙 Safe Night Delivery"], chipA: "⏱ 25–35 min", chipB: "📍 Live Tracking", image: "/front/hero.jpg" },
  services: [
    { show: true, icon: "🧺", image: "/front/grocery.jpg", title: "Grocery", text: "Fresh & daily essentials", href: "/food" },
    { show: true, icon: "💊", image: "/front/medicine.jpg", title: "Medicine", text: "From trusted pharmacies", href: "/medicine" },
    { show: true, icon: "🍔", image: "/front/food.jpg", title: "Food", text: "Your favorite restaurants", href: "/food?tab=food" },
  ],
  band: { show: true, line1: "Don’t go out at night.", accent: "We’ll bring it to you." },
  rx: { show: true, title: "Upload Prescription", text: "Send a photo of your prescription. Our pharmacist will confirm your order." },
  how: { show: true, title: "How it works", steps: [
    { icon: "🧺", title: "Choose", text: "Browse your essentials" }, { icon: "🛒", title: "Add to cart", text: "Pick what you need" },
    { icon: "💳", title: "Pay", text: "COD / bKash / Nagad" }, { icon: "🚪", title: "Get it at your door", text: "We’ll deliver it" } ] },
  rewards: { enabled: true, bannerShow: true, title: "Earn points on every order.", text: "Collect points and use them as discount on your next order.", cta: "Join Rewards →", perTaka: 10, pointValue: 1, tier: 200, referralText: "Share DaffoMart with friends and classmates." },
  medicine: { highlightNav: true, quick: true, quickTitle: "Quick Medicine", strip: true, stripText: "Licensed pharmacies only · Safe · Genuine · Trusted" },
  foodCatIds: [],
  bottomNav: { categories: "Categories", rewards: "Rewards" },
};

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
function merge<T>(base: T, over: unknown): T {
  if (Array.isArray(base)) {
    if (!Array.isArray(over) || over.length === 0) return base;
    return over.map((x, i) => (isObj(base[i]) ? merge(base[i], x) : x)) as unknown as T;
  }
  if (isObj(base)) {
    const o = isObj(over) ? over : {}; const out: Record<string, unknown> = {};
    for (const k of Object.keys(base)) out[k] = merge((base as Record<string, unknown>)[k], o[k]);
    for (const k of Object.keys(o)) if (!(k in out) && o[k] !== null && o[k] !== undefined) out[k] = o[k]; // optional keys (image …)
    return out as T;
  }
  return (over !== undefined && over !== null && typeof over === typeof base ? over : base) as T;
}
/** Saved Front Builder settings merged over the defaults (so a missing field never breaks the page). */
export const resolveFront = (raw?: unknown): FrontConfig => merge(FRONT_DEFAULTS, raw);
export const hour12 = (h: number) => `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;
export const isNight = (from: number, to: number, h = new Date().getHours()) => (from > to ? h >= from || h < to : h >= from && h < to);
