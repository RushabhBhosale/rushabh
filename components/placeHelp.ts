// Keep the launchers together. Prefer the lower right corner, then the
// nearest space above it. If a narrow screen is all text, use the space
// reserved at the foot of the document. Tabbing there still reveals both.
export function placeHelp(aside: HTMLElement) {
  const home = aside.closest<HTMLElement>(".home")!;
  const dock = aside.querySelector<HTMLElement>(".assist__dock")!;
  const selector = [
    ".b-head", ".n-list", ".n-all", "a", "button", "input", "select", "textarea",
    "summary", "label", "legend", "h1", "h2", "h3", "h4", "p", ".b-services li",
    ".b-words", ".b-arrows", ".b-compare", ".b-bubble", "[role=button]",
  ].join();
  let blocks: Element[] = [];
  let previews: Element[] = [];
  let frame = 0;
  const place = () => {
    frame = 0;
    if (aside.classList.contains("is-open")) return;
    const box = dock.getBoundingClientRect();
    const bottom = innerHeight - parseFloat(getComputedStyle(aside).bottom);
    // The outer position is fixed. Only the inner dock moves.
    const right = aside.getBoundingClientRect().right;
    const left = right - box.width;
    const read = (elements: Element[]) => elements.map(el => el.getBoundingClientRect()).filter(rect =>
      rect.width && rect.height && rect.top < bottom + 8 && rect.bottom > 0);
    const content = read(blocks);
    const images = read(previews);
    const clearEdge = (areas: DOMRect[], from: number, to: number) => {
      let edge = bottom;
      const occupied = areas.filter(rect => rect.right > from - 8 && rect.left < to + 8);
      occupied.sort((a, b) => b.bottom - a.bottom);
      for (const rect of occupied) {
        if (rect.bottom + 8 <= edge - box.height) break;
        if (rect.top - 8 < edge) edge = rect.top - 8;
      }
      return edge;
    };
    const start = innerWidth - right;
    let offset = 0;
    let edge = 0;
    // Leave preview images clear where there is room. A preview corner is
    // useful on very small screens when the alternative is leaving the view.
    for (const occupied of [content.concat(images), content]) {
      edge = clearEdge(occupied, left, right);
      offset = 0;
      if (edge >= box.height + 8) break;
      edge = clearEdge(occupied, start, start + box.width);
      offset = start - left;
      if (edge >= box.height + 8) break;
    }
    const footer = edge < box.height + 8;
    // Keep the target under the pointer until the click is complete.
    if (dock.matches(":active")) return;
    aside.classList.toggle("at-footer", footer);
    dock.style.transform = footer ? "" : `translate(${Math.round(offset)}px, ${Math.floor(edge - bottom)}px)`;
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(place); };
  const scan = () => {
    blocks = Array.from(home.querySelectorAll(selector)).filter(el =>
      !el.closest(".assist, .cat, .cat-letters, .b-services li *, .b-words *"));
    previews = Array.from(home.querySelectorAll(".b-frame"));
    schedule();
  };
  const size = new ResizeObserver(schedule);
  size.observe(home); size.observe(dock);
  const changes = new MutationObserver(scan);
  for (const el of home.querySelectorAll(".b-head, main > :not(.cat, .cat-letters), .b-end"))
    changes.observe(el, { subtree: true, childList: true });
  const events = new AbortController();
  const opts = { signal: events.signal, passive: true, capture: true };
  addEventListener("scroll", schedule, opts);
  addEventListener("resize", schedule, opts);
  home.addEventListener("toggle", schedule, opts);
  home.addEventListener("pointerup", schedule, opts);
  home.addEventListener("focusin", schedule, opts);
  scan();
  return () => {
    cancelAnimationFrame(frame);
    events.abort(); changes.disconnect(); size.disconnect();
  };
}
