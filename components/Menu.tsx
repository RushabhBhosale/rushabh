"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { links } from "@/lib/content";
import "./menu.css";

type Open = "services" | "projects" | "menu";
type Item = { slug: string; name: string; short: string };
/** The links that also show a small list */
const parts: Record<string, "services" | "projects"> = { "/services": "services", "/projects": "projects" };
const pictures: Record<string, string> = { "hr-platform": "hr-attendance", "rajesh-renewed": "rajesh-desktop", animesparks: "animesparks", healthnovo: "healthnovo-1", wayfare: "wayfare", activex: "activex-scan" };
const here = (path: string, href: string) => (path === href ? "page" : path.startsWith(`${href}/`) ? "true" : undefined);

/** One quiet bar at the top of every page. The homepage leaves my name out of it: there it stands large right below. */
export function Header({ services, projects }: { services: Item[]; projects: Item[] }) {
  const path = usePathname(), head = useRef<HTMLElement>(null), timer = useRef(0), since = useRef(0);
  const [open, setOpen] = useState<Open | null>(null);
  const items = { services, projects };

  const show = (what: Open | null) => { clearTimeout(timer.current); if (what && what !== open) since.current = performance.now(); setOpen(what); };
  const soon = (what: Open | null, ms: number) => { clearTimeout(timer.current); timer.current = window.setTimeout(() => show(what), ms); };
  /* A click just after the mouse opened it means "open", not "close again" */
  const toggle = (what: Open) => show(open === what && performance.now() - since.current > 450 ? null : what);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!head.current?.contains(e.target as Node)) setOpen(null); }, wide = matchMedia("(min-width: 961px)"), change = () => setOpen(null);
    const key = (e: KeyboardEvent) => { if (e.key !== "Escape") return; setOpen(null); if (head.current?.contains(document.activeElement)) head.current.querySelector<HTMLElement>(`[data-opens=${open}]`)?.focus(); };
    addEventListener("pointerdown", outside); addEventListener("keydown", key); wide.addEventListener("change", change);
    return () => { removeEventListener("pointerdown", outside); removeEventListener("keydown", key); wide.removeEventListener("change", change); };
  }, [open]);

  return (
    <header className={`b-head${path === "/" ? " is-nameless" : ""}${open === "menu" ? " is-open" : ""}`} ref={head} onBlur={(e) => { if (open && e.relatedTarget && !head.current?.contains(e.relatedTarget)) show(null); }} onClick={(e) => { if ((e.target as Element).closest("a")) show(null); }}>
      <div className="n-bar"><div className="n-row b-wrap">
        <Link className="n-name" href="/" aria-current={path === "/" ? "page" : undefined}>RushabhBuilds</Link>
        <nav className="n-links" aria-label="Main"><ul>{links.map(([href, label]) => { const part = parts[href]; return (
          <li key={href} onPointerEnter={(e) => { if (e.pointerType === "mouse") soon(part ?? null, 140); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") soon(null, 220); }}>
            <Link href={href} aria-current={here(path, href)}>{label}</Link>
            {part && <>
              <button type="button" data-opens={part} aria-expanded={open === part} aria-controls={`n-${part}`} aria-label={`Show ${label.toLowerCase()}`} onClick={() => toggle(part)}><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.500 4.500l3.500 3.500 3.500-3.500" /></svg></button>
              <div className="n-list" id={`n-${part}`} hidden={open !== part}>{open === part && <ul>{items[part].map((i) => <li key={i.slug}><Link href={`${href}/${i.slug}`} aria-current={here(path, `${href}/${i.slug}`)}>{part === "projects" && <Image src={`/work/${pictures[i.slug]}.webp`} alt="" width={128} height={88} />}<span><b>{i.name}</b>{i.short}</span></Link></li>)}</ul>}</div>
            </>}
          </li>); })}</ul></nav>
        <Link className="n-go" href="/contact">Discuss your project</Link>
        <button className="n-menu" type="button" data-opens="menu" aria-expanded={open === "menu"} aria-controls="n-all" onClick={() => show(open === "menu" ? null : "menu")}>{open === "menu" ? "Close" : "Menu"}<i aria-hidden="true" /></button>
      </div></div>
      <nav className="n-all" id="n-all" aria-label="Menu" hidden={open !== "menu"}><div className="b-wrap"><ul>{links.map(([href, label]) => <li key={href}><Link href={href} aria-current={here(path, href)}>{label}</Link></li>)}</ul><Link className="b-btn" href="/contact">Discuss your project</Link></div></nav>
    </header>
  );
}
