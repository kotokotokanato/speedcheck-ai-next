import type { SpeedTestEngine } from "@/lib/measurement/types";

export async function createSpeedTestEngine(): Promise<SpeedTestEngine> {
  const { MockSpeedTestAdapter } = await import("@/lib/measurement/mock-adapter");
  return new MockSpeedTestAdapter();
}
