import { isNight as _n, hour12 as _h } from "./front";
export const hour12 = _h; export const isNight = _n;
/** Fallback when no Food categories are chosen in Admin → Front Builder: a category counts as Food when its name looks like food. */
export const isFoodCat = (c: { name: string }) => /food|biriyani|biryani|khichuri|burger|tea|coffee|restaurant|meal|lunch|dinner|snack|drink|pizza|fast/i.test(c.name);
