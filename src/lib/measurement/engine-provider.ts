import type { SpeedTestEngine } from "@/lib/measurement/types";

export async function createSpeedTestEngine(): Promise<SpeedTestEngine> {
  const { CloudflareSpeedTestAdapter } = await import("@/lib/measurement/cloudflare-adapter");
  return new CloudflareSpeedTestAdapter();
}
