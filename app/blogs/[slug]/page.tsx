import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headings, Markdown } from "@/components/Markdown";
import { Shell, Trail } from "@/components/Shell";
import { site } from "@/lib/content";
import { guides, guideText, readable } from "@/lib/guides";
import { me, meta, trail } from "@/lib/seo";
import { servicePages } from "@/lib/services";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => guides.map(({ slug }) => ({ slug }));
const find = async (p: Props["params"]) => { const { slug } = await p; return guides.find((g) => g.slug === slug); };
export async function generateMetadata({ params }: Props) { const g = await find(params); return g ? meta({ path: `/blogs/${g.slug}`, title: g.title, description: g.description, type: "article", date: g.date, updated: g.updated }) : {}; }

export default async function Page({ params }: Props) {
  const g = await find(params);
  if (!g) notFound();
  const path = `/blogs/${g.slug}`, steps: [string, string][] = [["Guides", "/blogs"], [g.short, path]], text = guideText(g.slug), service = servicePages.find((s) => s.slug === g.service);
  const others = guides.filter((o) => o !== g && o.client === g.client).slice(0, 2);
  const article = { "@type": "BlogPosting", "@id": `${site}${path}#article`, headline: g.title, description: g.description, datePublished: g.date, dateModified: g.updated ?? g.date, inLanguage: "en-IN", mainEntityOfPage: site + path, image: `${site}/og${path}`, author: me, publisher: me };
  return (
    <Shell need={service?.need} graph={[article, trail(steps)]}>
      <article className="b-wrap p-guide">
        <header><Trail steps={steps.slice(0, 1)} /><h1>{g.title}</h1><p className="p-by"><Image src="/rushabh-face.webp" alt="" width={112} height={112} /><span>By <Link href="/about">Rushabh Bhosale</Link>, {g.updated ? <>updated <time dateTime={g.updated}>{readable(g.updated)}</time></> : <time dateTime={g.date}>{readable(g.date)}</time>}</span></p></header>
        <nav aria-label="In this guide"><p>In this guide</p><ol>{headings(text).map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.name}</a></li>)}</ol></nav>
        <div className="p-text"><Markdown text={text} />
          <aside aria-label="Read next"><h2>Read next</h2><ul>{service && <li><Link href={`/services/${service.slug}`}>{service.name}: how I can help</Link></li>}{others.map((o) => <li key={o.slug}><Link href={`/blogs/${o.slug}`}>{o.short}</Link></li>)}</ul></aside>
        </div>
      </article>
    </Shell>
  );
}
