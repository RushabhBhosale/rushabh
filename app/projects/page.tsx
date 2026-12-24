import { Case } from "@/components/Frames";
import { Opening } from "@/components/Opening";
import { Shell } from "@/components/Shell";
import { site } from "@/lib/content";
import { cases } from "@/lib/projects";
import { meta, trail } from "@/lib/seo";

const path = "/projects", steps: [string, string][] = [["Projects", path]];
export const metadata = meta({ path, title: "Projects by Rushabh Bhosale: Websites, Apps and Software", description: "Online stores, healthcare and HR apps, a publication with 1.3M monthly Google impressions, automations and more, with a clear note on which parts I built." });

export default function Page() {
  return (
    <Shell graph={[trail(steps), { "@type": "ItemList", itemListElement: cases.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, url: `${site}${path}/${c.slug}` })) }]}>
      <Opening steps={steps} title="Things I have built" lead="Some are my own products and some were made as part of a team. Each page says which, and what I did." />
      <section className="b-section b-wrap" aria-label="All projects"><div className="p-cases is-all">{cases.map((c) => <Case key={c.slug} slug={c.slug} />)}</div></section>
    </Shell>
  );
}
