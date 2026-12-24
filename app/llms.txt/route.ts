import { contact, intro, site } from "@/lib/content";
import { pages } from "@/lib/pages";

export const dynamic = "force-static";
export const GET = () => new Response(`# Rushabh Bhosale (RushabhBuilds)\n\n> ${intro}\n\nBased in Navi Mumbai. Meets clients in Navi Mumbai, Mumbai and Thane, and works online worldwide. One independent developer, not an agency.\nContact: ${contact.phone}, ${contact.email}\n\n## Pages\n\n${pages.map((p) => `- [${p.name}](${p.path === "/" ? site : site + p.path}): ${p.about}`).join("\n")}\n`, { headers: { "content-type": "text/plain; charset=utf-8" } });
