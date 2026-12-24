"use client";

import { useEffect } from "react";

/** Smooth wheel and trackpad scrolling. Touch, keyboard, links and the scroll bar keep the browser's own behaviour. */
let at = 0, target = 0, frame = 0, before = 0, down = false;

const go = (y: number) => scrollTo({ top: y, behavior: "instant" });
const stop = () => { cancelAnimationFrame(frame); frame = before = 0; };
const step = (time: number) => {
  const past = before ? Math.min(time - before, 50) : 16;
  before = time;
  at += (target - at) * (1 - Math.exp(-past / 115));
  if (Math.abs(target - at) < 0.4) { go(target); stop(); return; }
  go(at);
  frame = requestAnimationFrame(step);
};

export const gliding = () => frame !== 0;
/** A finger is on the screen or the scroll bar is being dragged */
export const held = () => down;
/** Moves the page without anyone seeing it, when height above the reader changes. `from` is where it was before the change. A glide in progress carries on. */
export const shift = (from: number, by: number) => {
  if (frame) { at += by; target += by; go(at); } else go(from + by);
};

/** Something under the pointer that scrolls by itself, such as the chat or a text box */
const inner = (e: WheelEvent) => {
  for (const el of e.composedPath()) {
    if (el === document.body || el === document.documentElement) return false;
    if (el instanceof HTMLElement && el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true;
  }
  return false;
};

export function Glide() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wheel = (e: WheelEvent) => {
      if (e.defaultPrevented || !e.cancelable || e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const most = document.documentElement.scrollHeight - innerHeight;
      if (most <= 0 || inner(e)) return;
      e.preventDefault();
      if (!frame) at = target = scrollY;
      target = Math.min(Math.max(target + e.deltaY * (e.deltaMode === 1 ? 36 : e.deltaMode === 2 ? innerHeight : 1), 0), most);
      if (!frame && Math.abs(target - at) >= 0.4) frame = requestAnimationFrame(step);
    };
    const press = () => { down = true; stop(); }, lift = () => { down = false; }, move = (e: PointerEvent) => { if (e.pointerType === "mouse" && !e.buttons) down = false; };
    const on: [string, EventListener, AddEventListenerOptions?][] = [["wheel", wheel as EventListener, { passive: false }], ["keydown", stop], ["pointerdown", press, { passive: true }], ["touchstart", press, { passive: true }], ["pointerup", lift], ["touchend", lift], ["touchcancel", lift], ["pointermove", move as EventListener, { passive: true }], ["popstate", stop]];
    on.forEach(([name, run, how]) => addEventListener(name, run, how));
    return () => { stop(); on.forEach(([name, run]) => removeEventListener(name, run)); };
  }, []);
  return null;
}
