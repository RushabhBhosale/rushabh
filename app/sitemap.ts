import type { MetadataRoute } from "next";
import { site } from "@/lib/content";
import { pages } from "@/lib/pages";

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((p) => ({ url: p.path === "/" ? site : site + p.path, ...(p.updated ? { lastModified: p.updated } : {}) }));
}
