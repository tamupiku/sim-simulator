import type { MetadataRoute } from "next";
import { configuredSite } from "../lib/share";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = configuredSite(process.env.NEXT_PUBLIC_SITE_URL);
  return site ? [{ url: site }] : [];
}
