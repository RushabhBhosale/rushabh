"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { WhatsAppIcon } from "@/components/Icons";
import { contact } from "@/lib/content";
import { useVisitor } from "./visitor";

const needs = [["Website", "a website"], ["Mobile app", "a mobile app"], ["Business software", "business software"], ["Web application", "a web application"], ["SEO and speed", "help with SEO and speed"], ["Automation", "some automation"]];
const times = [["Soon", "I want to start soon."], ["In a month or two", "I want to start in a month or two."], ["Still deciding", "I am still deciding and have a few questions."]];
const join = (all: string[]) => (all.length < 2 ? all.join("") : `${all.slice(0, -1).join(", ")} and ${all.at(-1)}`);

/** The first message, written from what the visitor picks. It opens in their own WhatsApp or email, where they can still change it. */
export function Message({ title, need: first }: { title: ReactNode; need?: string }) {
  const { kind, name } = useVisitor();
  const [need, setNeed] = useState<string[]>(first ? [first] : []);
  const [time, setTime] = useState("");
  const who = kind ? `I run a ${kind.toLowerCase()}${name ? ` called ${name}` : ""}. ` : name ? `My business is called ${name}. ` : "";
  const what = need.length ? `I need ${join(needs.filter(([n]) => need.includes(n)).map(([, t]) => t))}. ` : "I saw your website and want to discuss a project. ";
  const text = `Hi Rushabh, ${who}${what}${times.find(([t]) => t === time)?.[1] ?? ""}`.trim();
  const body = encodeURIComponent(text);
  return (
    <div className="b-write">
      <div className="b-picks">
        {title}
        <fieldset><legend>What do you need?</legend>{needs.map(([n]) => <label key={n}><input type="checkbox" checked={need.includes(n)} onChange={() => setNeed(need.includes(n) ? need.filter((x) => x !== n) : [...need, n])} /><span>{n}</span></label>)}</fieldset>
        <fieldset><legend>When?</legend>{times.map(([t]) => <label key={t}><input type="radio" name="when" checked={time === t} onChange={() => setTime(t)} /><span>{t}</span></label>)}</fieldset>
      </div>
      <div className="b-draft">
        <p className="b-bubble" aria-live="polite">{text}</p>
        <div className="b-send">
          <div className="b-actions">
            <a className="b-btn b-btn--wa" href={`${contact.whatsapp.split("?")[0]}?text=${body}`} target="_blank" rel="noopener"><WhatsAppIcon />Send on WhatsApp</a>
            <a className="b-btn" href={`mailto:${contact.email}?subject=${encodeURIComponent("A project for you")}&body=${body}`}>Send by email</a>
          </div>
          <div className="b-to"><Image src="/rushabh-face.webp" alt="" width={112} height={112} /><p>Straight to me. You can still change it.</p></div>
        </div>
      </div>
    </div>
  );
}
