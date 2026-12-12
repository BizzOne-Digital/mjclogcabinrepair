import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/utils";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: { path: string; priority: number }[] = [
    { path: "/", priority: 1 },
    { path: "/services", priority: 0.9 },
    { path: "/about", priority: 0.8 },
    { path: "/contact", priority: 0.8 },
    { path: "/testimonials", priority: 0.6 },
  ];
  return routes.map((r) => ({ url: siteUrl(r.path), changeFrequency: "monthly", priority: r.priority }));
}
