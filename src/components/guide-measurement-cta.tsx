"use client";

import Link from "next/link";
import { analytics } from "@/lib/analytics/events";

export function GuideMeasurementCta({ slug }: { slug: string }) {
  return (
    <Link
      className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-white px-5 font-black text-[var(--primary)] no-underline"
      href="/#measurement"
      onClick={() => analytics.track({ name: "guide_cta_clicked", payload: { guide: slug } })}
    >
      回線速度を測定する
    </Link>
  );
}
