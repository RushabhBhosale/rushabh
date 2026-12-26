import Image from "next/image";
import Link from "next/link";
import { frames } from "@/components/Frames";
import { Cat } from "@/components/cat/Cat";
import { homepage } from "@/components/cat/homepage";
import { Compare } from "@/components/home/Compare";
import { Layers } from "@/components/home/Layers";
import { Line } from "@/components/home/Line";
import { Carousel } from "@/components/home/Carousel";
import { Services } from "@/components/home/Services";
import { Website } from "@/components/home/Website";
import { Shell } from "@/components/Shell";
import { benefits, contact, intro, questions, steps } from "@/lib/content";
import { findCase } from "@/lib/projects";
import { faqPage, meta } from "@/lib/seo";

export const metadata = meta({ path: "/", title: "Rushabh Bhosale, Freelance Software Developer in India", description: "Rushabh Bhosale is a freelance software developer in Navi Mumbai who designs and builds websites, mobile apps and business software for clients in India and worldwide." });

const faq = questions.filter((q) => q.home);
const part = (mine: string) => (mine.startsWith("Professional") ? "My part in it" : "How I built it");
const shown = ["hr-platform", "rajesh-renewed", "animesparks", "healthnovo", "wayfare", "activex"];

const Head = ({ id, title, text }: { id: string; title: string; text: string }) => <div className="b-title"><h2 id={id}>{title}</h2><p>{text}</p></div>;

export default function Page() {
  return (
    <Shell graph={[faqPage("", faq)]}>
        <div className="b-hero"><div className="b-wrap">
          <h1><span className="b-name"><span>Rushabh</span> <span>Bhosale</span></span> <span className="b-role">Freelance software developer</span></h1>
          <div className="b-intro">
            <p className="b-lead">{intro}</p>
            <div className="b-actions"><Link className="b-btn" href="#work">View my work</Link></div>
          </div>
          <div className="b-group">
            <div className="is-ledge"><i /><Website /><Image className="is-shadow" src="/rushabh-suit-shade.webp" alt="" width={500} height={500} unoptimized loading="eager" /></div>
            <Image className="is-back" src="/work/healthnovo-1.webp" alt="Healthnovo, a healthcare app I worked on" width={640} height={1138} sizes="(min-width: 1000px) 14vw, 1px" loading="eager" />
            <Image className="is-me" src="/rushabh-suit.webp" alt="Rushabh Bhosale in a navy suit, smiling, with one arm resting on the top edge of a screen" width={1254} height={1254} sizes="(min-width: 1000px) 60vw, (min-width: 700px) 82vw, 1px" loading="eager" fetchPriority="high" />
            <span className="is-card"><Image src="/rushabh-suit-photo.webp" alt="Rushabh Bhosale in a navy suit, smiling by the water" width={1254} height={1254} sizes="(min-width: 700px) 1px, 90vw" loading="eager" fetchPriority="high" /></span>
            <Image className="is-phone" src="/work/wayfare.webp" alt="Wayfare, a travel planning app I built" width={640} height={1409} sizes="(min-width: 1000px) 14vw, (min-width: 700px) 26vw, 1px" loading="eager" />
          </div>
        </div></div>

        <section className="b-section b-wrap b-fit" id="services" aria-labelledby="b-s">
          <Services title={<h2 id="b-s">What I can build for you</h2>} />
        </section>

        <section className="b-section b-wrap" id="benefits" aria-labelledby="b-b">
          <Head id="b-b" title="Why work with me" text="One developer, from the first message to the finished product." />
          <div className="b-get">
            <div><Compare /></div>
            <ul>
              <li><h3>You see it before it is built</h3><p>You look at the screens and comment on them before I write the code. Drag the picture to see both.</p></li>
              {[benefits[0], benefits[1], benefits[4]].map((b) => <li key={b.title}><h3>{b.title}</h3><p>{b.text}</p></li>)}
            </ul>
          </div>
        </section>

        <section className="b-section" id="work" aria-labelledby="b-w">
          <Carousel label="Projects, scroll sideways" count={shown.length} title={<h2 key="title" id="b-w">Selected work</h2>}>
            {shown.map(findCase).map((p) => (
              <article key={p.slug}>
                {frames[p.slug]}
                <div className="b-words"><h3><Link href={`/projects/${p.slug}`}>{p.name}</Link></h3><p className="b-kind">{p.kind}. {p.mine}.</p><p>{p.text}</p><div className="b-links"><Link className="b-link" href={`/projects/${p.slug}`} aria-label={`${part(p.mine)}: ${p.name}`}>{part(p.mine)}</Link>{p.link && <a className="b-link" href={p.link.href} target="_blank" rel="noopener">{p.link.label}</a>}</div></div>
              </article>
            ))}
          </Carousel>
          <p className="b-wrap p-more"><Link className="b-link" href="/projects">See all projects</Link></p>
        </section>

        <Layers />

        <section className="b-section b-how" id="process" aria-labelledby="b-p"><div className="b-wrap">
          <Head id="b-p" title="How it works" text="Five steps, from a loose idea to a clear result." />
          <div className="b-process"><Line /><ol>{steps.map((s, i) => <li key={s.name}><h3>{i + 1}. {s.name}</h3><p>{s.text}</p></li>)}</ol></div>
        </div></section>

        <section className="b-section b-wrap b-ask" id="questions" aria-labelledby="b-q">
          <div><h2 id="b-q">Common questions</h2><p>If yours is not here, <a href={contact.whatsapp} target="_blank" rel="noopener">ask me on WhatsApp</a>.</p></div>
          <div className="b-faq">{faq.map((q) => <details key={q.q}><summary>{q.q}</summary><p>{q.a}</p></details>)}</div>
        </section>
      <Cat rules={homepage} />
    </Shell>
  );
}
