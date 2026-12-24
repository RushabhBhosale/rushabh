import { ContactForm } from "@/components/ContactForm";
import { Faq, Shell, Steps, Trail } from "@/components/Shell";
import { contact, questions, site } from "@/lib/content";
import { faqPage, me, meta, trail } from "@/lib/seo";

const path = "/contact", steps: [string, string][] = [["Contact", path]];
export const metadata = meta({ path, title: "Contact Rushabh Bhosale, Freelance Software Developer", description: "Send a WhatsApp message, call, email or fill in a short form to discuss your website, app or software project. Meetings in Navi Mumbai, Mumbai and Thane, or online." });
const faq = [questions[1], questions[7], questions[6]];

export default function Page() {
  return (
    <Shell write={false} graph={[{ "@type": "ContactPage", "@id": `${site}${path}#page`, url: site + path, mainEntity: me }, trail(steps), faqPage(path, faq)]}>
      <div className="p-open is-contact"><div className="b-wrap">
        <div>
          <Trail steps={steps} />
          <h1>Tell me about your project</h1>
          <p className="b-lead">A rough idea is enough. You do not need a document or the right technical words.</p>
          <ul className="p-ways">
            <li><span>Call</span><a href={contact.phoneHref}>{contact.phone}</a></li>
            <li><span>Email</span><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
            <li><span>Meet</span>Navi Mumbai, Mumbai or Thane</li>
          </ul>
        </div>
        <ContactForm />
      </div></div>
      <section className="b-section b-wrap" aria-labelledby="s-1"><div className="b-title"><h2 id="s-1">What happens next</h2><p>Writing to me costs nothing and commits you to nothing.</p></div><Steps items={[["I read it", "I reply with questions about what you need and who will use it."], ["We talk", "A short call or chat, or a meeting if you are nearby."], ["You get it in writing", "What I will build, what it costs, the payment stages and the dates. Then you decide."]]} /></section>
      <Faq list={faq} />
    </Shell>
  );
}
