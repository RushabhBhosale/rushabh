import { projects as home, type Project } from "./content";

/** One entry per project page. Facts come from the project records; nothing here is estimated. */
export type Case = Project & {
  slug: string; line: string; service: string; description: string;
  story: string[];
  parts?: { title: string; items: [string, string][] };
  flow?: { title: string; steps: [string, string][] };
  solved?: { title: string; problem: string; answer: string }[];
  tools: string[];
  code?: string;
  guide?: string;
};

export const cases: Case[] = [
  {
    ...home.hr, slug: "hr-platform", service: "custom-software-development",
    line: "One place for the people side of a company",
    description: "An HR platform for attendance, leave, payroll, projects and reviews, on web and phone. See the modules, the hard parts and what I worked on.",
    story: [
      "Attendance, leave, salaries, projects and performance usually live in five different places. This platform keeps them together, so a leave request, a payslip and a monthly report all come from the same records.",
      "I worked across the web app, the system behind it and the phone app that employees use to check in and ask for leave.",
    ],
    parts: { title: "What it covers", items: [
      ["Employees", "Profiles, joining, documents and archiving."],
      ["Attendance and leave", "Punch in and out, leave requests, approvals and reports."],
      ["Projects", "Assignments, clients, vendors and the hours people spend."],
      ["Finance and payroll", "Salaries, expenses, reimbursements, invoices and TDS."],
      ["Performance", "Goals, evaluations and question banks."],
      ["Visitors", "A reception desk for clients, vendors, guests and deliveries."],
    ] },
    solved: [
      { title: "Who sees what", problem: "Salary and HR details are sensitive, and every role needs a different view of them.", answer: "Permissions by role decide what each person can see and do in every module." },
      { title: "Approvals, not just records", problem: "Leave and attendance move through requests and decisions. They are not simple lists.", answer: "Requests go to the right person, and the result feeds the attendance and leave reports." },
      { title: "Work away from a desk", problem: "People need to check in and apply for leave from wherever they are.", answer: "A Flutter app covers the everyday tasks, on top of the same system as the web app." },
    ],
    tools: ["Next.js", "React", "TypeScript", "Node.js", "MongoDB", "Flutter"],
  },
  {
    ...home.rajesh, slug: "rajesh-renewed", service: "web-development",
    line: "A full online store for refurbished laptops",
    description: "An online store for refurbished laptops with search, Razorpay checkout, order tracking and an admin console. Designed and built by Rushabh Bhosale.",
    story: [
      "Buying a refurbished laptop is a question of trust and of choosing between many similar machines. The store answers both early: quality checks and warranty are on the first screen, and visitors can start from their budget, a category or a brand.",
      "I designed the shop and built everything behind it, including the console where products, stock, orders and invoices are managed.",
    ],
    parts: { title: "What I built", items: [
      ["Storefront", "Deals, price bands, categories and brands on the first page."],
      ["Search and filters", "By price, category, brand and condition, with sorting."],
      ["Product pages", "Photos, configurations, colours, highlights and related products."],
      ["Cart and checkout", "A saved cart, 18% GST, Razorpay or cash on delivery, and email confirmation."],
      ["Orders and returns", "Order history with live status, and return requests once an order ships."],
      ["Admin console", "Charts, products, stock, orders, invoices and payments in one place."],
    ] },
    flow: { title: "From cart to confirmed order", steps: [
      ["Cart", "Saved on the customer's device."],
      ["Checkout", "Details are checked and GST is added."],
      ["Payment", "Razorpay or cash on delivery."],
      ["Verification", "The server confirms that the payment is genuine."],
      ["Order", "The payment is recorded and an email is sent."],
    ] },
    tools: ["Next.js", "TypeScript", "MongoDB", "Razorpay", "Tailwind CSS", "Zustand", "Zod"],
    code: "https://github.com/RushabhBhosale/rajesh-ecom",
  },
  {
    ...home.animesparks, slug: "animesparks", service: "seo-and-performance",
    line: "From 21.9k to 1.3M monthly impressions in a year",
    description: "How AnimeSparks, my own anime publication, grew from 21.9k to 1.3M monthly Google impressions in 2026, with the search data, the work and what still needs fixing.",
    story: [
      "AnimeSparks is my own publication: reviews, explainers and tools for readers. I write for it, design it and build it, which makes it the place where I test search ideas before I suggest them to anyone else.",
      "Growth was slow for most of the year. I kept fixing what Google Search Console showed me, one page at a time, and most of the climb came after late August.",
    ],
    solved: [
      { title: "Moving without losing Google", problem: "The site outgrew the free limits of the services it started on.", answer: "I moved the articles, the images and the hosting, then checked every old address against the new site so nothing changed for readers or for Google." },
      { title: "Fast pages on a small budget", problem: "A few pages did too much work on each visit and went over the hosting limit.", answer: "Those pages are now prepared in advance and served as plain files, which is faster and costs less." },
      { title: "Still to improve", problem: "Many pages appear on Google's first page, but too few people click on them.", answer: "I am rewriting titles and descriptions, and making thin pages stronger before adding new ones." },
    ],
    tools: ["Astro", "Cloudflare Workers", "MongoDB", "Cloudflare R2", "TypeScript"],
    code: "https://github.com/RushabhBhosale/animesparks-v2",
  },
  {
    ...home.healthnovo, slug: "healthnovo", service: "mobile-app-development",
    line: "Doctors and patients, face to face on a phone",
    description: "A React Native healthcare app with video consultations, Razorpay payments and notifications on Android and iPhone. See the work on Healthnovo.",
    story: [
      "Healthnovo connects patients with doctors through video consultations, with payments, records and reminders around each visit.",
      "It was already in use when I joined the work. Alongside new features, I upgraded old parts of the app so it kept working on current phones.",
    ],
    solved: [
      { title: "Bringing an older app up to date", problem: "Old dependencies made the app harder to maintain and to run on newer phones.", answer: "I moved and upgraded them in both the Android and the iPhone versions." },
      { title: "Video inside the app", problem: "A patient and a doctor need to meet without switching to another app.", answer: "I worked on the consultation screen, which uses the Agora video service." },
      { title: "Payments and reminders", problem: "Paying for a visit and remembering it both have to work every time.", answer: "Razorpay handles the payments and Firebase delivers the notifications." },
    ],
    tools: ["React Native", "JavaScript", "Firebase", "Agora", "Razorpay"],
  },
  {
    ...home.wayfare, slug: "wayfare", service: "mobile-app-development",
    line: "Somewhere new, planned day by day",
    description: "A travel planning app that writes a day-by-day plan with AI and keeps places, budget and weather for each trip together. Designed and built by Rushabh Bhosale.",
    story: [
      "Planning a trip usually means a dozen open tabs. Wayfare lets you look for a place by season or mood, ask for a day-by-day plan, and keep everything about that trip on one screen.",
      "The plan is only a starting point. You can save places, set a budget, check the forecast and see every stop on a map.",
    ],
    parts: { title: "What is in the app", items: [
      ["Discover", "Destinations by season and mood, with what is good to visit now."],
      ["Plan", "A day-by-day itinerary from AI that you can build on."],
      ["Trip page", "Days, saved places, budget and weather together."],
      ["Map", "Every planned stop in one view."],
    ] },
    tools: ["React Native", "Expo", "NativeWind", "TanStack Query", "Clerk", "React Native Maps"],
    code: "https://github.com/RushabhBhosale/travel-app",
  },
  {
    ...home.activex, slug: "activex", service: "mobile-app-development",
    line: "From a smart scale to a health report",
    description: "An app that reads Bluetooth body composition scales and turns each measurement into a health report. See how one app talks to devices on Android and iPhone.",
    story: [
      "Someone steps on a scale, and a few seconds later the app shows body fat, muscle, water and more, explained in a report they can save as a PDF or take to a clinic.",
      "The scales come with separate software for Android and for iPhone. My part was joining both to a single app, so the rest of the product did not need to care which phone it was on.",
    ],
    flow: { title: "What happens during a reading", steps: [
      ["Find", "The app looks for a scale nearby."],
      ["Connect", "It holds the Bluetooth connection open."],
      ["Measure", "The person steps on and the reading comes through."],
      ["Work out", "Raw numbers become body fat, muscle, BMI and water."],
      ["Report", "A clear page that can be exported as a PDF."],
    ] },
    solved: [
      { title: "Two sets of device software, one app", problem: "The scales use different software on Android and on iPhone, while the app is shared.", answer: "I wrote small native connectors in Kotlin, Java and Swift that give the app one simple way to talk to both." },
      { title: "Newer Android phones", problem: "Recent Android devices handle memory differently, and native code has to support it.", answer: "I updated the Android build so the app keeps working on them." },
    ],
    tools: ["Ionic", "Angular", "TypeScript", "Capacitor", "Kotlin", "Java", "Swift"],
  },
  {
    slug: "expense-tracker", service: "automation", name: "Expense Tracker", kind: "Android app", mine: "Independent project",
    line: "Bank messages that turn into a ledger",
    text: "An Android app that reads bank alerts, prepares each transaction and waits for you to confirm it. I designed and built the app and the system behind it.",
    description: "An Android app that turns bank SMS alerts into transactions you confirm, with private numbers hidden before any AI step. Designed and built by Rushabh Bhosale.",
    story: [
      "Most expense apps fail because people forget to type things in. This one reads the bank alert that already arrives on the phone and prepares the entry.",
      "Nothing is saved on its own. Every transaction waits for a yes, an edit or a no, because a wrong number in your accounts is worse than one extra tap.",
    ],
    flow: { title: "From message to ledger", steps: [
      ["Message", "A bank alert arrives on the phone."],
      ["Read", "Plain rules look for the amount, the shop and the direction."],
      ["Second look", "AI helps only when the rules are unsure, with private numbers hidden."],
      ["Your decision", "Confirm, edit or ignore."],
      ["Ledger", "Saved on the phone first, then synced."],
    ] },
    solved: [
      { title: "Every bank writes differently", problem: "The amount, shop and status appear in a different order in each bank's messages.", answer: "Several patterns are tried in turn, and each result gets a score for how certain it is." },
      { title: "Offers that look like payments", problem: "Cashback messages contain amounts too.", answer: "Promotions, one-time passwords and failed payments are thrown out before anything else happens." },
    ],
    tools: ["React Native", "Kotlin", "Next.js", "MongoDB"],
    code: "https://github.com/RushabhBhosale/memory", guide: "expense-tracker-sms-automation",
  },
  {
    slug: "blog-automation", service: "automation", name: "Blog automation", kind: "n8n workflow", mine: "Independent project",
    line: "Type a topic, get a finished draft",
    text: "A workflow that researches a topic, suggests titles, waits for my choice and prepares the article with its image. I designed and built it.",
    description: "An n8n workflow that researches a topic, suggests titles by email, waits for a choice and prepares the article. See the steps and what stays with a person.",
    story: [
      "Writing is the good part of running a blog. Looking up keywords, formatting and resizing pictures is not. I built this workflow to take over the second list.",
      "It stops once on purpose. The titles arrive by email, and nothing continues until I pick one or ask for new ones.",
    ],
    flow: { title: "What the workflow does", steps: [
      ["Topic", "I type an idea."],
      ["Research", "It collects what people search for around it."],
      ["Titles", "Five options arrive by email. I choose or ask again."],
      ["Draft", "About 800 words, formatted, with an image."],
      ["Publish", "The post goes to the site."],
    ] },
    tools: ["n8n", "OpenRouter", "Markdown", "Next.js"],
    code: "https://github.com/RushabhBhosale/ecommerce", guide: "automated-blog-n8n-ai",
  },
  {
    slug: "clipnote", service: "custom-software-development", name: "ClipNote", kind: "Desktop app", mine: "Independent project",
    line: "A clipboard that remembers and understands",
    text: "A small app for Mac and Windows that keeps what you copy, makes it searchable and tidies it up. I designed and built it.",
    description: "A clipboard manager for Mac and Windows that keeps a private, searchable history and formats what you copy. Designed and built by Rushabh Bhosale.",
    story: [
      "Everyone copies something, copies something else, and loses the first one. ClipNote keeps the whole history, searchable, on your own computer.",
      "It also recognises what you copied. Code and data can be formatted or decoded in one step, without pasting private information into a random website.",
    ],
    parts: { title: "What it does", items: [
      ["Keeps history", "Everything you copy, searchable later."],
      ["Recognises", "It knows a web address from a block of data."],
      ["Tidies", "Formats, decodes and converts in one step."],
      ["Stays private", "The history is stored on your computer."],
    ] },
    tools: ["Desktop app", "Local storage", "Search"],
    link: { href: "https://clipnote-rb.vercel.app/", label: "Visit ClipNote" }, code: "https://github.com/RushabhBhosale/clipnote",
  },
  {
    slug: "one-more-episode", service: "web-development", name: "One More Episode", kind: "Interactive website", mine: "Independent project",
    line: "Everything I have watched, as one long film",
    text: "A personal viewing journal of 400 titles that plays like a film as you scroll. I designed and built it.",
    description: "An interactive viewing journal of 400 titles that plays like a film as you scroll. Designed and built by Rushabh Bhosale.",
    story: [
      "I keep track of what I watch, and I wanted the list to feel like the thing it describes. The site opens on a full-screen trailer, lays out my favourites as cards, and flies through every show I rated nine or above.",
      "It ends somewhere useful: a collection you can search, with my ratings and favourite lines.",
    ],
    tools: ["Next.js", "React", "TypeScript", "GSAP", "WebGL", "TMDB"],
    link: { href: "https://movi6s.vercel.app/", label: "Watch it" }, code: "https://github.com/RushabhBhosale/spectrum",
  },
  {
    slug: "just-roaming", service: "web-development", name: "Just Roaming", kind: "Photo archive", mine: "Independent project",
    line: "Six journeys across India, told in pictures",
    text: "A travel archive where each trip opens as its own short film of photographs. I designed and built it.",
    description: "A travel photo archive of six journeys across India, where each trip opens as its own film. Designed and built by Rushabh Bhosale.",
    story: [
      "Travel photos usually disappear into a phone. This site spreads them over a wall you can drag through, sorted by trip.",
      "Each journey then opens on its own, with a full-screen title, the trip in a few lines and a gallery that moves sideways as you scroll.",
    ],
    tools: ["Next.js", "Framer Motion", "Lenis", "Tailwind CSS"],
    link: { href: "https://trip-new.vercel.app/", label: "See the journeys" },
  },
];

export const findCase = (slug: string) => cases.find((c) => c.slug === slug)!;

/** Weekly Google impressions for AnimeSparks, from Search Console. Weeks start 1 January 2026; the last one starts 29 October. */
export const weekly = [5885, 4096, 4107, 5510, 5856, 7526, 6020, 6902, 5040, 5191, 5068, 4487, 6020, 8790, 8721, 9569, 12978, 12830, 13792, 9938, 8788, 9179, 13397, 14539, 16303, 14213, 15915, 15172, 11457, 15026, 14842, 15482, 14475, 28639, 42057, 69608, 72085, 81878, 135788, 226123, 167054, 171266, 191952, 206750];
