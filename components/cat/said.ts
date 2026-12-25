import type { Rand } from "./mind";

/* What it has said already, in this tab. It outlives a reload, so nobody hears a line twice until the others were used, and never twice close together. */
const STORE = "cat-said", CLOSE = 16;
const read = (): string[] => { try { const l = JSON.parse(sessionStorage.getItem(STORE) ?? "[]"); return Array.isArray(l) ? l : []; } catch { return []; } };
let said: string[] | null = null;

/** A line nobody heard yet, or else the one heard longest ago. Empty when all of them were said just now: then it keeps quiet. */
export const pick = (rand: Rand, list: readonly string[], fits: (l: string) => boolean = () => true) => {
  const before = (said ??= read()), late = before.slice(-CLOSE), can = list.filter((l) => fits(l) && !late.includes(l)); if (!can.length) return "";
  const fresh = can.filter((l) => !before.includes(l)), line = fresh.length ? fresh[(rand() * fresh.length) | 0] : can.reduce((a, b) => (before.indexOf(b) < before.indexOf(a) ? b : a));
  said = [...before.filter((l) => l !== line), line].slice(-400); try { sessionStorage.setItem(STORE, JSON.stringify(said)); } catch {} return line;
};
