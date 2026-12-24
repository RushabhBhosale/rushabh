import Image from "next/image";
import Link from "next/link";
import { Opening } from "@/components/Opening";
import { Rows, Shell } from "@/components/Shell";
import { site } from "@/lib/content";
import { me, meta, trail } from "@/lib/seo";

const path = "/about", steps: [string, string][] = [["About", path]];
export const metadata = meta({ path, title: "About Rushabh Bhosale, Freelance Developer in Navi Mumbai", description: "Rushabh Bhosale is an independent software developer in Navi Mumbai who designs and builds websites, apps and business software, and runs a few products of his own." });

export default function Page() {
  return (
    <Shell graph={[{ "@type": "ProfilePage", "@id": `${site}${path}#page`, url: site + path, mainEntity: me }, trail(steps)]}>
      <Opening steps={steps} title="Hello, I am Rushabh" lead="I am a freelance software developer in Navi Mumbai. I design and build websites, apps and business software, and I stay with a project from the first call to the day it goes live." link={<Link className="b-btn" href="/projects">See what I have built</Link>}>
        <div className="p-me"><Image src="/me.webp" alt="Rushabh Bhosale, smiling, outdoors by a railing with trees behind" width={1200} height={1200} sizes="(min-width: 1000px) 40vw, 90vw" loading="eager" fetchPriority="high" /></div>
      </Opening>
      <section className="b-section b-wrap p-split" aria-labelledby="s-1"><h2 id="s-1">How I like to work</h2><Rows items={[
        ["In plain words", "You should understand what you are paying for. If I cannot explain a choice simply, I have not thought about it enough."],
        ["In small steps", "You open the real thing on your phone while it is being built, and correct me early, when changes are still cheap."],
        ["With you in charge", "Software should prepare the work and leave the decision to a person. I build my own tools this way too."],
        ["As one person", "I design it, build it and answer your messages. Nothing gets lost between a sales team and a developer."],
      ]} /></section>
      <section className="b-section b-how" aria-labelledby="s-2"><div className="b-wrap p-split">
        <div><h2 id="s-2">I use my own advice</h2><p>I run and keep improving products of my own. They are where I try things before I suggest them to a client.</p></div>
        <ul className="p-rows">
          <li><h3><Link href="/projects/animesparks">AnimeSparks</Link></h3><p>My anime publication. It taught me most of what I know about search, speed and writing for readers.</p></li>
          <li><h3><Link href="/projects/expense-tracker">Expense Tracker</Link></h3><p>It reads my bank messages and prepares my accounts, then waits for me to confirm.</p></li>
          <li><h3><Link href="/projects/one-more-episode">One More Episode</Link></h3><p>A viewing journal that plays like a film. This one is just for the joy of making it.</p></li>
        </ul>
      </div></section>
      <section className="b-section b-wrap p-split" aria-labelledby="s-3"><h2 id="s-3">The short version</h2><dl className="p-facts">
        <div><dt>Based in</dt><dd>Navi Mumbai, India</dd></div>
        <div><dt>Works with</dt><dd>Founders and growing businesses, in India and worldwide</dd></div>
        <div><dt>Speaks</dt><dd>English, Hindi and Marathi</dd></div>
        <div><dt>Websites and web apps</dt><dd>Next.js, React, TypeScript, Angular</dd></div>
        <div><dt>Mobile apps</dt><dd>React Native, Flutter, Ionic, Kotlin, Java, Swift</dd></div>
        <div><dt>Behind the scenes</dt><dd>Node.js, MongoDB, REST APIs, n8n</dd></div>
      </dl></section>
    </Shell>
  );
}
