import * as art from "./art";
import type { Pose } from "./art";
import { createWatcher, type Fact, type Habit, type Note } from "./habits";
import { talker, type Topic } from "./lines";
import { createMind, seeded, type Deed, type Mood } from "./mind";
import { Soft } from "./soft";
import { createTaunter } from "./taunts";
import { createWeight } from "./weight";
import { createWorld, type Rules, type Solid, type Surface } from "./world";

/* The cat itself: how it moves, what it decides, and how it answers. It lives in page coordinates: scrolling moves the window, never the cat.
   Everything it does is a small script (a generator) made of a few moves: walk, leap, climb, fall, duck behind something. A script can be cut short whenever it has its feet on the ground.
   It stands only on things that are really there, and never stays on words, links or buttons. */
type Script = Generator<void, boolean | void, void>;
type Act = "sit" | "ready" | "wash" | "stretch" | "yawn" | "crouch" | "pounce" | "tail" | "startle" | "dazed" | "shake" | "sniff" | "paw" | "push" | "loaf" | "roll" | "asleep" | "back" | "win" | "hiss" | "tilt" | "purr" | "pant" | "peek" | "freeze" | "listen" | "tap" | "you" | "cling" | "hold";
type Hop = { to: Surface; x: number; from: number; wall?: 1 | -1; cost: number };
type Perch = { s: Surface; x: number; y: number };
export type Parts = { root: HTMLElement; canvas: HTMLCanvasElement; touch: HTMLElement; say: HTMLElement; letters: HTMLElement; home: HTMLElement };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, t: number) => a + (b - a) * t, ease = (t: number) => t * t * (3 - 2 * t);
const GRAVITY = 2300, HANG = 146, CENTRE = 50, FIELD = 330, FEET = 215; /* px/s²; how far below an edge it hangs, the middle of its body, the size of the drawing and where the feet are in it: drawing units */
const WALK = 88, TROT = 210, RUN = 400, SPRINT = 590;
/** In seconds */
const flight = (up: number, over: number) => Math.sqrt((2 * (Math.max(0, up) + over)) / GRAVITY) + Math.sqrt((2 * (Math.max(0, -up) + over)) / GRAVITY);

export function createCat({ root: el, canvas, touch, say, letters, home }: Parts, rules: Rules, still: boolean, seed?: number, first?: string) {
  const rand = seed == null ? Math.random : seeded(seed), any = (a: number, b: number) => a + (b - a) * rand(), chance = (p: number) => rand() < p, one = <T,>(l: readonly T[]) => l[(rand() * l.length) | 0];
  const world = createWorld(home, rules), mind = createMind(seed == null), line = talker(rand), brush = canvas.getContext("2d")!, ink = getComputedStyle(home).getPropertyValue("--ink").trim() || "#2a1a12";
  /* What the page does under its weight */
  const load = createWeight(letters, rules.moves, () => { dirty = Math.max(dirty, 0.05); }); let sunk = 0;
  let u = 0.37, scale = 1, W = 0, V = 0, small = false, dirty = 0, scanned = 0;
  const tall = () => 150 * u, able = () => (small ? 0.82 : 1);

  /* The body */
  let mode: "ground" | "air" | "climb" | "hang" | "held" | "hidden" | "away" = "ground", on: Surface | null = null, behind: Solid | null = null;
  let x = 0, y = 0, face = 1, side = 1, speed = 0, vy = 0, angle = 0, tilt = 0, stride = 0, bump = 9, hit = 0, landed = 0, flail = 0, reached = 0, short = false, walked = false, haste = 1;
  let act: Act | null = null, since = 0, lasts = 0, joy = 0, blink = 2, clock = 0, dt = 0.016;
  /* How it carries itself: the springs, how squashed or stretched it is, and where it was when last drawn */
  const body = new Soft(art.sit); let squash = 0, squashing = 0, jolt = 0, drawn = 0, ran = -9; const was = { x: 0, y: 0, vx: 0, vy: 0 };
  /* What it looks at. The ear hears first, then the eyes go, then the head, and only then the body turns round. */
  let noticed = 0, behindIt = 0, glance = 0, drowse = 0, blinked = 0, gazing = 0, twitch = 1; const gaze = { x: 0, y: 0, face: 1, t: 0 }, ears = [{ by: 0, end: 0 }, { by: 0, end: 0 }];
  const flick = (front: boolean, by: number) => Object.assign(ears[front ? 1 : 0], { by, end: clock + 0.07 });
  /* The script it is in, and the one that waits until it is on its feet */
  let run: Script, next: { run: Script; name: string } | null = null, script = "", racing = false, before = "", keen = false;
  const used = new Map<string, number>(), heat = new Map<string, number>(), recent: Perch[] = [];
  /* The window */
  let frame = 0, timer = 0, last = 0, seen = scrollY, long = 0, pace = 0, way = 1, calm = 9, quiet = 0, idle = 0, paused = still, dead = false, skip = false;
  /* A row on the page that somebody slides sideways, and when it last moved */
  let row: { el: Element; t: number } | null = null; const lefts = new WeakMap<Element, number>(), sliding = () => !!row && clock - row.t < 0.3, rides = () => !!row && !!on && row.el.contains(on.el);
  /* The visitor's pointer, on the screen; p is where it is on the page */
  const p = { x: -999, y: -999, vx: 0, vy: 0, on: false, still: 0, at: 0, touch: false, sx: 0, sy: 0 };
  let held: { id: number; x0: number; y0: number; on: boolean; vx: number; vy: number; shook: number; t: number; touch: boolean; saved?: boolean } | null = null, holdTimer = 0, taps: number[] = [], rubbed = 0, pursued = 0, handled = 0;
  /* The catch-me game */
  let stamina = 1, notice = 0, found = false, trail: { x: number; y: number; t: number }[] = [], tag = 0, open = 0, dodged = 0, chased = -9, safe = 0;
  /* Whatever on the page has its eye, when somebody last wrote something, and whether it was sent */
  const eye = { on: false, x: 0, y: 0 }; let wrote = -99, sent = false;

  /* ───── Talking: seldom, never over words, and not twice in a row ───── */
  let hush = 0, silent = 4, spoke = -9, lately = ""; const told = new Set<string>();
  /* Words are for reading: it stays where it is until they are read. It says a thing once: it waits for the page to be still, and if it has to run after all, the words are gone. Never the same again. */
  let words = 0, waiting: { text: string; badge: boolean; until: number; holds?: () => boolean } | null = null;
  const RUSH = new Set(["dodge", "race", "hiss", "shy", "tumble", "startle", "tidy", "back", "ride", "tucked"]);
  const moving = () => mode === "air" || mode === "climb" || mode === "hang" || mode === "away" || (mode === "ground" && Math.abs(speed) > 40) || (sliding() && (rides() || script === "tucked")), onWords = () => mode === "ground" && !!on && world.covers(on, x, y);
  const waits = () => clock < words && mode === "ground" && !!on && !evading() && !racing && !RUSH.has(script) && act !== "asleep" && inView();
  function* finish(): Script { if (!waits()) return; act = "you"; since = 0; lasts = words - clock; while (waits()) yield; if (act === "you") act = null; }
  /* Nothing is said while the page rushes by or while it is on its way */
  const unsettled = () => moving() || onWords() || calm < 0.45 || !inView();
  const speak = (text: string, badge = false, holds?: () => boolean) => {
    if (!text) return; silent = clock + any(24, 45); if (unsettled()) { waiting = { text, badge, holds, until: clock + 4 }; return; } waiting = null;
    say.textContent = text; say.classList.toggle("is-badge", badge); if (badge) { const b = document.createElement("b"); b.textContent = "Cat"; say.prepend(b); }
    const long = (badge ? 2.8 : 1.7) + text.length * 0.06; spoke = clock; words = clock + long; el.classList.add("is-talking"); clearTimeout(hush); hush = window.setTimeout(() => el.classList.remove("is-talking"), long * 1000);
  };
  const cut = () => { clearTimeout(hush); el.classList.remove("is-talking"); words = 0; };
  /** What it was about to say, as soon as it sits still, if it is still true by then */
  const speakUp = () => { const q = waiting; if (!q) return; if (clock > q.until || (q.holds && !q.holds())) { waiting = null; return; } if (clock < words || unsettled() || act === "asleep" || mode === "held" || (mode === "ground" && landed < 0.25) || x < 20 || x > W - 20 || !roomToTalk(q.badge ? 34 : q.text.length)) return; speak(q.text, q.badge, q.holds); };
  const roomToTalk = (n: number, x0 = x, y0 = y) => { const half = Math.min(n, 27) * 4.1 + 15, high = n > 27 ? 48 : 30, at = clamp(x0, half, W - half), low = y0 - 152 * u, b = { x1: at - half, x2: at + half, y1: low - high, y2: low }; return low - high - scrollY > 12 && low < scrollY + V && !world.covers(null, at, low) && !world.onControl(b); };
  /** An answer to something the visitor did */
  const answer = (topic: Topic, odds = 1) => { if (paused || (clock < words && topic !== "angry") || clock - spoke < 2.8 || (topic === lately && clock - spoke < 11) || !chance(odds)) return; lately = topic; speak(line(topic)); };
  /** Something it says by itself: only when it has been quiet for a while and there is an empty place for the bubble */
  const remark = (topic: Topic, odds = 1, once = false) => { if (paused || clock < silent || clock < words || !chance(odds) || (once && told.has(topic)) || !roomToTalk(24)) return; if (once) told.add(topic); speak(line(topic)); };

  /** Part of a little story: it says this now, if there is room for it */
  const tell = (topic: Topic, odds = 1) => { if (!paused && clock >= words && chance(odds) && roomToTalk(24)) speak(line(topic)); };

  /* ───── Teasing: about what somebody does on the page (habits.ts), in its own words (taunts.ts) ───── */
  /* What it has on its head, and until when */
  let worn: { prop: art.Prop; from: number; to: number } | null = null; const pop = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2));
  let badge = false, liked = 0, later = 0, gossip: { habit: Parameters<Note>[0]; fact: Fact; until: number; now: boolean; holds?: () => boolean } | null = null; const taunter = createTaunter(rand), teased = new Map<string, number>(), heard: string[] = [], SMALL = new Set<string>(["nudge", "pitch", "late", "early", "monday", "friday", "weekend", "time", "ignored", "report", "returns", "study"]); /* these can wait: they never push out something about what was just done */
  const note: Note = (habit, fact = {}, now = false, holds) => { if (paused || still) return; if (habit === "title") { badge = true; return; } if (habit === "favourite") { liked = 4; heard.push(habit); return; } if (habit === "kind" || habit === "kinds") { const prop = rules.props[fact.what ?? ""]; if (prop) { worn = { prop, from: clock, to: clock + 45 }; if (!frame) wake(); } } const last = teased.get(habit); if (last != null && clock - last < (now ? 14 : 80)) return; heard.push(habit); if (gossip && clock < gossip.until && (SMALL.has(habit) || (gossip.now && !now))) return; gossip = { habit, fact, now, holds, until: clock + (now ? 10 : SMALL.has(habit) ? 20 : 15) }; /* a remark that comes late is about nothing */ if (!frame) wake(); };
  const BUSY = new Set(["reads", "cheer", "point", "stuck", "loosen", "won", "after", "tease", "sign", "favourite", "ride"]);
  const tease = () => {
    if (clock < words || waiting || sliding() || script === "ride" || script === "tucked") return;
    /* The badge waits until there is nothing better to say */
    if (badge && (!gossip || SMALL.has(gossip.habit)) && clock - spoke > 14 && roomToTalk(34)) gossip = { habit: "title", fact: {}, now: false, until: clock + 8 };
    if (canSign() && calm > 6 && clock - words > 1 && mode === "ground" && !next && !gaming() && !BUSY.has(script) && act !== "asleep" && inView()) { start("sign", scripts.sign()); tried++; return; }
    /* The favourite project: if there is no way there now, it tries again in a while */
    if (liked && clock > later && calm > 1 && mode === "ground" && !!on && !next && !gaming() && !BUSY.has(script) && act !== "asleep" && inView() && world.partAt(V * 0.5) === "work") { later = clock + 7; start("favourite", scripts.favourite()); return; }
    const g = gossip; if (!g) return; if (clock > g.until || (g.holds && !g.holds())) { gossip = null; return; } if (clock - spoke < (g.now ? 3 : 15) || act === "asleep" || script === "sign" || script === "favourite" || mode === "held" || mode === "hidden" || mode === "away" || !inView() || pace > 500) return;
    const free = mode === "ground" && !!on && !next && !gaming() && !BUSY.has(script);
    if (!roomToTalk(40)) { /* no place for words here: it goes where there is one */ if (free && g.now && calm > 0.4 && !speed) { const list = perches((q) => roomToTalk(40, q.x, q.y) && Math.hypot(q.x - x, q.y - y) > 20); if (list.length) { g.until += 3; start("tease", visit(list, 1.35, (q) => Math.exp(-Math.hypot(q.x - x, q.y - y) / 260)) as Script); } } return; }
    if (unsettled()) return; /* it keeps the remark until it sits still */
    gossip = null; teased.set(g.habit, clock); if (g.habit === "title") badge = false; const text = g.habit === "title" ? taunter.title() : g.habit === "nudge" ? taunter.nudge(g.fact.part ?? "") : g.habit === "pitch" ? taunter.pitch(g.fact.part ?? "") : taunter.taunt(g.habit, g.fact); if (!text) return; speak(text, g.habit === "title", g.holds);
    /* It stops and looks at you while it says it, unless it is in the middle of something */
    if (free && on && !world.covers(on, x, y)) start("tease", (function* () { yield* perform("you", 1.1 + text.length * 0.035); yield* rest(any(0.5, 1.2), g.habit === "nudge" ? "paw" : one(["tilt", "sit", "wash", "back"] as const)); })());
  };

  /* ───── Looking around ───── */
  const top = () => scrollY, low = () => scrollY + V;
  /** How far the bar at the top hangs down, or 0 while it is away */
  const under = () => Math.max(0, home.querySelector(rules.bar)?.getBoundingClientRect().bottom ?? 0);
  const inView = (py = y) => py > top() + Math.max(tall() * 0.75, Math.min(under(), 90) + 40 * u) && py < low() - 2;
  const free = (s: Surface, sx: number, sy: number) => sy > top() + tall() * 1.1 && sy < low() - 10 && !world.onFixed(world.body(sx, sy));
  const cell = (px: number, py: number) => `${Math.round(px / 110)}|${Math.round(py / 70)}`;
  /** Every place on the screen where it may stay */
  const perches = (yes: (q: Perch) => boolean = () => true) => { const all: Perch[] = [], lid = Math.max(tall() * 1.1, under() + 132 * u); for (const s of world.surfaces) { if (s.y2 < top() - 400 || s.y > low() || (s.y < top() && !s.rise)) continue; for (const sx of s.spots) { const q = { s, x: sx, y: world.yAt(s, sx) }; if (q.y > top() + lid && q.y < low() - 10 && yes(q)) all.push(q); } } return all; };
  /** Where it has not been lately, and seldom before */
  const fresh = (q: Perch) => { let w = q.s.weight / (1 + (heat.get(cell(q.x, q.y)) ?? 0) * 1.4) / Math.sqrt(1 + q.s.spots.length * 0.35); for (const r of recent) { const d = Math.hypot(r.x - q.x, (r.y - q.y) * 1.3); if (d < 240) w *= 0.12 + (0.88 * d) / 240; if (r.s === q.s) w *= 0.7; } return w; };
  const room = (s: Surface) => { const half = Math.min(50 * u, (s.x2 - s.x1) / 2); return [Math.max(s.x1, 8) + half, Math.min(s.x2, W - 8) - half] as const; };

  /** One jump or one climb from here to there, if it can be done */
  const hop = (a: Surface, xa: number, b: Surface, want: number, stay: boolean, more = 1): Hop | null => {
    const feet = stay || b.spots.length ? b.spots : b.steps; if (!feet.length) return null; let land = feet[0]; for (const q of feet) if (Math.abs(q - want) < Math.abs(land - want)) land = q;
    const [l, r] = room(a), k = able() * more, yb = world.yAt(b, land), up = world.yAt(a, clamp(xa, l, r)) - yb, most = 500 * k * flight(up, 34); let best: Hop | null = null;
    if (up < 250 * k && up > -760) {
      /* Going far down from the nearest point is fine, but straight up looks wrong: leave some run-up */
      const lead = clamp(Math.abs(up) * 0.45, 34, most * 0.8), side = xa < land ? -1 : 1; let from = clamp(clamp(xa, land - most * 0.85, land + most * 0.85), l, r); if (Math.abs(from - land) < lead) { const q = land + side * lead; from = q >= l && q <= r ? q : clamp(land - side * lead, l, r); }
      if (Math.abs(from - land) > most) { land = feet.reduce((m, q) => (Math.abs(q - from) < Math.abs(m - from) ? q : m)); }
      if (Math.abs(from - land) <= most) best = { to: b, x: land, from, cost: Math.abs(from - xa) / 160 + flight(up, 34) + 0.7 + (up < -380 ? 0.8 : 0) };
    }
    /* Too high to jump: up the side of it, claws out */
    const o = b.solid; if (o && !o.image && up > 120 && up < 640) for (const side of [1, -1] as const) {
      const wall = side > 0 ? o.x1 : o.x2, stand = wall - side * CENTRE * u; if (stand < 30 * u || stand > W - 30 * u) continue; const from = clamp(wall - side * 70 * u, l, r), gap = Math.abs(from - stand), foot = world.yAt(a, from); if (gap > 150 * k || foot > o.y2 + 90 || foot - 60 * u < o.y1 + 40) continue;
      const cost = Math.abs(from - xa) / 160 + 1 + up / 150; if (!best || cost * any(0.6, 1.2) < best.cost) best = { to: b, x: side > 0 ? Math.min(b.x1 + 44 * u, b.x2) : Math.max(b.x2 - 44 * u, b.x1), from, wall: side, cost };
    }
    return best;
  };
  /** The way to a place, over whatever lies between. A little chance in every step, so it is never the same way twice. */
  const route = (to: Perch, most = 6): Hop[] | null => {
    if (!on) return null; if (on === to.s) return []; const cost = new Map<Surface, number>([[on, 0]]), at = new Map<Surface, number>([[on, x]]), via = new Map<Surface, { a: Surface; h: Hop }>(), done = new Set<Surface>(), list = world.surfaces.filter((s) => s === to.s || (s.y > top() - 40 && s.y < low() + 60));
    for (let n = 0; n < 40; n++) {
      let a: Surface | null = null; for (const [s, c] of cost) if (!done.has(s) && (!a || c < cost.get(a)!)) a = s; if (!a) return null; done.add(a);
      if (a === to.s) { const way: Hop[] = []; for (let s: Surface = a; s !== on; ) { const v = via.get(s)!; way.unshift(v.h); s = v.a; } return way.length <= most ? way : null; }
      for (const b of list) { if (done.has(b)) continue; const h = hop(a, at.get(a)!, b, b === to.s ? to.x : at.get(a)!, b === to.s); if (!h) continue; const c = cost.get(a)! + h.cost * any(0.7, 1.7) + (h.x < 0 || h.x > W ? 9 : 0); if (c < (cost.get(b) ?? Infinity)) { cost.set(b, c); at.set(b, h.x); via.set(b, { a, h }); } }
    }
    return null;
  };

  /* ───── Moves ───── */
  function* wait(s: number): Script { for (let t = 0; t < s; t += dt) yield; }
  function* perform(a: Act, s: number): Script { act = a; since = 0; lasts = s; while (since < s && act === a) yield; if (act === a) act = null; }
  function* walk(to: number, top: number): Script {
    yield* finish(); const s = on; if (!s) return false; const goal = to - s.x1; act = null; haste = any(0.88, 1.12); let hurry = false, n = 0, stop = 0, halt = top < TROT && Math.abs(goal + s.x1 - x) > 130 && chance(0.4) ? any(0.3, 0.7) * Math.abs(goal + s.x1 - x) : 0;
    /* In no hurry it looks over its shoulder before it turns round */
    const to1 = goal + s.x1 > x ? 1 : -1; if (top <= TROT * 1.3 && to1 !== face && Math.abs(goal + s.x1 - x) > 24) { glance = any(0.2, 0.42); while (glance > 0) { if (on !== s || mode !== "ground") return false; yield; } face = to1; for (let t = 0; t < 0.15; t += dt) { if (on !== s || mode !== "ground") return false; yield; } }
    for (let t = 0; t < 9; t += dt) { if (on !== s || mode !== "ground") return false; if (waits()) { yield* finish(); continue; } const gap = goal + s.x1 - x, far = Math.abs(gap); if (far < 3) { speed = 0; return true; }
      if (halt && far < halt) { halt = 0; if (!world.covers(s, x, y)) { stop = any(0.45, 1.3); act = "listen"; since = 0; flick(chance(0.7), 0.6); } } if (stop > 0) { stop -= dt; if (stop <= 0) act = null; yield; continue; }
      if (n++ % 8 === 0) hurry = top < TROT && world.covers(s, x, y); /* it does not dawdle in front of words */ const most = (hurry ? TROT : top) * haste * able() * (top > 150 ? 0.75 + mind.energy * 0.3 : 1), want = Math.sign(gap) * Math.min(most, Math.max(42, far * 6)); speed += clamp(want - speed, -2300 * dt, 2300 * dt * (Math.abs(want) > Math.abs(speed) ? 0.6 : 1)); walked = true; const go = speed * dt; x += Math.abs(go) > far && Math.sign(go) === Math.sign(gap) ? gap : go; if (Math.abs(speed) > 12) face = speed > 0 ? 1 : -1; yield; }
    return false;
  }
  /** The thing it lands on, or jumps off, feels it */
  const bear = (s: Surface, way: 1 | -1, force: number) => { if (still) return; const mid = (s.x1 + s.x2) / 2; if (s.kind === "letters") { if (way > 0) load.knock(s, x, 34 * u, force); } else if (s.kind === "edge") load.push(s.solid?.el ?? s.el, clamp((x - mid) / Math.max(1, s.x2 - mid), -1, 1) * way, force); };
  const touchDown = (s: Surface, force: number, vx: number, felt = true) => { on = s; mode = "ground"; y = world.yAt(s, x); landed = 0; bump = 0; hit = clamp(force / 1250, 0.18, 1); jolt = hit; speed = vx; short = false; behind = null; if (felt) bear(s, 1, hit); const k = cell(x, y); heat.set(k, (heat.get(k) ?? 0) + 1); recent.unshift({ s, x, y }); if (recent.length > 12) recent.pop(); };
  /** Through the air along a true parabola, to a place that may itself be moving */
  function* fly(to: Surface, tx: number, over: number, catches = false, dy = 0): Script {
    yield* finish(); const x0 = x, y0 = y, rel = tx - to.x1; if (!world.place(to)) return false; const drop = catches ? HANG * u : dy, up = y0 - (world.yAt(to, tx) + drop); let o = over; while (o < 130 && Math.abs(tx - x0) > 540 * able() * flight(up, o)) o += 6;
    const T = flight(up, o), pull = GRAVITY * T * T * 0.5; if (on) bear(on, -1, 0.4); mode = "air"; on = null; short = catches; mind.spend(0.012); act = null; flail = 0;
    for (let t = 0; t < 1; ) { t = Math.min(1, t + dt / T); if (!world.place(to)) return yield* fall((tx - x0) / T, vy); const x1 = to.x1 + rel, y1 = world.yAt(to, x1) + drop; x = mix(x0, x1, t); y = mix(y0, y1, t) - pull * t * (1 - t); vy = (y1 - y0 - pull * (1 - 2 * t)) / T; reached = t; const v = (x1 - x0) / T; if (Math.abs(v) > 20) face = v > 0 ? 1 : -1; if (t < 1) yield; }
    if (!dy) { if (catches) yield* dangle(to); else touchDown(to, vy, clamp(((tx - x0) / T) * 0.35, -150, 150)); }
    return true;
  }
  function* leap(h: Hop, quick = 1, catches = false): Script {
    const s = on; if (!s) return false; if (Math.abs(h.from - x) > 4 && !(yield* walk(h.from, quick > 1.4 ? SPRINT : quick > 1 ? RUN : TROT))) return false; const to = h.wall ? h.from + h.wall : h.x; if (Math.abs(to - x) > 6) face = to > x ? 1 : -1;
    yield* perform("ready", any(0.16, 0.36) / (quick * quick)); if (on !== s) return false; if (h.wall) return yield* climb(h, quick);
    return yield* fly(h.to, h.x, any(16, 40) + Math.abs(h.x - x) * 0.05, catches);
  }
  /** On to the side of a thing and up, then over the edge */
  function* climb(h: Hop, quick: number): Script {
    const o = h.to.solid!, side = h.wall!, wall = () => (side > 0 ? o.x1 : o.x2) - side * CENTRE * u; const start = Math.max(o.y1 + 46 * u, y - any(70, 120) * u), rel = wall() - h.to.x1; yield* fly(h.to, h.to.x1 + rel, 10, false, start + CENTRE * u - h.to.y); if (mode === "held") return false;
    mode = "climb"; face = side; x = h.to.x1 + rel; speed = 0; stride = 0; let rest = any(0.5, 1.5), stop = 0; if (chance(0.25)) remark("climb");
    for (;;) { if (!world.place(h.to)) return yield* fall(0, 0); x = h.to.x1 + rel; const edge = h.to.y + 34 * u; if (stop > 0) { stop -= dt; speed = 0; } else { speed = 150 * Math.sqrt(quick) * able() * (0.8 + 0.35 * Math.sin(clock * 9)); y -= speed * dt; if ((rest -= dt) < 0) { rest = any(0.8, 2); stop = quick > 1.2 ? 0 : any(0.1, 0.45); if (chance(0.12) && quick <= 1) return yield* fall(-side * 90, 0); } } if (y < edge) break; yield; }
    const x0 = x, y0 = y; speed = 0; mode = "hang"; reached = 1; for (let t = 0; t < 1; ) { t = Math.min(1, t + dt / 0.34); if (!world.place(h.to)) return yield* fall(0, 0); x = mix(x0, h.x, ease(clamp(t * 1.25 - 0.25, 0, 1))); y = mix(y0, world.yAt(h.to, h.x), ease(Math.min(1, t * 1.5))) - Math.sin(t * Math.PI) * 5; if (t < 1) yield; } touchDown(h.to, 180, 0); return true;
  }
  /** By the front paws from an edge: up it goes, or down */
  function* dangle(s: Surface): Script {
    mode = "hang"; on = null; reached = 0; speed = 0; const rel = x - s.x1, up = chance(0.68), long = any(0.6, 1.1); answer("edge", 0.35);
    for (let t = 0; ; t += dt) { if (!world.place(s)) return yield* fall(0, 0); x = s.x1 + rel; const k = up ? ease(clamp((t - long) / 0.42, 0, 1)) : 0; reached = k; y = world.yAt(s, x) + HANG * u * (1 - k); if (k === 1) { touchDown(s, 190, 0); return true; } if (!up && t > long + 0.2) return yield* fall(-face * 40, 0); yield; }
  }
  /** Down, until something is in the way. The first real thing below catches it: never the bottom of the window. */
  function* fall(vx: number, v = 0, roll = 0): Script {
    const y00 = y, from = on; if (on) bear(on, -1, 0.35); on = null; mode = "air"; behind = null; act = null; vy = v; short = false; flail = 1; let t = 0; tilt = 0;
    for (;;) {
      const y0 = y, x0 = x; t += dt; vy = Math.min(1650, vy + GRAVITY * dt); y += vy * dt; x += vx * dt; if ((x < 26 && vx < 0) || (x > W - 26 && vx > 0)) vx *= -0.35; flail = Math.max(0.01, 1 - t / 0.32); tilt = roll * 110 * Math.sin(clamp(t / 0.4, 0, 1) * Math.PI);
      if (vy > 0) {
        let found: Surface | null = null, fy = Infinity; for (const s of world.surfaces) { if ((s === from && t < 0.4) || s.y > y + 700 || x < s.x1 - 3 || x > s.x2 + 3) continue; const sy = world.yAt(s, x); if (sy >= y0 - 2 && sy <= y && sy < fy && (y - y00 > 420 || !world.covers(s, x, sy))) { found = s; fy = sy; } }
        if (found) { world.place(found); const force = vy; touchDown(found, force, vx * 0.4); flail = 0; tilt = 0; if (force > 1150 && !racing) { if (chance(0.5)) { answer("hard", 0.7); yield* perform("dazed", any(0.9, 1.5)); } } else if (force > 700 && chance(0.4)) yield* perform("shake", 0.55); return true; }
        /* Just past the edge of something: sometimes the claws catch it */
        for (const s of world.surfaces) if (s.kind === "edge" && s !== from && s.solid && s.y > y0 - 60 * u && s.y < y - 40 * u && vy < 1200 && ((x < s.x1 && x > s.x1 - 26) || (x > s.x2 && x < s.x2 + 26)) && chance(0.5)) { x = clamp(x, s.x1 + 12, Math.max(s.x1 + 12, s.x2 - 12)); vy = 0; flail = 0; tilt = 0; face = x0 < s.x1 ? 1 : -1; return yield* dangle(s); }
      }
      if (y > world.height + home.getBoundingClientRect().top + scrollY + 60 || (y > low() + 160 && t > 0.3)) { mode = "away"; flail = 0; tilt = 0; return false; }
      yield;
    }
  }
  function* go(to: Perch, quick = 1): Script {
    const way = route(to); if (!way) return false; const gait = quick > 1.4 ? SPRINT : quick > 1 ? RUN : Math.abs(to.x - x) > 330 ? TROT * any(0.8, 1.3) : WALK * any(0.85, 1.35);
    for (const h of way) { if (!(yield* leap(h, quick, quick <= 1 && !h.wall && h.to.kind !== "outline" && world.yAt(on!, x) - h.to.y > 70 && chance(0.1)))) return false; if (on !== h.to) return false; if (quick <= 1) yield* wait(any(0.05, 0.5)); if (!inView() && !inView(to.y)) return false; }
    return on === to.s ? yield* walk(to.x + (on.x1 - to.s.x1), gait) : false;
  }
  /** Off to one of these places, whichever it likes and can reach */
  function* visit(list: Perch[], quick = 1, score: (q: Perch) => number = fresh): Script {
    const ranked = list.map((q) => ({ q, w: Math.pow(rand(), 1 / Math.max(1e-6, score(q))) })).sort((a, b) => b.w - a.w).slice(0, 6);
    for (const { q } of ranked) { if (Math.hypot(q.x - x, q.y - y) < 40) continue; if (!route(q)) continue; return yield* go(q, quick); }
    return false;
  }

  /* ───── Hiding: the drawing is cut out where the thing in front of it is ───── */
  const cover = (o: Solid, px: number) => (o.image ? world.topOf(o, px) : o.y1), inside = (o: Solid, px: number) => (o.image ? px : clamp(px, o.x1 + 46 * u, Math.max(o.x1 + 46 * u, o.x2 - 46 * u)));
  const deep = () => 176 * u;
  const hideout = (o: Solid | undefined): o is Solid => !!o && (o.image ? true : o.x2 - o.x1 > 96 * u && o.y2 - o.y1 > 190 * u) && o.y1 < low() && o.y2 > top();
  /** Moves while it is behind something: `depth` is how far its feet are below the top of it */
  function* slide(o: Solid, tx: number, depth: number, s: number): Script { const x0 = x, d0 = y - cover(o, x); for (let t = 0; t < 1; ) { t = Math.min(1, t + dt / Math.max(0.05, s)); const k = ease(t); x = mix(x0, tx, k); const c = cover(o, x); y = (Number.isFinite(c) ? c : o.y1) + mix(Number.isFinite(d0) ? d0 : depth, depth, k); if (t < 1) yield; } }
  function* duck(): Script { yield* finish(); const o = on?.solid; if (!hideout(o)) return false; act = null; if (!o.image && Math.abs(inside(o, x) - x) > 3) yield* walk(inside(o, x), WALK); if (on?.solid !== o) return false; yield* perform("crouch", 0.3); if (on?.solid !== o) return false; behind = o; on = null; mode = "hidden"; speed = 0; const x0 = x, y0 = y; for (let t = 0; t < 0.42; t += dt) { const k = t / 0.42; x = x0; y = y0 - 34 * u * 4 * k * (0.36 - k) * 1.6; if (y > y0 + deep()) break; yield; } yield* slide(o, x, deep(), 0.14); return true; }
  /** Up from behind it and on to its top edge */
  function* emerge(): Script { const o = behind; if (!o) return false; const tops = world.surfaces.filter((s) => s.solid === o && s.spots.length); const s = tops.sort((a, b) => Math.abs(clamp(x, a.x1, a.x2) - x) - Math.abs(clamp(x, b.x1, b.x2) - x))[0]; if (!s) { return yield* fall(0, -300); } const [a, b] = room(s); x = clamp(x, a, b); const keep = o; const x1 = s.spots.reduce((m, q) => (Math.abs(q - x) < Math.abs(m - x) ? q : m)); const f = fly(s, x1, any(26, 46)); while (!f.next().done) { behind = keep; yield; } behind = null; return true; }
  function* watch(s: number): Script { found = false; for (let t = 0; (t < s && !found) || clock < words; t += dt) yield; }
  /** Behind the thing it stands on, and then: a look over the edge, a head round the side, out of somewhere else, or straight at you */
  function* hide(): Script {
    if (!(yield* duck())) return false; let o: Solid = behind!; const looks = 1 + ((rand() * 3) | 0); yield* wait(any(0.4, 1.4));
    for (let i = 0; i < looks && behind && !(next?.name === "won"); i++) {
      if (!inView(o.y1 + 40)) break; const tops = world.surfaces.filter((s) => s.solid === o).flatMap((s) => s.spots), side = one([1, -1] as const), edge = side > 0 ? o.x2 : o.x1, py = o.y1 + any(150, 300) * u, px = edge - side * 38 * u;
      if (!o.image && chance(0.45) && py < o.y2 - 20 && edge > 30 && edge < W - 30 && !world.onControl({ x1: edge - 30, x2: edge + 40, y1: py - 130 * u, y2: py }) && !world.covers(null, edge + side * 26, py)) { yield* slide(o, edge - side * 100 * u, py - o.y1, 0.3); face = side; act = "peek"; yield* slide(o, px, py - o.y1, 0.45); remark("peek", 0.45); yield* watch(any(0.7, 1.9)); act = null; yield* slide(o, edge - side * 110 * u, py - o.y1, 0.16); }
      else if (tops.length) { const tx = inside(o, tops[(rand() * tops.length) | 0]); yield* slide(o, tx, deep(), clamp(Math.abs(tx - x) / 420, 0.15, 1.1)); if (p.on) face = p.sx > x ? 1 : -1; act = "sit"; yield* slide(o, x, any(66, 84) * u, 0.4); remark("peek", 0.45); yield* watch(any(0.7, 2)); act = null; yield* slide(o, x, deep(), 0.13); }
      yield* wait(any(0.3, 1.3));
      /* Gone, and out of the next thing along, as long after as the way there takes */
      if (chance(0.4)) { const others = world.solids.filter((q) => q !== o && hideout(q) && inView(q.y1 + 10) && Math.abs((q.x1 + q.x2) / 2 - x) < 620 && q.top?.spots.length && !world.onFixed(q)); if (others.length) { const q = one(others), tx = inside(q, one(q.top!.spots)); yield* wait(clamp(Math.hypot(tx - x, q.y1 - y) / 380, 0.3, 1.8)); o = behind = q; x = tx; y = q.y1 + deep(); } }
    }
    yield* emerge(); if (chance(0.4) && p.on && Math.hypot(p.sx - x, p.sy - y) < 420) { answer("ambush", 0.5); yield* perform("startle", 0.5); } return true;
  }

  /* ───── What it can think of doing ───── */
  const near = (d: number) => p.on && Math.hypot(p.sx - x, p.sy - (y - 60 * u)) < d;
  const lookAt = (px: number) => { if (Math.abs(px - x) > 14) face = px > x ? 1 : -1; };
  /** Something on the screen to land on, underneath */
  const below = (px: number) => world.surfaces.some((s) => s.y > y + 40 && s.y < low() - 8 && px > s.x1 && px < s.x2);
  function* rest(s: number, how: Act = "sit"): Script { if (on && (world.covers(on, x, y) || world.onFixed(world.body(x, y)))) return; yield* perform(how, s); }
  const beside = (px: number, py: number, d: number) => perches((q) => { const g = Math.hypot(q.x - px, (q.y - 40 * u - py) * 1.2); return g < d && g > 34; });
  const closest = (list: Perch[], px: number, py: number) => [...list].sort((a, b) => Math.hypot(a.x - px, (a.y - py) * 1.2) - Math.hypot(b.x - px, (b.y - py) * 1.2)).slice(0, 8);
  /** Some letters of the name are drawn as one piece: those stay together */
  const joined = (g: NonNullable<Surface["glyphs"]>, i: number) => { const size = (k: number) => g[k].x2 - g[k].x1, letter = (k: number) => g[k].node.data[g[k].at]; return [i - 1, i + 1].some((k) => g[k] && Math.abs(size(k) - size(i)) < 0.12 && letter(k) !== letter(i)); };
  const scripts: Record<string, () => Script> = {
    *explore() { if (yield* visit(perches(), 1, (q) => fresh(q) * Math.exp(-Math.hypot(q.x - x, q.y - y) / 420))) { if (chance(0.55)) yield* rest(any(0.8, 3.4), one(["sit", "sit", "tilt", "sniff"] as const)); } else yield* scripts.off(); },
    *stroll() { if (!on?.spots.length) return; const far = on.spots.filter((q) => Math.abs(q - x) > 50); if (far.length) yield* walk(one(far), WALK * any(0.8, 1.6)); if (chance(0.5)) yield* rest(any(0.5, 2)); },
    *sit() { yield* rest(any(1.6, 4.6)); }, *wash() { yield* rest(any(1.8, 3.8), "wash"); }, *stretch() { yield* rest(2.1, "stretch"); }, *yawn() { yield* rest(1.7, "yawn"); }, *tail() { yield* perform("tail", any(1, 2)); yield* rest(0.8, "dazed"); }, *pounce() { yield* perform("pounce", 1.6); }, *tilt() { yield* rest(any(1, 2), "tilt"); },
    /* It heard something. Stock-still, all eyes, and then either off like a shot or nothing at all */
    *stare() { if (chance(0.5)) face = -face; yield* perform("freeze", any(0.8, 1.9)); if (chance(0.6)) { yield* visit(perches((q) => Math.hypot(q.x - x, q.y - y) > 170), 1.7); if (chance(0.5)) yield* rest(any(1.2, 2.2), "wash"); } else { drowse = 0.01; yield* rest(any(1.2, 2.4)); } },
    *inspect() { const list = perches((q) => q.s.kind === "edge" && !!q.s.solid); if (!(yield* visit(list))) return; for (let i = 0; i < 1 + rand() * 2; i++) { yield* rest(any(0.9, 1.7), "sniff"); if (i === 0) remark("inspect", 0.7); if (on) yield* walk(clamp(x + any(-60, 60), ...room(on)), WALK * 0.7); } yield* rest(any(0.8, 1.8), one(["tilt", "paw", "sit"] as const)); },
    *letters() {
      const big = world.surfaces.filter((s) => s.letters && s.letters.length > 3 && inView(s.y) && s.spots.length); if (!big.length) return; const s = one(big), left = chance(0.5), end = left ? s.spots[0] : s.spots[s.spots.length - 1]; if (on !== s && !(yield* go({ s, x: end, y: s.y }))) return; remark("letters", 0.6);
      const mids = s.letters!.map(([a, b]) => (a + b) / 2), to = left ? 1 : -1; let i = mids.reduce((m, q, k) => (Math.abs(q - x) < Math.abs(mids[m] - x) ? k : m), 0), way = i + to * 2 in mids ? to : -to; const jumps = 6 + ((rand() * 6) | 0);
      for (let n = 0; n < jumps; n++) { const step = chance(0.25) ? 2 : 1; if (!(i + way * step in mids)) way = -way; i = clamp(i + way * step, 0, mids.length - 1); const tx = clamp(mids[i], ...room(s)); if (Math.abs(tx - x) < 8) break; face = tx > x ? 1 : -1; yield* perform("ready", any(0.06, 0.2)); if (on !== s) return; yield* fly(s, tx, any(9, 24)); if (on !== s) return; if (chance(0.25)) yield* wait(any(0.2, 0.7)); }
      if (chance(0.5)) yield* rest(any(0.8, 2)); else yield* scripts.off();
    },
    *headline() { const big = perches((q) => q.s.kind === "letters" && q.s.weight > 1 && q.x > q.s.x1 + 68 * u && q.x < q.s.x2 - 68 * u); if (!(yield* visit(big, 1, (q) => fresh(q) * 2))) return; if (chance(0.4)) yield* rest(1.6, "stretch"); act = "loaf"; since = 0; remark("headline", 0.8); yield* rest(any(3.5, 7.5), "loaf"); },
    *push() {
      /* Next to something solid it leans on it with all its weight. It gives a little, and comes back. */
      const spots: (Perch & { side: number; o: Solid })[] = []; for (const o of world.solids) for (const s of world.surfaces) if (!o.image && s.solid !== o && s.y > o.y1 + 60 * u && s.y < o.y2 + 8 && inView(s.y)) for (const side of [1, -1]) { const q = (side > 0 ? o.x1 : o.x2) - side * 66 * u; if (q > s.x1 + 6 && q < s.x2 - 6 && !world.covers(s, q, s.y)) spots.push({ s, x: q, y: s.y, side, o }); }
      if (!spots.length) return yield* scripts.inspect(); const q = one(spots); if (!(yield* go(q))) return; face = q.side; for (let i = 0; i < 2; i++) { yield* perform("push", any(0.8, 1.3)); if (on !== q.s) return; load.push(q.o.el, q.side, any(0.5, 0.8)); } remark("push", 0.8); if (chance(0.4)) { yield* perform("dazed", 0.9); } else yield* rest(any(0.8, 1.6), "back");
    },
    /** Hops along a word and leaves every letter crooked behind it. It looks at you. One stamp, and they are all back. */
    *loosen() {
      const rows: { s: Surface; way: 1 | -1; from: number; to: number }[] = [], at = (s: Surface, g: { x1: number; x2: number }) => s.x1 - s.dx1 + (g.x1 + g.x2) / 2;
      if (load.able) for (const s of world.surfaces) if (s.letters && s.glyphs && s.glyphs.length > 4 && inView(s.y)) { const [a, b] = room(s), can = s.glyphs.map((g, i) => (at(s, g) >= a && at(s, g) <= b && !world.covers(s, at(s, g), s.y) && !world.onFixed(world.body(at(s, g), s.y)) ? i : -1)).filter((i) => i >= 0); if (can.length > 3) { const first = can[0], last = can[can.length - 1]; rows.push({ s, way: 1, from: first, to: last }, { s, way: -1, from: last, to: first }); } }
      if (!rows.length) return yield* scripts.letters(); const { s, way, from, to } = one(rows), g = s.glyphs!;
      const many = Math.min(Math.abs(to - from), 5 + ((rand() * 5) | 0)), start = from + way * ((rand() * (Math.abs(to - from) - many + 1)) | 0), end = start + way * many; if (!(yield* go({ s, x: at(s, g[start]), y: s.y }))) return;
      const ready = () => on === s && mode === "ground" && !!g[start].node.isConnected; let i = start; yield* perform("sniff", any(0.5, 0.9));
      while (i !== end) { if (!ready()) return; let k = i + way; while (k !== end && Math.abs(at(s, g[k]) - at(s, g[i])) < 64 * u) k += way; face = way; yield* perform("ready", any(0.08, 0.2)); if (!ready()) return; yield* fly(s, clamp(at(s, g[k]), ...room(s)), any(12, 26)); if (!ready()) return; for (let n = i; n !== k; n += way) if (!joined(g, n) && /[a-z]/i.test(g[n].node.data[g[n].at])) load.loosen(g[n], chance(0.5) ? 1 : -1, any(0.45, 1)); i = k; yield* wait(any(0.05, 0.25)); }
      face = -way; yield* perform("sniff", any(0.7, 1.1)); yield* perform("you", any(1, 1.5)); tell("loose", 0.85); yield* perform("you", any(1.5, 2.2)); if (!ready()) return;
      yield* perform("ready", 0.25); if (!ready()) return; yield* fly(s, x + 0.5, any(26, 40)); load.mend(); if (on !== s) return; if (chance(0.6)) { yield* rest(any(1, 1.6), "wash"); tell("mended", 0.5); } else yield* rest(any(1, 2));
    },
    /** Too high, and now what? It waits to be picked up; if nobody comes, it was never stuck. */
    *stuck() {
      const deepest = (q: Perch) => { let d = 9999; for (const s of world.surfaces) if (s.y > q.y + 20 && q.x > s.x1 && q.x < s.x2) d = Math.min(d, s.y - q.y); return d; };
      const list = perches((q) => q.s.kind !== "letters" && q.s.kind !== "line" && q.y < scrollY + V * 0.62 && deepest(q) > 170); if (!list.length || !(yield* visit(list, 1, (q) => fresh(q) * (1 + deepest(q) / 300)))) return; const s = on; if (!s?.spots.length) return; const clear = (want: number) => s.spots.reduce((m, q) => (Math.abs(q - want) < Math.abs(m - want) ? q : m)); /* only where no words are */
      yield* walk(clear(x - 70), WALK); yield* perform("sniff", any(0.6, 1)); if (on !== s) return; yield* walk(clear(x + 120), WALK * 1.4); yield* perform("sniff", any(0.5, 0.9)); if (on !== s || world.covers(s, x, y)) return;
      act = "cling"; since = 0; tell("stuck"); let asked = false; for (let t = 0; t < 11 && on === s && act === "cling"; t += dt) { if (t > 5 && !asked) { asked = true; tell("lift_me"); } yield; } act = null; if (on !== s) return; yield* perform("you", 0.9); tell("unstuck"); yield* perform("you", 0.7); yield* scripts.off();
    },
    /** Sits by the message somebody is writing, and reads along */
    *reads() {
      const m = home.querySelector(rules.message); if (!m) return; const box = () => { const r = m.getBoundingClientRect(); return { x1: r.left, x2: r.right, y1: r.top + scrollY, y2: r.bottom + scrollY }; }, b = box(), off = (q: Perch) => Math.hypot(Math.max(0, b.x1 - q.x, q.x - b.x2), Math.max(0, b.y1 - q.y, q.y - b.y2));
      const list = perches((q) => off(q) < 260).sort((p1, p2) => off(p1) - off(p2)).slice(0, 5); if (!list.length) return; if (!list.some((q) => q.s === on) && !(yield* go(one(list), 1.4))) return; const words = document.createRange(); words.selectNodeContents(m); let t = 0, heard = 0;
      while (clock - wrote < 5.5 && on) { const lines = [...words.getClientRects()].filter((r) => r.width > 8); if (!lines.length) return; if (heard !== wrote) { heard = wrote; flick(chance(0.6), 0.7); t = Math.max(0, lines.length - 1); answer("reads", 0.3); } t += dt * 0.75; const r = lines[(t | 0) % lines.length]; eye.on = true; eye.x = r.left + r.width * ease(t % 1); eye.y = r.top + r.height / 2 + scrollY; act = "sit"; yield; }
      eye.on = false; act = null;
    },
    *cheer() { burst(7); tell("cheer"); yield* perform("win", 1.5); yield* rest(1.8, "purr"); },
    /** Somebody stays at the end of the page: it sits down by the button and looks at it. Beside it, never on it. */
    *point() {
      const b = home.querySelector(rules.send)?.getBoundingClientRect(); if (!b || b.top < 0 || b.bottom > V) return; const cx = b.left + b.width / 2, cy = b.top + b.height / 2 + scrollY, list = closest(perches((q) => Math.hypot(q.x - cx, q.y - cy) < 460 && !world.onControl(world.body(q.x, q.y))), cx, cy); if (!list.length || !(yield* go(one(list.slice(0, 2)), chance(0.4) ? 1.2 : 1))) return;
      lookAt(cx); Object.assign(eye, { on: true, x: cx, y: cy }); yield* rest(any(0.8, 1.4)); yield* perform("you", 0.9); tell("point", 0.8); lookAt(cx); yield* rest(any(1, 1.5), "paw"); yield* rest(any(2, 3.5)); eye.on = false;
    },
    /** Once, near the end of the page: a small sign. No words. The sign has them. */
    *sign() {
      const b = home.querySelector(rules.send)?.getBoundingClientRect(); if (!b || b.top < 0 || b.bottom > V) return; const cx = b.left + b.width / 2, cy = b.top + b.height / 2 + scrollY, list = closest(perches((q) => Math.hypot(q.x - cx, q.y - cy) < 520 && !world.onControl(world.body(q.x, q.y)) && roomToTalk(12, q.x, q.y)), cx, cy); if (!list.length || !(yield* go(list[0]))) return;
      signed = true; lookAt(W / 2); yield* rest(any(0.6, 1)); yield* perform("hold", 6.5); yield* rest(any(1, 2));
    },
    /** Folds up by the project somebody looks at longest */
    *favourite() {
      const e = watcher?.favourite, r = e?.getBoundingClientRect(); if (!e || !r || r.bottom < 80 || r.top > V - 80) return; const inside = perches((q) => q.x > r.left && q.x < r.right && q.y > r.top + scrollY - 6 && q.y < r.bottom + scrollY), title = inside.filter((q) => q.s.letters && e.contains(q.s.el)), list = title.length ? title : inside; if (!list.length || !(yield* visit(list, 1, (q) => (roomToTalk(30, q.x, q.y) ? 4 : 1) * Math.exp(-Math.hypot(q.x - x, q.y - y) / 600)))) return;
      liked = 0; teased.set("favourite", clock); lookAt(W / 2); yield* rest(any(0.6, 1)); yield* perform("you", 0.7); if (roomToTalk(30)) speak(taunter.taunt("favourite", { what: e.querySelector("h3")?.textContent?.trim() })); yield* perform("you", 1.8); yield* rest(any(9, 14), "loaf");
    },
    *slider() { const list = perches((q) => !!q.s.solid?.el.querySelector("input[type=range]") || q.s.el.matches(".b-compare")); if (!list.length || !(yield* visit(list))) return; yield* rest(any(0.5, 1), "tilt"); for (let i = 0; i < 2 + rand() * 2; i++) { yield* rest(any(0.5, 0.9), "paw"); yield* wait(0.15); } },
    *hide() { if (!hideout(on?.solid) || chance(0.4)) { const list = perches((q) => hideout(q.s.solid)); if (!list.length || !(yield* visit(list, 1, (q) => fresh(q) * (q.s.solid?.image ? 2.2 : 1)))) return; } yield* hide(); },
    *zoom() { answer("zoom", 0.5); for (let i = 0, n = 3 + rand() * 4; i < n; i++) if (!(yield* visit(perches((q) => Math.hypot(q.x - x, q.y - y) > 180), 1.7))) break; yield* rest(any(1, 2), "pant"); },
    /* Down from here, off the end */
    *off() { yield* finish(); const s = on; if (!s) return; const l = s.x1 > 40 && below(s.x1 - 60), r = s.x2 < W - 40 && below(s.x2 + 60); if (!l && !r) { if (!below(x)) return yield* scripts.stroll(); yield* perform("ready", 0.25); if (on === s) yield* fall(any(-240, 240), -520); return; } const side = l && (!r || chance(0.5)) ? -1 : 1; yield* walk(side < 0 ? s.x1 + 4 : s.x2 - 4, WALK * 1.3); if (on !== s) return; if (chance(0.6)) yield* perform("sniff", any(0.4, 0.9)); if (on === s) { face = side; yield* fall(side * any(70, 190), -any(120, 330)); } },
    *ahead() { const list = perches((q) => q.y > scrollY + V * 0.68); if (!(yield* visit(list, 1.4))) return; lookAt(W / 2); remark("ahead", 0.7); yield* rest(any(1.4, 3), chance(0.5) ? "sit" : "tilt"); },
    *approach() { const trust = mind.trust, keep = trust < 35 ? 150 : 46, px = p.sx, py = p.sy, list = closest(beside(px, py, 420).filter((q) => Math.hypot(q.x - px, q.y - py) > keep), px, py); if (!list.length || !(yield* go(one(list.slice(0, 3)), chance(0.3) ? 1.2 : 1))) return; if (!near(230)) { yield* rest(any(0.6, 1.4)); return; } lookAt(p.sx); yield* rest(any(0.5, 1.1), "tilt"); if (trust < 35) { yield* rest(any(1, 2.4)); return; } if (near(130) && p.still > 0.6) { yield* rest(any(0.6, 1.1), "sniff"); lookAt(p.sx); if (chance(0.7)) yield* rest(any(0.8, 1.8), "paw"); } remark(trust > 74 ? "friend" : "near", 0.7); yield* rest(any(1, 2.6)); },
    *follow() { for (let i = 0; i < 3 && p.on; i++) { const list = closest(beside(p.sx, p.sy, 300), p.sx, p.sy); if (!list.length) return; if (!near(110)) yield* go(list[0], 1.2); lookAt(p.sx); yield* perform("crouch", any(0.3, 0.8)); if (!near(500)) return; } if (near(150)) { yield* perform("pounce", 1.6); answer("hunt", 0.5); } },
    /* Close, closer, and gone: an invitation */
    *bait() { if (!p.on) return; const list = closest(beside(p.sx, p.sy, 330), p.sx, p.sy); if (!list.length || !(yield* go(one(list.slice(0, 3)), 1.2))) return; lookAt(p.sx); yield* rest(any(0.4, 0.9), "paw"); answer("bait", 0.8); tag = any(14, 24); yield* dodge(true); },
    *ambush() { if (!p.on) return; const list = closest(beside(p.sx, p.sy, 260), p.sx, p.sy); if (!list.length) return; lookAt(p.sx); yield* perform("crouch", any(0.8, 1.6)); if (yield* go(list[0], 1.7)) { answer("ambush", 0.8); yield* perform("startle", 0.6); yield* perform("shake", 0.5); } },
    *ignore() { yield* rest(any(2, 4), "back"); remark("ignore", 0.6); if (chance(0.5)) yield* rest(any(1, 2), "wash"); },
    *roll() { yield* perform("roll", any(2, 3.6)); if (near(200)) remark("belly", 0.8); yield* perform("shake", 0.5); }, *purr() { yield* rest(any(1.4, 3), "purr"); },
    *sulk() { const list = perches((q) => !p.on || Math.hypot(q.x - p.sx, q.y - p.sy) > 260); yield* visit(list, 1.2); yield* rest(any(1.6, 3.2), "back"); if (chance(0.4)) yield* rest(1, "hiss"); }, *glare() { if (p.on) lookAt(p.sx); yield* rest(any(1.2, 2.8)); },
    *taunt() { if (!p.on) return yield* scripts.sulk(); lookAt(p.sx); answer("taunt", 0.6); open = any(0.9, 1.6); yield* rest(open, one(["paw", "tilt", "wash"] as const)); },
    *nap() {
      /* Somewhere quiet, away from the pointer; near the end of the page if that is where we are */
      const list = perches((q) => !p.on || Math.hypot(q.x - p.sx, q.y - p.sy) > 200); if (chance(0.75)) yield* visit(list, 1, (q) => fresh(q) * (q.s.part === "contact" ? 1.6 : 1) * (q.s.weight < 1 ? 1.5 : 1)); if (!on || world.covers(on, x, y) || world.onFixed(world.body(x, y))) return; if (chance(0.6)) yield* perform("stretch", 2); if (chance(0.5)) yield* perform("yawn", 1.6); remark("nap", 0.4);
      act = "asleep"; since = 0; const s = on, long = idle > 360 ? 1e9 : any(9, 17); while (act === "asleep" && since < long && on === s) { mind.rest(dt * 0.07); yield; } if (act === "asleep") act = null; mind.rest(0.4); yield* perform("yawn", 1.5); yield* perform("stretch", 2);
    },
  };
  let signed = false, tried = 0; const canSign = () => atEnd() && !signed && tried < 4 && !taunter.sold;
  const atEnd = () => calm > 3 && clock - wrote > 12 && world.partAt(V * 0.55) === "contact";
  type Want = [name: string, weight: number, cooldown: number, ok?: () => boolean];
  /** How much it feels like each of them, in each mood */
  const wants: Record<Mood, Want[]> = {
    curious: [["explore", 7, 0], ["stroll", 4, 3], ["stare", 1.4, 40], ["loosen", 1.4, 170, () => load.able && world.surfaces.some((s) => !!s.letters && inView(s.y))], ["stuck", 0.7, 200, () => idle < 30], ["point", 9, 60, atEnd], ["stretch", 1.6, 40], ["yawn", 1.2, 45], ["inspect", 3, 30], ["letters", 0.8, 160], ["headline", 2.4, 60], ["push", 1.4, 60], ["slider", 2, 90, () => perches((q) => q.s.el.matches(".b-compare")).length > 0], ["hide", 1.6, 70], ["off", 0.6, 60], ["pounce", 0.5, 60], ["tail", 0.25, 120], ["approach", 1.8, 50, () => p.on && p.still > 1 && p.still < 60], ["ignore", 0.5, 60, () => near(260)]],
    playful: [["explore", 4, 0], ["stare", 2.4, 12], ["loosen", 1.4, 100, () => load.able && world.surfaces.some((s) => !!s.letters && inView(s.y))], ["point", 6, 45, atEnd], ["bait", 6, 14, () => near(600)], ["hide", 4, 14], ["zoom", 2.4, 35], ["letters", 1.4, 70], ["pounce", 1.6, 12], ["ambush", 3, 25, () => near(480)], ["follow", 3, 12, () => near(400)], ["tail", 1, 40], ["off", 1.6, 14], ["taunt", 1.5, 14, () => near(500)]],
    happy: [["roll", 2.6, 16], ["point", 8, 45, atEnd], ["purr", 3, 8], ["approach", 5, 8, () => p.on], ["explore", 4, 0], ["letters", 1, 120], ["zoom", 1, 40], ["sit", 2, 6], ["wash", 1, 20], ["bait", 1.6, 25, () => near(480)]],
    annoyed: [["ignore", 3, 12], ["glare", 3, 5], ["sulk", 3, 10], ["explore", 4, 0], ["wash", 1.4, 15], ["hide", 2, 18], ["push", 1.4, 20]],
    angry: [["taunt", 4, 3], ["sulk", 3, 6], ["glare", 2, 4], ["hide", 2.4, 14], ["explore", 2, 0]],
    tired: [["nap", 9, 0], ["yawn", 1, 10], ["wash", 1, 15]],
  };
  /** These move enough by themselves */
  const LIVELY = new Set<Act>(["shake", "startle", "hiss", "asleep", "roll", "tail", "win", "dazed", "pounce", "push", "cling", "tap"]);
  const QUIET = new Set(["sit", "wash", "stretch", "yawn", "tilt", "glare", "purr", "ignore"]);
  const choose = () => { const list = wants[mind.mood].filter(([n, , cool, ok]) => clock - (used.get(n) ?? -999) > cool && n !== before && (!ok || ok())), w = ([n, v]: Want) => v * (QUIET.has(n) && QUIET.has(before) ? 0.15 : 1) * (n === "approach" || n === "follow" ? mind.trust / 50 : 1); let r = rand() * list.reduce((s, q) => s + w(q), 0); return list.find((q) => (r -= w(q)) <= 0)?.[0] ?? "explore"; };

  /** The page stands still, or goes by slowly enough to step on to */
  const settled = () => calm > 0.28 || (pace < 420 && calm < 0.1);
  /** Out of the window's reach: it catches up unseen, and comes in from the side it was left on */
  function* back(): Script {
    mode = "away"; on = null; behind = null; act = null; speed = 0; const above = y < scrollY + V / 2; script = "back"; let from = above, tries = 0, late = any(2.4, 4.6);
    for (;;) {
      yield; if (!settled()) continue; if ((late -= dt) > 0) continue;
      const drift = calm > 0.2 ? 0 : pace * way * 1.6, stays = (q: Perch) => q.y - drift > scrollY + V * 0.16 && q.y - drift < low() + 20; const all = perches((q) => stays(q) && (from ? q.y > scrollY + V * 0.22 : q.y > low() - Math.min(470, V * 0.6)) && Math.abs(q.x - x) < 520); const list = all.length ? all : perches((q) => stays(q) && (from || q.y > low() - 520)); if (!list.length) { /* nothing to step on this side: round the other way */ late = 0.12; if (++tries > 1) from = !from; continue; }
      const q = list.map((v) => ({ v, w: Math.pow(rand(), 1 / fresh(v)) })).sort((a, b) => b.w - a.w)[0].v, reach = 330 * able(); x = clamp(clamp(x, q.x - reach, q.x + reach), 30, W - 30); y = from ? scrollY - 8 : low() + tall(); mode = "air"; yield* fly(q.s, q.x, from ? 2 : any(20, 40)); if (chance(0.3)) remark(from ? "hurry" : "ahead", 0.6); return true;
    }
  }
  /** The page is taking its place away: on to something that will still be there */
  function* race(): Script { racing = true; const drift = clamp(pace * 0.7, 80, V * 0.8) * way, list = perches((q) => { const later = q.y - scrollY - drift; return later > V * 0.2 && later < V * 0.95 && (way > 0 ? q.y > y + 30 : q.y < y - 30); }); if (list.length && (yield* visit(list, 1.6))) { if (chance(0.3)) { lookAt(W / 2); remark("ahead", 0.5); } } else if (way > 0 && mode === "ground" && below(x)) yield* fall(any(-200, 200), -260); racing = false; }
  /** Its card slides along with it on top: it lies low and lets itself be carried. When everything is still again, one hop on to what is there now. */
  function* ride(): Script {
    speed = 0; if (act !== "asleep") { act = "loaf"; since = 0; } let pause = any(0.4, 0.9); while (sliding() || dirty > 0 || (pause -= dt) > 0) { if (sliding()) pause = any(0.4, 0.9); if (!on) return; yield; }
    if (x > 72 * u && x < W - 72 * u && on && world.surfaces.includes(on)) { yield* rest(any(1.5, 3)); return; } act = null; yield* board();
  }
  /** The same, behind the card it was hiding behind */
  function* tucked(): Script {
    const o = behind; if (!o) return; act = null; speed = 0; const w = o.x2 - o.x1, d = clamp(x - o.x1, 0, w); let pause = any(0.4, 0.9);
    for (;;) { o.x1 = o.el.getBoundingClientRect().left + scrollX - o.pad; o.x2 = o.x1 + w; x = o.x1 + d; y = mix(y, o.y1 + deep(), 1 - Math.exp(-dt * 16)); if (sliding()) pause = any(0.4, 0.9); else if (dirty <= 0 && (pause -= dt) < 0) break; yield; }
    if (x > 60 * u && x < W - 60 * u && world.surfaces.some((s) => s.solid === o && s.spots.length)) { yield* emerge(); return; } behind = null; y = o.y1; yield* board();
  }
  /** In from the side it was carried off to, on to the nearest place */
  function* board(): Script {
    const side = x < W / 2 ? -1 : 1, out = side < 0 ? -75 * u : W + 75 * u; if (side < 0 ? x < out : x > out) x = out; const reach = (q: Perch) => Math.abs(q.x - x) < 380 * able() + 75 * u && y - q.y < 230 * able() && q.y - y < 460, near = perches((q) => reach(q) && !!row?.el.contains(q.s.el)), list = near.length ? near : perches(reach); if (!list.length) return yield* back();
    const q = list.map((v) => ({ v, w: Math.pow(rand(), 1 / (fresh(v) * Math.exp(-Math.hypot(v.x - x, v.y - y) / 160))) })).sort((a, b) => b.w - a.w)[0].v; face = -side; yield* fly(q.s, q.x, any(18, 34)); yield* rest(any(2, 4)); return true;
  }
  /** Away from the pointer, before it is there */
  function* dodge(sure = false): Script {
    const ax = p.sx + p.vx * 0.25, ay = p.sy + p.vy * 0.25, list = perches((q) => Math.hypot(q.x - x, q.y - y) > 90 && Math.hypot(q.x - ax, q.y - ay) > 210); notice = 0; act = null; stamina = Math.max(0, stamina - (sure ? 0.05 : 0.14)); dodged++;
    const away = (q: Perch) => { const a = Math.hypot(q.x - ax, q.y - ay), turn = ((q.x - x) * (x - ax) + (q.y - y) * (y - ay)) / (Math.hypot(q.x - x, q.y - y) * Math.hypot(x - ax, y - ay) + 1); return Math.pow(clamp(a / 420, 0.2, 1.4), 2) * (1.15 + turn) * (Math.abs(q.y - y) > 40 ? 1.3 : 1) * Math.exp(-Math.hypot(q.x - x, q.y - y) / 520) * (0.4 + fresh(q)) * (world.onControl(world.body(q.x, q.y)) ? 0.15 : 1); };
    /* Sometimes the nearest thing to hide behind is the better idea */
    if (!sure && hideout(on?.solid) && chance(0.22)) { yield* hide(); return; }
    const quick = 1.2 + stamina * 0.8; if (!(yield* visit(list, quick, away)) && mode === "ground" && on) { const s = on; yield* leapOver(s); }
    script = "mock"; if (chance(0.4) && p.on) { lookAt(p.sx); if (dodged > 4 && dodged % 4 === 0) note("misses", { n: dodged }, true); else answer("dodge", 0.45); yield* rest(any(0.25, 0.7), one(["sit", "tilt"] as const)); }
    if (stamina < 0.3) { open = any(1.5, 2.3); yield* rest(open, "pant"); stamina = Math.max(stamina, 0.55); }
  }
  function* leapOver(s: Surface): Script { const [a, b] = room(s), to = clamp(x + (p.sx > x ? 1 : -1) * any(150, 240), a, b); if (Math.abs(to - x) > 50) yield* fly(s, to, 60); else yield* scripts.off(); }
  function* won(): Script { tag = 0; notice = 0; stamina = 1; burst(7); mind.feel("caught"); dodged = 0; speak(mind.memory.caught > 3 && chance(0.6) ? taunter.taunt("catches", { n: mind.memory.caught }) : mind.memory.caught > 1 ? line("again") : line("win")); yield* perform("win", 1.5); yield* rest(2, "purr"); }

  /* People come here to read. Unless somebody plays with it, it finds a place and stays there for a good while: it sits, folds up, washes, looks around. */
  const lively = () => mind.mood === "playful" || gaming() || clock - handled < 6;
  function* lounge(): Script {
    if (lively()) return; const end = clock + any(14, 30); let how: Act = "sit";
    while (clock < end && !lively() && mode === "ground" && on && !world.covers(on, x, y) && !world.onFixed(world.body(x, y))) { how = how === "sit" && chance(0.6) ? "loaf" : how === "loaf" && chance(0.5) ? "loaf" : chance(0.25) ? "wash" : "sit"; yield* rest(how === "wash" ? any(2, 3.4) : any(5, 10), how); yield; }
  }

  function* life(): Script {
    for (;;) {
      if (!on && mode !== "hidden") { if (mode === "away" || !inView()) { yield* back(); yield* lounge(); } else yield* fall(0); continue; } if (mode === "hidden") { yield* emerge(); continue; }
      if (!inView()) { if (settled()) { yield* back(); yield* lounge(); } else yield; continue; }
      /* Never at rest on words, a link or a button */
      if (world.covers(on, x, y) || world.onFixed(world.body(x, y))) { const here = on!.spots.filter((q) => !world.onFixed(world.body(q, y))); script = "tidy"; if (here.length) yield* walk(here.reduce((m, q) => (Math.abs(q - x) < Math.abs(m - x) ? q : m)), TROT); else if (!(yield* visit(perches(), 1.2))) yield* scripts.off(); yield; continue; }
      const part = world.partAt(V * 0.5); if (part && landed > 1) remark(part as Topic, 0.8, true);
      const name = choose(); script = name; used.set(name, clock); before = name === "explore" ? "" : name; yield* scripts[name](); if (chance(0.25)) remark("idle", 0.35); yield* rest(any(0.1, mind.mood === "playful" ? 0.4 : 1.1)); yield* lounge(); yield;
    }
  }
  const start = (name: string, s: Script) => { next = { name, run: s }; };

  /* ───── Little things that fly ───── */
  const hearts = () => { for (let i = 0; i < 3; i++) { const h = document.createElement("i"); h.className = "cat-heart"; h.style.setProperty("--i", String(i)); h.onanimationend = () => h.remove(); el.append(h); } };
  const burst = (n: number) => { for (let i = 0; i < n; i++) { const h = document.createElement("i"); h.className = "cat-star"; h.textContent = "✱"; h.style.setProperty("--a", `${(360 / n) * i + any(-14, 14)}deg`); h.onanimationend = () => h.remove(); el.append(h); } };

  /* ───── What the visitor does to it ───── */
  const gaming = () => mind.mood === "angry" || tag > 0, evading = () => gaming() && open <= 0;
  const COUNTED: Partial<Record<Deed, [Habit, number]>> = { pet: ["pets", 5], poke: ["pokes", 6], drag: ["lifts", 3], throw: ["throws", 3] };
  const counted = (deed: Deed) => { watcher?.met(); const c = COUNTED[deed], n = Math.round(mind.memory[deed]); if (c && n && n % c[1] === 0) note(c[0], { n }, true); };
  const done = (deed: Deed, much = 1) => { const was = mind.mood; mind.feel(deed, much); handled = clock; counted(deed); if (mind.mood === "angry" && was !== "angry") { stamina = 1; spoke = -9; safe = clock + 1.3; answer("angry"); start("hiss", (function* () { yield* perform("hiss", 0.7); yield* dodge(true); })()); return true; } return false; };
  const petted = () => { if (done("pet")) return; joy = 0.01; hearts(); answer(mind.trust > 78 && chance(0.3) ? "friend" : "stroke", 0.5); if (mode === "ground") start("petted", mind.memory.pet % 4 === 3 || mind.mood === "happy" && chance(0.35) ? scripts.roll() : (function* () { yield* perform("purr", any(1.4, 2.4)); })()); };
  const tapped = (px: number, py: number) => {
    const now = clock; taps = [...taps.filter((t) => now - t < 3.6), now]; const slept = act === "asleep", wasOut = gaming(); idle = 0; if (script === "won" || clock < safe) return;
    if (script === "stuck" && act === "cling") { answer("lift_me"); return; }
    if (mode === "hidden") { found = true; if (wasOut) { tag = 0.01; next = { name: "won", run: won() }; } else answer("peek", 0.7); return; }
    if (wasOut) { start("won", won()); return; }
    if (slept) { act = null; if (done("wake")) return; answer("woken", 0.9); start("woken", (function* () { yield* perform("startle", 0.6); yield* rest(1.6, "sit"); })()); return; }
    if ((x - px) * face > 44 * u && py > y - 90 * u && mode === "ground") { if (done("tail")) return; answer("tail"); start("tail", (function* () { yield* perform("startle", 0.6); yield* visit(perches((q) => Math.abs(q.x - x) > 70), 1.6); })()); return; }
    if (taps.length > 3 || mind.mood === "annoyed") { if (done("poke")) return; answer("annoyed", 0.6); start("poked", (function* () { yield* perform(chance(0.5) ? "shake" : "hiss", 0.6); if (chance(0.4)) yield* scripts.sulk(); else yield* rest(1.2, "back"); })()); return; }
    if (mind.trust < 25 && chance(0.5)) { done("pet", 0.5); start("shy", (function* () { yield* perform("startle", 0.4); yield* visit(perches((q) => { const d = Math.hypot(q.x - x, q.y - y); return d > 60 && d < 260; }), 1.4); yield* rest(1.5, "sit"); })()); return; }
    petted();
  };
  const lift = () => { const h = held; if (!h || h.on) return; h.on = true; h.saved = script === "stuck"; next = null; racing = false; mode = "held"; on = null; behind = null; act = null; joy = 0; speed = 0; tilt = 0; flail = 0; el.classList.add("is-held"); run = (function* (): Script { while (mode === "held") yield; })(); if (!h.saved && !done("drag")) answer("lift", 0.6); next = null; wake(); };
  const drop = () => { const h = held; if (!h) return; held = null; clearTimeout(holdTimer); el.classList.remove("is-held"); if (!h.on) return; const fast = Math.hypot(h.vx, h.vy) > 700; mode = "air"; tilt = 0; if (h.shook > 0) done("shake", 0.6); if (fast) { mind.feel("throw"); counted("throw"); answer("thrown", 0.7); } next = null; script = "dropped"; const angry = mind.mood === "angry";
    run = (function* (): Script { yield* fall(clamp(h.vx * 0.55, -760, 760), clamp(h.vy * 0.5, -950, 500), fast ? (h.vx * face > 0 ? 1 : -1) : 0); if (angry) yield* dodge(true); else if (h.saved && !fast) { mind.feel("rescue"); hearts(); tell("rescued"); yield* perform("purr", 2.4); } else if (chance(0.5)) { if (!fast) remark("put", 0.8); yield* perform("shake", 0.55); } })(); };
  const down = (e: PointerEvent) => { if (e.button || held) return; if (e.pointerType !== "touch") e.preventDefault(); track(e); if (script === "won" || next?.name === "won" || clock < safe) return; if (gaming()) { wake(); start("won", won()); if (mode === "hidden") found = true; else if (mode !== "ground") { run = (function* (): Script { yield* fall(0, -200); })(); } return; }
    held = { id: e.pointerId, x0: e.clientX, y0: e.clientY, on: false, vx: 0, vy: 0, shook: 0, t: 0, touch: e.pointerType === "touch" }; if (!held.touch) touch.setPointerCapture(e.pointerId); else holdTimer = window.setTimeout(() => { if (held) { lift(); navigator.vibrate?.(12); } }, 300); };
  const up = (e: PointerEvent) => { const h = held; if (!h || h.id !== e.pointerId) return; const was = h.on; drop(); if (!was && e.type === "pointerup") { wake(); tapped(e.clientX, e.clientY + scrollY); } if (e.pointerType === "touch") p.at = clock; };
  /* While it is in the hand the page must not scroll along; otherwise a swipe that starts on the cat scrolls as usual */
  const grip = (e: TouchEvent) => { if (held?.on && e.cancelable) e.preventDefault(); };
  function track(e: PointerEvent) { const t = clock; if (e.pointerType === "touch") { p.touch = true; p.vx = p.vy = 0; } else p.touch = false; p.x = e.clientX; p.y = e.clientY; p.on = true; p.at = t; }
  const moved = (e: PointerEvent) => { idle = 0; if (e.pointerType === "touch" && !held) return; track(e); if (held && !held.on && !held.touch && Math.hypot(e.clientX - held.x0, e.clientY - held.y0) > 7) lift(); if (act === "asleep" && near(70) && p.still < 0.2 && chance(0.01)) wake(); if (!frame) wake(); };
  const pressed = (e: PointerEvent) => { idle = 0; if ((e.target as Element).closest?.(".cat")) return; if (e.pointerType === "touch") track(e); p.sx = e.clientX; p.sy = e.clientY + scrollY; if (evading() && near(150)) { answer("dodge", 0.7); done("chase", 0.5); if (mode === "ground") start("dodge", dodge()); } };
  const outOfPage = () => { p.on = false; };
  /* A click on an empty place calls it. Using the page gets a comment now and then. */
  const click = (e: MouseEvent) => {
    const t = e.target as HTMLElement; if (t.closest(".cat")) return; if (t.closest(rules.send) && !paused) { sent = true; watcher?.sent(); taunter.stop(); start("cheer", scripts.cheer()); return; }
    dirty = Math.max(dirty, 0.4); if (t.closest(rules.controls) || t.closest(rules.cards) || t.closest(rules.fixed) || t.closest("[role=dialog]") || getSelection()?.toString() || held || paused) return;
    if (evading() || mode !== "ground") return; const cx = e.clientX, cy = e.clientY + scrollY; const gap = Math.hypot(cx - x, cy - (y - 60 * u)); if (gap < 42) { tapped(cx, cy); return; } if (gap < 78) { if (done("poke", 0.5)) return; answer("startle", 0.6); start("startle", (function* () { yield* perform("startle", 0.6); })()); return; }
    if (mind.mood === "annoyed" || mind.mood === "tired" || act === "asleep" || chance(clamp(0.3 - mind.trust / 200, 0, 0.3))) { if (act !== "asleep") { answer(mind.mood === "annoyed" ? "refuse" : "ignore", 0.6); start("refuse", (function* () { yield* perform("back", 1.4); })()); } return; }
    answer("come", 0.45); start("come", (function* () { const list = closest(perches(), cx, cy).slice(0, 5); for (const q of list) if (route(q)) { yield* go(q, chance(0.6) ? 1.3 : 1); break; } if (inView()) { lookAt(cx); answer("arrived", 0.4); yield* rest(any(1.6, 3)); } })());
  };
  /* A try to catch it that lands on a card is not a click on that card. Buttons and links in the text always work. */
  const missed = (e: MouseEvent) => { const t = e.target as Element; if (!gaming() || clock - chased > 3 || !t.closest(rules.cards)) return; const px = e.clientX, py = e.clientY + scrollY; if (trail.some((q) => Math.hypot(q.x - px, q.y - py) < 120)) { e.preventDefault(); e.stopPropagation(); answer("dodge", 0.8); } };
  const typed = (e: Event) => { const t = e.target as HTMLInputElement; idle = 0; if (!t.matches?.("input, textarea, select")) return; if (t.closest(rules.writing) && !paused) { wrote = clock; if (script !== "reads" && next?.name !== "reads" && !gaming() && act !== "asleep") start("reads", scripts.reads()); } };

  /* ───── Every frame ───── */
  const measure = () => { W = home.clientWidth; V = innerHeight; small = W < 700; u = small ? 0.32 : 0.37; el.style.setProperty("--u", String(u)); const ratio = Math.min(small ? 2 : 2.5, devicePixelRatio || 1); scale = ratio * u; canvas.width = canvas.height = Math.ceil(FIELD * scale); };
  const survey = () => { if (load.busy && clock - scanned < 1.5) { dirty = 0.1; return; } dirty = 0; scanned = clock; world.scan(u); };
  const scrolled = (e: Event) => { idle = 0; if (e.target === document) { wake(); return; } dirty = Math.max(dirty, 0.25);
    const r = e.target as Element, left = r.scrollLeft; if (left === lefts.get(r)) return; lefts.set(r, left); row = { el: r, t: clock }; if (rides() && paused) { if (!frame && !dead) frame = requestAnimationFrame(step); } else wake(); };

  const step = (time: number) => {
    frame = 0; if (dead) return; dt = clamp((time - (last || time - 16)) / 1000, 0.001, 0.05); last = time; clock += dt; idle += dt; since += dt; bump += dt; landed += dt; glance = Math.max(0, glance - dt);
    /* The page: how fast it goes by, and whether it was quietly made longer or shorter above us */
    let by = scrollY - seen; const high = document.documentElement.scrollHeight, grown = high - long; long = high; seen = scrollY; if (by && grown && Math.abs(grown - by) < 40) { if (y > scrollY && (mode === "air" || mode === "hidden" || mode === "held")) y += grown; by = 0; dirty = 0.05; }
    const was = calm; if (calm > 0.6 && by) keen = chance(0.12); /* seldom runs along: mostly it is left behind, and comes after */ pace = mix(pace, Math.abs(by) > V * 1.5 ? 0 : Math.abs(by) / dt, 1 - Math.exp(-dt * 10)); if (Math.abs(by) > 0.5) { way = by > 0 ? 1 : -1; calm = 0; } else calm += dt; quiet = pace > 900 ? 0 : quiet + dt;
    if (calm < 0.2 && world.surfaces.some((s) => s.part === rules.restless && s.y > top() && s.y < low()) && clock - scanned > 0.3) dirty = Math.max(dirty, 0.01); if (dirty > 0 && (dirty -= dt) <= 0) survey();

    /* The pointer, smoothed. A finger only counts for a moment. */
    const sx = p.x, sy = p.y + scrollY; if (p.on && !p.touch) { const k = 1 - Math.exp(-dt * 18), nx = (sx - p.sx) / dt, ny = (sy - by - p.sy) / dt; if (p.sx || p.sy) { p.vx = mix(p.vx, clamp(nx, -4000, 4000), k); p.vy = mix(p.vy, clamp(ny, -4000, 4000), k); } } p.sx = sx; p.sy = sy; p.still = clock - p.at; if (p.still > 0.12) { p.vx *= 0.8; p.vy *= 0.8; } if (p.touch && p.still > 7) p.on = false;
    if (p.on && Math.hypot(sx - x, sy - y) < 340 && Math.hypot(p.vx, p.vy) > 160) chased = clock;
    if (!paused) { watcher?.step(); tease(); speakUp(); }
    tag = Math.max(0, tag - dt); open = Math.max(0, open - dt); stamina = Math.min(1, stamina + dt * 0.045); mind.pass(dt, clock - handled > 5); mind.spend(dt * (Math.abs(speed) > 150 ? 0.014 : 0.0022)); if (idle > 360) mind.spend(dt * 0.1);

    /* Where it stands may move, or be gone */
    if (mode === "ground" && on) { const x1 = on.x1; const carried = rides(); if (!world.place(on) || (!carried && !world.surfaces.includes(on))) { const s = clamp(speed, -200, 200); on = null; next = null; run = fall(s, 0); if (calm < 1) answer("slip", 0.4); } else { x += on.x1 - x1; if (!carried && (x < on.x1 - 8 || x > on.x2 + 8 || x < 2 || x > W - 2)) { next = null; run = fall(clamp(speed + (x < W / 2 ? 60 : -60), -240, 240), 0); } else y = world.yAt(on, x); } }

    if (!paused && row) { if (mode === "ground" && rides() && ((sliding() && act !== "asleep") || x < 2 || x > W - 2)) { if (script !== "ride" && next?.name !== "ride") start("ride", ride()); } else if (mode === "hidden" && behind && script !== "tucked" && sliding() && row.el.contains(behind.el)) { run.return?.(); run = tucked(); script = "tucked"; next = null; } }
    if (mode === "held" && held) { const h = held, x0 = x, y0 = y, k = 1 - Math.exp(-dt * 26); x = mix(x, p.sx, k); y = mix(y + by, p.sy + 112 * u, k); h.vx = mix(h.vx, (x - x0) / dt, 1 - Math.exp(-dt * 12)); h.vy = mix(h.vy, (y - y0 - by) / dt, 1 - Math.exp(-dt * 12)); h.t += dt; tilt = clamp(h.vx / 50, -26, 26); if (Math.abs(h.vx) > 900) h.shook += dt; if (h.shook > 0.8) { h.shook = -5; mind.feel("shake"); answer("shake"); } if (h.t > 4) { h.t = 0; mind.feel("drag"); } }
    else if (mode === "ground" && !paused) {
      const feet = y - scrollY, later = feet - pace * way * 0.6;
      /* Carried towards the edge of the window: look for something better. A wild scroll is sat out. */
      if (keen && !racing && !next && calm < 0.15 && pace > 70 && pace < 1700 && feet > tall() * 0.6 && feet < V + 20 && (way > 0 ? later < tall() * 1.5 : later > V - 16)) start("race", race());
      else if (pace > 2100 && was > 2 && quiet < 0.1 && inView() && !racing && !next) { if (chance(0.16)) start("tumble", fall(any(-160, 160), -380, chance(0.5) ? 1 : 0)); else start("startle", (function* () { yield* perform("startle", 0.7); answer("startle", 0.3); })()); }
      if (p.on && act !== "asleep" && !next) {
        const reach = Math.hypot(sx + p.vx * 0.22 - x, sy + p.vy * 0.22 - (y - 60 * u)), d = Math.hypot(sx - x, sy - (y - 60 * u)), fast = Math.hypot(p.vx, p.vy);
        if (evading() && script !== "dodge") { if (reach < 150 || d < 90) { if ((notice += dt) > mix(0.26, 0.03, stamina)) start("dodge", dodge()); } else notice = 0; }
        /* Running after it: fun for a while, then not */
        if (d < 190 && fast > 260 && reach < d) { pursued += dt; if (pursued > 0.9) { pursued = 0; if (tag > 0 || mind.mood === "playful") { mind.feel("chase", 0.35); if (!tag) { tag = any(10, 18); start("dodge", dodge(true)); } } else if (!done("chase") && !next) { if (chance(0.35 + mind.cross / 140)) { mind.playful(20); start("dodge", dodge(true)); } } } } else pursued = Math.max(0, pursued - dt * 0.25);
        /* A slow hand over its back is a stroke */
        if (!held && !p.touch && d < 62 * (u / 0.43) && fast > 25 && fast < 620 && !evading()) { rubbed += fast * dt; if (rubbed > 230) { rubbed = 0; if (mind.mood === "annoyed" || mind.mood === "angry") done("poke", 0.4); else petted(); } } else rubbed = Math.max(0, rubbed - dt * 60);
      }
    }
    trail = gaming() ? [...trail.filter((q) => clock - q.t < 1.3), { x, y: y - 50 * u, t: clock }] : [];
    if (next && mode === "ground" && (script !== "won" || next.name === "won")) { run.return?.(); run = next.run; script = next.name; next = null; act = null; racing = script === "race"; }
    /* Out of sight: whatever it was doing can wait */
    if (!paused && !next && script !== "back" && settled() && mode !== "held" && mode !== "away" && (mode === "ground" || mode === "hidden" || y < top() - 90 || y > low() + 150) && !inView(mode === "hidden" && behind ? Math.max(behind.y1, Math.min(y, low() - 20)) : y)) { run = back(); racing = false; }
    walked = false; tiltGround(); if (paused) { if (mode !== "ground") { if (run.next().done) run = life(); } else { act = "asleep"; speed = 0; } } else if (run.next().done) { run = life(); script = "life"; racing = false; }
    if (!walked && mode === "ground" && speed) { speed -= clamp(speed, -1900 * dt, 1900 * dt); if (on) { const [a, b] = room(on); x = clamp(x + speed * dt, Math.min(a, x), Math.max(b, x)); } }
    if (script !== "reads" && script !== "point") eye.on = false;
    sunk = load.step(dt, mode === "ground" && !paused ? on : null, x, 34 * u, 1);
    skip = !skip; if (!(skip && !sliding() && mode === "ground" && !speed && bump > 0.6 && (act === "sit" || act === "loaf" || act === "back") && !near(260))) draw();
    plan();
  };
  const tiltGround = () => { if (mode === "ground") { tilt = 0; if (on?.rise) tilt = clamp((Math.atan2(world.yAt(on, x + 14) - world.yAt(on, x - 14), 28) * 180) / Math.PI, -30, 30) * 0.8; } };
  /** The next look at things: every frame when it is up, a few times a second when it sleeps, not at all in a hidden tab */
  const plan = () => { if (dead || document.hidden || frame || timer) return; if (paused && mode === "ground" && since > 1) return; if (act === "asleep" && since > 1.5) { timer = window.setTimeout(() => { timer = 0; last = performance.now() - 50; frame = requestAnimationFrame(step); clock += 0.35; since += 0.35; mind.rest(0.025); }, 400); return; } frame = requestAnimationFrame(step); };
  function wake() { if (paused && mode === "ground") return; if (!frame && !document.hidden) { clearTimeout(timer); timer = 0; last = 0; frame = requestAnimationFrame(step); } }

  /* ───── What it looks like ───── */
  const draw = () => {
    const air = mode === "air", running = mode === "ground" ? Math.abs(speed) : 0, gallop = clamp((running - 150) / 110, 0, 1), mood = mind.mood; let to: Pose, quick = 11, rise = 0, smile = false, spin = 0, frozen = false; const gone = clamp(clock - drawn, 0.001, 0.1); drawn = clock; if (running > 12) ran = clock; stride += (Math.abs(speed) * (mode === "ground" || mode === "climb" ? dt : 0)) / (art.reachOf(mode === "climb" ? 0.12 : gallop) * u);
    const wave = (n: number, by: number, f: number) => { to[n] += Math.sin(clock * f) * by; }, sitting = () => { to = art.sit.slice(); quick = 9; };
    const look = (far = 420) => {
      const s = eye.on ? eye : p.on && p.still < 9 && near(far) ? { x: p.sx, y: p.sy } : null, stands = running < 12; let ahead = 1;
      if (s) {
        const dx = s.x - x; if (!noticed) flick(dx * face > 0, 0.65); noticed += gone; gaze.t = 0;
        if (noticed > 0.07) { to[art.LOOK_X] = clamp((dx * face) / 80, -1, 1); to[art.LOOK_Y] = clamp((s.y - y + 110 * u) / 90, -1, 1); if (Math.hypot(dx, s.y - y) < 260) to[art.WIDE] = 1.12; }
        if (noticed > 0.17) ahead = Math.max(stands ? -1 : 0.2, clamp((dx * face) / 60, -1, 1));
        if (stands && dx * face < -46 && !joy && !eye.on && mode === "ground") { if ((behindIt += gone) > 0.42) { face = -face; behindIt = 0; } } else behindIt = 0;
      } else {
        /* Nobody there: it looks around as cats do, a quick look here and a long one there */
        noticed = behindIt = 0; gazing += gone; if ((gaze.t -= gone) < 0) { const k = rand(); gazing = 0; Object.assign(gaze, k < 0.26 ? { x: -0.7, y: any(-0.5, 0.2), face: -1, t: any(0.6, 1.5) } : k < 0.4 ? { x: any(0, 0.6), y: -1, face: 1, t: any(0.5, 1.4) } : k < 0.52 ? { x: 0, y: 0.1, face: 0, t: any(0.8, 1.6) } : { x: any(-0.1, 1), y: any(-0.3, 0.5), face: 1, t: any(0.7, 2.6) }); }
        to[art.LOOK_X] = gaze.x; to[art.LOOK_Y] = gaze.y; if (gazing > 0.1 && stands) ahead = gaze.face;
      }
      to[art.FACE] = ahead; to[art.HEAD_X] += to[art.LOOK_X] * 2.5 - (1 - ahead) * 7; to[art.HEAD_Y] += to[art.LOOK_Y] * 3; to[art.HEAD_TURN] += to[art.LOOK_Y] * (ahead < 0 ? -7 : 7);
    };
    /* Before a pounce: not a hair moves and the eyes go black. Then the wiggle. */
    const stalk = (from: number, end: number) => { const wild = clamp((since - from) / 0.2, 0, 1), w = Math.sin(clock * 27) * wild; if (since > 0.15) to[art.PUPIL] = 1.7; frozen = since > 0.2 && since < from; if (since < end && wild) { to[0] += w * 6; to[1] -= 3 * wild; to[3] += w * 3; for (const i of [21, 30]) to[i] += w * 5; to[24] += w * 4; to[33] -= w * 3; to[18] += Math.sin(clock * 15) * 12 * wild; } else if (frozen) to[18] += Math.sin(clock * 22) * 4; };
    to = art.stand.slice();
    if (mode === "held") { to = art.lifted.slice(); const kick = Math.sin(clock * 8) * 5; for (const i of [27, 36, 45, 54]) to[i] += kick * (i % 2 ? 1 : -1); wave(18, 7, 5); quick = 20; }
    else if (air && flail) { const k = 1 - flail; to = art.blend(art.startled, art.land, clamp(k, 0, 1)); const f = Math.sin(clock * 21) * 7; to[27] += f; to[45] -= f; to[art.WIDE] = 1.25; to[art.EARS] = 0.35; quick = 18; }
    else if (air && short) { to = art.blend(art.leap, art.hanging, clamp(reached * 1.6 - 0.5, 0, 1)); quick = 22; }
    else if (air) { const v = clamp(vy / 900, -1, 1); to = v < 0 ? art.blend(art.tucked, art.leap, -v) : art.blend(art.tucked, art.land, v); tilt = v * 15 * face; to[art.PUPIL] = 1.4; to[art.EARS] = 0.3; quick = 20; }
    else if (mode === "climb") { to = art.stride(stride, 0.25); to[art.LOOK_X] = 1; tilt = -90 * face; quick = 24; }
    else if (mode === "hang") { const kick = Math.sin(clock * 19) * 9 * (1 - reached); to = art.hanging.slice(); to[27] += kick; to[36] -= kick; to[24] += kick * 0.5; to[33] -= kick * 0.5; to = art.blend(to, art.crouched, reached); tilt = 0; quick = 24; }
    else if (mode === "hidden" && !act) { to = art.crouched.slice(); quick = 14; }
    else if (act === "ready") { to = art.loaded.slice(); to[art.PUPIL] = 1.4; if (since > 0.16) { wave(0, 3, 27); wave(3, 1.5, 27); } quick = 18; }
    else if (act === "startle" || act === "hiss") { to = art.startled.slice(); const t = Math.min(1, since / 0.36); rise = act === "hiss" ? 0 : 4 * t * (1 - t) * 34; if (act === "hiss") { to[art.CROSS] = 1; to[art.EARS] = 1; to[art.MOUTH] = 0.9; wave(4, 1.5, 40); } quick = 40; }
    else if (act === "dazed") { to = art.tired.slice(); to[art.TONGUE] = 0; to[art.LID] = 0.9; to[art.WIDE] = 1.1; to[art.LOOK_X] = Math.cos(clock * 9); to[art.LOOK_Y] = Math.sin(clock * 9); wave(art.HEAD_TURN, 6, 6); quick = 18; }
    else if (act === "shake") { const w = Math.sin(clock * 46) * (1 - since / 0.6); to[art.HEAD_TURN] += w * 22; to[18] -= w * 14; to[4] += w * 3; to[art.LID] = 0; to[art.EARS] = 0.3 + Math.abs(w) * 0.5; quick = 34; }
    else if (act === "crouch") { to = art.crouched.slice(); look(900); stalk(Math.max(0.2, lasts * 0.5), 9); quick = 13; }
    else if (act === "pounce") { if (since < 0.95) { to = art.crouched.slice(); stalk(0.48, 0.95); quick = 13; } else { const t = clamp((since - 0.95) / 0.42, 0, 1); to = t < 1 ? art.blend(art.leap, art.land, t) : art.crouched.slice(); rise = 4 * t * (1 - t) * 40; quick = 22; } look(900); }
    else if (act === "tail") { stride += dt * 2.6; to = art.stride(stride, 0.9); face = Math.floor(since / 0.34) % 2 ? -1 : 1; quick = 30; }
    else if (act === "win") { const t = clamp(since / 0.55, 0, 1); if (t < 1) { to = art.blend(art.leap, art.land, t); rise = 4 * t * (1 - t) * 74; spin = -360 * ease(t); quick = 30; } else { sitting(); smile = true; rise = Math.abs(Math.sin(since * 8)) * 7 * clamp(1.5 - since, 0, 1); } }
    else if (running > 12) { to = art.stride(stride, gallop); quick = 30; if (gallop < 0.5) { /* the shoulders roll and the head nods along */ const w = stride * 6.283; to[1] += Math.sin(w * 2) * 3; to[7] -= Math.sin(w * 2) * 3; to[art.HEAD_X] += Math.sin(w * 2 + 1) * 2.4; to[art.HEAD_Y] += Math.sin(w * 2 + 0.4) * 1.6; to[18] += Math.sin(w * 0.5) * 9; to[15] += Math.sin(w * 0.5 - 0.6) * 5; } if (near(300)) look(300); }
    else if (glance > 0) { if (clock - ran > 0.4) sitting(); to[art.FACE] = -1; to[art.HEAD_X] -= 14; to[art.HEAD_TURN] = -9; to[art.LOOK_X] = -0.7; to[art.PUPIL] = 1.25; }
    else if (act === "freeze") { to[art.HEAD_Y] -= 6; to[art.HEAD_X] += 3; to[art.LOOK_X] = 0.8; to[art.PUPIL] = 1.6; to[art.WIDE] = 1.15; to[art.EARS] = -0.12; frozen = since > 0.2; if (since > 0.6) to[18] += Math.sin(clock * 20) * 4; quick = 22; }
    else if (act === "tap") { const k = clamp(since / 0.17, 0, 1), up = since < 0.09; to = art.sniffing.slice(); to[42] = 144; to[43] = up ? 138 : 158; to[45] = up ? 160 : 166; to[46] = up ? 132 : 186; to[art.LOOK_X] = 0.5; to[art.LOOK_Y] = 1; to[art.PUPIL] = 1.4; to[0] -= k * 3; quick = 26; }
    else if (act === "you") { sitting(); to[art.FACE] = 0; to[art.HEAD_X] -= 6; to[art.WIDE] = 1.14; to[art.HEAD_TURN] = since > 0.7 ? 9 : 0; }
    else if (act === "cling") { to = art.crouched.slice(); wave(0, 1, 37); wave(3, 1, 41); wave(art.HEAD_X, 1.1, 39); to[art.FACE] = Math.sin(clock * 0.9) > 0.2 ? 0 : 1; to[art.LOOK_X] = Math.sin(clock * 1.7) * 0.7; to[art.LOOK_Y] = to[art.FACE] ? 1 : 0; to[art.EARS] = 0.65; to[art.WIDE] = 1.26; to[art.PUPIL] = 0.75; to[art.SWEAT] = 1; quick = 14; }
    else if (act === "listen") { to[45] += 5; to[46] -= 17; to[43] -= 9; to[42] += 4; look(); quick = 15; }
    else if (act === "asleep") { to = art.asleep.slice(); quick = 5; }
    else if (act === "stretch") { to = art.stretching.slice(); to[art.MOUTH] = since > 0.7 && since < 1.6 ? 0.8 : 0; quick = 6; }
    else if (act === "wash") { to = art.washing.slice(); const l = Math.sin(clock * 11); to[art.HEAD_Y] += l * 3; to[art.HEAD_TURN] += l * 4; to[art.TONGUE] = 0.55 + l * 0.35; quick = 9; }
    else if (act === "sniff") { to = art.sniffing.slice(); wave(art.HEAD_X, 3, 7); wave(art.HEAD_Y, 1.4, 13); wave(18, 5, 2.4); to[art.LOOK_Y] = 0.7; quick = 9; }
    else if (act === "hold") { to = art.pawing.slice(); const b = Math.sin(clock * 2.2); to[46] += 14; to[45] += b * 2; wave(8, 2, 3); look(900); quick = 14; }
    else if (act === "paw") { to = art.pawing.slice(); const b = Math.sin(clock * 9); to[45] += b * 9; to[46] += Math.max(0, b) * 22; to[42] += b * 3; to[43] += Math.max(0, b) * 8; wave(18, 6, 4); look(900); quick = 20; }
    else if (act === "push") { to = art.pushing.slice(); const s = Math.sin(clock * 15); to[0] += s * 1.8; to[3] += s * 1.4; to[24] -= s * 2; wave(18, 7, 11); to[art.EARS] = 0.5; if (since > 0.8) to[art.SWEAT] = 1; quick = 14; }
    else if (act === "loaf") { to = art.loafing.slice(); to[art.LID] = since > 2.4 ? 0.45 : 1; wave(28 - 10, 4, 1.3); look(); quick = 6; }
    else if (act === "roll") { to = art.rolling.slice(); wave(1, 2, 5); for (const [i, f] of [[27, 0], [36, 1.4], [45, 2.6], [54, 3.7]]) { to[i] += Math.sin(clock * 7 + f) * 7; to[i + 1] += Math.cos(clock * 6 + f) * 4; } wave(18, 9, 5); smile = true; quick = 10; }
    else if (act === "pant") { to = art.tired.slice(); wave(4, 1.6, 14); wave(art.HEAD_Y, 1.4, 14); to[art.TONGUE] = 1; to[art.SWEAT] = 1; look(); quick = 9; }
    else if (act === "peek") { look(900); to[art.HEAD_TURN] = 8 + Math.sin(clock * 1.6) * 9; to[art.HEAD_Y] += 4; to[art.WIDE] = 1.15; }
    else if (act === "back") { sitting(); to[art.BACK] = 1; to[art.HEAD_X] -= 12; wave(18, 9, mood === "annoyed" || mood === "angry" ? 9 : 3); to[art.EARS] = Math.sin(clock * 1.9) > 0.7 ? 0.3 : 0; }
    else if (act || (landed > 0.9 && clock - ran > 0.4)) { sitting(); look(); if (act === "yawn") { const w = Math.sin(clamp(since / 1.5, 0, 1) * Math.PI); to[art.MOUTH] = w * 1.15; to[art.HEAD_TURN] = -13 * w; to[art.HEAD_Y] -= 4 * w; if (w > 0.25) to[art.LID] = 0; } else if (act === "tilt") { to[art.HEAD_TURN] = 15 * (Math.sin(since * 2.2) > -0.2 ? 1 : -1); to[art.WIDE] = 1.12; } else if (act === "purr") { smile = true; to[art.FACE] = 1; to[art.HEAD_TURN] = 7 + Math.sin(clock * 3) * 4; wave(18, 9, 3.4); wave(4, 0.9, 38); if (since > 0.5) { /* kneading: left, right, left, right */ const k = Math.sin(clock * 7.5), l = Math.max(0, k), m = Math.max(0, -k); to[46] -= l * 11; to[43] -= l * 6; to[45] += l * 4; to[55] -= m * 11; to[52] -= m * 6; to[54] += m * 4; to[7] += Math.abs(k) * 2.5; to[0] += k * 1.5; } } else if (near(200) && p.still < 9) to[art.HEAD_TURN] += 6; }
    else { to = art.stride(stride, 0); look(); }
    /* The legs take the landing: down, then up again. The springs do the rest. */
    if (mode === "ground" && bump < 0.12 + hit * 0.11 && act !== "ready") { to = art.blend(to, art.loaded, clamp(hit * 1.35, 0.3, 0.95)); quick = 24; }
    if (mode === "ground" && (running > 12) && mind.energy < 0.35) { to[art.TONGUE] = 0.9; to[art.SWEAT] = 1; }
    if ((mood === "annoyed" || mood === "angry") && act !== "asleep" && !smile) { const k = mood === "angry" ? 1 : 0.7; to[art.CROSS] = k; to[art.EARS] = Math.max(to[art.EARS], 0.55 * k + 0.1); to[art.LID] = Math.min(to[art.LID], 0.85); if (mode === "ground" && running < 12) wave(18, 9, 13); }
    if (joy) { joy += dt; if (joy > 1.3) joy = 0; else if (mode === "ground" && act !== "roll") { smile = true; rise = Math.max(rise, Math.abs(Math.sin(joy * 7)) * (1.3 - joy) * 10); } }
    /* Never quite still: breath, a shift of weight, the tip of the tail, an ear */
    const resting = running < 12 && mode === "ground" && !still;
    if (resting && !frozen && !(act && LIVELY.has(act))) { const b = Math.sin(clock * 2.6), w = Math.sin(clock * 0.8), t = Math.max(0, Math.sin(clock * 1.9)) ** 6; to[4] -= b * 1.1; to[5] += b * 2.6; to[8] += b * 1.8; to[7] -= b * 0.8; to[art.HEAD_Y] -= b * 1.1; to[0] += w * 1.6; to[3] += w * 2.2; to[6] += w * 1.6; to[art.HEAD_X] += w * 2.6; to[18] += Math.sin(clock * 1.25) * 8 + t * 13; to[19] += Math.cos(clock * 1.25) * 4 - t * 15; to[15] += Math.sin(clock * 1.25 - 0.5) * 3; }
    if ((twitch -= gone) < 0) { const front = chance(0.5); flick(front, any(0.35, 0.8)); twitch = chance(0.4) ? 0.16 : any(0.9, 4.2); } for (const i of [0, 1]) if (ears[i].end > clock) to[i ? art.EAR_B : art.EAR_A] += ears[i].by * (1 - clamp(to[art.EARS], 0, 1));
    /* Blinks; and slowly, at someone it trusts. In cat that means a good deal. */
    blink -= gone; if (blink < 0) { if (to[art.LID] > 0.6 && act !== "startle" && act !== "freeze" && !frozen) to[art.LID] = 0; if (blink < -0.11) blink = chance(0.16) ? 0.14 : any(1.8, 5.3); }
    if (resting && (act === "sit" || act === "loaf") && mind.trust > 45 && mood !== "annoyed" && mood !== "angry" && near(260) && p.still > 0.9 && p.still < 9 && clock - blinked > 8) { drowse = 0.01; blinked = clock; }
    if (drowse) { drowse += gone; if (drowse > 1.7 || !resting) drowse = 0; else { to[art.LID] = Math.min(to[art.LID], drowse < 0.35 ? 1 - drowse / 0.35 : drowse < 1.1 ? 0 : (drowse - 1.1) / 0.6); blink = Math.max(blink, 0.6); } }

    if (mode === "ground") rise -= sunk / u;
    /* How hard it is being pulled about, as the body feels it */
    const calmly = mode === "hidden" || mode === "away" || still, py = y - rise * u; let vx = 0, wy = 0, ax = 0, ay = 0; if (face !== side && (body.turning > 0.1 || still)) { side = face; body.turn(); }
    if (!calmly && Math.hypot(x - was.x, py - was.y) < 140) { vx = (x - was.x) / gone / u; wy = (py - was.y) / gone / u; const k = mode === "climb" || mode === "hang" ? 0.4 : 1, dx = (clamp(vx - was.vx, -150, 150) / gone) * k, dy = (clamp(wy - was.vy, -150, 150) / gone) * k, a = (angle * Math.PI) / 180; ax = (dx * Math.cos(a) + dy * Math.sin(a)) * side; ay = dy * Math.cos(a) - dx * Math.sin(a); } Object.assign(was, { x, y: py, vx, vy: wy });
    /* A foot that swings round in a turn is a foot in the air */
    if (mode === "ground" && body.turning < 0.42) { const k = Math.sin((body.turning / 0.42) * Math.PI); for (const [i, h] of [[28, 1], [37, 0.55], [46, 1], [55, 0.55]]) to[i] -= k * 9 * h; to[4] -= k * 5; }
    if (still) { to[art.LID] = act === "asleep" ? 0 : 1; body.p = to; } else body.step(to, gone, quick, ax, ay); angle = mix(angle, tilt, 1 - Math.exp(-gone * 15)); if (Math.abs(angle) < 0.2 && !tilt) angle = 0;
    /* Long in the air, short on landing */
    const flying = air || rise > 4, long = mode === "held" ? 0.05 : flying && !spin ? clamp((Math.hypot(vx, wy) * u) / 900, 0, 1) * 0.13 : act === "ready" && mode === "ground" ? -0.1 : gallop * 0.05; if (jolt) { squashing = -7.4 * jolt; jolt = 0; } for (let n = Math.ceil(gone * 180), i = 0, d = gone / n; i < n; i++) { squashing += ((long - squash) * 576 - 15.4 * squashing) * d; squash = clamp(squash + squashing * d, -0.24, 0.2); } if (still) squash = 0;
    brush.setTransform(1, 0, 0, 1, 0, 0); brush.clearRect(0, 0, canvas.width, canvas.height); brush.globalCompositeOperation = "source-over";
    if (mode !== "away") {
      /* Squashed against the ground, or stretched along the way it is going */
      const up = flying || mode === "held" ? CENTRE : 0; brush.translate((FIELD / 2) * scale, (FEET - rise - up) * scale); if (mode !== "climb" && mode !== "hang") { const way = flying ? Math.atan2(wy, vx) : Math.PI / 2; if (!up && squash > 0) brush.scale(1 + squash, 1 - squash * 0.6); else { brush.rotate(way); brush.scale(1 + squash, 1 - squash * 0.75); brush.rotate(-way); } }
      brush.translate(0, (up - CENTRE) * scale); brush.rotate(((angle + spin * side) * Math.PI) / 180); brush.scale(scale * side, scale); brush.translate(-96, CENTRE - 180); if (worn && clock > worn.to) worn = null; art.paint(brush, body.p, smile, ink, worn?.prop, worn ? Math.min(pop((clock - worn.from) / 0.35), clamp((worn.to - clock) / 0.2, 0, 1)) : 0);
      if (behind) { const o = behind, r = scale / u, ox = (FIELD / 2) * scale - x * r, oy = FEET * scale - y * r; brush.setTransform(1, 0, 0, 1, 0, 0); brush.globalCompositeOperation = "destination-out"; if (o.image) brush.drawImage(o.image, ox + o.x1 * r, oy + o.y1 * r, (o.x2 - o.x1) * r, (o.y2 - o.y1) * r); else { brush.beginPath(); brush.roundRect(ox + o.x1 * r, oy + o.y1 * r, (o.x2 - o.x1) * r, (o.y2 - o.y1) * r + 60 * r, o.round * r); brush.fill(); } }
    }
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; const c = el.classList; c.toggle("is-air", mode !== "ground" || rise > 4 || !!spin); c.toggle("is-behind", !!behind); c.toggle("is-signing", script === "sign" && act === "hold"); if (act === "hold") el.style.setProperty("--way", String(face)); c.toggle("is-asleep", act === "asleep" && since > 0.8 && !still); c.toggle("is-busy", !held && (mode === "away" || (mode === "hidden" && !act) || world.onControl({ x1: x - 60 * u, x2: x + 64 * u, y1: y - 124 * u, y2: y - 2 })));
    if (c.contains("is-talking")) { /* it takes its words along, but not over yours */ if (clock - spoke > 0.2 && moving()) cut(); const half = say.offsetWidth / 2 + 10; say.style.setProperty("--in", `${Math.round(clamp(x, half, W - half) - x)}px`); }
  };

  /* ───── Beginning and end ───── */
  const place = () => { /* It is simply there already, somewhere in view */ const all = perches(), q = all.length ? all.map((v) => ({ v, w: Math.pow(rand(), 1 / fresh(v)) })).sort((a, b) => b.w - a.w)[0].v : null; if (q) { x = q.x; touchDown(q.s, 0, 0, false); bump = 9; landed = 9; jolt = 0; } else { mode = "away"; y = scrollY - 200; x = W / 2; } face = side = chance(0.5) ? 1 : -1; };
  const size = new ResizeObserver(() => { const w = home.clientWidth !== W || innerHeight !== V; if (w) { load.clear(); measure(); survey(); if (paused || still) { if (mode === "ground" && on) { world.place(on); x = clamp(x, on.x1, on.x2); y = world.yAt(on, x); if (world.covers(on, x, y)) place(); draw(); } } wake(); } else dirty = Math.max(dirty, 0.12); });
  const shown = () => { if (document.hidden) { cancelAnimationFrame(frame); clearTimeout(timer); frame = timer = 0; last = 0; } else { silent = Math.min(silent, clock + 0.5); wake(); if (sent) { sent = false; if (!paused) { silent = 0; start("after", (function* () { yield* perform("you", 0.7); tell("after"); yield* perform("you", 1.6); })()); } } } };
  let watcher: ReturnType<typeof createWatcher> | null = null;
  measure(); survey(); long = document.documentElement.scrollHeight; place(); run = life(); if (still) act = "sit"; draw(); el.classList.add("is-here"); size.observe(home);
  const off = new AbortController(), o = { signal: off.signal }, light = { ...o, passive: true };
  document.addEventListener("visibilitychange", shown, o); document.fonts?.ready.then(() => { if (!dead) { dirty = 0.05; } });
  if (!still) {
    watcher = createWatcher(home, rules, world.partAt, note, off.signal);
    touch.addEventListener("pointerdown", down, o); touch.addEventListener("pointerup", up, o); touch.addEventListener("pointercancel", up, o); touch.addEventListener("touchmove", grip, { ...o, passive: false }); touch.addEventListener("contextmenu", (e) => e.preventDefault(), o);
    addEventListener("scroll", scrolled, { ...light, capture: true }); addEventListener("pointermove", moved, light); addEventListener("pointerdown", pressed, light); document.documentElement.addEventListener("pointerleave", outOfPage, light); addEventListener("blur", outOfPage, light); home.addEventListener("click", missed, { ...o, capture: true }); home.addEventListener("click", click, o); home.addEventListener("input", typed, light); home.addEventListener("toggle", () => { dirty = 0.03; }, { ...light, capture: true }); home.addEventListener("load", () => { dirty = 0.1; }, { ...light, capture: true });
    if (first && scripts[first]) next = { name: first, run: scripts[first]() }; wake();
  }
  return {
    /** Stops it where it is, asleep, or wakes it up again */
    pause(v: boolean) { if (still) return; paused = v; el.classList.remove("is-talking"); words = 0; waiting = null; if (v) { eye.on = false; load.clear(); next = null; joy = 0; act = "asleep"; since = 0; if (mode === "held") drop(); frame ||= requestAnimationFrame(step); } else { act = null; idle = 0; mind.rest(1); run = life(); last = 0; wake(); } },
    stop() { dead = true; off.abort(); load.stop(); size.disconnect(); cancelAnimationFrame(frame); clearTimeout(timer); clearTimeout(hush); clearTimeout(holdTimer); },
    /** For the test mode only */
    test: { note, heard, get teased() { return Object.fromEntries(teased); }, scripts: Object.keys(scripts), play(name: string) { next = { name, run: scripts[name]() }; }, mood(m: Mood) { mind.force(m); }, feel(d: Deed, n = 1) { done(d, n); }, tag(s: number) { tag = s; }, load, body, world, mind, get state() { return { x, y, mode, act, script, mood: mind.mood, cross: mind.cross, trust: mind.trust, energy: mind.energy, stamina, open, tag, face, behind: behind ? behind.el.className || behind.el.tagName : "", on: on ? `${on.kind}:${on.el.className || on.el.tagName}` : "", key: on?.key ?? "", part: on?.part ?? "", covers: mode === "ground" ? world.covers(on, x, y) : false, busy: el.classList.contains("is-busy"), looping: !!frame, idle, dodged, clock, chased: clock - chased, trail }; } },
  };
}
export type CatEngine = ReturnType<typeof createCat>;
