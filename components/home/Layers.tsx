"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gliding, held, shift } from "../Glide";
import { sheets } from "./sheets";

/** Name, what it is, and the rest of the sentence, which phones leave out */
const layers = [
  ["What people see", "Pages and screens designed for phone and desktop", ", which you approve before I write the code"],
  ["What people touch", "Buttons, forms, search and checkout", " that work the same way on every screen"],
  ["How your business works", "Your prices, payments, permissions and messages", ", turned into rules the software follows"],
  ["What it remembers", "Products, orders and customers", " kept in one organised place that belongs to you"],
  ["What holds it up", "Hosting, speed and search basics", ", planned from the first day"],
];

const Slab = ({ i }: { i: number }) => (
  <div className={`b-slab is-${i}`}>
    <i /><i />
    <div>{i ? sheets[i - 1] : <Image src="/work/rajesh-desktop.webp" alt="" width={1600} height={1000} sizes="(min-width: 1080px) 36vw, 60vw" />}</div>
  </div>
);

/**
 * The only 3D on the page. A finished store lies on a pile of the layers that hold it up, and scrolling takes them off the pile one by one, each with its name.
 * It opens once per visit and never closes again. On a wide screen the scene stays in view meanwhile. On phones and tablets nothing is pinned: the pile moves down the list and leaves a layer at each name.
 */
export function Layers() {
  const outer = useRef<HTMLElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = outer.current!, names = [...root.querySelectorAll("li")], slabs = [...root.querySelectorAll(".b-stack .b-slab")].reverse(), wide = matchMedia("(min-width: 1080px)");
    // Phones and tablets: every layer that has not reached its own row waits in the pile at the last row reached
    const list = root.querySelector<HTMLElement>(".b-names")!, tiles = [...root.querySelectorAll<HTMLElement>(".b-tile")];
    let reached = -1, rows: IntersectionObserver | undefined;
    const place = () => {
      const at = Math.max(reached, 0), middle = names.map((row) => row.offsetTop + row.offsetHeight / 2);
      names.forEach((row, i) => { row.classList.toggle("is-here", i <= reached); tiles[i].style.setProperty("--from", i > at ? `${middle[at] - middle[i] + (i - at) * 15}px` : "0px"); });
    };
    if (!wide.matches && list.getBoundingClientRect().top > innerHeight * 0.6) {
      place();
      list.classList.add("is-stepped");
      requestAnimationFrame(() => requestAnimationFrame(() => list.classList.add("is-ready")));
      rows = new IntersectionObserver((seen) => {
        const last = Math.max(...seen.filter((e) => e.isIntersecting).map((e) => names.indexOf(e.target as HTMLLIElement)));
        if (last > reached) { reached = last; place(); }
        if (reached === names.length - 1) rows!.disconnect();
      }, { rootMargin: "0px 0px -27% 0px", threshold: 0.5 });
      names.forEach((row) => rows!.observe(row));
    }
    let count = -1, far = 0, used = 0, lean = 0, leanTo = 0, frame = 0, before = 0, on = -2;
    const loop = (time: number) => {
      const past = before ? Math.min(time - before, 60) : 16, k = 1 - Math.exp(-past / 95), t = -root.getBoundingClientRect().top / innerHeight;
      // Each layer rests for a quarter of its turn, then the pile drops to the next place
      const turn = Math.min(Math.max((t + used - 0.1) / 0.42, 0), 4), whole = Math.floor(turn), e = Math.min(Math.max((turn - whole - 0.25) / 0.75, 0), 1), here = whole + e * e * (3 - 2 * e);
      // Scrolling back never closes it: a drop that has begun finishes, and the pile waits there
      const to = far = here < far - 0.004 ? Math.ceil(far - 0.004) : Math.max(here, far);
      before = time;
      count = count < 0 ? to : count + (to - count) * k; lean += (leanTo - lean) * k * 0.6;
      if (Math.abs(to - count) < 0.002) count = to;
      if (Math.abs(leanTo - lean) < 0.02) lean = leanTo;
      root.style.setProperty("--out", count.toFixed(4)); root.style.setProperty("--lean", lean.toFixed(3));
      const now = Math.max(on, t < -0.12 && !far ? -1 : Math.floor(count + 0.12));
      if (now !== on) { on = now; names.forEach((n, i) => { n.classList.toggle("is-in", i <= now); n.classList.toggle("is-on", i === now); }); slabs.forEach((s, i) => s.classList.toggle("is-on", i === now)); }
      if (count === to && lean === leanTo) { frame = before = 0; return; }
      frame = requestAnimationFrame(loop);
    };
    // The opening borrows extra scrolling. What has been used is handed back, so the way up is never stuck: the page is shortened and moved by the same amount, which nobody sees.
    // Only while the scene fills the screen: with other sections in view, browsers count it as a layout shift.
    const view = root.firstElementChild as HTMLElement, page = document.documentElement;
    const trim = () => {
      const extra = root.offsetHeight - view.offsetHeight, gone = -root.getBoundingClientRect().top;
      if (!wide.matches || gone < 1 || gone > extra) return;
      const y = scrollY;
      page.style.overflowAnchor = "none";
      if (far === 4) root.classList.add("is-done"); else { cut += gone; used += gone / innerHeight; root.style.setProperty("--cut", `${cut}px`); }
      shift(y, -gone);
      requestAnimationFrame(() => requestAnimationFrame(() => page.style.removeProperty("overflow-anchor")));
    };
    let near = true, cut = 0, last = scrollY, rest: ReturnType<typeof setTimeout>;
    const wake = () => { if (wide.matches && near && !frame) frame = requestAnimationFrame(loop); };
    const settle = () => { if (held()) rest = setTimeout(settle, 140); else trim(); };
    const scrolled = () => {
      wake(); clearTimeout(rest); rest = setTimeout(settle, 140);
      if (scrollY < last && gliding()) trim();
      last = scrollY;
    };
    const tilt = (e: PointerEvent) => { if (e.pointerType === "mouse") { leanTo = (e.clientX / innerWidth - 0.5) * -10; wake(); } };
    const watch = new IntersectionObserver(([e]) => {
      near = e.isIntersecting; wake();
      // Once it is open and out of sight below, give back the extra scrolling the opening needed
      if (!near && far === 4 && e.boundingClientRect.top > 0) root.classList.add("is-done");
    }, { rootMargin: "20%" });
    watch.observe(root);
    addEventListener("scroll", scrolled, { passive: true });
    addEventListener("resize", wake); addEventListener("resize", place);
    addEventListener("pointermove", tilt, { passive: true });
    return () => { cancelAnimationFrame(frame); watch.disconnect(); rows?.disconnect(); list.classList.remove("is-stepped", "is-ready"); root.classList.remove("is-done"); clearTimeout(rest); root.style.removeProperty("--cut"); removeEventListener("scroll", scrolled); removeEventListener("resize", wake); removeEventListener("resize", place); removeEventListener("pointermove", tilt); };
  }, []);
  return (
    <section className="b-scene" ref={outer} aria-labelledby="b-l">
      <div className="b-view">
        <h2 id="b-l"><span>You see the top layer.</span> <span>I build all five.</span></h2>
        <div className="b-stack" aria-hidden="true">
          <div className="b-turn">
            <i className="b-shade" />
            {[4, 3, 2, 1, 0].map((i) => <Slab key={i} i={i} />)}
          </div>
        </div>
        <ol className="b-names">{layers.map(([name, text, more], i) => <li key={name}><div className="b-tile" style={{ zIndex: 5 - i }} aria-hidden="true"><div className="b-turn"><Slab i={i} /></div></div><h3>{name}</h3><p>{text}<span>{more}</span>.</p></li>)}</ol>
      </div>
    </section>
  );
}
