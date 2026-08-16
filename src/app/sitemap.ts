import type { MetadataRoute } from "next";
import { CONTENT_UPDATED_AT, SITE_URL } from "@/config/site";
import { GUIDES } from "@/content/guides";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/guides", ...GUIDES.map(({ slug }) => `/guides/${slug}`), "/about", "/faq", "/privacy", "/terms"];
  return paths.map((path) => ({ url: new URL(path, SITE_URL).toString(), lastModified: CONTENT_UPDATED_AT }));
}
