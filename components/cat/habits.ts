import type { Rules } from "./world";
import type { Habit } from "./taunts";

export type Fact = { n?: number; what?: string; part?: string };
export type Note = (habit: Habit, fact?: Fact, direct?: boolean, holds?: () => boolean) => void;

// All observations die with the page. Never keep typed text, selected words,
// browsing history or a profile of the visitor.
export function createWatcher(home: HTMLElement, rules: Rules, partAt: (y: number) => string, note: Note, signal: AbortSignal) {
  const options = { signal, passive: true };
  const now = () => performance.now() / 1000;
  const visible = (el: Element) => {
    const r = el.getBoundingClientRect();
    return el.isConnected && r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0;
  };
  let revision = 0, last = now(), lastAction = last, lastScroll = last;
  let over: Element | null = null, entered = 0;
  const changed = () => { revision++; lastAction = now(); over = null; };
  const react = (el: Element, habit: Habit, fact: Fact = {}, valid = () => true) => {
    const at = revision;
    note(habit, fact, true, () => revision === at && visible(el) && valid());
  };
  home.addEventListener("pointerdown", changed, options);
  home.addEventListener("keydown", changed, options);
  addEventListener("resize", changed, options);
  document.addEventListener("visibilitychange", changed, options);
  home.addEventListener("pointerover", e => {
    if (e.pointerType !== "mouse") return;
    const target = (e.target as Element).closest("a, button");
    if (target === over) return;
    over = target && !target.closest(`footer, .cat, ${rules.fixed}`) ? target : null;
    entered = now();
  }, options);
  home.addEventListener("pointerleave", () => { over = null; }, options);

  let clicks = 0, prevClick = 0;
  home.addEventListener("click", e => {
    const t = e.target as Element;
    if (t.closest(".cat")) return;
    changed();
    if (!e.detail || t.closest(rules.controls) || t.closest(rules.cards) || getSelection()?.toString()) return;
    clicks = now() - prevClick < 0.65 ? clicks + 1 : 1;
    prevClick = now();
    if (clicks === 3) react(t, "clicks");
  }, options);

  const opened = new WeakMap<Element, number>();
  home.addEventListener("toggle", e => {
    const d = e.target;
    if (!(d instanceof HTMLDetailsElement) || !d.closest(".b-faq")) return;
    changed();
    const heading = d.querySelector("summary")!;
    if (d.open) {
      const count = (opened.get(d) ?? 0) + 1;
      opened.set(d, count);
      react(heading, count > 1 ? "reopen" : "question", { what: heading.textContent.trim() }, () => d.open);
    } else if (opened.has(d)) react(heading, "close", {}, () => !d.open);
  }, { ...options, capture: true });

  let slideAt = 0, reversals = 0, previous = 52, direction = 0;
  home.addEventListener("input", e => {
    const t = e.target;
    if (!(t instanceof HTMLInputElement)) return;
    changed();
    const what = t.closest("label")?.querySelector("span")?.textContent.trim().toLowerCase();
    if (t.matches(".b-compare input[type=range]")) {
      const value = t.valueAsNumber, dir = Math.sign(value - previous);
      if (now() - slideAt > 1.4) { reversals = direction = 0; }
      if (dir && direction && dir !== direction) reversals++;
      if (dir) direction = dir;
      previous = value; slideAt = now();
      const habit = reversals >= 3 ? "slider" : value >= 72 ? "sketch" : value <= 28 ? "store" : "compare";
      react(t, habit, {}, () => t.valueAsNumber === value);
    } else if (t.matches(rules.kinds)) {
      react(t, "kind", { what }, () => t.checked);
    } else if (t.matches(rules.called)) {
      if (t.value.trim().length >= 3) react(t, "named", {}, () => !!t.value.trim());
    } else if (t.matches(rules.when)) {
      react(t, "when", { what }, () => t.checked);
    } else if (t.type === "checkbox" && t.closest(rules.writing)) {
      const boxes = [...home.querySelectorAll<HTMLInputElement>(`${rules.writing} input[type=checkbox]`)];
      const n = boxes.filter(b => b.checked).length, checked = t.checked;
      react(t, !checked ? "untick" : n === boxes.length ? "everything" : n > 2 ? "bundle" : "pick", { n, what }, () => t.checked === checked);
    }
  }, options);

  // Read the actual settled slide. This works for swipes, arrow keys and buttons,
  // including the last slide where the row may stop short of its left edge.
  const row = home.querySelector(".b-row");
  const current = () => {
    const index = Number(home.querySelector("#work .b-arrows p")?.textContent.match(/\d+/)?.[0]) - 1;
    return home.querySelectorAll(rules.projects)[index] ?? null;
  };
  let project = current(), favourite: Element | null = null, looking = 0, turn = 0;
  const visited = new Set([project]);
  row?.addEventListener("scroll", () => { changed(); turn = now(); looking = 0; }, options);
  let prev = scrollY, distance = 0, start = last, dir = 0, turns = 0, part = "", since = last;
  let check = 0, quiet = false;
  const step = () => {
    const t = now(), dt = Math.min(0.3, t - last);
    last = t;
    const by = scrollY - prev;
    prev = scrollY;
    if (Math.abs(by) > 0.5) {
      changed(); lastScroll = t;
      if (!distance) start = t;
      if (dir && dir !== Math.sign(by) && distance > 100) turns++;
      dir = Math.sign(by); distance += Math.abs(by);
      return;
    }
    if (turn && t - turn > 0.32) {
      turn = 0;
      const next = current();
      if (next && next !== project && visible(next)) {
        react(next, visited.has(next) ? "revisit" : "project", { what: next.querySelector("h3")?.textContent.trim() }, () => current() === next);
        visited.add(next);
      }
      project = next;
    }
    if (t - lastScroll < 0.32) return;
    if (t - check > 0.25) {
      check = t;
      const here = partAt(innerHeight / 2);
      if (here !== part) { part = here; since = t; looking = 0; }
    }
    const at = revision, holds = () => at === revision;
    if (distance) {
      const n = Math.floor(distance / innerHeight);
      if (turns >= 3) note("updown", {}, false, holds);
      else if (n >= 2 && t - start < n * 0.85) note(dir < 0 ? "up" : "skim", { n }, false, holds);
      distance = turns = dir = 0;
    }
    if (part === "work" && project && !turn && !favourite && (looking += dt) > 13 && visible(project)) {
      favourite = project;
      note("favourite", { what: project.querySelector("h3")?.textContent.trim() }, false, () => holds() && project === favourite);
    }
    if (over && t - entered > 2.2) {
      const target = over;
      over = null;
      const what = target.getAttribute("aria-label") || target.textContent.trim();
      if (target.matches(":hover") && what.length < 22)
        note("hover", { what }, false, () => holds() && target.matches(":hover") && visible(target));
    }
    if (!quiet && t - lastAction > 35 && t - since > 30) {
      quiet = true;
      note("idle", {}, false, holds);
    } else if (t - lastAction < 1) quiet = false;
  };
  return { step, get favourite() { return favourite === project ? favourite : null; } };
}
