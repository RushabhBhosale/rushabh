import Link from "next/link";
import { Opening } from "@/components/Opening";
import { Shell } from "@/components/Shell";
import { guides, readable, type Guide } from "@/lib/guides";
import { meta, trail } from "@/lib/seo";

const path = "/blogs", steps: [string, string][] = [["Guides", path]];
export const metadata = meta({ path, title: "Guides on Hiring a Developer, Website Cost and App Cost", description: "Plain guides for business owners on hiring a freelance developer and what websites and apps cost in India, plus notes on how I built my own projects." });
const List = ({ all }: { all: Guide[] }) => <ul className="p-guides">{all.map((g) => <li key={g.slug}><h3><Link href={`/blogs/${g.slug}`}>{g.short}</Link></h3><p>{g.description}</p><p className="b-quiet">{readable(g.updated ?? g.date)}</p></li>)}</ul>;

export default function Page() {
  return (
    <Shell graph={[trail(steps)]}>
      <Opening steps={steps} title="Guides before you spend money" lead="What to ask, what things cost and why. Written for people who run a business and do not write code." />
      <section className="b-section b-wrap p-split" aria-labelledby="s-1"><h2 id="s-1">For business owners</h2><List all={guides.filter((g) => g.client)} /></section>
      <section className="b-section b-wrap p-split" aria-labelledby="s-2"><div><h2 id="s-2">How I built things</h2><p>More technical, for curious people and other developers.</p></div><List all={guides.filter((g) => !g.client)} /></section>
    </Shell>
  );
}
