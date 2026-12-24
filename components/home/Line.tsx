"use client";

import { useEffect, useRef } from "react";

const clamp = (v: number) => Math.min(Math.max(v, 0), 1);
const soft = (v: number, a: number, b: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Three loose loops, one wave, then a straight line. `long` is the way it runs, `wide` is the room it has, `pitch` is the room for one loop. */
function loops(long: number, wide: number, pitch: number, upright: boolean) {
  let d = "";
  for (let i = 0; i <= 200; i++) {
    const u = (i / 200) * 4.7, turn = 2 * Math.PI * u, back = pitch * 0.62 * soft(u, 0, 0.45) * (1 - soft(u, 2.55, 3.2)), up = wide * 0.44 * soft(u, 0, 0.5) * (0.82 + 0.18 * Math.sin(u * 2.6)) * (1 - soft(u, 2.5, 4.7));
    const x = (pitch * u + back * Math.sin(turn)).toFixed(1), y = (wide / 2 - up * Math.cos(turn)).toFixed(1);
    d += `${i ? "L" : "M"}${upright ? `${y} ${x}` : `${x} ${y}`}`;
  }
  return `${d}L${upright ? `${wide / 2} ${long}` : `${long} ${wide / 2}`}`;
}
const across = loops(1300, 190, 112, false), down = loops(1000, 60, 76, true);

/** One line that wanders at first and ends straight. Scrolling draws it, once on the page and only here. */
export function Line() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = ref.current!, arts = [...box.querySelectorAll("path")].map((path) => ({ path, length: path.getTotalLength() }));
    let shown = 0, frame = 0, before = 0;
    const goal = () => { const r = box.getBoundingClientRect(), tall = r.height > r.width; return clamp(tall ? (innerHeight * 0.72 - r.top) / r.height : (innerHeight * 0.92 - r.top) / (innerHeight * 0.62)); };
    const paint = () => arts.forEach(({ path, length }) => { path.style.strokeDasharray = shown < 1 ? `${shown * length} ${length + 50}` : "none"; });
    const loop = (now: number) => {
      const past = before ? Math.min(now - before, 60) : 16, to = goal();
      before = now;
      shown += (to - shown) * (1 - Math.exp(-past / 130));
      if (Math.abs(to - shown) < 0.0008) shown = to;
      paint();
      if (shown === to) { frame = before = 0; return; }
      frame = requestAnimationFrame(loop);
    };
    const wake = () => { if (!frame && (shown > 0 || goal() > 0)) frame = requestAnimationFrame(loop); };
    const refit = () => { shown = goal(); paint(); };
    refit();
    const watch = new ResizeObserver(refit);
    watch.observe(box);
    addEventListener("scroll", wake, { passive: true });
    return () => { cancelAnimationFrame(frame); watch.disconnect(); removeEventListener("scroll", wake); };
  }, []);
  return (
    <div className="b-line" ref={ref} aria-hidden="true">
      <svg className="is-across" viewBox="0 0 1300 190"><path d={across} /></svg>
      <svg className="is-down" viewBox="0 0 60 1000" preserveAspectRatio="none"><path d={down} vectorEffect="non-scaling-stroke" /></svg>
    </div>
  );
}
