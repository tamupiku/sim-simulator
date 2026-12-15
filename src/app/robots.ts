import type { MetadataRoute } from "next";
import { configuredSite } from "../lib/share";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const site = configuredSite(process.env.NEXT_PUBLIC_SITE_URL);
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: site ? new URL("/sitemap.xml", site).href : undefined,
  };
}
