import Link from "next/link";
import { Services } from "@/components/home/Services";
import { Opening } from "@/components/Opening";
import { Faq, Rows, Shell } from "@/components/Shell";
import { benefits, costs, questions } from "@/lib/content";
import { faqPage, meta, trail } from "@/lib/seo";

const path = "/services", steps: [string, string][] = [["Services", path]];
export const metadata = meta({ path, title: "Freelance Software Development Services in India", description: "Websites, mobile apps, business software, web applications, SEO and automation, all designed and built by one freelance developer in Navi Mumbai for clients anywhere." });
const faq = [questions[0], questions[1], questions[5], questions[8]];

export default function Page() {
  return (
    <Shell graph={[trail(steps), faqPage(path, faq)]}>
      <Opening steps={steps} title="Six ways I can help your business" lead="Each one is done by me, from the first drawing to launch. Not sure which you need? Describe the problem and I will tell you." link={<Link className="b-btn" href="/projects">See finished projects</Link>} />
      <section className="b-section b-wrap" aria-labelledby="s-1">
        <Services title={<h2 id="s-1">See them for your own business</h2>} full />
      </section>
      <section className="b-section b-how" aria-labelledby="s-2"><div className="b-wrap p-split"><h2 id="s-2">What stays the same, whichever you choose</h2><Rows items={benefits.map((b) => [b.title, b.text])} /></div></section>
      <section className="b-section b-wrap p-split" aria-labelledby="s-3"><h2 id="s-3">What decides the price</h2><Rows items={costs.map((c) => [c.name, c.text])} /></section>
      <Faq list={faq} />
    </Shell>
  );
}
