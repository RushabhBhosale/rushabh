import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { findCase } from "@/lib/projects";

const Phone = ({ src, alt, h }: { src: string; alt: string; h: number }) => <Image src={`/work/${src}.webp`} alt={alt} width={640} height={h} sizes="(min-width: 1000px) 20vw, 40vw" />;
const Wide = ({ src, alt, w = 1600, h = 1000 }: { src: string; alt: string; w?: number; h?: number }) => <Image src={`/work/${src}.webp`} alt={alt} width={w} height={h} sizes="(min-width: 1000px) 66vw, 100vw" />;

/** One picture per project, used on the homepage, the project list and the project page */
export const frames: Record<string, ReactNode> = {
  "hr-platform": <div className="b-frame is-hr"><Wide src="hr-attendance" alt="HR platform on the web: a month of attendance for a sample employee" w={1400} h={930} /><Image src="/work/hr-phone.webp" alt="HR platform on a phone: time worked today, projects and tasks" width={780} height={1688} sizes="(min-width: 1000px) 20vw, 38vw" /></div>,
  "rajesh-renewed": <div className="b-frame"><Wide src="rajesh-desktop" alt="Rajesh Renewed homepage" /></div>,
  animesparks: <div className="b-frame is-dark"><p><b>1.3M</b> Google impressions in December 2026, up from 21.9k in January</p><Wide src="animesparks" alt="AnimeSparks homepage" /></div>,
  healthnovo: <div className="b-frame is-phones is-sky"><Phone src="healthnovo-1" alt="Healthnovo video consultation" h={1138} /><Phone src="healthnovo-pay" alt="Healthnovo payment screen" h={1138} /></div>,
  wayfare: <div className="b-frame is-phones is-leaf"><Phone src="wayfare" alt="Wayfare home screen with the next trip" h={1409} /><Phone src="wayfare-trip" alt="Wayfare trip to Bali with days, budget and weather" h={1409} /></div>,
  activex: <div className="b-frame is-phones is-mint"><Phone src="activex-scan" alt="ActiveX body composition reading, with the personal numbers blurred" h={1138} /><Phone src="activex-welcome" alt="ActiveX welcome screen" h={1138} /></div>,
  "expense-tracker": (
    <div className="b-frame is-spend" role="img" aria-label="Drawing with made-up amounts: a bank message on the left becomes an entry to confirm on the right">
      <div><span>New message</span><p>Rs 520.00 debited from your account at Corner Cafe on 25 Jul.</p></div>
      <div><span>Is this right?</span><strong>₹520</strong><p>Corner Cafe, food</p><em>Confirm</em><i>Edit</i><i>Ignore</i></div>
    </div>
  ),
  "blog-automation": <div className="b-frame is-flow"><Wide src="blog-engine" alt="The blog that the workflow publishes to, with a featured article" w={1343} h={687} /><Wide src="blog-workflow" alt="The n8n workflow, from topic to published post" w={1445} h={305} /></div>,
  clipnote: <div className="b-frame is-night"><Wide src="clipnote-home" alt="ClipNote website: your clipboard, built for developers" /></div>,
  "one-more-episode": <div className="b-frame"><Wide src="episode-home" alt="One More Episode opening screen" /></div>,
  "just-roaming": <div className="b-frame"><Wide src="roaming" alt="Just Roaming: a trek to Brahmatal in the Uttarakhand Himalayas" /></div>,
};

/** Extra pictures for the project pages */
export const more: Record<string, ReactNode> = {
  "hr-platform": <><Wide src="hr-projects" alt="Project list with team lead, hours and budget, using sample data" w={1400} h={598} /><Phone src="hr-leave" alt="Leave request on a phone with the days left" h={1385} /></>,
  "rajesh-renewed": <><Wide src="rajesh-products" alt="Product list with filters for price, category and brand" /><Phone src="rajesh-phone" alt="Rajesh Renewed on a phone" h={1385} /></>,
  animesparks: <><Wide src="animesparks-list" alt="Latest stories on AnimeSparks" /><Phone src="animesparks-mobile" alt="AnimeSparks on a phone" h={1385} /></>,
  healthnovo: <><Phone src="healthnovo-2" alt="Healthnovo health records" h={1138} /><Phone src="healthnovo-3" alt="Healthnovo appointment calendar" h={1138} /><Phone src="healthnovo-rx" alt="Healthnovo prescriptions" h={1138} /></>,
  "one-more-episode": <Wide src="episode-tens" alt="Favourite titles laid out as cards in One More Episode" />,
  clipnote: <Wide src="clipnote-json" alt="ClipNote recognising copied data and offering actions" />,
  "just-roaming": <Phone src="roaming-phone" alt="Just Roaming on a phone, showing Hampi" h={1385} />,
  wayfare: <Phone src="wayfare-trips" alt="Wayfare list of past and upcoming trips" h={1409} />,
};

/** A project with its picture and a link to its page */
export function Case({ slug, level = "h2" }: { slug: string; level?: "h2" | "h3" }) {
  const c = findCase(slug), H = level;
  return (
    <article className="p-case">
      <Link href={`/projects/${slug}`} aria-hidden="true" tabIndex={-1}>{frames[slug]}</Link>
      <H><Link href={`/projects/${slug}`}>{c.name}</Link></H>
      <p>{c.line}.</p>
      <p className="b-quiet">{c.kind}. {c.mine}.</p>
    </article>
  );
}
