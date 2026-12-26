import type { Prop } from "./art";
/* The page as the cat sees it: things to stand on, things to hide behind, and things to stay off. All of it is read from what is really on the screen. */
export type Box = { x1: number; y1: number; x2: number; y2: number };
/** One letter of a heading: where it is, counted from the left side of the heading, and where it is in the text */
export type Glyph = { x1: number; x2: number; node: Text; at: number };
/** A line to walk on, in page coordinates. `rise` follows an uneven outline: heights below `y`, one every STEP pixels. */
export type Surface = Box & { key: string; el: HTMLElement; kind: "letters" | "edge" | "line" | "outline"; part: string; y: number; dx1: number; dx2: number; dy: number; sectionEdge?: "top" | "bottom"; rise?: number[]; letters?: [number, number][]; glyphs?: Glyph[]; solid?: Solid; spots: number[]; /** places to touch down on the way, not to stay */ steps: number[]; weight: number };
/** Something with a front and a back */
export type Solid = Box & { key: string; el: HTMLElement; group: string; pad: number; round: number; image?: HTMLImageElement; outline?: number[]; top?: Surface };
/** Which parts of a page the cat may use. Every page can have its own. */
export type Rules = { letters: string; solids: [selector: string, pad?: number][]; outlines: string; edges: string; lines: string; dividers: [selector: string, side: "top" | "bottom"][]; parts: [name: string, selector: string][]; controls: string; cards: string; ignore: string; fixed: string; /** the bar over the top of the page: it stays out from under it */ bar: string; /** a part that moves by itself while scrolling */ restless: string; /** what may dip and tilt when it lands there */ moves: string; /** the message a visitor writes, what it is made with, and what sends it */ message: string; writing: string; send: string; projects: string; /** what he wears for each kind of business */ props: Record<string, Prop>; /** what he calls each part when he teases somebody about it, and the things he has an opinion on: arrows, kind of business, its name, when to start */ names: Record<string, string>; turns: string; next: string; /** the button of the helper with ready answers */ helper: string; kinds: string; called: string; when: string; };
export const STEP = 6;
const ROW = 240;
type Thing = Box & { el: Element; control: boolean; card?: boolean };
const hit = (a: Box, b: Box) => a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;

export function createWorld(home: HTMLElement, rules: Rules) {
  const known = new Map<string, Surface>(), solid = new Map<string, Solid>(), ids = new WeakMap<Element, number>(), outlines = new WeakMap<HTMLImageElement, { rise: (number | null)[] }>(), pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  let n = 0, surfaces: Surface[] = [], solids: Solid[] = [], rows = new Map<number, Thing[]>(), W = 0, height = 0, version = 0, u = 0.37;
  const id = (e: Element) => ids.get(e) ?? (ids.set(e, ++n), n), all = <T extends HTMLElement>(q: string) => (q ? [...home.querySelectorAll<T>(q)] : []);
  const seen = (e: Element) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const partOf = (e: Element) => rules.parts.find(([, q]) => e.closest(q))?.[0] ?? "";

  /** Where the top edge of a cut-out picture is, column by column (null: nothing there) */
  const outlineOf = (img: HTMLImageElement) => {
    const old = outlines.get(img); if (old) return old; if (!img.complete || !img.naturalWidth) return null;
    const w = 200, h = Math.round((w * img.naturalHeight) / img.naturalWidth); pen.canvas.width = w; pen.canvas.height = h; let data; try { pen.drawImage(img, 0, 0, w, h); data = pen.getImageData(0, 0, w, h).data; } catch { return null; }
    const rise = Array.from({ length: w }, (_, x) => { for (let y = 0; y < h; y++) if (data[(y * w + x) * 4 + 3] > 150) return y / h; return null; }); const made = { rise }; outlines.set(img, made); return made;
  };

  const edgeY = (top: number, bottom: number, side: "top" | "bottom") => {
    const third = (bottom - top) / 3;
    return side === "top" ? top + Math.min(54, third) : bottom - Math.min(16, third);
  };
  /** Read the current position of a support after the page moves. */
  const place = (s: Surface) => {
    const r = s.el.getBoundingClientRect();
    if (!r.width) return false;
    s.x1 = r.left + scrollX + s.dx1;
    s.x2 = r.left + scrollX + s.dx2;
    const py = s.sectionEdge ? edgeY(r.top, r.bottom, s.sectionEdge) : r.top + s.dy;
    s.y = s.y1 = py + scrollY;
    return true;
  };
  const yAt = (s: Surface, x: number) => { if (!s.rise) return s.y; const i = Math.min(s.rise.length - 1, Math.max(0, (x - s.x1) / STEP)), a = i | 0; return s.y + s.rise[a] + ((s.rise[a + 1] ?? s.rise[a]) - s.rise[a]) * (i - a); };
  const topOf = (o: Solid, x: number) => { if (!o.outline) return o.y1; const v = o.outline[Math.round((x - o.x1) / STEP)]; return v == null || v < 0 ? Infinity : o.y1 + v; };
  /** The room it takes up when it stands there */
  const body = (x: number, y: number): Box => ({ x1: x - 94 * u, x2: x + 94 * u, y1: y - 157 * u, y2: y + 2 });
  /** The words and controls near a height, so that nothing has to look through the whole page */
  const near = (b: Box, run: (o: Thing) => boolean) => { for (let k = Math.floor(b.y1 / ROW); k <= Math.floor(b.y2 / ROW); k++) for (const o of rows.get(k) ?? []) if (hit(o, b) && run(o)) return true; return false; };
  /** Would it sit on words, a link or a button? Its own heading is under its feet and does not count. */
  const covers = (s: Surface | null, x: number, y: number) => near(body(x, y), (o) => !o.card && !(s?.kind === "letters" && !o.control && s.el.contains(o.el)));
  /** Things that stay put on the screen, such as the chat button. In page coordinates, for now. */
  // Read the dock and header once per frame, even when scoring many perches.
  let fixed: Box[] = [];
  const readFixed = () => {
    fixed = [];
    for (const e of all(rules.fixed)) {
      const r = e.getBoundingClientRect();
      if (r.width && r.height) fixed.push({ x1: r.left - 6, x2: r.right + 6, y1: r.top + scrollY - 6, y2: r.bottom + scrollY + 6 });
    }
  };
  const onFixed = (b: Box) => fixed.some(o => hit(o, b));
  const obstructed = (b: Box) => near(b, () => true) || onFixed(b);
  // Transparent card links cover whole panels. Even a clear corner of
  // one must pass a click or swipe through to the site.
  const onCard = (b: Box) => near(b, o => !!o.card);
  /** Is this point of one thing out of sight, behind something that is drawn over it? */
  const buried = (s: Surface, x: number, y: number) => !!s.solid && solids.some((o) => o !== s.solid && x > o.x1 - 6 && x < o.x2 + 6 && y > (o.image ? topOf(o, x) + 14 : o.y1 + 4) && y < o.y2 && !!(s.solid!.el.compareDocumentPosition(o.el) & Node.DOCUMENT_POSITION_FOLLOWING));
  const onControl = (b: Box, includeCards = true) => near(b, (o) => o.control && (includeCards || !o.card)) || onFixed(b);

  const scan = (unit: number) => {
    readFixed(); u = unit; W = home.clientWidth; height = home.offsetHeight; version++; const found: Surface[] = [], things: Solid[] = [], box = (e: Element) => { const r = e.getBoundingClientRect(); return { x1: r.left + scrollX, y1: r.top + scrollY, x2: r.right + scrollX, y2: r.bottom + scrollY }; };
    const add = (el: HTMLElement, kind: Surface["kind"], tag: string, x1: number, x2: number, y: number, more: Partial<Surface> = {}) => {
      const r = el.getBoundingClientRect(), key = `${id(el)}${tag}`, s = known.get(key) ?? ({ key } as Surface); known.set(key, s); if (Math.min(x2, W - 6) - Math.max(x1, 6) < 34 * u) return null;
      Object.assign(s, { el, kind, part: partOf(el), x1, x2, y, y1: y, y2: y, dx1: x1 - r.left - scrollX, dx2: x2 - r.left - scrollX, dy: y - r.top - scrollY, rise: undefined, letters: undefined, glyphs: undefined, solid: undefined, weight: 1, ...more }); found.push(s); return s;
    };
    rows = new Map(); const keep = (o: Thing) => { for (let k = Math.floor(o.y1 / ROW); k <= Math.floor(o.y2 / ROW); k++) { const l = rows.get(k); if (l) l.push(o); else rows.set(k, [o]); } };
    const walk = document.createTreeWalker(home, NodeFilter.SHOW_TEXT), range = document.createRange();
    while (walk.nextNode()) { const t = walk.currentNode as Text, e = t.parentElement!; if (!t.data.trim() || e.closest(rules.ignore) || !e.checkVisibility()) continue; range.selectNodeContents(t); for (const r of range.getClientRects()) if (r.width > 2) keep({ el: e, control: false, x1: r.left + scrollX, x2: r.right + scrollX, y1: r.top + scrollY + r.height * 0.14, y2: r.bottom + scrollY - r.height * 0.14 }); }
    for (const e of all(rules.controls)) if (!e.closest(rules.ignore) && e.checkVisibility()) { const b = box(e); if (b.x2 > b.x1) keep({ ...b, el: e, control: true }); }
    for (const e of all(rules.cards)) keep({ ...box(e), el: e, control: true, card: true });

    /* Letters: the tops of the capitals, first line only, with every letter's own place */
    for (const h of all(rules.letters)) {
      if (!seen(h) || (h.closest("li") && +getComputedStyle(h.closest("li")!).opacity < 0.6)) continue; const css = getComputedStyle(h), tw = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), at: [number, number][] = [], glyphs: Glyph[] = [], left = h.getBoundingClientRect().left; let top = Infinity, line: DOMRect | null = null;
      while (tw.nextNode()) { const t = tw.currentNode as Text; for (let i = 0; i < t.data.length; i++) { if (!t.data[i].trim()) continue; range.setStart(t, i); range.setEnd(t, i + 1); const r = range.getBoundingClientRect(); if (!r.width) continue; line ??= r; if (Math.abs(r.top - line.top) < r.height * 0.4) { at.push([r.left + scrollX, r.right + scrollX]); glyphs.push({ x1: r.left - left, x2: r.right - left, node: t, at: i }); top = Math.min(top, r.top); } } }
      if (!line || !at.length) continue; pen.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`; const m = pen.measureText("H"), content = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent, cap = (line.height - content) / 2 + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent;
      add(h, "letters", "", at[0][0] + 2, at[at.length - 1][1] - 2, top + scrollY + cap - 4, { glyphs, letters: parseFloat(css.fontSize) >= 40 ? at : undefined, weight: parseFloat(css.fontSize) >= 40 ? 1.5 : 0.9 });
    }
    /* Things with a back: cards, screens, phones */
    for (const [q, pad = 0] of rules.solids) for (const e of all(q)) { if (!seen(e)) continue; const b = box(e), key = `s${id(e)}`, o = solid.get(key) ?? ({ key } as Solid); solid.set(key, o); Object.assign(o, { el: e, group: partOf(e), pad, round: Math.min(40, parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0) + pad, x1: b.x1 - pad, x2: b.x2 + pad, y1: b.y1 - pad, y2: b.y2, top: undefined }); if (o.x2 < 0 || o.x1 > W) continue; const inset = Math.min(14, o.round * 0.4); o.top = add(e, "edge", "", o.x1 + inset, o.x2 - inset, o.y1, { solid: o, weight: 1.3 }) ?? undefined; things.push(o); }
    /* Cut-out people: hair and shoulders are places too, where they are not too steep */
    for (const img of all<HTMLImageElement>(rules.outlines)) {
      if (!seen(img)) continue; const shape = outlineOf(img), b = box(img); if (!shape) continue; const w = b.x2 - b.x1, h = b.y2 - b.y1, outline = Array.from({ length: Math.ceil(w / STEP) }, (_, i) => { const v = shape.rise[Math.min(199, Math.round((i * STEP * 200) / w))]; return v == null ? -1 : v * h; });
      const key = `s${id(img)}`, o = solid.get(key) ?? ({ key } as Solid); solid.set(key, o); Object.assign(o, { el: img, group: partOf(img), pad: 0, round: 0, image: img, outline, ...b }); things.push(o);
      const smooth = outline.map((v, i) => { let s = 0, c = 0; for (let k = -3; k <= 3; k++) { const q = outline[i + k]; if (q >= 0) { s += q; c++; } } return v < 0 || !c ? -1 : s / c; }); let from = -1;
      for (let i = 0; i <= smooth.length; i++) { const v = smooth[i] ?? -1, ok = v >= 0 && i > 0 && smooth[i - 1] >= 0 && Math.abs(v - smooth[i - 1]) / STEP < 0.62; if (ok && from < 0) from = i - 1; else if (!ok && from >= 0) { if ((i - from) * STEP > 70 * u + 20) { const part = smooth.slice(from, i), low = Math.min(...part); add(img, "outline", `o${from}`, b.x1 + from * STEP, b.x1 + (i - 1) * STEP, b.y1 + low, { rise: part.map((q) => q - low), solid: o, weight: 1.4 }); } from = -1; } }
    }
    for (const e of all(rules.edges)) { if (!seen(e)) continue; const b = box(e); add(e, "edge", "e", b.x1 + 4, b.x2 - 4, b.y1, { weight: 0.7 }); }
    for (const e of all(rules.lines)) { if (!seen(e)) continue; const b = box(e); add(e, "line", "l", b.x1, b.x2, b.y1); }
    for (const [q, side] of rules.dividers) for (const e of all(q)) { const b = box(e); add(e, "line", side, 0, W, side === "top" ? b.y1 : b.y2 - (b.y2 >= height + home.getBoundingClientRect().top + scrollY - 2 ? 3 : 0), { weight: 0.55 }); }
    // The blank space just inside a real section edge is a backup landing
    // when a rotating card, sticky heading or carousel changes underneath.
    for (const [, q] of rules.parts) for (const e of all(q)) {
      if (!seen(e)) continue;
      const b = box(e);
      for (const side of ["top", "bottom"] as const)
        add(e, "line", `section-${side}`, b.x1, b.x2, edgeY(b.y1, b.y2, side), { sectionEdge: side });
    }
    surfaces = found; solids = things;
    /* Where it may stay: every few steps along each line, wherever nothing readable or clickable is covered */
    for (const s of surfaces) { s.spots = []; s.steps = []; const a = Math.max(s.x1, 8) + 50 * u, b = Math.min(s.x2, W - 8) - 50 * u; if (b < a) { const m = (Math.max(s.x1, 8) + Math.min(s.x2, W - 8)) / 2; s.steps.push(m); if (!covers(s, m, yAt(s, m)) && !buried(s, m, yAt(s, m))) s.spots.push(m); continue; } const count = Math.max(1, Math.round((b - a) / 34)); for (let i = 0; i <= count; i++) { const x = a + ((b - a) * i) / count; s.steps.push(x); if (!covers(s, x, yAt(s, x)) && !buried(s, x, yAt(s, x))) s.spots.push(x); } }
  };
  return { readFixed, obstructed, onCard, scan, place, yAt, topOf, covers, onFixed, onControl, body, get surfaces() { return surfaces; }, get solids() { return solids; }, get version() { return version; }, get W() { return W; }, get height() { return height; }, partAt(y: number) { for (const [name, q] of rules.parts) { const r = home.querySelector(q)?.getBoundingClientRect(); if (r && y >= r.top && y < r.bottom) return name; } return ""; } };
}
export type World = ReturnType<typeof createWorld>;
