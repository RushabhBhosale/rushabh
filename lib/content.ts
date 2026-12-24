export const site = "https://www.rushabhbuilds.dev";

/** The main pages, in menu order */
export const links: [string, string][] = [["/services", "Services"], ["/projects", "Projects"], ["/hire", "How I work"], ["/about", "About"], ["/blogs", "Guides"]];

export const contact = {
  phone: "+91 91379 96317",
  phoneHref: "tel:+919137996317",
  email: "bhosalerushabh0@gmail.com",
  whatsapp: "https://wa.me/919137996317?text=" + encodeURIComponent("Hi Rushabh, I saw your website and want to discuss a project."),
  github: "https://github.com/RushabhBhosale",
  linkedin: "https://www.linkedin.com/in/rushabh-bhosale-software-developer/",
};

export const intro = "I design and build websites, mobile apps and business software for founders and growing businesses, in India and worldwide.";

export const services = [
  { slug: "web-development", short: "Business sites and online stores", name: "Websites", what: "Business sites, landing pages and online stores that load fast and are easy to find.", who: "For local businesses, consultants and shops" },
  { slug: "mobile-app-development", short: "Android and iPhone together", name: "Mobile apps", what: "Android and iPhone apps from one codebase, with native code when a device needs it.", who: "For startups, healthcare and device companies" },
  { slug: "custom-software-development", short: "CRMs, dashboards and admin panels", name: "Business software", what: "CRMs, dashboards and admin panels that replace spreadsheets and scattered chats.", who: "For teams with their own way of working" },
  { slug: "full-stack-development", short: "Logins, payments and a database", name: "Web applications", what: "Complete online products with logins, payments and a database behind them.", who: "For founders and product teams" },
  { slug: "seo-and-performance", short: "Fast pages that Google can read", name: "SEO and speed", what: "Faster pages, clear structure, and redesigns that keep the search traffic you have.", who: "For websites that are slow or hard to find" },
  { slug: "automation", short: "Repeat work, done for you", name: "Automation", what: "Workflows that move data, send updates and prepare drafts, with a person in charge.", who: "For teams repeating the same task every week" },
];

export const benefits = [
  { title: "You talk to the person who builds it", text: "There is no account manager in between. Your questions come straight to me." },
  { title: "You know the price before work starts", text: "You get the scope, the price and the payment stages in writing first." },
  { title: "You can watch it being built", text: "A private link shows the real product as it grows, on your own phone." },
  { title: "People can find it", text: "Search, speed and page structure are planned from the start, not added at the end." },
  { title: "It belongs to you", text: "The code and the accounts are handed over to you at the end of the project." },
];

export type Project = { name: string; kind: string; mine: string; text: string; result?: string; link?: { href: string; label: string } };
export const projects: Record<"hr" | "rajesh" | "activex" | "animesparks" | "healthnovo" | "wayfare", Project> = {
  hr: {
    name: "HR platform", kind: "Business software for web and phone", mine: "Professional work, as part of a team",
    text: "One place for attendance, leave, payroll, projects and reviews. I worked on the web app, the phone app and the system behind both. These screens use sample data.",
    link: { href: "https://hrms.peractoinfotech.com/", label: "Visit the HR platform" },
  },
  rajesh: {
    name: "Rajesh Renewed", kind: "Online store", mine: "Independent project",
    text: "An online store for certified refurbished laptops. I designed and built the shop, Razorpay checkout, order tracking and the admin console behind it.",
    link: { href: "https://rajesh-ecom.vercel.app/", label: "Open the store" },
  },
  activex: {
    name: "ActiveX", kind: "Health app", mine: "Professional work, as part of a team",
    text: "An app that connects to Bluetooth body composition devices and turns each reading into a health report. I wrote the native Android and iOS parts that talk to the devices.",
    link: { href: "https://play.google.com/store/apps/details?id=com.iosx.activex", label: "See it on Google Play" },
  },
  animesparks: {
    name: "AnimeSparks", kind: "Publishing website", mine: "My own product",
    text: "An anime publication I run and keep improving, using real search data to decide what to fix next.",
    result: "Monthly Google impressions grew from 21.9k in January to 1.3M in December 2026.",
    link: { href: "https://www.animesparks.blog/", label: "Visit AnimeSparks" },
  },
  healthnovo: {
    name: "Healthnovo", kind: "Healthcare app", mine: "Professional work, as part of a team",
    text: "An app that connects patients and doctors. I worked on video consultations, payments and notifications for Android and iOS.",
    link: { href: "https://healthnovoindia.com/", label: "Visit Healthnovo" },
  },
  wayfare: {
    name: "Wayfare", kind: "Travel planning app", mine: "Independent project",
    text: "Find a destination, get a day-by-day plan from AI, and keep the places, budget and weather for each trip together. I designed and built it.",
  },
};

export const steps = [
  { name: "Talk", text: "A short call or chat about what you need and who will use it." },
  { name: "Written quote", text: "What I will build, what it costs, the payment stages and the dates." },
  { name: "Design", text: "You see the pages and screens, and comment before I write the code." },
  { name: "Build", text: "I work in small steps on a private link that you can open any time." },
  { name: "Launch", text: "I test it on real phones and browsers, put it live and hand it over." },
];

/** Starting prices, approved for publishing on 24 December 2026. Change a figure here and every page follows. */
export type Price = { name: string; service: string; from: number; includes: string };
export const prices: Price[] = [
  { name: "Business website", service: "web-development", from: 6999, includes: "Up to five pages, a contact form, a WhatsApp button, a map and the search setup, with Google Search Console and Analytics connected." },
  { name: "Online store", service: "web-development", from: 20000, includes: "Product catalogue, search, cart, Razorpay checkout, order emails and an admin screen for products and orders." },
  { name: "Web application", service: "full-stack-development", from: 30000, includes: "A written plan, the screens, the system and database behind them, logins, and putting it live." },
  { name: "Mobile app", service: "mobile-app-development", from: 40000, includes: "One app for Android and iPhone, connected to your system, with notifications and help with the store submission." },
];
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export const costs = [
  { name: "Number of different screens", text: "Ten pages that share two layouts cost less than five that are all unique." },
  { name: "Types of user", text: "Customers, staff and owners each need their own screens and permissions." },
  { name: "Connections", text: "Payments, maps, devices and other systems add building and testing." },
  { name: "Content", text: "Writing, photography and moving old data all take real time." },
];

/** Used by the questions section and by the chatbot */
export const questions = [
  { q: "What can you build for me?", a: "Websites, online stores, Android and iPhone apps, business software such as CRMs and dashboards, and automations that save your team repeated work.", home: true },
  { q: "How much will my project cost?", a: "It depends on the number of different screens, the types of user and the systems it connects to. Tell me what you need and you get a written price before any work starts.", home: true },
  { q: "How long will it take?", a: "That depends on the size of the project. Your written quote gives a date for each stage, and says what I need from you to keep to it.", home: true },
  { q: "How do payments work?", a: "Payments are split into stages that match visible progress. You can pay by UPI or bank transfer." },
  { q: "Who owns the code?", a: "You do. The code and the accounts are handed over to you at the end of the project.", home: true },
  { q: "Can you improve my existing website or app?", a: "Yes. I start by reviewing what you have, then tell you what is worth keeping, what to fix first and what it would cost.", home: true },
  { q: "Do you work with clients outside India?", a: "Yes, I work with clients worldwide by call, private preview link and written updates. I speak English, Hindi and Marathi.", home: true },
  { q: "Can we meet in person?", a: "Yes, in Navi Mumbai, Mumbai or Thane. Send me a message on WhatsApp and we can fix a time." },
  { q: "Are you an agency?", a: "No. I am one independent developer, so the person you talk to is the person who does the work." },
];
