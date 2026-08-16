import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  ...(process.env.SPEEDCHECK_E2E_BUILD === "enabled"
    ? {
        turbopack: {
          resolveAlias: {
            "@/lib/measurement/engine-provider": "./src/lib/measurement/mock-engine-provider.ts",
          },
        },
      }
    : {}),
};

export default nextConfig;
