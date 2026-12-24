import { cases } from "./projects";
import { guides } from "./guides";
import { servicePages } from "./services";

/** Every public page, once. The sitemap, the share pictures and llms.txt are made from this list. */
export const pages: { path: string; name: string; about: string; updated?: string }[] = [
  { path: "/", name: "Freelance software developer", about: "Who I am, what I build and selected work" },
  { path: "/services", name: "What I can build for you", about: "All six services" },
  ...servicePages.map((s) => ({ path: `/services/${s.slug}`, name: s.h1, about: s.description })),
  { path: "/projects", name: "Projects", about: "Everything I have built or worked on, and my part in it" },
  ...cases.map((c) => ({ path: `/projects/${c.slug}`, name: `${c.name}: ${c.line.charAt(0).toLowerCase()}${c.line.slice(1)}`, about: c.description })),
  { path: "/hire", name: "Hire a freelance developer in Navi Mumbai", about: "How working together goes, payments, ownership and where I meet clients" },
  { path: "/about", name: "About Rushabh", about: "The person behind RushabhBuilds" },
  { path: "/blogs", name: "Guides", about: "Plain advice on cost and hiring, and notes on how I built things" },
  ...guides.map((g) => ({ path: `/blogs/${g.slug}`, name: g.short, about: g.description, updated: g.updated ?? g.date })),
  { path: "/contact", name: "Discuss your project", about: "WhatsApp, phone, email and a short form" },
];
