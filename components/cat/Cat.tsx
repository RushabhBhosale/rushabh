"use client";

import { useEffect, useRef, useState } from "react";
import "./cat.css";
import type { CatEngine } from "./engine";
import type { Rules } from "./world";

/** Phones, upright or on their side. The cat is not shown or loaded there. */
const PHONE = "(max-width: 699px), (pointer: coarse) and (max-height: 499px)";
type DebugWindow = Window & { __cat?: CatEngine["test"] };

/** Decoration only. It keeps still for people who ask their device for less motion.
 * In development, ?cat=hide&seed=7 and window.__cat exercise specific moves. */
export function Cat({ rules }: { rules: Rules }) {
  const root = useRef<HTMLDivElement>(null);
  const letters = useRef<HTMLDivElement>(null);
  const [still, setStill] = useState(false);
  const [ready, setReady] = useState(false);
  const [phone, setPhone] = useState(true);

  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const small = matchMedia(PHONE);
    const change = () => { setStill(calm.matches); setPhone(small.matches); };
    change();
    calm.addEventListener("change", change);
    small.addEventListener("change", change);
    const timer = setTimeout(() => setReady(true), 800);
    return () => {
      clearTimeout(timer);
      calm.removeEventListener("change", change);
      small.removeEventListener("change", change);
    };
  }, []);

  useEffect(() => {
    if (!ready || phone) return;
    let gone = false, cat: CatEngine | undefined;
    const test = process.env.NODE_ENV === "production" ? null : new URLSearchParams(location.search);
    import("./engine").then(({ createCat }) => {
      const el = root.current;
      if (gone || !el) return;
      cat = createCat({
        root: el,
        canvas: el.querySelector("canvas")!,
        touch: el.querySelector(".cat-touch")!,
        say: el.querySelector(".cat-say")!,
        letters: letters.current!,
        home: el.closest<HTMLElement>(".home")!,
      }, rules, still, test?.has("seed") ? Number(test.get("seed")) : undefined, test?.get("cat") ?? undefined);
      if (test) (window as DebugWindow).__cat = cat.test;
    });
    return () => {
      gone = true;
      cat?.stop();
      if (test) delete (window as DebugWindow).__cat;
    };
  }, [ready, phone, still, rules]);

  if (phone) return null;
  return (
    <>
      <div className="cat" ref={root} aria-hidden="true">
        <canvas /><div className="cat-touch" /><span className="cat-say" /><span className="cat-sign">Hire him</span><b className="cat-z">z</b><b className="cat-z">z</b><b className="cat-z">z</b>
      </div>
      <div className="cat-letters" ref={letters} aria-hidden="true" />
    </>
  );
}
