"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { isHeld, prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll() {
  useEffect(() => {
    window.__rbBooted = true;
    if (prefersReducedMotion()) return;

    // lerp 0.16: wheel/trackpad scroll settles ~0.33s after input instead of ~0.75s at 0.09,
    // with no overshoot. Touch stays native (syncTouch is off).
    const lenis = new Lenis({ lerp: 0.16, wheelMultiplier: 1, touchMultiplier: 1.4 });
    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Hold the page still while the preloader runs.
    if (isHeld()) {
      lenis.stop();
      window.addEventListener("rb:ready", () => lenis.start(), { once: true });
    }

    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      window.__lenis = undefined;
    };
  }, []);

  return null;
}
