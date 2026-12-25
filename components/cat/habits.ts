import type { Rules } from "./world";

/* Watches how somebody uses the page, so that the cat can tease them about exactly that.
   Nothing is ever sent. It counts things in this tab, and keeps one small note in the visitor's own browser: when they were here, which project they looked at longest and what they ticked.
   What they type is only shown back to them, and never kept.
   Using the keyboard, zooming in or taking time to read are never made fun of. */
export type Habit =
  | "skim" | "flick" | "skipped" | "updown" | "back" | "study" | "speedrun" | "loop" /* scrolling */
  | "idle" | "gone" | "alive" | "time" | "away" | "leaving" | "returns" | "known" | "late" | "early" | "monday" | "friday" | "weekend" /* time */
  | "hover" | "flirt" | "nearly" | "clicks" | "rage" | "wiggle" | "select" | "copy" | "right" | "find" | "dev" | "resize" /* pointer and keys */
  | "question" | "faq" | "peekq" | "compare" | "slider" | "next" | "carousel" | "kind" | "kinds" | "named" | "pick" | "greedy" | "everything" | "untick" | "soon" | "months" | "deciding" | "chat" /* what is on the page */
  | "misses" | "catches" | "pets" | "pokes" | "lifts" | "throws" | "ignored" | "report" | "favourite"; /* the cat itself */
export type Fact = { n?: number; s?: number; m?: number; h?: string; what?: string; part?: string; a?: number; b?: number; c?: number };
/** now: an answer to something just done, so it may come sooner after the last words. holds: is it still true? Asked again right before it is said. */
export type Note = (habit: Habit | "nudge" | "pitch" | "title", fact?: Fact, now?: boolean, holds?: () => boolean) => void;

const VISITS = "cat-visits";
const count = () => { try { const n = +(sessionStorage.getItem(VISITS) ?? 0) + 1; sessionStorage.setItem(VISITS, String(n)); return n; } catch { return 1; } };

/* The note for next time */
const NOTE = "cat-knows"; type Known = { at: number; what?: string };
const known = (): Known | null => { try { const k = JSON.parse(localStorage.getItem(NOTE) ?? "null") as Known | null, age = Date.now() - (k?.at ?? 0); return k && age > 20 * 60e3 && age < 90 * 864e5 ? k : null; } catch { return null; } };

export function createWatcher(home: HTMLElement, rules: Rules, partAt: (y: number) => string, note: Note, signal: AbortSignal) {
  const o = { signal, passive: true }, now = () => performance.now() / 1000, born = now(), visits = count(), before = visits > 1 ? null : known(), spoken = (part: string) => rules.names[part];
  /* Reloading the page is not coming back */
  const fresh = born < 15 && (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "reload";
  const recent = (list: number[], seconds: number) => { const t = now(); list.push(t); while (list[0] < t - seconds) list.shift(); return list.length; };
  const label = (e: Element) => { const t = (e.getAttribute("aria-label") || e.textContent || "").replace(/\s+/g, " ").trim(); return t.length > 1 && t.length < 23 ? `“${t}”` : undefined; };

  /* ───── Scrolling ───── */
  let last = scrollY, run = 0, ran = 0, rest = 0, way = 0, leg = 0, screens = 0, part = "", stay = 0, ended = false, finished = -9, touch = false; const turns: number[] = [], read = new Map<string, number>(), passed = new Set<string>(), studied = new Set<string>(); let lastRead = "";
  const settled = () => {
    const n = Math.round(run / innerHeight), quick = ran > 0 && run / ran > innerHeight * 1.3; run = ran = 0; passed.delete(part); if (n < 3 || !quick || now() - finished < 3) { passed.clear(); return; }
    const missed = [...passed].filter((p) => p !== "hero" && !read.has(p) && spoken(p)); passed.clear(); if (missed.length && Math.random() < 0.5) note("skipped", { part: spoken(missed[missed.length - 1]), n: missed.length > 1 ? missed.length : undefined }, false, () => missed.every((p) => !read.has(p))); else note(touch ? "flick" : "skim", { n });
  };
  /* ───── Projects: which one do they look at longest? ───── */
  const looks = new Map<Element, number>(); let looking = 0, best: Element | null = null, wanted = "", shown = false; const nameOf = (e: Element | null) => e?.querySelector("h3")?.textContent?.trim() || undefined;
  const look = (dt: number) => {
    if ((looking += dt) < 0.5) return; const d = looking; looking = 0; if (idle > 30) return; let near: Element | null = null, gap = innerWidth * 0.45;
    for (const e of home.querySelectorAll(rules.projects)) { const r = e.getBoundingClientRect(), off = Math.abs((Math.max(0, r.left) + Math.min(innerWidth, r.right)) / 2 - innerWidth / 2); if (r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4 && r.right - Math.max(0, r.left) > r.width * 0.6 && off < gap) { gap = off; near = e; } }
    if (!near) return; const t = (looks.get(near) ?? 0) + d; looks.set(near, t); if (!best || t > (looks.get(best) ?? 0)) best = near; if (!shown && best === near && t > 20 && nameOf(near)) { shown = true; note("favourite", { what: nameOf(near) }); }
  };
  const keep = () => { try { const liked = best && (looks.get(best) ?? 0) > 6 ? nameOf(best) : undefined; localStorage.setItem(NOTE, JSON.stringify({ at: Date.now(), what: wanted || liked || before?.what })); } catch {} };
  addEventListener("pagehide", keep, o); document.addEventListener("visibilitychange", () => { if (document.hidden) keep(); }, o);

  /* ───── Time ───── */
  let idle = 0, idled = 0, spent = 0, marks = [2, 5, 10, 20], petted = 0, sold = false, parked = 0, nudged = 0, selling = 40, pitched = 0, ignored = false, reported = false, clicked = 0, greeted = false, titled = false;
  const active = () => { if (idle > 90) note("alive", { s: Math.round(idle), m: idle > 119 ? Math.round(idle / 60) : undefined }, true); idle = idled = 0; };
  const greet = () => { const d = new Date(), h = d.getHours(), day = d.getDay(), clock = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); if (h >= 23 || h < 5) note("late", { h: clock }); else if (h < 8) note("early", { h: clock }); else if (day === 1 && h < 13) note("monday"); else if (day === 5 && h > 15) note("friday"); else if (day === 0 || day === 6) note("weekend"); };

  let tick = now();
  const step = () => {
    const t0 = now(), dt = Math.min(1, t0 - tick); tick = t0; /* the real time: the cat sleeps, somebody's boredom does not */
    const y = scrollY, by = y - last; last = y; idle += dt; if (idle < 45) spent += dt;
    if (Math.abs(by) > 0.5 && Math.abs(by) < innerHeight * 1.5) {
      run += Math.abs(by); ran += dt; rest = 0; screens += Math.abs(by) / innerHeight; const w = Math.sign(by); if (w !== way) { if (leg > innerHeight * 0.2 && recent(turns, 8) > 5) { note("updown", { n: turns.length }); turns.length = 0; } way = w; leg = 0; } leg += Math.abs(by);
    } else if (run && (rest += dt) > 0.3) settled();
    const p = partAt(innerHeight * 0.5); if (p !== part) { part = p; stay = 0; if (p) passed.add(p); } else if (p) { const was = stay; stay += dt; if (was < 1.4 && stay >= 1.4) { const n = (read.get(p) ?? 0) + (lastRead === p ? 0 : 1); read.set(p, n); lastRead = p; if (n > 2 && p !== "hero" && spoken(p)) note("back", { part: spoken(p), n }, false, () => part === p); } if (stay > 45 && idle < 12 && !studied.has(p) && p !== "hero" && p !== "contact" && spoken(p)) { studied.add(p); note("study", { part: spoken(p), s: Math.round(stay) }, false, () => part === p); } }
    if (p === "work") look(dt);
    /* Somebody who stays in one place is shown the way to what they have not seen; now and then it asks for a project. Not after they wrote. */
    if (Math.abs(by) > 0.5) parked = 0; else if ((parked += dt) > 21 && nudged < 6 && !sold && p !== "contact" && idle < 100) { parked = -24; nudged++; const below = rules.parts.map(([k]) => k), next = ["work", "services", "process", "benefits", "questions"].find((k) => !read.has(k) && below.indexOf(k) > below.indexOf(p)) ?? "contact"; /* it always points down */ note("nudge", { part: next }, false, () => part === p); }
    if (!sold && pitched < 7 && idle < 30 && (selling -= dt) < 0) { selling = 55 + Math.random() * 45; pitched++; note("pitch", { part: p }, false, () => part === p); }
    const end = y + innerHeight > document.documentElement.scrollHeight - 90; if (end && !ended) { ended = true; finished = now(); const s = Math.round(now() - born); if (s < 30 && screens * innerHeight > document.documentElement.scrollHeight * 0.6) note("speedrun", { s }, false, () => scrollY + innerHeight > document.documentElement.scrollHeight - 400); } else if (ended && y < 60 && screens > 6) { ended = false; note("loop", { n: Math.round(screens) }, false, () => scrollY < innerHeight * 0.5); }
    if (idle > 38 && idled < 1) { idled = 1; note("idle", { s: Math.round(idle) }, false, () => idle > 30); } else if (idle > 110 && idled < 2) { idled = 2; note("gone", { s: Math.round(idle), m: 2 }, false, () => idle > 90); }
    if (spent > marks[0] * 60) note("time", { m: marks.shift() });
    if (before && !greeted && spent > 4) { greeted = true; const days = Math.round((Date.now() - before.at) / 864e5); note("known", { what: before.what, n: days > 1 ? days : undefined }, true); }
    if (!greeted && spent > 9) { greeted = true; if (visits > 1 && !fresh) note("returns", { n: visits }); else if (visits < 2 && Math.random() < 0.6) greet(); }
    if (!titled && spent > 30) { titled = true; if (visits < 2) note("title"); }
    if (!ignored && spent > 70) { ignored = true; if (!petted) note("ignored", { s: Math.round(spent) }); }
    if (!reported && spent > 150) { reported = true; note("report", { a: Math.round(screens), b: clicked, c: petted }); }
    if (over && !told && (held += dt) > 2.4 && idle > 0.6) { told = true; const at = over; note(at.matches(rules.send) ? "nearly" : "hover", { what: label(at) }, false, () => over === at); }
  };

  /* ───── The pointer ───── */
  let over: Element | null = null, used: Element | null = null /* pressed, so no longer only looked at */, held = 0, told = false, px = 0, dir = 0, swing = 0, picked = 0; const stops = new WeakMap<Element, number>(), swings: number[] = [], clicks: number[] = []; let same: Element | null = null, hits: number[] = [];
  addEventListener("pointermove", (e) => {
    active(); touch = e.pointerType === "touch"; if (touch) return; const t = (e.target as Element).closest?.("a, button") ?? null; const c = t && !t.closest(`.cat, ${rules.fixed}, footer`) && home.contains(t) && t !== used ? t : null; if (t !== used) used = null;
    if (c !== over) { if (over && !told && held > 0.7) { const n = (stops.get(over) ?? 0) + 1; stops.set(over, n); if (n > 2) note(over.matches(rules.send) ? "nearly" : "flirt", { what: label(over), n }); } over = c; held = 0; told = false; }
    const dx = e.clientX - px; px = e.clientX; if (!e.buttons && Math.abs(dx) > 3 && Math.abs(dx) < 400) { const d = Math.sign(dx); if (d !== dir) { if (swing > 45 && recent(swings, 1.5) > 6) { swings.length = 0; note("wiggle", {}, true); } dir = d; swing = 0; } swing += Math.abs(dx); }
  }, o);
  document.documentElement.addEventListener("pointerleave", (e) => { over = null; if (e.pointerType === "mouse" && e.clientY <= 2 && now() - born > 12) note("leaving", {}, true); }, o);
  let nexts = 0;
  addEventListener("click", (e) => {
    active(); const t = e.target as Element; if (t.closest?.(".cat") || (e as PointerEvent).detail === 0) return; clicked++; over = null; const c = t.closest("a, button, summary"); used = c;
    if (c) { if (c !== same) { same = c; hits = []; } if (recent(hits, 2.5) > 4 && !c.closest(rules.turns)) { note("rage", { what: label(c), n: hits.length }, true); hits = []; } if (c.matches(rules.turns)) { if (c.matches(rules.next) && c.getAttribute("aria-disabled") !== "true") { nexts++; note(nexts > 3 ? "carousel" : "next", { n: nexts }, nexts < 4); } } else if (c.matches(rules.helper)) note("chat"); }
    else if (!t.closest("label, input, textarea, select, li, [role=dialog]") && recent(clicks, 2.6) > 3) { note("clicks", { n: clicks.length }, true); clicks.length = 0; }
  }, o);
  document.addEventListener("selectionchange", () => { clearTimeout(picked); picked = window.setTimeout(() => { const n = (getSelection()?.toString().trim().match(/\S+/g) ?? []).length; if (n > 2) note("select", { n }, true); }, 900); }, o);
  document.addEventListener("copy", () => { clearTimeout(picked); note("copy", { n: (getSelection()?.toString().trim().match(/\S+/g) ?? []).length || undefined }, true); }, o);
  document.addEventListener("contextmenu", (e) => { if (e instanceof PointerEvent && e.pointerType === "touch") return; if (!(e.target as Element).closest?.(".cat")) note("right", {}, true); }, o);
  addEventListener("keydown", (e) => { active(); const k = e.key.toLowerCase(), mod = e.metaKey || e.ctrlKey; if (mod && k === "f") note("find", {}, true); else if (k === "f12" || (mod && (e.altKey || e.shiftKey) && (k === "i" || e.code === "KeyI"))) note("dev", {}, true); }, o);
  addEventListener("wheel", active, o); addEventListener("touchmove", active, o); addEventListener("scroll", active, o);
  let wide = innerWidth; const sizes: number[] = []; addEventListener("resize", () => { if (Math.abs(innerWidth - wide) < 40) return; wide = innerWidth; if (recent(sizes, 6) > 4) { sizes.length = 0; note("resize"); } }, o);
  let left = 0, trips = 0; document.addEventListener("visibilitychange", () => { if (document.hidden) { left = now(); return; } const s = Math.round(now() - left); if (left && s > 3) { trips++; setTimeout(() => note("away", { s, n: trips > 1 ? trips : undefined, m: s > 119 ? Math.round(s / 60) : undefined }, true), 700); } idle = 0; }, o);

  /* ───── What is on the page ───── */
  const opened = new Map<Element, number>(), seenKinds = new Set<string>(), slides: number[] = []; let asked = 0, naming = 0, value = -1, sway = 0;
  home.addEventListener("toggle", (e) => { const d = e.target as HTMLDetailsElement; if (d.tagName !== "DETAILS") return; if (d.open) { asked++; opened.set(d, now()); note(asked > 2 ? "faq" : "question", { n: asked }, true); } else if (now() - (opened.get(d) ?? 0) < 1.6) note("peekq", {}, true); }, { ...o, capture: true });
  home.addEventListener("input", (e) => {
    active(); const t = e.target as HTMLInputElement, what = t.closest("label")?.textContent?.trim();
    if (t.type === "range") { const v = +t.value, d = Math.sign(v - value); if (value >= 0 && d && d !== sway) { sway = d; if (recent(slides, 5) > 4) { note("slider", { n: slides.length }, true); slides.length = 0; } } value = v; note("compare"); }
    else if (t.matches(rules.kinds)) { seenKinds.add(t.id || what || ""); note(seenKinds.size > 3 ? "kinds" : "kind", { what: what?.toLowerCase(), n: seenKinds.size }, true); }
    else if (t.matches(rules.called)) { clearTimeout(naming); naming = window.setTimeout(() => { const name = t.value.trim(); if (name.length > 2) note("named", { what: name.slice(0, 22) }, true); }, 1500); }
    else if (t.matches(rules.when)) note((["soon", "months", "deciding"] as const)[[...home.querySelectorAll(rules.when)].indexOf(t)] ?? "soon", {}, true);
    else if (t.type === "checkbox") { const all = [...home.querySelectorAll<HTMLInputElement>(`${rules.writing} input[type=checkbox]`)], n = all.filter((b) => b.checked).length, low = /^[A-Z]{2}/.test(what ?? "") ? what : what?.toLowerCase(); if (t.checked) wanted = low ? (/site$|app$|application$/.test(low) ? `a ${low}` : low) : wanted; else if (!n) wanted = ""; if (!t.checked) note("untick", { what: low }, true); else note(n === all.length ? "everything" : n > 2 ? "greedy" : "pick", { what: low && (/site$|app$|application$/.test(low) ? `a ${low}` : low), n }, true); }
  }, o);
  return { step, /** Somebody touched it */ met() { petted++; }, /** They wrote */ sent() { sold = true; }, /** The project they looked at longest */ get favourite() { return best; }, get screens() { return screens; } };
}
