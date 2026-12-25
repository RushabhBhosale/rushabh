/* What the cat feels, and what it remembers about this visitor. No drawing and no page here, so every rule can be tried on its own.
   Everything stays in this browser tab (sessionStorage) and is gone when the tab closes. */
export type Mood = "curious" | "playful" | "happy" | "annoyed" | "angry" | "tired";
export type Deed = "pet" | "poke" | "tail" | "wake" | "drag" | "shake" | "throw" | "chase" | "caught" | "feed" | "rescue";
export type Rand = () => number;
type Memory = Record<Deed, number> & { trust: number };

/** The same seed always gives the same cat: used by the test mode. */
export const seeded = (seed: number): Rand => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const STORE = "cat", fresh = (): Memory => ({ pet: 0, poke: 0, tail: 0, wake: 0, drag: 0, shake: 0, throw: 0, chase: 0, caught: 0, feed: 0, rescue: 0, trust: 50 });
/* How much each deed annoys, pleases and costs trust */
const EFFECT: Record<Deed, [cross: number, joy: number, trust: number]> = { pet: [-9, 30, 4], poke: [11, -15, -2], tail: [24, -40, -6], wake: [22, -20, -4], drag: [5, -4, -0.6], shake: [18, -40, -4], throw: [9, 4, -1], chase: [5, -4, -0.5], caught: [-80, 10, 6], feed: [-20, 30, 8], rescue: [-40, 40, 12] };

export function createMind(keep = true) {
  let memory = fresh(); try { const old = keep && sessionStorage.getItem(STORE); if (old) memory = { ...memory, ...JSON.parse(old) }; } catch {}
  let cross = 0, joy = 0, energy = 1, play = 0, mood: Mood = "curious", since = 0, saved = 0;
  const save = () => { if (keep) try { sessionStorage.setItem(STORE, JSON.stringify(memory)); } catch {} };
  /* Moods have a way in and a lower way out, so it never flickers between two */
  const settle = () => {
    const was = mood;
    if (mood === "angry" ? cross > 34 : cross >= 68) mood = "angry";
    else if (mood === "tired" ? energy < 0.72 : energy < 0.2) mood = "tired";
    else if (mood === "annoyed" || mood === "angry" ? cross > 14 : cross >= 32) mood = "annoyed";
    else if (mood === "happy" ? joy > 16 : joy >= 48) mood = "happy";
    else mood = play > 0 ? "playful" : "curious";
    if (mood !== was) since = 0;
  };
  return {
    get mood() { return mood; }, get energy() { return energy; }, get cross() { return cross; }, get trust() { return memory.trust; }, get memory() { return memory; }, get since() { return since; },
    /** Something was done to it. Someone it trusts gets away with more; someone who keeps at it gets away with less. */
    feel(deed: Deed, much = 1) { const [c, j, t] = EFFECT[deed], patience = c > 0 ? 1.35 - memory.trust / 140 + Math.min(0.5, memory[deed] * 0.02) : 1; memory[deed] += much; memory.trust = clamp(memory.trust + t * much, 0, 100); cross = clamp(cross + c * much * patience, 0, 100); joy = clamp(joy + j * much, 0, 100); settle(); save(); },
    /** Time passes. Left alone it calms down, quicker with someone it trusts, and slowly trusts again. */
    pass(dt: number, alone: boolean) { since += dt; play = Math.max(0, play - dt); joy = Math.max(0, joy - dt * 3.2); cross = Math.max(0, cross - dt * (alone ? 2.6 : 1.1) * (0.7 + memory.trust / 160)); if (alone && memory.trust < 50) memory.trust += dt * 0.12; if ((saved += dt) > 20) { saved = 0; save(); } settle(); },
    spend(v: number) { energy = clamp(energy - v, 0, 1); }, rest(v: number) { energy = clamp(energy + v, 0, 1); }, playful(seconds: number) { play = Math.max(play, seconds); settle(); },
    /** Only for the test mode */
    force(m: Mood) { cross = m === "angry" ? 95 : m === "annoyed" ? 50 : 0; joy = m === "happy" ? 100 : 0; energy = m === "tired" ? 0.1 : 1; play = m === "playful" ? 60 : 0; settle(); },
  };
}
export type Mind = ReturnType<typeof createMind>;
