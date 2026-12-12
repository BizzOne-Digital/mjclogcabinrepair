import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: ["/", "/api/uploads/"], disallow: ["/admin", "/api/"] }],
    sitemap: siteUrl("/sitemap.xml"),
    host: siteUrl(),
  };
}
