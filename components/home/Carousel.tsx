"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** A row of projects that scrolls sideways: swipe it, use the arrow keys, or press the buttons. It is a plain scrolling list, so it works without a script too. */
export function Carousel({ label, count, title, children }: { label: string; count: number; title: ReactNode; children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const slides = () => [...row.current!.querySelectorAll<HTMLElement>("article")];
  useEffect(() => {
    const box = row.current!;
    const read = () => {
      const all = slides(), x = box.scrollLeft, end = box.scrollWidth - box.clientWidth;
      if (x >= end - 4) return setAt(all.length - 1);
      const far = all.map((s) => Math.abs(s.offsetLeft - all[0].offsetLeft - x));
      setAt(far.indexOf(Math.min(...far)));
    };
    box.addEventListener("scroll", read, { passive: true });
    return () => box.removeEventListener("scroll", read);
  }, []);
  const go = (to: number) => {
    const all = slides(), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.current!.scrollTo({ left: all[to].offsetLeft - all[0].offsetLeft, behavior: still ? "instant" : "smooth" });
  };
  return (
    <>
      <div className="b-wrap b-bar">
        {title}
        <div className="b-arrows">
          <p aria-live="polite">{at + 1} of {count}</p>
          <button type="button" aria-label="Previous project" aria-disabled={at === 0} onClick={() => at > 0 && go(at - 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4M10 5l-7 7 7 7" /></svg></button>
          <button type="button" aria-label="Next project" aria-disabled={at === count - 1} onClick={() => at < count - 1 && go(at + 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 5l7 7-7 7" /></svg></button>
        </div>
      </div>
      <div className="b-row" ref={row} role="region" aria-label={label} tabIndex={0}>{children}</div>
    </>
  );
}
