"use client";

import { useEffect, useRef, useState } from "react";
import "./cat.css";
import type { Pose } from "./cat-art";
import type { Topic } from "./cat-lines";

/* A black cat that lives on this page and runs after the scrolling. It has no route: every move is picked at random from whatever is within a cat's reach
   (letters, cards, pictures, buttons, question lines). It runs up, crouches, jumps with real gravity and lands on its feet; now and then it only just catches an edge, or falls off.
   It is always where it could have got to by itself: carried along by the page, dropped at the top of the window or running along the bottom of it.
   Scroll fast and it gallops until it is worn out and has to lie down. Left alone it roams, washes, stretches, yawns, pounces, chases its tail and falls asleep.
   Click an empty place and it comes. Wiggle the mouse beside it and it hunts it. Drag it to pick it up. What it says is in cat-lines.ts.
   It has moods: pleased when stroked, startled by a sudden rush, cross when woken or stroked too much, curious when the mouse is near.
   It never settles on top of words or links. Decoration only: hidden from screen readers, not shown when motion is reduced, loaded after the page. Remove <Cat /> and it is all gone. */
type Ground = { x1: number; x2: number; y: number };
type Plan = { s: Spot; part: number; from: number; edge: boolean };
type Spot = { el: HTMLElement; read: () => Ground | null };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, t: number) => a + (b - a) * t;
const FAST = 1900, DOWN = 2300, HANG = 146; /* px a second; gravity; how far below an edge it hangs, in drawing units */
const any = (a: number, b: number) => a + (b - a) * Math.random(), one = <T,>(list: readonly T[]) => list[(Math.random() * list.length) | 0], chance = (p: number) => Math.random() < p;

type Act = "wash" | "stretch" | "yawn" | "pounce" | "tail" | "startle" | "dazed" | "hunt" | "shake";
const LONG: Record<Act, number> = { wash: 3.4, stretch: 2.1, yawn: 1.7, pounce: 2, tail: 1.9, startle: 0.75, dazed: 1.7, hunt: 1.5, shake: 0.55 };

export function Cat() {
  const root = useRef<HTMLDivElement>(null), [art, setArt] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let gone = false; const t = setTimeout(() => Promise.all([import("./cat-art"), import("./cat-lines")]).then(() => { if (!gone) setArt(true); }), 1200);
    return () => { gone = true; clearTimeout(t); };
  }, []);

  useEffect(() => {
    if (!art) return;
    let stop = () => {}, gone = false;
    Promise.all([import("./cat-art"), import("./cat-lines")]).then(([art, { line }]) => {
      if (gone) return;
      const el = root.current!, home = el.closest<HTMLElement>(".home")!, flip = el.querySelector<HTMLElement>(".cat-flip")!, say = el.querySelector<HTMLElement>(".cat-say")!, touch = el.querySelector<HTMLElement>(".cat-touch")!, canvas = el.querySelector("canvas")!, brush = canvas.getContext("2d")!, ink = getComputedStyle(home).getPropertyValue("--ink").trim() || "#2a1a12", ctx = document.createElement("canvas").getContext("2d")!;
      let u = 0.5, scale = 1, W = 0, V = 0, spots: Spot[] = [], print: HTMLElement[] = [];

      /* Everything it can stand on: the capitals of a heading, or the top edge of a thing */
      const heading = (h: HTMLElement): Spot => {
        const text = document.createRange(), css = getComputedStyle(h); text.selectNodeContents(h);
        const line = text.getClientRects()[0], box = h.getBoundingClientRect(); ctx.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
        const m = ctx.measureText("H"), cap = line ? line.top - box.top + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent : 0, wide = line?.width ?? 0, shift = line ? line.left - box.left : 0, item = h.closest("li");
        return { el: h, read: () => { const r = h.getBoundingClientRect(); return r.width && (!item || +getComputedStyle(item).opacity > 0.6) ? { x1: r.left + shift, x2: r.left + shift + wide, y: r.top + cap } : null; } };
      };
      const parts = ([["services", "#services"], ["benefits", "#benefits"], ["work", "#work"], ["scene", ".b-scene"], ["process", "#process"], ["questions", "#questions"], ["contact", "#contact"]] as [Topic, string][]).flatMap(([t, q]) => { const e = home.querySelector<HTMLElement>(q); return e ? [[t, e] as const] : []; });
      const measure = () => {
        W = home.clientWidth; V = innerHeight; u = W < 700 ? 0.36 : 0.43; el.style.setProperty("--u", String(u)); const ratio = Math.min(3, devicePixelRatio || 1) * u; canvas.width = Math.ceil(290 * ratio); canvas.height = Math.ceil(240 * ratio); scale = ratio;
        const all = (q: string) => [...home.querySelectorAll<HTMLElement>(q)], hero = home.querySelector<HTMLElement>(".b-hero")!;
        const edge = (e: HTMLElement): Spot => ({ el: e, read: () => { const r = e.getBoundingClientRect(); return r.width && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ? { x1: r.left + 4, x2: r.right - 4, y: r.top } : null; } });
        spots = [...all("h1, main h2, main h3, .b-end h2").map(heading), ...all(".b-hero .is-phone, .b-hero .is-back, main section:not(.b-hero) img, main article, main details, .b-names li, .b-btn, .b-link, .b-bubble, .b-end img, footer").filter((e) => !e.closest("li li")).map(edge), { el: hero, read: () => { const r = hero.getBoundingClientRect(); return { x1: 0, x2: W, y: r.bottom }; } }];
        print = all("h1, h2, h3, .b-hero h1 span, .b-role, label, input, p, a, button, summary, .b-bubble, .assist__open, .assist__wa");
      };
      const floor: Spot = { el, read: () => ({ x1: W * 0.04, x2: W * (W < 700 ? 0.6 : 0.66), y: V - 4 }) };
      const room = (g: Ground) => { const half = Math.min(46 * u, (g.x2 - g.x1) / 2); return [g.x1 + half, g.x2 - half] as const; };
      const tall = () => 150 * u;

      let spot: Spot = floor, x = 0, y = -200, face = 1, turned = 1, speed = 0, stride = 0, energy = 1, tired = false, calm = 0, landed = 0, asleep = false, joy = 0, blink = 2, clock = 0;
      let goal = 0, haste = 1, think = 1, been: HTMLElement[] = [], angle = 0, side = 0, hit = 0, bump = 9;
      let plan: Plan | null = null, prep = 0, ready = 0.2, fall: { vx: number; vy: number; win: boolean; roll: number; t: number } | null = null, hang: { s: Spot; t: number; climb: boolean } | null = null;
      let act: Act | null = null, since = 0, before: Act | null = null, cross = 0, strokes = 0;
      let quiet = 0, thrown = false;
      let leap: { x0: number; y0: number; win: boolean; t: number; long: number; to: Spot; part: number; edge: boolean; vy: number } | null = null;
      let frame = 0, last = 0, seen = scrollY, tallPage = document.documentElement.scrollHeight, pace = 0, way = 1, mouseX = -1, mouseY = -1, pose: Pose = art.stand.slice();

      /* Talking. An answer comes at once; a remark waits its turn, and is swallowed where the bubble would cover words */
      let hush = 0, quietUntil = 5; const told = new Set<string>();
      const words = (text: string, ms = 0) => { say.textContent = text; el.classList.add("is-talking"); clearTimeout(hush); quietUntil = clock + any(8, 15); hush = window.setTimeout(() => el.classList.remove("is-talking"), ms || 1300 + text.length * 48); };
      const answer = (topic: Topic, odds = 1) => { if (chance(odds)) words(line(topic)); };
      const remark = (topic: Topic, odds = 1, once = false, sooner = 0) => {
        if (clock < quietUntil - sooner || !chance(odds) || (once && told.has(topic))) return; const text = line(topic), wide = text.length * 4.6 + 16, low = y - 150 * u, at = clamp(x, wide, W - wide);
        if (low < 40 || print.some((e) => { const q = e.getBoundingClientRect(); return q.width && q.left < at + wide && q.right > at - wide && q.top < low && q.bottom > low - 34 && e.checkVisibility(); })) { quietUntil = clock + 1.5; return; }
        if (once) told.add(topic); words(text);
      };
      let call: { x: number; y: number; until: number; near?: boolean } | null = null, held: { x0: number; y0: number; on: boolean; vx: number; vy: number; shook: number; t: number; at: number } | null = null, near = false, fuss = 0, bored = any(14, 24);
      const play = (a: Act) => { act = a; since = 0; };
      const good = (g: Ground | null): g is Ground => !!g && g.y > tall() + 4 && g.y < V - 4;
      /* What it would cover standing there: words, links and buttons */
      const busy = () => { const list = print.map((e) => ({ e, r: e.getBoundingClientRect() })).filter(({ e, r }) => r.width && r.bottom > 0 && r.top < V && e.checkVisibility()), half = 74 * u; return (s: Spot, at: number, y: number) => list.some(({ e, r }) => e !== s.el && !s.el.contains(e) && r.left < at + half && r.right > at - half && r.top < y - 6 && r.bottom > y - tall() * 0.86); };
      const stroll = (a: number, b: number) => { const covers = busy(); for (let i = 0; i < 6; i++) { const at = any(a, b); if (!covers(spot, at, y)) return at; } return x; };
      /* How long a jump takes under gravity, from its rise above the higher end */
      const flight = (up: number, over: number) => Math.sqrt((2 * (Math.max(0, up) + over)) / DOWN) + Math.sqrt((2 * (Math.max(0, -up) + over)) / DOWN);
      const strong = () => (W < 700 ? 0.8 : 1) * (tired ? 0.7 : 1);
      /* A random place it can really get to from here, where it has not just been and covers no words or links */
      const pick = (): Plan | null => {
        const here = spot.read(); if (!here) return null; const covers = busy(), drift = pace * way * 0.75, [la, lb] = room(here), found: { p: Plan; w: number }[] = [];
        for (const s of spot === floor ? spots : [...spots, floor]) {
          if (s === spot) continue; const g = s.read(); if (!g || (s !== floor && !good(g))) continue; const later = s === floor ? g.y : g.y - drift, up = y - g.y; if (later < tall() * 1.15 || later > V + 30 || (s === floor && later < 0) || up > 340 * strong()) continue;
          const [a, b] = room({ ...g, x1: Math.max(g.x1, 12), x2: Math.min(g.x2, W - 12) }); if (b - a < 6) continue;
          const most = 540 * strong() * flight(up, 95);
          for (let i = 0; i < 5; i++) {
            const at = call && !i ? clamp(call.x, a, b) : any(a, b), dx = any(0.25, 0.9) * most, from = clamp(clamp(x, at - dx, at + dx), Math.max(la, 14), Math.min(lb, W - 14)); if (Math.abs(at - from) > most || Math.abs(from - x) > (pace > 200 ? 260 : 700) || covers(s, at, g.y)) continue;
            const [ga, gb] = room(g), ahead = pace < 60 ? 1 : Math.exp(-Math.abs(later / V - 0.6) * 2);
            found.push({ p: { s, part: (at - ga) / Math.max(1, gb - ga), from, edge: up > 60 && !tired && chance(0.16) }, w: (been.includes(s.el) ? 0.07 : 1) * (pace > 60 ? Math.min(1, 0.08 + Math.abs(at - x) / 260) : Math.abs(at - from) < 26 ? 0.25 : 1) * Math.exp(-Math.abs(from - x) / 420) * ahead * (s === floor ? (pace > 60 ? 0.6 : 0.3) : 1) * (call ? Math.exp(-Math.hypot(at - call.x, (g.y - (call.y - scrollY)) * 1.3) / 130) : 1) }); break;
          }
        }
        if (call) { /* the one that brings it closest, if any does */ const to = call, gap = (px: number, py: number) => Math.hypot(px - to.x, py - (to.y - scrollY)); const best = found.map((f) => { const g = f.p.s.read()!, [a, b] = room(g); return { p: { ...f.p, edge: false }, d: gap(mix(a, b, f.p.part), g.y) }; }).sort((a, b) => a.d - b.d)[0]; return best && best.d < gap(clamp(to.x, la, lb), y) - 25 ? best.p : null; }
        let r = Math.random() * found.reduce((n, f) => n + f.w, 0); return found.find((f) => (r -= f.w) <= 0)?.p ?? null;
      };
      const drop = (vx: number, vy: number, win: boolean, roll = 0) => { leap = null; plan = null; hang = null; act = null; fall = { vx, vy, win, roll, t: 0 }; };
      const settle = (s: Spot, force = 0, on = 0) => { spot = s; landed = 0; speed = on; bump = 0; hit = clamp(force / 1300, 0.15, 1); goal = x + on * 0.16; been = [s.el, ...been].slice(0, 7); side = s.read()?.x1 ?? 0; think = pace > 60 ? any(0.2, 0.6) : any(0.8, 2.8); };
      const jumpTo = (p: Plan) => {
        const g = p.s.read(); if (!g || g.y < tall() * 0.9 || g.y > V + 40) return false;
        const [a, b] = room(g), end = mix(a, b, p.part), y1 = g.y + (p.edge ? HANG * u : 0), up = y - y1, most = 620 * strong(); let over = any(14, 34) + Math.abs(end - x) * 0.05; while (over < 120 && Math.abs(end - x) > most * flight(up, over)) over += 6; if (up > 400 * strong() || Math.abs(end - x) > most * flight(up, over)) return false;
        leap = { x0: x, y0: spot === floor ? y : y + scrollY, win: spot === floor, t: 0, long: flight(up, over), to: p.s, part: p.part, edge: p.edge, vy: -900 }; energy -= 0.02; return true;
      };

      const step = (time: number) => {
        const dt = clamp((time - (last || time - 16)) / 1000, 0.001, 0.05); last = time; clock += dt;
        const rested = calm; let moved = scrollY - seen; const high = document.documentElement.scrollHeight, grown = high - tallPage; tallPage = high;
        /* A part above changed height and the page made up for it: nothing on screen has moved */
        if (moved && Math.abs(grown - moved) < 40) { if (leap && !leap.win) leap.y0 += grown; moved = 0; }
        seen = scrollY; const jump = Math.abs(moved) > V * 1.2;
        pace = mix(pace, jump ? 0 : Math.abs(moved) / dt, 1 - Math.exp(-dt * 9)); if (Math.abs(moved) > 0.5) { way = moved > 0 ? 1 : -1; calm = 0; } else calm += dt;
        if (fall ? !fall.win : !held?.on && (spot !== floor || jump)) y -= moved; /* The page took it along */
        energy = clamp(energy - (Math.max(0, pace - 1100) / 1000) * 0.13 * dt + (pace < 300 ? 0.13 * dt : 0), 0, 1);
        if (!tired && energy < 0.3) tired = true; else if (tired && energy > 0.8) { tired = false; joy = Math.max(joy, 0.01); remark("rested", 0.5); }

        cross = Math.max(0, cross - dt); strokes = Math.max(0, strokes - dt * 0.6);
        /* A sudden rush after a quiet moment gives it a fright, and sometimes knocks it off */
        if (!jump && pace > 1500 && quiet > 1.5 && !leap && !fall && !hang && !tired) { quiet = 0; if (spot !== floor && chance(0.35)) drop(any(-140, 140), -420, true, chance(0.5) ? 1 : 0); else { play("startle"); answer("fast", 0.6); } } else if (pace > 1500) quiet = 0; else if (pace < 100) quiet = Math.max(quiet, calm, rested);
        if (act) { since += dt; if (since > LONG[act] || (act !== "startle" && act !== "dazed" && Math.abs(moved) > 6)) { before = act; act = null; think = Math.min(think, any(0.3, 1.6)); } }

        let running = 0; bump += dt;
        if (held?.on) { const h = held, x0 = x, y0 = y; x = mix(x, mouseX, 1 - Math.exp(-dt * 26)); y = mix(y, mouseY + 112 * u, 1 - Math.exp(-dt * 26)); h.vx = mix(h.vx, (x - x0) / dt, 1 - Math.exp(-dt * 12)); h.vy = mix(h.vy, (y - y0) / dt, 1 - Math.exp(-dt * 12)); h.t += dt; calm = Math.min(calm, 0.3);
          if (Math.abs(h.vx) > 900) h.shook += dt; if (h.shook > 0.7) { h.shook = -4; answer("shake"); } }
        else if (leap) {
          /* A true parabola between where it left and where the target is now */
          const l = leap, g = l.to.read(); l.t = Math.min(1, l.t + dt / l.long); const t = l.t;
          if (!g || (l.to !== floor && (g.y < tall() * 0.6 || g.y > V + 60))) drop(((goal - x) || 0) * 0.5, clamp(l.vy, -300, 900), pace > 700);
          else {
            const [a, b] = room(g), x1 = mix(a, b, l.part), a0 = l.win ? l.y0 : l.y0 - scrollY, b0 = g.y + (l.edge ? HANG * u : 0), pull = DOWN * l.long * l.long * 0.5, vx = (x1 - l.x0) / l.long;
            x = mix(l.x0, x1, t); y = mix(a0, b0, t) - pull * t * (1 - t); l.vy = (b0 - a0 - pull * (1 - 2 * t)) / l.long; if (Math.abs(vx) > 15) face = vx > 0 ? 1 : -1; goal = x + vx;
            if (t === 1) { leap = null; if (l.edge) { hang = { s: l.to, t: 0, climb: chance(0.6) }; answer("caught", 0.6); spot = l.to; side = g.x1; } else { settle(l.to, l.vy, vx * 0.55); if (pace < 60 && !call) remark("land", 0.22); } }
          }
        } else if (hang) {
          const h = hang, g = h.s.read(); h.t += dt;
          if (!g || g.y < tall() * 0.6 || g.y > V) drop(0, 0, pace > 700);
          else { x += g.x1 - side; side = g.x1; const pulls = h.climb ? clamp((h.t - 0.7) / 0.42, 0, 1) : 0; y = g.y + HANG * u * (1 - pulls * pulls * (3 - 2 * pulls)); if (pulls === 1) { hang = null; settle(h.s, 200); } else if (!h.climb && h.t > 0.95) drop(-face * 30, 0, false); }
        } else if (fall) {
          /* However it starts, a cat turns the right way up on the way down */
          const f = fall, y0 = y; f.t += dt; f.vy = Math.min(1700, f.vy + DOWN * dt); y = Math.max(y, -30) + f.vy * dt; x += f.vx * dt; if ((x < 24 && f.vx < 0) || (x > W - 24 && f.vx > 0)) f.vx = 0;
          let on: Spot | null = null, cover: ReturnType<typeof busy> | null = null;
          if (y >= V - 4) { on = floor; y = V - 4; } else if (f.vy > 0 && pace < FAST) for (const s of spots) { const g = s.read(); if (g && (s !== spot || f.t > 0.5) && x > g.x1 && x < g.x2 && g.y > tall() && y0 - 3 <= g.y + (f.win ? moved : 0) && y >= g.y && !(cover ??= busy())(s, x, g.y)) { on = s; y = g.y; break; } }
          if (on) { const hard = f.vy; fall = null; settle(on, hard, f.vx * 0.5); if (thrown && hard < 1150) { thrown = false; play("shake"); answer("put", 0.6); } thrown = false; if (hard > 1150 && pace < 500 && !tired && chance(0.35)) { play("dazed"); answer("hard", 0.75); } }
        } else {
          landed += dt; const g = spot.read(), carried = g && spot !== floor ? g.x1 - side : 0; if (g) { x += carried; goal += carried; side = g.x1; if (plan) plan.from += carried; }
          if (spot === floor && jump) y = V - 4;
          /* The page takes its place away: at the top it drops down, at the bottom it is left standing on the edge of the window */
          if (!g || (spot !== floor && (x < g.x1 - 6 || x > g.x2 + 6))) { if (g && pace < 60) remark("slip", 0.5); y = clamp(y, -20, V - 5); drop(clamp(speed, -260, 260), 0, pace > 700, chance(0.5) ? 1 : 0); }
          else if (spot !== floor && g.y < tall() * 0.92) { y = Math.max(-20, g.y); if (!(plan && prep && g.y > tall() * 0.5)) { const to = x < W * 0.2 ? 1 : x > W * 0.75 ? -1 : chance(0.5) ? 1 : -1; face = to; drop(to * any(150, W < 700 ? 260 : 480), -any(0, 260), true, chance(0.3) ? 1 : 0); } }
          else if (spot !== floor && g.y > V - 4) { spot = floor; y = V - 4; plan = null; prep = 0; act = null; think = any(0.1, 0.5); }
          else {
            y = g.y; const [a, b] = room({ ...g, x1: Math.max(g.x1, 8), x2: Math.min(g.x2, W - 8) }), rush = spot === floor && pace > 500, leaving = spot !== floor && pace > 60 && way > 0 && g.y - pace * 0.8 < tall() * 1.5;
            const petted = calm > 0.6 && mouseX >= 0 && Math.hypot(mouseX - x, mouseY - (y - tall() / 2)) < 85;
            if (!act && !joy && !asleep && !petted && !plan && bump > 0.3) think -= dt * (tired ? 0.25 : 1); if (leaving && !plan && act !== "startle") think = Math.min(think, 0);
            /* What next? Nobody knows, the cat least of all */
            if (call && !plan && !act && bump > 0.2 && !leaving) {
              const cy = call.y - scrollY; if (clock > call.until || cy < 0 || cy > V) call = null;
              else if (call.near || (think < 0 && !(plan = pick()))) { call.near = true; goal = clamp(call.x, a, b); if (Math.abs(goal - x) < 6 && landed > 0.35) { answer("arrived", 0.7); call = null; think = any(2.5, 4); calm = Math.max(calm, 0.4); } }
              if (call) think = Math.min(think, 0.05);
            }
            if (think < 0 && !plan && !call && (act === null || leaving) && bump > 0.2) {
              const r = Math.random(), moving = pace > 60; act = null; think = moving ? any(0.3, 1) : any(1.2, 4.8); haste = any(0.8, 1.2);
              if ((rush && pace > FAST * 0.6) || (spot === floor && moving && r < 0.4)) { goal = any(a, b); think = any(0.4, 1); }
              else if (tired && !leaving) { if (spot === floor && pace < 200) plan = pick(); }
              else if (spot === floor || leaving || r < (moving ? 0.55 : 0.4)) { if (!(plan = pick()) && !leaving) { if (spot !== floor && chance(0.35) && g.x2 - g.x1 < W * 0.8) goal = x - g.x1 < g.x2 - x ? g.x1 - 40 : g.x2 + 40; else goal = stroll(a, b); } }
              /* Off the end it goes, on purpose or not */
              else if (r < (moving ? 0.66 : 0.48) && g.y < V - 90 && (g.x1 > 40 || g.x2 < W - 40)) goal = g.x2 < W - 40 && (g.x1 <= 40 || chance(0.5)) ? g.x2 + 40 : g.x1 - 40;
              else if (r < 0.72 || moving) goal = stroll(a, b);
              else if (!cross) play(one((["wash", "stretch", "yawn", "pounce", "tail"] as Act[]).filter((v) => v !== before)));
            }
            if (plan) goal = plan.from; else if ((act && act !== "hunt") || (tired && !rush && spot !== floor)) goal = x;
            const gap = goal - x, far = Math.abs(gap), run = rush || leaving || pace > 200 || far > 170 * haste || Math.abs(speed) > 190;
            const most = (run ? (tired ? 190 : 330 + 170 * energy) * (rush ? 1.15 : 1) : tired ? 55 : 92 * haste) * (W < 700 ? 0.82 : 1), want = far < 2 || (act && !(act === "hunt" && since > 0.75)) || prep ? 0 : Math.sign(gap) * Math.min(most, Math.max(40, far * 6));
            speed += clamp(want - speed, -2100 * dt, (want ? 1300 : 2100) * dt); if (far < 3 && Math.abs(speed) < 60) speed = 0; if (speed < 0 && want > speed) speed = Math.min(want, speed + 800 * dt);
            x = clamp(x + speed * dt, 10, W - 10); running = Math.abs(speed); if (running > 12) face = speed > 0 ? 1 : -1;
            if (plan && far < 9) {
              /* Crouch, look, push off */
              const t = plan.s.read(), to = t ? mix(t.x1, t.x2, plan.part) : x; if (Math.abs(to - x) > 10) face = to > x ? 1 : -1; if (!prep) { speed *= 0.3; ready = pace > 200 || leaving ? 0.13 : any(0.2, 0.42); }
              prep += dt; if (prep > ready) { const p = plan; plan = null; prep = 0; if (!jumpTo(p)) think = 0.05; }
            } else prep = 0;
            if (spot === floor && !act && !plan && !call && x > b + 12) goal = any(a, b); /* out from behind the buttons */
            if (rush && !act && running < 60 && far < 20) think = Math.min(think, 0.1);
          }
        }
        if (joy) { joy += dt; if (joy > 1.5) joy = 0; }

        /* What it looks like right now */
        const here = act === "hunt" ? spot.read() : null; let to: Pose, quick = 11, rise = 0, smile = false, tilt = 0; const swing = clamp((running - 150) / 110, 0, 1);
        stride += (running * dt) / (art.reachOf(swing) * u);
        near = mouseX >= 0 && Math.hypot(mouseX - x, mouseY - (y - tall() / 2)) < 260;
        if (held?.on) { to = art.lifted.slice(); const sway = clamp(held.vx / 50, -26, 26), kick = Math.sin(clock * 8) * 5; tilt = sway * face; for (const i of [27, 36, 45, 54]) to[i] += kick * (i % 2 ? 1 : -1); to[18] += Math.sin(clock * 5) * 7; quick = 20; }
        else if (leap && !leap.edge) { const v = clamp(leap.vy / 900, -1, 1); to = v < 0 ? art.blend(art.tucked, art.leap, -v) : art.blend(art.tucked, art.land, v); tilt = v * 9; quick = 20; }
        else if (leap) { to = art.blend(art.leap, art.hanging, clamp(leap.t * 1.6 - 0.5, 0, 1)); quick = 22; }
        else if (hang) { to = art.hanging.slice(); const kick = Math.sin(clock * 19) * 9 * (hang.t < 0.75 ? 1 : 0.4); to[27] += kick; to[36] -= kick; to[30 - 6] += kick * 0.5; to[33] -= kick * 0.5; if (hang.climb && hang.t > 0.75) to = art.blend(to, art.crouched, clamp((hang.t - 0.75) / 0.36, 0, 1)); quick = 24; }
        else if (fall) { const right = clamp(fall.t / 0.34, 0, 1), flail = Math.sin(clock * 21) * 7; to = art.blend(art.startled, art.land, right); to[27] += flail; to[45] -= flail; to[art.WIDE] = 1.25; to[art.EARS] = 0.35; tilt = fall.roll * 105 * Math.sin(right * Math.PI) - 4; quick = 18; }
        else if (prep) { to = art.loaded.slice(); const wait = Math.sin(clock * 26) * (ready > 0.25 ? 1.8 : 0); to[0] += wait; to[3] += wait * 0.6; quick = 17; }
        else if (act === "startle") { to = art.startled.slice(); const t = Math.min(1, since / 0.36); rise = 4 * t * (1 - t) * 34; quick = 40; }
        else if (act === "dazed") { to = art.tired.slice(); to[art.TONGUE] = 0; to[art.LID] = since < 1 ? 1 : 0.7; to[art.WIDE] = 1.1; to[art.LOOK_X] = Math.cos(clock * 9); to[art.LOOK_Y] = Math.sin(clock * 9); to[art.HEAD_TURN] += Math.sin(clock * 6) * 6; quick = 18; }
        else if (act === "shake") { to = art.stand.slice(); const w = Math.sin(clock * 46) * (1 - since / 0.55); to[art.HEAD_TURN] += w * 22; to[18] -= w * 14; to[4] += w * 3; to[art.LID] = 0; to[art.EARS] = 0.3 + Math.abs(w) * 0.5; quick = 34; }
        else if (act === "hunt") {
          const dx = mouseX - x; if (since < 0.75 && Math.abs(dx) > 14) face = dx > 0 ? 1 : -1; const t = clamp((since - 0.75) / 0.4, 0, 1);
          if (!t) { to = art.crouched.slice(); const w = Math.sin(clock * 24) * 2.4; to[0] += w; to[3] += w * 0.6; to[18] += Math.sin(clock * 9) * 5; to[art.LOOK_X] = 1; to[art.LOOK_Y] = clamp((mouseY - y + 40) / 90, -1, 1); quick = 13; goal = clamp(mouseX, x - 120, x + 120); if (here) goal = clamp(goal, room(here)[0], room(here)[1]); }
          else if (t < 1) { to = art.blend(art.leap, art.land, t); rise = 4 * t * (1 - t) * 46; quick = 22; } else to = art.crouched.slice();
        }
        else if (act === "tail") { stride += dt * 2.6; to = art.stride(stride, 0.9); face = Math.floor(since / 0.34) % 2 ? -1 : 1; quick = 30; }
        else if (running > 12) { to = art.stride(stride, swing); quick = 30; }
        else if (tired) { to = art.tired.slice(); const pant = Math.sin(clock * 14); to[4] += pant * 1.6; to[art.HEAD_Y] += pant * 1.4; to[art.TONGUE] = 1 + pant * 0.15; quick = 8; }
        else if (asleep) { to = art.asleep.slice(); quick = 5; }
        else if (act === "stretch") { to = art.stretching.slice(); to[art.MOUTH] = since > 0.7 && since < 1.6 ? 0.8 : 0; quick = 6; }
        else if (act === "wash") { to = art.washing.slice(); const lick = Math.sin(clock * 11); to[art.HEAD_Y] += lick * 3; to[art.HEAD_TURN] += lick * 4; to[art.TONGUE] = 0.55 + lick * 0.35; quick = 9; }
        else if (act === "pounce") {
          if (since < 1.1) { to = art.crouched.slice(); const wiggle = since > 0.45 ? Math.sin(clock * 24) * 2.6 : 0; to[0] += wiggle; to[3] += wiggle * 0.6; to[18] += Math.sin(clock * 9) * 5; quick = 13; }
          else { const t = clamp((since - 1.1) / 0.45, 0, 1); to = t < 1 ? art.blend(art.leap, art.land, t) : art.crouched.slice(); rise = 4 * t * (1 - t) * 32; quick = 22; }
        }
        else if (calm > 0.35 && landed > 0.5) {
          to = art.sit.slice(); to[18] += Math.sin(clock * 1.7) * 5; to[19] += Math.cos(clock * 1.7) * 5; to[art.HEAD_Y] += Math.sin(clock * 2) * 0.8; quick = 8;
          if (act === "yawn") { const wide = Math.sin(clamp(since / 1.5, 0, 1) * Math.PI); to[art.MOUTH] = wide * 1.15; to[art.HEAD_TURN] = -13 * wide; to[art.HEAD_Y] -= 4 * wide; if (wide > 0.25) to[art.LID] = 0; }
          else if (near && !joy) { const dx = mouseX - x; if (Math.abs(dx) > 40) face = dx > 0 ? 1 : -1; to[art.HEAD_TURN] = 13; to[art.LOOK_X] = clamp((dx * face) / 110, -1, 1); to[art.LOOK_Y] = clamp((mouseY - y + tall() * 0.75) / 110, -1, 1); to[art.WIDE] = 1.12; }
          else if (Math.sin(clock * 0.9) > 0.55) to[art.LOOK_X] = -1;
        } else to = art.stride(stride, 0);
        /* The legs take the landing: down, then up again */
        if (!leap && !fall && !hang && !prep && !held?.on && bump < 0.34) { const give = Math.sin(Math.min(1, bump / 0.34) * Math.PI) * hit; to = art.blend(to, art.loaded, give * 0.95); quick = 26; }
        angle = mix(angle, tilt, 1 - Math.exp(-dt * 16)); if (Math.abs(angle) < 0.3 && !tilt) angle = 0;
        if (!tired && !fall && (leap || running > 12)) { if (energy < 0.62) { to[art.TONGUE] = 0.9; to[art.SWEAT] = 1; } if (energy < 0.42) to[art.LID] = 0.6; }
        if (tired) { to[art.SWEAT] = 1; if (leap || running > 12) { to[art.TONGUE] = 1; to[art.LID] = 0.55; to[art.EARS] = 0.8; } }
        if (cross && !asleep) { to[art.CROSS] = 1; to[art.EARS] = Math.max(to[art.EARS], 0.55); to[art.LID] = Math.min(to[art.LID], 0.85); if (running < 12 && !leap) to[18] += Math.sin(clock * 13) * 9; }
        if (joy && !leap && !fall && !act) { smile = true; rise = Math.max(rise, Math.abs(Math.sin(joy * 6)) * (1.5 - joy) * 11); }
        blink -= dt; if (blink < 0) { if (to[art.LID] > 0.6 && act !== "startle") to[art.LID] = 0; if (blink < -0.11) blink = 1.8 + Math.random() * 3.5; }
        const k = 1 - Math.exp(-dt * quick), eyes = 1 - Math.exp(-dt * 34); pose = pose.map((v, i) => v + (to[i] - v) * (i >= art.EARS ? eyes : k)); const blend = (a: number, b: number, f: number) => a + (b - a) * f;
        brush.setTransform(1, 0, 0, 1, 0, 0); brush.clearRect(0, 0, canvas.width, canvas.height); brush.setTransform(scale, 0, 0, scale, 49 * scale, 20 * scale); art.paint(brush, pose, smile, ink);
        turned = blend(turned, face, 1 - Math.exp(-dt * 16)); flip.style.transform = `scaleX(${(Math.abs(turned) < 0.25 ? 0.25 * Math.sign(turned || 1) : turned).toFixed(3)})`;
        el.style.transform = `translate(${x.toFixed(1)}px, ${(y + scrollY).toFixed(1)}px)`; canvas.style.translate = rise ? `0 ${(-rise * u).toFixed(1)}px` : ""; canvas.style.rotate = angle ? `${angle.toFixed(1)}deg` : ""; canvas.style.transformOrigin = angle ? "50% 51%" : "";
        if (say.textContent) { const half = say.offsetWidth / 2 + 10; say.style.setProperty("--in", `${Math.round(clamp(x, half, W - half) - x)}px`); }
        el.classList.toggle("is-air", !!leap || !!fall || !!hang || !!held?.on || rise > 4); el.classList.toggle("is-busy", !!leap || !!fall || !!hang || running > 40 && !held);

        if (tired && !leap && !fall && running < 20 && landed > 0.4 && !el.classList.contains("is-tired")) { el.classList.add("is-tired"); answer("tired"); } else if (!tired) el.classList.remove("is-tired");
        /* Remarks: once for each part of the page, then now and then */
        if (!leap && !fall && !hang && !held && !act && !tired && !asleep && !cross && !call && running < 5 && calm > 0.8 && clock > quietUntil) {
          const part = home.querySelector<HTMLElement>(".b-hero") && scrollY < V * 0.35 ? "hero" : parts.find(([, e]) => { const q = e.getBoundingClientRect(); return q.top < V * 0.6 && q.bottom > V * 0.4; })?.[0];
          if (part && !told.has(part)) { remark(part, 1, true); if (told.has(part) && part === "contact") joy = 0.01; }
          else if (calm > 3 && (bored -= dt) < 0) { bored = any(14, 26); const hour = new Date().getHours(); remark(hour >= 23 || hour < 5 ? (chance(0.3) ? "late" : "idle") : hour < 9 ? (chance(0.3) ? "early" : "idle") : "idle"); }
        }
        if (moved < 0 && scrollY > V) { fuss += dt; if (fuss > 1.2) { fuss = -30; remark("back", 0.6); } } else if (moved > 0) fuss = Math.min(fuss, 0);
        const doze = calm > 24 && !tired && !joy && !leap && !fall && !hang && !plan && !act && !held && !call && running < 5 && (spot !== floor || calm > 30);
        if (doze && !asleep) { asleep = true; calm = 24; el.classList.add("is-asleep"); }
        /* Asleep: the breathing is left to CSS and this loop rests */
        frame = asleep && calm > 26 ? 0 : requestAnimationFrame(step); if (!frame) last = 0;
      };
      const wake = () => { if (asleep) { asleep = false; el.classList.remove("is-asleep"); cross = 3.2; answer("woken"); } calm = 0; if (!frame) { last = 0; frame = requestAnimationFrame(step); } };
      const stroke = () => {
        const slept = asleep; wake(); calm = 1; if (slept) { play("startle"); return; }
        /* Cats decide when it is enough */
        if ((strokes += 1) > 5) { strokes = 0; joy = 0; cross = 3.5; act = null; answer("enough"); return; }
        if (cross || fall || leap || hang) return; act = null; plan = null; prep = 0; call = null; joy = 0.01; energy = Math.min(1, energy + 0.25); answer("stroke", strokes > 1.5 ? 0.8 : 0.45);
        for (let i = 0; i < 3; i++) { const h = document.createElement("i"); h.className = "cat-heart"; h.style.setProperty("--i", String(i)); h.onanimationend = () => h.remove(); el.append(h); }
      };
      let wiggle = 0, lastX = 0, sign = 0, rested = 0;
      const mouse = (e: PointerEvent) => {
        if (held) { mouseX = e.clientX; mouseY = e.clientY; if (!held.on && Math.hypot(mouseX - held.x0, mouseY - held.y0) > 7) { wake(); held.on = true; leap = fall = hang = plan = null; act = null; prep = 0; joy = 0; call = null; answer("lift", 0.8); el.classList.add("is-held"); } return; }
        if (e.pointerType === "touch") return; mouseX = e.clientX; mouseY = e.clientY;
        /* A mouse that wiggles close by is prey */
        const d = mouseX - lastX; if (Math.abs(d) > 5) { const way = Math.sign(d); if (way !== sign) { wiggle = e.timeStamp - rested < 450 ? wiggle + 1 : 1; rested = e.timeStamp; sign = way; } lastX = mouseX; }
        if (wiggle >= 3 && near && !act && !leap && !fall && !hang && !tired && !cross && !joy && spot && bump > 0.4 && pace < 60) { wiggle = 0; if (asleep) return wake(); wake(); plan = null; prep = 0; call = null; play("hunt"); setTimeout(() => { if (!held) answer("hunt", 0.7); }, 1150); }
      };
      const grab = (e: PointerEvent) => { if (e.button) return; e.preventDefault(); held = { x0: e.clientX, y0: e.clientY, on: false, vx: 0, vy: 0, shook: 0, t: 0, at: e.pointerId }; touch.setPointerCapture(e.pointerId); };
      const release = (e: PointerEvent) => {
        const h = held; if (!h) return; held = null; el.classList.remove("is-held"); if (e.pointerType === "touch") mouseX = mouseY = -1; if (!h.on) { if (e.type === "pointerup") stroke(); return; }
        wake(); spot = floor; const fast = Math.hypot(h.vx, h.vy) > 700; thrown = true; drop(clamp(h.vx * 0.55, -700, 700), clamp(h.vy * 0.5, -900, 500), true, fast ? (h.vx * face > 0 ? 1 : -1) : 0); if (fast) answer("thrown");
      };
      /* A click on an empty place calls it; using the page gets a comment now and then */
      const click = (e: MouseEvent) => {
        const t = e.target as HTMLElement; if (t.closest(".cat")) return;
        if (t.closest(".b-ask summary")) return void remark("question", 0.6, false, 7); if (t.closest("[aria-label='Next project'], [aria-label='Previous project']")) return void remark("next", 0.5, false, 7); if (t.closest(".assist__open")) return void remark("chat", 0.8, false, 7);
        if (t.closest("a, button, input, summary, label, select, textarea, .assist, [role=dialog]") || getSelection()?.toString() || held) return;
        const slept = asleep; wake(); if (tired || cross || slept) return; const d = Math.hypot(e.clientX - x, e.clientY - (y - tall() / 2));
        if (d < 75 && !leap && !fall && !hang) { play("startle"); answer("startle", 0.7); return; } call = { x: e.clientX, y: e.clientY + scrollY, until: clock + 9 }; act = null; joy = 0; think = 0; if (!leap && !fall) { plan = null; prep = 0; } answer("come", 0.6);
      };
      const used = (e: Event) => { const t = e.target as HTMLInputElement; if (!t.closest) return; if (t.type === "range") remark("compare", 0.5, false, 7); else if (t.name === "kind") remark("kind", 0.8, false, 7); else if (t.type === "text" && t.closest(".b-called") && t.value.length > 3) remark("name", 0.7, true, 7); else if (t.closest(".b-end")) remark("need", 0.6, false, 7); };
      const over = (e: PointerEvent) => { if (e.pointerType === "touch") return; const t = e.target as HTMLElement; if (t.closest(".b-end .b-btn--wa")) remark("hoverSend", 1, true, 7); else if (t.closest(".b-hero .b-btn")) remark("hoverWork", 1, true, 7); };
      const size = new ResizeObserver(() => { if (home.clientWidth !== W || innerHeight !== V) { measure(); if (frame === 0) wake(); } });
      const shown = () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; last = 0; } else if (!asleep && !frame) { frame = requestAnimationFrame(step); quietUntil = 0; setTimeout(() => remark("welcome", 0.7), 500); } };

      measure(); /* It is simply there already, sitting somewhere in view */
      { const covers = busy(), all: [Spot, number, number][] = []; for (const s of spots) { const g = s.read(); if (!good(g)) continue; const [a, b] = room({ ...g, x1: Math.max(g.x1, 12), x2: Math.min(g.x2, W - 12) }); for (let i = 0; i < 4 && b > a; i++) { const at = any(a, b); if (!covers(s, at, g.y)) { all.push([s, at, g.y]); break; } } }
        const start = all.length ? one(all) : null; x = start?.[1] ?? W * 0.3; y = start?.[2] ?? V - 4; settle(start?.[0] ?? floor); bump = 9; landed = 9; calm = 1; face = chance(0.5) ? 1 : -1; turned = face; pose = art.sit.slice(); think = any(1, 2.4); }
      size.observe(home); el.classList.add("is-here"); frame = requestAnimationFrame(step);
      const off = new AbortController(), on = { signal: off.signal }, light = { ...on, passive: true };
      touch.addEventListener("pointerdown", grab, on); touch.addEventListener("pointerup", release, on); touch.addEventListener("pointercancel", release, on); addEventListener("scroll", wake, light); addEventListener("pointermove", mouse, light); home.addEventListener("click", click, on); home.addEventListener("input", used, on); home.addEventListener("pointerover", over, light); document.addEventListener("visibilitychange", shown, on);
      stop = () => { off.abort(); cancelAnimationFrame(frame); clearTimeout(hush); size.disconnect(); };
    });
    return () => { gone = true; stop(); };
  }, [art]);

  if (!art) return null;
  return (
    <div className="cat" ref={root} aria-hidden="true">
      <div className="cat-flip"><canvas /></div><div className="cat-touch" />
      <span className="cat-say" /><b className="cat-z">z</b><b className="cat-z">z</b><b className="cat-z">z</b>
    </div>
  );
}
