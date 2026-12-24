"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { links } from "@/lib/content";

const here = (path: string, href: string) => (path === href ? "page" : path.startsWith(`${href}/`) ? "true" : undefined);

/** The links across the top on wide screens */
export function Nav() {
  const path = usePathname();
  return <nav aria-label="Main">{links.map(([href, label]) => <Link key={href} href={href} aria-current={here(path, href)}>{label}</Link>)}</nav>;
}

/** The same links behind a button on phones and tablets */
export function Menu() {
  const path = usePathname(), box = useRef<HTMLDetailsElement>(null);
  const close = () => { if (box.current) box.current.open = false; };
  return (
    <details className="menu" ref={box} onKeyDown={(e) => { if (e.key === "Escape") { close(); box.current?.querySelector("summary")?.focus(); } }}>
      <summary>Menu</summary>
      <nav aria-label="Menu">{[...links, ["/contact", "Discuss your project"]].map(([href, label]) => <Link key={href} href={href} aria-current={here(path, href)} onClick={close}>{label}</Link>)}</nav>
    </details>
  );
}
