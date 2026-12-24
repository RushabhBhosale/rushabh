import type { MetadataRoute } from "next";
import { site } from "@/lib/content";

/** Everything may be read by search engines and AI assistants. Previews are kept out of results by the noindex tag in app/layout.tsx. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${site}/sitemap.xml` };
}
