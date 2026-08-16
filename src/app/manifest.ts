import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SpeedCheckAI",
    short_name: "SpeedCheckAI",
    description: "回線速度と通信中の遅延を測定し、原因候補と無料対策を案内します。",
    start_url: "/",
    display: "standalone",
    background_color: "#f7faff",
    theme_color: "#075ee6",
    lang: "ja",
  };
}
