import { Archivo, Geist } from "next/font/google";
import localFont from "next/font/local";
import Link from "next/link";
import type { ReactNode } from "react";
import { Assist } from "./Assist";
import { Glide } from "./Glide";
import { Message } from "./home/Message";
import { Header } from "./Menu";
import { contact, links, services } from "@/lib/content";
import { findCase } from "@/lib/projects";
import { person, website } from "@/lib/seo";
import "./home/home.css";
import "./pages.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--archivo" });
const geist = Geist({ subsets: ["latin"], variable: "--geist" });
/** My own lettering, with the code signs inside the letters. Only for my name. */
const lettering = localFont({ src: "./rb-embedded-display.woff2", weight: "750", variable: "--lettering", adjustFontFallback: false });

/** The projects in the menu, in the order of the homepage */
const top = ["hr-platform", "rajesh-renewed", "animesparks", "healthnovo", "wayfare", "activex"].map(findCase).map(({ slug, name, kind }) => ({ slug, name, short: kind }));

/** What every page shares: header, closing message, footer, quick answers and the facts for search engines. */
export function Shell({ children, graph = [], need, write = true }: { children: ReactNode; graph?: object[]; need?: string; write?: boolean }) {
  const facts = JSON.stringify({ "@context": "https://schema.org", "@graph": [website, person, ...graph] }).replaceAll("<", "\\u003c");
  return (
    <div className={`home ${archivo.variable} ${geist.variable} ${lettering.variable}`}>
      <a className="skip" href="#main">Skip to content</a>
      <Header services={services.map(({ slug, name, short }) => ({ slug, name, short }))} projects={top} />
      <main id="main">{children}</main>
      <div className="b-end" id="contact">
        <div className="b-wrap">
          {write && <section aria-labelledby="b-e"><Message need={need} title={<h2 id="b-e">Your first message is already written</h2>} /></section>}
          <footer>
            <p><strong>RushabhBuilds, Navi Mumbai</strong> I meet clients in Mumbai and Thane, and work online with everyone else.</p>
            <nav aria-label="Services"><ul>{services.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`}>{s.name}</Link></li>)}</ul></nav>
            <nav aria-label="More pages"><ul>{links.slice(1).map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul></nav>
            <ul aria-label="Contact"><li><a href={contact.phoneHref}>{contact.phone}</a></li><li><a href={`mailto:${contact.email}`}>{contact.email}</a></li><li><a href={contact.github} target="_blank" rel="noopener">GitHub</a></li><li><a href={contact.linkedin} target="_blank" rel="noopener">LinkedIn</a></li></ul>
          </footer>
        </div>
      </div>
      <Assist />
      <Glide />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: facts }} />
    </div>
  );
}

/** Where you are on the site, above the title */
export const Trail = ({ steps }: { steps: [string, string][] }) => <nav className="p-trail" aria-label="You are here"><ol><li><Link href="/">Home</Link></li>{steps.map(([name, path]) => <li key={path}><Link href={path} aria-current={path === steps.at(-1)![1] ? "page" : undefined}>{name}</Link></li>)}</ol></nav>;
export const Rows = ({ items }: { items: [string, string][] }) => <ul className="p-rows">{items.map(([t, x]) => <li key={t}><h3>{t}</h3><p>{x}</p></li>)}</ul>;
export const Steps = ({ items }: { items: [string, string][] }) => <ol className="p-steps">{items.map(([t, x], i) => <li key={t}><h3>{i + 1}. {t}</h3><p>{x}</p></li>)}</ol>;
export const Faq = ({ list, title = "Common questions" }: { list: { q: string; a: string }[]; title?: string }) => (
  <section className="b-section b-wrap b-ask" aria-labelledby="p-q">
    <div><h2 id="p-q">{title}</h2><p>If yours is not here, <a href={contact.whatsapp} target="_blank" rel="noopener">ask me on WhatsApp</a>.</p></div>
    <div className="b-faq">{list.map((q) => <details key={q.q}><summary>{q.q}</summary><p>{q.a}</p></details>)}</div>
  </section>
);
