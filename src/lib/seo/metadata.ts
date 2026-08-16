import type { Metadata } from "next";
import { SITE_URL } from "@/config/site";

export function pageMetadata(input: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
}): Metadata {
  const url = new URL(input.path, SITE_URL).toString();
  const image = {
    url: new URL("/opengraph-image", SITE_URL).toString(),
    width: 1200,
    height: 630,
    alt: "SpeedCheckAI - 回線速度を測って原因候補を切り分け",
  };
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: input.path },
    openGraph: {
      type: input.type ?? "website",
      locale: "ja_JP",
      siteName: "SpeedCheckAI",
      url,
      title: input.title,
      description: input.description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: [image.url],
    },
  };
}
