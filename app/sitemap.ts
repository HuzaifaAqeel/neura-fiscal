import type { MetadataRoute } from "next";
import { pages } from "@/lib/content";

const BASE = "https://neurafiscal.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((p) => ({
    url: p.route === "/" ? `${BASE}/` : `${BASE}${p.route}`,
    changeFrequency: p.kind === "guide" ? "monthly" : "weekly",
    priority: p.route === "/" ? 1 : p.kind === "index" || p.kind === "practice-overview" ? 0.9 : 0.7,
  }));
}
