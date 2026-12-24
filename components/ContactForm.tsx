"use client";

import { useRef, useState, type FormEvent } from "react";
import { contact, services } from "@/lib/content";
import { WhatsAppIcon } from "./Icons";

/** Checks the form, then opens the visitor's own WhatsApp or email with the message written. Nothing is stored or sent from this site. */
export function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const [wrong, setWrong] = useState<{ name?: string; idea?: string }>({});
  const [sent, setSent] = useState<{ by: string; text: string } | null>(null);
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const by = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value ?? "whatsapp";
    const data = new FormData(e.currentTarget), get = (k: string) => String(data.get(k) ?? "").trim();
    const next = { name: get("name") ? undefined : "Please tell me your name.", idea: get("idea").length >= 15 ? undefined : "Please write a sentence or two about what you need." };
    setWrong(next); setSent(null);
    const first = next.name ? "name" : next.idea ? "idea" : "";
    if (first) { form.current?.querySelector<HTMLElement>(`[name=${first}]`)?.focus(); return; }
    const needs = data.getAll("need").join(", ");
    const text = [`Hi Rushabh, I am ${get("name")}${get("business") ? ` from ${get("business")}` : ""}.`, needs && `I need: ${needs}.`, get("idea"), get("when") && `When: ${get("when")}.`].filter(Boolean).join("\n\n");
    const body = encodeURIComponent(text);
    setSent({ by, text });
    if (by === "email") location.href = `mailto:${contact.email}?subject=${encodeURIComponent("A project for you")}&body=${body}`;
    else window.open(`${contact.whatsapp.split("?")[0]}?text=${body}`, "_blank", "noopener");
  };
  return (
    <form className="p-form" ref={form} onSubmit={send} noValidate action={`mailto:${contact.email}`} method="post" encType="text/plain">
      <div className="is-pair">
        <label>Your name<input name="name" autoComplete="name" required maxLength={80} aria-invalid={!!wrong.name} aria-describedby={wrong.name ? "f-name" : undefined} />{wrong.name && <span id="f-name">{wrong.name}</span>}</label>
        <label>Your business, if you have one<input name="business" autoComplete="organization" maxLength={80} /></label>
      </div>
      <div className="b-picks"><fieldset><legend>What do you need?</legend>{services.map((s) => <label key={s.slug}><input type="checkbox" name="need" value={s.name} /><span>{s.name}</span></label>)}</fieldset></div>
      <label>Tell me about it<textarea name="idea" rows={5} required maxLength={1500} placeholder="What should it do, and who will use it?" aria-invalid={!!wrong.idea} aria-describedby={wrong.idea ? "f-idea" : undefined} />{wrong.idea && <span id="f-idea">{wrong.idea}</span>}</label>
      <div className="b-picks"><fieldset><legend>When would you like to start?</legend>{["Soon", "In a month or two", "Still deciding"].map((t) => <label key={t}><input type="radio" name="when" value={t} /><span>{t}</span></label>)}</fieldset></div>
      <div className="b-actions">
        <button className="b-btn b-btn--wa" type="submit" value="whatsapp"><WhatsAppIcon />Continue on WhatsApp</button>
        <button className="b-btn" type="submit" value="email">Continue by email</button>
      </div>
      <p className="b-quiet">Your message opens in your own app, where you press send. This website does not keep a copy.</p>
      <div role="status">{sent && <div className="p-sent"><p>{sent.by === "email" ? "Your email app should be open with this message." : "WhatsApp should be open with this message."} If nothing happened, copy it and send it to <a href={`mailto:${contact.email}`}>{contact.email}</a> or {contact.phone}.</p><p className="is-text">{sent.text}</p></div>}</div>
    </form>
  );
}
