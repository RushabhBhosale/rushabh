import Link from "next/link";
import { Opening } from "@/components/Opening";
import { Prices } from "@/components/Prices";
import { Faq, Rows, Shell, Steps } from "@/components/Shell";
import { contact, costs, prices, questions, steps as stages } from "@/lib/content";
import { faqPage, meta, trail } from "@/lib/seo";

const path = "/hire", steps: [string, string][] = [["How I work", path]];
export const metadata = meta({ path, title: "Hire a Freelance Software Developer in Navi Mumbai & Mumbai", description: "How working with me goes: written scope and price first, payments in stages, a private link to watch progress, and full ownership of the code. In person or online." });
const faq = [questions[2], questions[3], questions[4], questions[7], questions[6]];

export default function Page() {
  return (
    <Shell graph={[trail(steps), faqPage(path, faq)]}>
      <Opening steps={steps} title="Hire a freelance software developer in Navi Mumbai" lead="You work with me directly, from the first conversation to launch. Everything important is agreed in writing before you pay for anything." link={<Link className="b-btn" href="/contact">Discuss your project</Link>} />
      <section className="b-section b-wrap p-split" aria-labelledby="s-1"><h2 id="s-1">Three ways to start</h2><Rows items={[
        ["Build something new", "A website, app or system from the beginning. We agree on the first version, and I design and build it in stages."],
        ["Improve what you have", "I review your site or app, tell you what is worth keeping, and give you a list of fixes in order of importance."],
        ["Look after it", "Fixes, small changes and new features after launch, for something I built or something you already run."],
      ]} /></section>
      <section className="b-section b-how" aria-labelledby="s-2"><div className="b-wrap"><div className="b-title"><h2 id="s-2">How a project goes</h2><p>Five steps, and you see the work at each one.</p></div><Steps items={stages.map((s) => [s.name, s.text])} /></div></section>
      <section className="b-section b-wrap p-split" id="price" aria-labelledby="s-3">
        <div><h2 id="s-3">Price and payments</h2><p>You get one written quote with the scope, the price, the dates and the payment stages. Payments are split to match progress you can see, by UPI or bank transfer.</p></div>
        <Prices list={prices} linked />
        <div className="is-next"><h2 id="s-6">What moves the price</h2><p>The starting prices are for a small, simple version. Your quote says exactly what yours includes. Domain, hosting, store fees and other paid services are separate.</p><p>Business software, automation and SEO vary too much for a fair starting figure, so I quote them after we talk.</p></div>
        <Rows items={costs.map((c) => [c.name, c.text])} />
      </section>
      <section className="b-section b-wrap" aria-labelledby="s-4">
        <div className="b-title"><h2 id="s-4">Freelancer, agency or employee?</h2><p>I am not the right choice for every project. This is how I would decide.</p></div>
        <div className="p-table" tabIndex={0} role="region" aria-label="Comparison table"><table>
          <thead><tr><td /><th scope="col">A freelancer like me</th><th scope="col">An agency</th><th scope="col">An employee</th></tr></thead>
          <tbody>
            <tr><th scope="row">Good for</th><td>A website, store, app or first version of a product</td><td>Large projects with many things happening at once</td><td>Work that continues all year</td></tr>
            <tr><th scope="row">Who you talk to</th><td>The person who builds it</td><td>Usually an account or project manager</td><td>Your own staff</td></tr>
            <tr><th scope="row">What you pay for</th><td>The agreed project</td><td>The project, plus a bigger team and its process</td><td>A salary, whether work is busy or quiet</td></tr>
            <tr><th scope="row">The limit</th><td>One person can only do so much at a time</td><td>Changes can take longer to reach the developer</td><td>Hiring and managing takes your time</td></tr>
          </tbody>
        </table></div>
      </section>
      <section className="b-section b-how" aria-labelledby="s-5"><div className="b-wrap p-split">
        <div><h2 id="s-5">Where I work</h2><p>I am based in Navi Mumbai. If you would like to meet, <a href={contact.whatsapp} target="_blank" rel="noopener">send me a message</a> and we will agree on a time and place.</p></div>
        <Rows items={[["Navi Mumbai", "My home base, and the easiest place to meet in person."], ["Mumbai and Thane", "I meet clients here too. A video call works just as well when the traffic does not."], ["The rest of India, and abroad", "We work by call, written updates and a private link that shows the real product. I speak English, Hindi and Marathi."]]} />
      </div></section>
      <Faq list={faq} title="Before you hire me" />
    </Shell>
  );
}
