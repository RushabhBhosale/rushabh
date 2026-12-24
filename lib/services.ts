/** The six service pages. Everything here is about how I work or what a project on this site already shows. */
export type ServicePage = {
  slug: string; need: string; name: string; title: string; description: string; h1: string; lead: string;
  make: { title: string; items: [string, string][] };
  special: { title: string; text: string; steps?: boolean; items?: [string, string][]; chart?: boolean };
  proof: string[]; cost: [string, string][]; faq: { q: string; a: string }[]; guide?: string;
};

export const servicePages: ServicePage[] = [
  {
    slug: "web-development", need: "Website", name: "Websites",
    title: "Freelance Website Developer in Navi Mumbai and Mumbai",
    description: "Business websites, landing pages and online stores, by a freelance developer in Navi Mumbai. You approve the design first and own everything at the end.",
    h1: "Websites people can find, trust and use",
    lead: "I design and build business websites, landing pages and online stores. You see the design before it is built, and the finished site belongs to you.",
    make: { title: "Which one do you need?", items: [
      ["A business website", "A few clear pages that say what you do, who it is for and how to reach you. Right for clinics, consultants, local businesses and small companies."],
      ["A landing page", "One page with one job, such as a new service, an event or an ad campaign. Everything on it leads to a single button."],
      ["An online store", "Products, search, cart, Razorpay checkout, order emails and an admin screen where you manage stock and orders."],
      ["A redesign", "A new site in place of an old one. Pages that already bring visitors are kept or redirected, so that work is not lost."],
    ] },
    special: { title: "What I plan from the first day", text: "These are hard to add later, so they go in at the start.", items: [
      ["It works on a phone first", "Most people will open it on a small screen, often on a slow connection."],
      ["Google can read it", "Clear page titles, descriptions, a sitemap and structured data on every page that matters."],
      ["It is easy to contact you", "WhatsApp, a call button and a short form, close to where people make up their mind."],
      ["You can change what changes", "If prices, products or articles change often, you get a simple screen to edit them."],
    ] },
    proof: ["rajesh-renewed", "just-roaming"],
    cost: [["Different layouts", "Ten pages that share two layouts cost less than five that are all unique."], ["Features", "Payments, bookings, search and logins each add work."], ["Content", "Writing, photos and product details take time, whoever prepares them."], ["Connections", "Payment, delivery, WhatsApp and other systems need setup and testing."]],
    faq: [
      { q: "Will my website come first on Google?", a: "Nobody can honestly promise that. I build the site so Google can read it, it loads quickly and each page answers a real question. Your ranking also depends on your competition, your content and time." },
      { q: "Who pays for the domain and hosting?", a: "You do, directly to the provider, so both stay in your name. I help you choose and set them up. They are separate from my price." },
      { q: "Can you work from a design I already have?", a: "Yes. Send me the design and I will quote for building it. If something will not work well on a phone, I tell you before I start." },
    ],
    guide: "website-cost-in-india",
  },
  {
    slug: "mobile-app-development", need: "Mobile app", name: "Mobile apps",
    title: "Freelance Mobile App Developer in Mumbai for Android and iPhone",
    description: "Android and iPhone apps from one codebase, by a freelance developer in Navi Mumbai. Payments, video calls, notifications and Bluetooth devices when you need them.",
    h1: "Android and iPhone apps, from one codebase",
    lead: "I build apps for customers, patients and teams. One shared codebase covers both phones, and I write native code when a device or feature needs it.",
    make: { title: "Apps I can build", items: [
      ["An app for your customers", "Accounts, orders, bookings, payments and notifications, in an app that feels at home on each phone."],
      ["An app for your team", "Attendance, leave, tasks and approvals for people who do not work at a desk."],
      ["An app that talks to a device", "Bluetooth scales, sensors and other hardware, using the maker's own Android and iPhone tools."],
      ["An update to an app you have", "Old dependencies upgraded, new phones supported and features added, without starting again."],
    ] },
    special: { title: "One codebase or two?", text: "This choice affects your budget more than almost any other.", items: [
      ["One shared codebase", "React Native, Flutter or Ionic. Features are written once and reach both phones together. This suits most business apps."],
      ["Shared, with native parts", "The same shared app, plus Kotlin, Java or Swift for the one thing that needs it. I did this to connect ActiveX to Bluetooth devices."],
      ["Two separate apps", "Everything is written twice. It makes sense for heavy games or apps built around one phone's special features, and I will say so if that is you."],
    ] },
    proof: ["healthnovo", "activex", "wayfare"],
    cost: [["Number of screens", "Each one is designed, built and tested on both kinds of phone."], ["The system behind it", "Accounts, a database and an admin screen are often half the work."], ["Connections", "Payments, maps, video calls and devices each add setup on both platforms."], ["Store release", "Listings, screenshots and review rounds take time after the app is finished."]],
    faq: [
      { q: "Do you put the app on Google Play and the App Store?", a: "Yes, I prepare the builds and help you submit them. The store accounts are opened in your name. Google and Apple charge their own fees for those accounts." },
      { q: "Can you take over an app someone else built?", a: "Yes. I first check that it builds, what is out of date and what is risky to touch. Then you get a list of what to fix first and what it costs." },
      { q: "Do I need an app, or is a website enough?", a: "If people will use it every day, or it needs notifications, the camera or a device, an app makes sense. If they visit now and then, a good website costs less and is easier to find." },
    ],
    guide: "mobile-app-cost-in-india",
  },
  {
    slug: "custom-software-development", need: "Business software", name: "Business software",
    title: "Custom Software and CRM Developer in Navi Mumbai",
    description: "CRMs, admin panels, dashboards and internal tools that replace spreadsheets and scattered chats. Built around how your team works by a freelance software developer.",
    h1: "Software shaped around how your team works",
    lead: "When a business runs on spreadsheets and group chats, things get missed. I build the one place where your records, approvals and reports live.",
    make: { title: "What it can take care of", items: [
      ["Customers and enquiries", "Who asked, who replied, what was quoted and what happens next, in one list instead of ten chats."],
      ["Orders, stock and invoices", "An admin panel that shows what came in, what went out and what is still unpaid."],
      ["People, attendance and leave", "Check-in, leave requests, approvals and payroll details for each member of staff."],
      ["Reports", "The numbers you put together by hand every week, ready whenever you open the page."],
    ] },
    special: { title: "Signs you have outgrown the spreadsheet", text: "If two or three of these sound familiar, it is worth a conversation.", items: [
      ["Nobody is sure which copy is the latest", "The same file has been sent around with five different names."],
      ["One person is the system", "Work slows down on the days they are away."],
      ["Everyone can see everything", "Salaries, prices and customer numbers sit in a file that anyone can open."],
      ["You type the same thing twice", "From a message into a sheet, and from the sheet into an invoice."],
    ] },
    proof: ["hr-platform", "rajesh-renewed"],
    cost: [["Types of user", "Staff, managers and owners each need their own screens and permissions."], ["Rules", "Approvals, exceptions and calculations take longer than simple lists."], ["Old data", "How long it takes to move depends on how tidy it is."], ["Reports", "A few clear numbers are quick. Detailed exports take more work."]],
    faq: [
      { q: "Can we start small?", a: "Yes, and I recommend it. We pick the one job that wastes the most time, build that, and add the next part once your team is using it." },
      { q: "Can different people see different things?", a: "Yes. Each role gets its own permissions, so staff see their own work and only the people you choose see salaries or prices." },
      { q: "Can you bring in our old spreadsheets?", a: "Usually, yes. Send me a sample with private details removed, and I will tell you what can be moved and how much cleaning it needs." },
    ],
  },
  {
    slug: "full-stack-development", need: "Web application", name: "Web applications",
    title: "Freelance Full Stack Developer in India for Web Apps and MVPs",
    description: "Complete web applications with logins, payments and a database, built end to end in Next.js, React and Node.js by one freelance full stack developer in India.",
    h1: "Web applications, from the first screen to the database",
    lead: "For founders and product teams who need the whole thing built: the pages people use, the rules behind them and the admin side you run it from.",
    make: { title: "What I can build with you", items: [
      ["The first version of a product", "Enough to put in front of real users and learn from, without paying for features nobody has asked for."],
      ["Customer accounts and portals", "Sign-up, profiles, history and documents, so customers can help themselves."],
      ["Bookings, orders and payments", "Choosing, paying and getting confirmation, with every payment checked on the server."],
      ["The admin side", "Where you see orders, manage people and fix problems without calling a developer."],
    ] },
    special: { title: "What happens when someone pays", text: "This is how checkout works in Rajesh Renewed, a store I designed and built. The customer sees two of these five steps.", steps: true, items: [
      ["Cart", "It is saved on the customer's device, so nothing is lost if they leave and come back."],
      ["Checkout", "Every detail is checked and 18% GST is added."],
      ["Payment", "The customer pays with Razorpay or chooses cash on delivery."],
      ["Verification", "The server checks that the payment is genuine before it accepts the order."],
      ["Order", "The payment is recorded, an email goes out and the order appears in the admin console."],
    ] },
    proof: ["rajesh-renewed", "expense-tracker"],
    cost: [["Types of user", "Customers, staff and owners each need their own screens."], ["Connections", "Payments, maps and other services add building and testing."], ["Live features", "Chat, tracking and instant updates need more behind the scenes."], ["Certainty", "A clear idea is quicker to build than one we work out along the way."]],
    faq: [
      { q: "What technology do you use?", a: "Mostly Next.js, React and TypeScript for the pages, and Node.js with MongoDB behind them. They are widely used, so another developer can take over if you ever need one." },
      { q: "What should go into the first version?", a: "The shortest path from a new visitor to the thing you want them to do. We write everything down, then move whatever can wait into a second list." },
      { q: "Will I be able to change developers later?", a: "Yes. The code, the database and the accounts are handed over to you at the end, so you are never tied to me." },
    ],
  },
  {
    slug: "seo-and-performance", need: "SEO and speed", name: "SEO and speed",
    title: "SEO and Website Speed Services in Navi Mumbai and India",
    description: "Technical SEO, faster pages and clear answers for Google and AI search, by a developer who grew his own site from 21.9k to 1.3M monthly Google impressions in 2026.",
    h1: "Help for websites that are slow or hard to find",
    lead: "Many websites stay hidden because of how they were built. I find what is in the way, fix it in the code and measure what changes.",
    make: { title: "What I work on", items: [
      ["A technical check", "Which pages Google can reach, which it has skipped, and why. You get a list in order of importance."],
      ["Speed", "Lighter images, less code and pages that respond quickly on an ordinary phone."],
      ["Pages that answer questions", "Clear headings, direct answers and structured data, so search engines and AI tools can quote you correctly."],
      ["Redesigns that keep your traffic", "Every old address is mapped to a new one before the switch, then checked after it."],
    ] },
    special: { title: "I test this on my own website first", text: "AnimeSparks is an anime publication I own. Weekly Google impressions stayed low for months, then climbed from late August 2026.", chart: true },
    proof: ["animesparks"],
    cost: [["Size of the site", "Checking twenty pages is very different from checking two thousand."], ["How it was built", "Some systems are easy to fix. Others need parts rebuilt."], ["Who writes the content", "I can plan the pages. Writing them is extra work for you or for me."], ["One time or monthly", "A single round of fixes, or steady work with a report each month."]],
    faq: [
      { q: "Can you guarantee a first-page ranking?", a: "No, and be careful with anyone who does. I can fix what is holding the site back, improve the pages and show you the real numbers from Google Search Console." },
      { q: "How do I show up in ChatGPT and Google's AI answers?", a: "Mostly by doing the basics well: pages that can be read, clear direct answers and facts others can check. Google says its AI features rely on the same ranking systems as normal search. There is no separate trick." },
      { q: "How long does it take?", a: "Technical fixes can be noticed within weeks. Growth usually takes months. On my own site, most of the climb came after about eight months of steady work." },
    ],
  },
  {
    slug: "automation", need: "Automation", name: "Automation",
    title: "Business Automation and n8n Developer in India",
    description: "Automation for work your team repeats: moving data, sending updates and preparing drafts, with a person giving the final yes. By a freelance developer in India.",
    h1: "Automation for the work you do again and again",
    lead: "If someone on your team copies, pastes or sends the same thing every day, a small workflow can prepare it for them. They only check it and say yes.",
    make: { title: "Good places to start", items: [
      ["Messages to customers", "Order ready, visit tomorrow, plan ending soon. Written from your records and ready to send."],
      ["Moving information", "From a form into your sheet, from your sheet into your system, without typing it again."],
      ["Reading messages and bills", "Picking out the amount, date and name, and flagging anything that looks unclear."],
      ["First drafts", "Research, titles and an outline for articles or reports, ready for a person to finish."],
    ] },
    special: { title: "What should stay with a person", text: "Automation makes mistakes quickly, so I decide these with you before anything is switched on.", items: [
      ["Money", "Payments and refunds are prepared by the workflow and approved by someone you trust."],
      ["Anything it is unsure about", "Unclear cases are put aside for a person. The workflow does not guess."],
      ["Private details", "Personal numbers are hidden before any text goes to an AI service."],
      ["The off switch", "You can pause it yourself and see what it did."],
    ] },
    proof: ["expense-tracker", "blog-automation"],
    cost: [["Number of steps", "A reminder is small. A workflow with many decisions is not."], ["The systems involved", "Some connect easily. Others need custom code."], ["How often it goes wrong", "The more exceptions there are, the more there is to handle and test."], ["Running costs", "Some tools and AI services charge monthly. I list those before you decide."]],
    faq: [
      { q: "Which tools do you use?", a: "n8n when a visual workflow is enough, and custom Node.js code when it is not. If you already pay for a tool that can do the job, I will say so." },
      { q: "Do I need AI for this?", a: "Often not. Plain rules are cheaper, faster and easier to check, so I start there. I add AI only where the information is messy, such as free text or photos of bills." },
      { q: "What do you need from me to start?", a: "Show me the task once, exactly as you do it today, with a few real examples. A short screen recording is perfect." },
    ],
  },
];
