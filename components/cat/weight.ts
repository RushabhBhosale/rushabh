import type { Glyph, Surface } from "./world";

/* What the page does under its weight: letters sink under its paws like piano keys, cards dip and tilt, and a few letters can hang loose for a moment.
   Only the picture moves. A letter is hidden with a highlight and a copy of it is drawn in the same place, so the real text, its links and the layout are never touched. */
type Key = { g: Glyph; copy: HTMLElement; range: Range; first: Range; em: number; y: number; v: number; turn: number; spin: number; from: number; };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function createWeight(layer: HTMLElement, moves: string, settled: () => void) {
  const able = typeof Highlight !== "undefined" && !!CSS.highlights && !!document.adoptedStyleSheets, keys = new Map<Glyph, Key>(), hidden = able ? new Highlight() : null, moving = new Map<Element, Animation>();
  /* Added here because the bundler does not know this selector yet */
  const sheet = hidden && document.adoptedStyleSheets ? new CSSStyleSheet() : null;
  if (hidden && sheet) { sheet.replaceSync("::highlight(cat-letter) { color: transparent; }"); document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]; CSS.highlights.set("cat-letter", hidden); }
  let clock = 0; const loose = new Map<Glyph, { slack: number; to: 1 | -1; until: number }>();

  /* The page is looked at again now and then, and gets new notes about the same letters: this finds the one already in use */
  const own = (g: Glyph) => { if (!keys.has(g)) for (const k of keys.keys()) if (k.node === g.node && k.at === g.at) return k; return g; };
  const lift = (g: Glyph) => {
    const old = keys.get(g); if (old) return old; if (!hidden || !g.node.isConnected || g.at >= g.node.data.length) return null;
    const range = document.createRange(); range.setStart(g.node, g.at); range.setEnd(g.node, g.at + 1); const r = range.getBoundingClientRect(); if (!r.width) return null;
    /* The copy is the whole word with everything but this letter cut away, so joined and fancy letters look exactly as they did */
    const css = getComputedStyle(g.node.parentElement!), copy = document.createElement("i"), em = parseFloat(css.fontSize), first = document.createRange(), text = g.node.data, start = text.slice(0, g.at).search(/\S+$/), at = start < 0 ? g.at : start; copy.textContent = text.slice(at).split(/\s/)[0]; first.setStart(g.node, at); first.setEnd(g.node, at + 1); if (!first.getBoundingClientRect().width) return null;
    for (const q of ["font-family", "font-size", "font-weight", "font-style", "font-stretch", "font-kerning", "font-feature-settings", "font-variation-settings", "font-variant-ligatures", "font-optical-sizing", "letter-spacing", "text-transform", "text-rendering", "color"]) copy.style.setProperty(q, css.getPropertyValue(q)); copy.style.lineHeight = `${r.height}px`; layer.append(copy); hidden.add(range);
    const k: Key = { g, copy, range, first, em, y: 0, v: 0, turn: 0, spin: 0, from: 1 }; keys.set(g, k); return k;
  };
  const free = (k: Key) => { hidden!.delete(k.range); k.copy.remove(); keys.delete(k.g); };

  return {
    able,
    /** Lands on, leans on or leaves something: down it goes, and back up. `side` is where, from -1 (left end) to 1 (right end). */
    push(el: Element, side: number, force: number) {
      if (!el.matches(moves) || (moving.has(el) && force < 0.35)) return; const w = el.getBoundingClientRect().width, small = w < 260, deep = (small ? 3 : 5) * force, turn = small ? 0 : clamp((520 / w) * 0.9, 0.25, 1.3) * side * force, shots: Keyframe[] = [];
      for (let i = 0; i <= 14; i++) { const t = i / 14, s = Math.exp(-4.2 * t) * Math.sin(t * Math.PI * 3.2) * 1.55 * (1 - t * t); shots.push({ translate: `0 ${(deep * s).toFixed(2)}px`, rotate: `${(turn * s).toFixed(3)}deg` }); }
      moving.get(el)?.cancel(); const a = el.animate(shots, { duration: 780, easing: "linear", composite: "add" }); moving.set(el, a); a.onfinish = () => { moving.delete(el); settled(); };
    },
    get busy() { return moving.size > 0; },
    /** Every frame. Returns how far its feet sink, in pixels. */
    step(dt: number, on: Surface | null, x: number, half: number, rate: number) {
      clock += dt; for (const [g, l] of loose) if (clock > l.until) loose.delete(g); let sink = 0, n = 0;
      if (on?.kind === "letters") for (const h of on.glyphs ?? []) { const a = on.x1 - on.dx1 + h.x1, b = on.x1 - on.dx1 + h.x2, g = b > x - half && a < x + half ? own(h) : null; if (g && !loose.has(g)) { const k = lift(g); if (k) k.from = clock; } }
      for (const g of loose.keys()) lift(g);
      for (const k of keys.values()) {
        const under = k.from === clock, off = loose.get(k.g), to = off?.to ?? 1, w = off ? 11 : 24, goal = off ? off.slack * k.em * 0.07 : under ? k.em * 0.045 : 0, lean = off ? off.slack * 15 * to : 0;
        k.v += ((goal - k.y) * w * w - 2 * (off ? 0.3 : 0.42) * w * k.v) * dt; k.y += k.v * dt; k.spin += ((lean - k.turn) * w * w - 2 * 0.22 * w * k.spin) * dt; k.turn += k.spin * dt;
        if (under) { sink += k.y; n++; } const r = k.range.startContainer.isConnected ? k.range.getBoundingClientRect() : null; if (!r?.width) { free(k); continue; }
        if (!under && !off && Math.abs(k.y) < 0.12 && Math.abs(k.v) < 2 && Math.abs(k.turn) < 0.15 && Math.abs(k.spin) < 1.5) { free(k); continue; }
        const line = k.first.getBoundingClientRect(), a = r.left - line.left, b = r.right - line.left, c = k.copy.style; c.left = `${(line.left + scrollX).toFixed(2)}px`; c.top = `${(r.top + scrollY).toFixed(2)}px`; c.width = `${b.toFixed(2)}px`; c.clipPath = `inset(-0.4em 0.3px -0.4em ${(a + (a > 1 ? 0.3 : -2)).toFixed(2)}px)`;
        c.transformOrigin = `${(off ? (to > 0 ? a : b) : (a + b) / 2).toFixed(1)}px 15%`; c.transform = `translateY(${k.y.toFixed(2)}px) rotate(${k.turn.toFixed(2)}deg)`;
      }
      return n ? (sink / n) * rate : 0;
    },
    /** The first landing gives them a real knock */
    knock(on: Surface, x: number, half: number, force: number) { for (const g of on.glyphs ?? []) { const a = on.x1 - on.dx1 + g.x1, b = on.x1 - on.dx1 + g.x2; if (b > x - half && a < x + half) { const k = lift(own(g)); if (k) { k.v += k.em * 3.4 * force; k.from = clock; } } } },
    /** Knocks a letter so that it hangs from one corner. It goes back by itself after a while, whatever happens to the cat. */
    loosen(h: Glyph, side: 1 | -1, much: number) { const g = own(h); if (!lift(g)) return false; loose.set(g, { to: side, slack: much, until: clock + 13 }); return true; },
    /** They all jump back, one after the other */
    mend() { let i = 0; for (const [g, l] of loose) { l.until = clock + i++ * 0.06; const k = keys.get(g); if (k) k.v -= k.em * 1.6; } }, get loose() { return loose.size; },
    clear() { loose.clear(); for (const k of [...keys.values()]) free(k); },
    stop() { this.clear(); for (const a of moving.values()) a.cancel(); moving.clear(); if (sheet) { CSS.highlights.delete("cat-letter"); document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== sheet); } },
  };
}
