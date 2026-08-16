import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { SITE_URL } from "@/config/site";
import { pageMetadata } from "@/lib/seo/metadata";

describe("production SEO metadata", () => {
  it("uses one HTTPS origin for canonical and Open Graph URLs", () => {
    const metadata = pageMetadata({ title: "テスト", description: "説明", path: "/faq" });
    const serialized = JSON.stringify(metadata);
    expect(SITE_URL).toBe("https://speedcheck-ai.com");
    expect(serialized).toContain("https://speedcheck-ai.com/faq");
    expect(serialized).not.toMatch(/localhost|127\.0\.0\.1|vercel\.app/);
  });

  it("lists only the 11 indexable canonical routes", () => {
    const entries = sitemap();
    expect(entries).toHaveLength(11);
    const urls = entries.map(({ url }) => url);
    expect(urls).not.toContain(`${SITE_URL}/results`);
    expect(urls).not.toContain(`${SITE_URL}/history`);
    expect(entries.every(({ lastModified }) => Boolean(lastModified))).toBe(true);
  });

  it("allows crawling so page-level noindex can be read", () => {
    const serialized = JSON.stringify(robots());
    expect(serialized).toContain(`${SITE_URL}/sitemap.xml`);
    expect(serialized).not.toContain("disallow");
  });
});
