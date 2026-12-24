import type { NextConfig } from "next";

/** Old address on the left, its new home on the right. Articles under /blogs kept their addresses. */
const moved: [string, string][] = [
  ["/home", "/"], ["/portfolio", "/"], ["/switchyard", "/"], ["/pricing", "/hire"], ["/rushabh-bhosale", "/about"], ["/tools/site-inspector", "/projects"],
  ["/hire/admin-panel-crm-developer-india", "/services/custom-software-development"],
  ["/hire/ai-automation-developer-india", "/services/automation"],
  ["/hire/ecommerce-website-developer-navi-mumbai", "/services/web-development"],
  ["/hire/landing-page-developer-navi-mumbai", "/services/web-development"],
  ["/hire/seo-friendly-website-developer-mumbai", "/services/web-development"],
  ["/hire/mobile-app-developer-mumbai", "/services/mobile-app-development"],
  ["/hire/full-stack-developer-india", "/services/full-stack-development"],
  ["/hire/react-nextjs-developer-mumbai", "/services/full-stack-development"],
  ["/hire/web-app-mvp-developer-india", "/services/full-stack-development"],
  ["/hire/seo-aeo-geo-services-india", "/services/seo-and-performance"],
  ["/hire/freelance-developer-navi-mumbai", "/hire"],
  ["/work", "/projects"], ["/work/:slug([a-z]+-hrms)", "/projects/hr-platform"], ["/work/ai-travel-planner", "/projects/wayfare"], ["/work/travel-archive", "/projects/just-roaming"],
  ["/work/movie-watchlist", "/projects/one-more-episode"], ["/work/site-inspector", "/projects"],
  ["/work/:slug(activex|animesparks|blog-automation|clipnote|expense-tracker|healthnovo|one-more-episode|rajesh-renewed)", "/projects/:slug"],
];

const config: NextConfig = {
  redirects: async () => moved.map(([source, destination]) => ({ source, destination, permanent: true })),
  poweredByHeader: false,
  devIndicators: false,
  turbopack: { root: __dirname },
  images: { formats: ["image/avif", "image/webp"] },
};

export default config;
