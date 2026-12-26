"use client";

import { useEffect, useRef, useState } from "react";
import { contact, questions } from "@/lib/content";
import { ChatIcon, CloseIcon, WhatsAppIcon } from "./Icons";
import { placeHelp } from "./placeHelp";
import "./assist.css";

/** WhatsApp button and a chatbot that answers from the prepared list in lib/content.ts */
export function Assist() {
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState<number[]>([]);
  const aside = useRef<HTMLElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const opened = useRef(false);
  const left = questions.map((_, i) => i).filter((i) => !asked.includes(i));

  useEffect(() => {
    if (!open && aside.current) return placeHelp(aside.current);
  }, [open]);

  useEffect(() => {
    if (!open) {
      if (opened.current) launcher.current?.focus({ preventScroll: true });
      return;
    }
    opened.current = true;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const box = log.current;
    const last = box?.querySelector<HTMLElement>("[data-last]");
    if (box && last) box.scrollTo({ top: last.offsetTop - 16, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [asked]);

  const ask = (i: number) => {
    setAsked((list) => [...list, i]);
    panel.current?.focus({ preventScroll: true });
  };

  return (
    <aside ref={aside} aria-label="Quick help" className={open ? "assist is-open" : "assist"}>
      {open && (
        <div className="assist__panel" role="dialog" id="quick-answers" aria-label="Quick answers" tabIndex={-1} ref={panel}>
          <div className="assist__head">
            <div>
              <strong>Quick answers</strong>
              <span>Ready answers, any time</span>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close quick answers"><CloseIcon /></button>
          </div>
          <div className="assist__log" ref={log}>
            <div role="log" aria-live="polite">
              <p className="assist__bot">Hi! Choose a question and I will answer it straight away.</p>
              {asked.map((i, n) => (
                <div key={i} data-last={n === asked.length - 1 ? "" : undefined}>
                  <p className="assist__you">{questions[i].q}</p>
                  <p className="assist__bot">{questions[i].a}</p>
                </div>
              ))}
            </div>
            <ul className="assist__ask" aria-label="Questions">
              {left.map((i) => (
                <li key={i}><button type="button" onClick={() => ask(i)}>{questions[i].q}</button></li>
              ))}
            </ul>
            {left.length === 0 && <button type="button" className="assist__again" onClick={() => setAsked([])}>Start again</button>}
          </div>
          <a className="assist__foot" href={contact.whatsapp} target="_blank" rel="noopener"><WhatsAppIcon />Ask Rushabh on WhatsApp</a>
        </div>
      )}
      <div className="assist__dock">
        <button type="button" className="assist__open" ref={launcher} aria-expanded={open} aria-haspopup="dialog" aria-controls={open ? "quick-answers" : undefined} onClick={() => setOpen(!open)} aria-label="Ask a question" title="Ask a question"><ChatIcon /></button>
        <a className="assist__wa" href={contact.whatsapp} target="_blank" rel="noopener" aria-label="Chat with Rushabh on WhatsApp"><WhatsAppIcon /></a>
      </div>
    </aside>
  );
}
