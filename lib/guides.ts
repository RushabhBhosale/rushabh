import { readFileSync } from "node:fs";
import { join } from "node:path";

export type Guide = { slug: string; title: string; short: string; description: string; date: string; updated?: string; client: boolean; service?: string };

/** The old addresses are kept, so links and search results to these articles still work. The text lives in content/guides. */
export const guides: Guide[] = [
  { slug: "website-cost-in-india", title: "What decides the cost of a website in India", short: "What decides the cost of a website in India", client: true, service: "web-development", date: "2026-11-22", updated: "2026-12-24", description: "What makes one website cost more than another, which costs are separate, and how to compare two quotes fairly. Written by a freelance developer in Navi Mumbai." },
  { slug: "mobile-app-cost-in-india", title: "What decides the cost of a mobile app in India", short: "What decides the cost of a mobile app in India", client: true, service: "mobile-app-development", date: "2026-11-22", updated: "2026-12-24", description: "Why one app costs far more than another, how one codebase for Android and iPhone lowers the price, and which costs come after launch." },
  { slug: "hire-freelance-developer-navi-mumbai", title: "Hiring a freelance developer in Navi Mumbai: 12 questions", short: "12 questions to ask before you hire a freelance developer", client: true, date: "2026-11-22", updated: "2026-12-24", description: "Twelve questions to ask a freelance web or app developer in Navi Mumbai or Mumbai before you pay, what good answers sound like, and the warning signs." },
  { slug: "expense-tracker-sms-automation", title: "How I built an expense tracker that reads bank SMS", short: "How I built an expense tracker that reads bank SMS", client: false, service: "automation", date: "2026-07-25", description: "How an Android app turns bank messages into transactions: reading the SMS, rules first, AI second, and a person confirming every entry." },
  { slug: "nativewind-not-working", title: "NativeWind not working in React Native: the fix for me", short: "NativeWind styles not applying: the fix that worked for me", client: false, date: "2025-08-06", description: "My NativeWind classes stopped working after I added React Navigation. Moving everything into an app folder and updating the Tailwind config fixed it." },
  { slug: "movie-watchlist-app", title: "How I built my own movie watchlist app", short: "How I built my own movie watchlist app", client: false, date: "2025-07-31", description: "Why I built a movie and series watchlist with Next.js and MongoDB, how the lists, recommendations and imports work, and what I use it for." },
  { slug: "automated-blog-n8n-ai", title: "How I automated my blog with n8n and AI", short: "How I automated my blog with n8n and AI", client: false, service: "automation", date: "2025-07-31", description: "The n8n workflow behind my automated blog: keyword ideas, titles I approve by email, images and a finished draft in about ten minutes." },
];

export const guideText = (slug: string) => readFileSync(join(process.cwd(), "content/guides", `${slug}.md`), "utf8");
export const readable = (date: string) => new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
