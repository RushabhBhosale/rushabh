import type { Metadata } from "next";
import { contact, intro, services, site } from "./content";

/** Search engines may only list the site on its real address, never a preview. */
export const live = process.env.VERCEL_ENV === "production";

/** Title, description, one canonical address and a share picture for every page.
 *  Raise v when the pictures change: LinkedIn and WhatsApp keep the old one for as long as its address stays the same. */
export function meta({ title, description, path, type = "website", date, updated }: { title: string; description: string; path: string; type?: "website" | "article"; date?: string; updated?: string }): Metadata {
  const url = path === "/" ? site : site + path, image = { url: `${site}/og${path === "/" ? "/home" : path}?v=2`, width: 1200, height: 630, alt: title };
  return {
    title, description, alternates: { canonical: url }, twitter: { card: "summary_large_image", title, description, images: [image.url] },
    openGraph: { title, description, url, siteName: "RushabhBuilds", locale: "en_IN", images: [image], ...(type === "article" ? { type, publishedTime: date, modifiedTime: updated ?? date, authors: ["Rushabh Bhosale"] } : { type }) },
  };
}

export const me = { "@id": `${site}/#rushabh` };
export const person = { "@type": "Person", "@id": me["@id"], name: "Rushabh Bhosale", alternateName: "RushabhBuilds", url: site, image: `${site}/me.webp`, jobTitle: "Freelance Software Developer", description: intro, email: `mailto:${contact.email}`, telephone: contact.phone.replaceAll(" ", ""), knowsLanguage: ["en", "hi", "mr"], sameAs: [contact.github, contact.linkedin], makesOffer: services.map((s) => ({ "@type": "Offer", itemOffered: { "@id": `${site}/services/${s.slug}#service` } })) };
export const website = { "@type": "WebSite", "@id": `${site}/#website`, url: site, name: "RushabhBuilds", inLanguage: "en-IN", publisher: me };
export const faqPage = (path: string, list: { q: string; a: string }[]) => ({ "@type": "FAQPage", "@id": `${site}${path}#questions`, mainEntity: list.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });
export const trail = (steps: [string, string][]) => ({ "@type": "BreadcrumbList", itemListElement: [["Home", "/"], ...steps].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: path === "/" ? site : site + path })) });
