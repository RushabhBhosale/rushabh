import Link from "next/link";
import { notFound } from "next/navigation";
import { Climb } from "@/components/Climb";
import { Case, frames, more } from "@/components/Frames";
import { Rows, Shell, Steps, Trail } from "@/components/Shell";
import { services, site } from "@/lib/content";
import { guides } from "@/lib/guides";
import { cases } from "@/lib/projects";
import { me, meta, trail } from "@/lib/seo";
import { servicePages } from "@/lib/services";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => cases.map(({ slug }) => ({ slug }));
const find = async (p: Props["params"]) => { const { slug } = await p; return cases.find((c) => c.slug === slug); };
export async function generateMetadata({ params }: Props) { const c = await find(params); return c ? meta({ path: `/projects/${c.slug}`, title: `${c.name}, ${c.kind.charAt(0).toLowerCase()}${c.kind.slice(1)}${c.name.length + c.kind.length > 36 ? "" : " by Rushabh Bhosale"}`, description: c.description }) : {}; }

export default async function Page({ params }: Props) {
  const c = await find(params);
  if (!c) notFound();
  const path = `/projects/${c.slug}`, steps: [string, string][] = [["Projects", "/projects"], [c.name, path]], own = !c.mine.startsWith("Professional");
  const service = services.find((s) => s.slug === c.service)!, guide = guides.find((g) => g.slug === c.guide), at = cases.indexOf(c), next = [cases[(at + 1) % cases.length], cases[(at + 2) % cases.length]];
  const work = { "@type": "CreativeWork", "@id": `${site}${path}#project`, name: c.name, headline: c.line, description: c.text, url: site + path, [own ? "creator" : "contributor"]: me, ...(own && c.link ? { sameAs: c.link.href } : {}) };
  return (
    <Shell need={servicePages.find((s) => s.slug === c.service)!.need} graph={[work, trail(steps)]}>
      <div className="b-wrap p-top">
        <Trail steps={steps} />
        <h1>{c.name}</h1>
        <div><p className="p-line">{c.line}.</p><p className="b-quiet">{c.kind}. {c.mine}.</p><div className="b-links">{c.link && <a className="b-link" href={c.link.href} target="_blank" rel="noopener">{c.link.label}</a>}{c.code && <a className="b-link" href={c.code} target="_blank" rel="noopener">See the code</a>}</div></div>
      </div>
      <div className="b-wrap p-lead">{frames[c.slug]}</div>
      <section className="b-section b-wrap p-split is-story" aria-labelledby="s-1"><h2 id="s-1">{own ? "The idea" : "What it is, and my part"}</h2><div>{c.story.map((t) => <p key={t}>{t}</p>)}{guide && <Link className="b-link" href={`/blogs/${guide.slug}`}>{guide.short}</Link>}</div></section>
      {c.slug === "animesparks" && <section className="b-section b-how" aria-labelledby="s-2"><div className="b-wrap"><div className="b-title"><h2 id="s-2">What happened on Google</h2><p>Slow for months, then a clear climb.</p></div><Climb /></div></section>}
      {c.flow && <section className="b-section b-how" aria-labelledby="s-3"><div className="b-wrap"><div className="b-title"><h2 id="s-3">{c.flow.title}</h2></div><Steps items={c.flow.steps} /></div></section>}
      {c.parts && <section className="b-section b-wrap p-split" aria-labelledby="s-4"><h2 id="s-4">{c.parts.title}</h2><Rows items={c.parts.items} /></section>}
      {more[c.slug] && <div className="b-wrap p-shots">{more[c.slug]}</div>}
      {c.solved && <section className="b-section b-wrap p-split" aria-labelledby="s-5"><h2 id="s-5">The hard parts</h2><ul className="p-solved">{c.solved.map((s) => <li key={s.title}><h3>{s.title}</h3><p className="b-quiet">{s.problem}</p><p>{s.answer}</p></li>)}</ul></section>}
      <section className="b-wrap p-made" aria-labelledby="s-6"><h2 id="s-6">Made with</h2><p>{c.tools.join(", ")}</p><p>Need something similar? Read about <Link href={`/services/${service.slug}`}>{service.name.charAt(0) === "S" ? service.name : service.name.toLowerCase()}</Link>.</p></section>
      <section className="b-section b-wrap" aria-labelledby="s-7"><div className="b-title"><h2 id="s-7">More projects</h2></div><div className="p-cases is-2">{next.map((n) => <Case key={n.slug} slug={n.slug} level="h3" />)}</div></section>
    </Shell>
  );
}
