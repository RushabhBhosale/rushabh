import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { Climb } from "@/components/Climb";
import { Case } from "@/components/Frames";
import { kinds } from "@/components/home/kinds";
import { draw } from "@/components/home/screens";
import { Opening } from "@/components/Opening";
import { Prices } from "@/components/Prices";
import { Faq, Rows, Shell, Steps } from "@/components/Shell";
import { guides } from "@/lib/guides";
import { faqPage, me, meta, trail } from "@/lib/seo";
import { servicePages } from "@/lib/services";
import { prices, services, site } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => servicePages.map(({ slug }) => ({ slug }));
const find = async (p: Props["params"]) => { const { slug } = await p; return servicePages.find((s) => s.slug === slug); };
export async function generateMetadata({ params }: Props) { const s = await find(params); return s ? meta({ path: `/services/${s.slug}`, title: s.title, description: s.description }) : {}; }

const Up = ({ src, alt, w, h }: { src: string; alt: string; w: number; h: number }) => <Image src={`/work/${src}.webp`} alt={alt} width={w} height={h} sizes="(min-width: 1000px) 40vw, 90vw" loading="eager" fetchPriority="high" />;
const shop = kinds[3], sample = draw(shop, "Your Shop");
const Sample = ({ i }: { i: number }) => <div className="b-screen">{sample[i]}</div>;
const art: Record<string, ReactNode> = {
  "web-development": <div className="p-up is-desk"><Up src="rajesh-desktop" alt="Rajesh Renewed, an online store I built" w={1600} h={1000} /><Up src="rajesh-phone" alt="The same store on a phone" w={640} h={1385} /></div>,
  "mobile-app-development": <div className="p-up is-three"><Up src="healthnovo-1" alt="Healthnovo video consultation" w={640} h={1138} /><Up src="wayfare" alt="Wayfare, a travel planning app I built" w={640} h={1409} /><Up src="activex-welcome" alt="ActiveX welcome screen" w={640} h={1138} /></div>,
  "custom-software-development": <div className="p-up is-desk"><Up src="hr-attendance" alt="HR platform with a month of attendance, using sample data" w={1400} h={930} /><Up src="hr-phone" alt="The same platform on a phone" w={780} h={1688} /></div>,
  "full-stack-development": <div className="p-up is-both" aria-hidden="true"><div><p>Your customer sees</p><Sample i={3} /></div><div><p>You see</p><Sample i={2} /></div></div>,
  "seo-and-performance": <div className="p-up is-one" aria-hidden="true"><Sample i={4} /></div>,
  automation: <div className="p-up is-one is-card" aria-hidden="true"><Sample i={5} /></div>,
};

export default async function Page({ params }: Props) {
  const s = await find(params);
  if (!s) notFound();
  const path = `/services/${s.slug}`, steps: [string, string][] = [["Services", "/services"], [s.name, path]], guide = guides.find((g) => g.slug === s.guide), priced = prices.filter((p) => p.service === s.slug);
  const service = { "@type": "Service", "@id": `${site}${path}#service`, name: s.name, serviceType: s.name, description: s.description, url: site + path, provider: me, areaServed: ["Navi Mumbai", "Mumbai", "Thane", "India", "Worldwide"], ...(priced.length ? { offers: priced.map((p) => ({ "@type": "Offer", name: p.name, description: p.includes, priceSpecification: { "@type": "PriceSpecification", priceCurrency: "INR", minPrice: p.from } })) } : {}) };
  return (
    <Shell need={s.need} graph={[service, trail(steps), faqPage(path, s.faq)]}>
      <Opening steps={steps} title={s.h1} lead={s.lead} link={<a className="b-btn" href="#proof">See a real project</a>}><div style={{ "--tint": shop.tint, "--pale": shop.pale } as CSSProperties}>{art[s.slug]}</div></Opening>
      <section className="b-section b-wrap p-split" aria-labelledby="s-1"><h2 id="s-1">{s.make.title}</h2><Rows items={s.make.items} /></section>
      <section className="b-section b-how" aria-labelledby="s-2"><div className="b-wrap">
        <div className="b-title"><h2 id="s-2">{s.special.title}</h2><p>{s.special.text}</p></div>
        {s.special.chart ? <Climb /> : s.special.steps ? <Steps items={s.special.items!} /> : <ul className={`p-four is-${s.special.items!.length}`}>{s.special.items!.map(([t, x]) => <li key={t}><h3>{t}</h3><p>{x}</p></li>)}</ul>}
      </div></section>
      <section className="b-section b-wrap" id="proof" aria-labelledby="s-3">
        <div className="b-title"><h2 id="s-3">{s.proof.length > 1 ? "Projects like this" : "A project like this"}</h2><p>Open one to see what I did and how it works.</p></div>
        <div className={`p-cases is-${s.proof.length}`}>{s.proof.map((c) => <Case key={c} slug={c} level="h3" />)}</div>
      </section>
      <section className="b-section b-wrap p-split is-tight" aria-labelledby="s-4">
        <div><h2 id="s-4">{priced.length ? "What it costs" : "What decides the price"}</h2>{priced.length > 0 && <p>The starting price is for a small, simple version. Domain, hosting and other paid services are separate.</p>}<p>You get the scope, the price and the payment stages in writing before any work starts.</p>{guide && <Link className="b-link" href={`/blogs/${guide.slug}`}>{guide.short}</Link>}</div>
        <div className="p-cost">{priced.length > 0 && <><Prices list={priced} /><p>What can raise it</p></>}<Rows items={s.cost} /></div>
      </section>
      <Faq list={s.faq} />
      <nav className="b-wrap p-also" aria-label="Other services"><h2>I also build</h2><ul>{services.filter((o) => o.slug !== s.slug).map((o) => <li key={o.slug}><Link href={`/services/${o.slug}`}>{o.name}</Link></li>)}</ul></nav>
    </Shell>
  );
}
