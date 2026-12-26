"use client";

import { useEffect, useRef, useState } from "react";
import "./cat.css";
import type { CatEngine } from "./engine";
import type { Rules } from "./world";

/* A black cat that lives on the page. Give it the rules of a page (see homepage.ts) and it finds its own way.
   How it moves and decides is in engine.ts, how its body follows in soft.ts, what the page does under it in weight.ts, what it feels in mind.ts, what it can stand on in world.ts, what it says in lines.ts, what it notices about somebody in habits.ts and says about that in taunts.ts, how it looks in art.ts.
   Decoration only: hidden from screen readers, loaded after the page. Where motion is reduced it only sits there.
   What it remembers stays in the visitor's own browser. Remove <Cat /> and it is all gone.
   While developing: ?cat=hide&seed=7 starts with one behaviour, the same way every time, and window.__cat can start any other. */
export function Cat({ rules }: { rules: Rules }) {
  const root = useRef<HTMLDivElement>(null), letters = useRef<HTMLDivElement>(null), cat = useRef<CatEngine | null>(null), [here, setHere] = useState(false), [still, setStill] = useState(false);

  useEffect(() => {
    let gone = false; const calm = matchMedia("(prefers-reduced-motion: reduce)"), change = () => setStill(calm.matches); change(); calm.addEventListener("change", change);
    const t = setTimeout(() => import("./engine").then(() => { if (!gone) setHere(true); }), 1200);
    return () => { gone = true; clearTimeout(t); calm.removeEventListener("change", change); };
  }, []);

  useEffect(() => {
    if (!here) return;
    let gone = false;
    import("./engine").then(({ createCat }) => {
      const el = root.current; if (gone || !el) return; const find = <T extends Element>(q: string) => el.querySelector<T>(q)!, test = process.env.NODE_ENV === "production" ? null : new URLSearchParams(location.search);
      const made = createCat({ root: el, canvas: find("canvas"), touch: find(".cat-touch"), say: find(".cat-say"), letters: letters.current!, home: el.closest<HTMLElement>(".home")! }, rules, still, test?.has("seed") ? +test.get("seed")! : undefined, test?.get("cat") ?? undefined);
      cat.current = made; if (test) (window as unknown as { __cat: unknown }).__cat = made.test;
    });
    return () => { gone = true; cat.current?.stop(); cat.current = null; };
  }, [here, still, rules]);

  return (
    <>
      <div className="cat" ref={root} aria-hidden="true">
        <canvas /><div className="cat-touch" /><span className="cat-say" /><span className="cat-sign">Hire him</span><b className="cat-z">z</b><b className="cat-z">z</b><b className="cat-z">z</b>
      </div>
      <div className="cat-letters" ref={letters} aria-hidden="true" />
    </>
  );
}
