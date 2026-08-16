import { describe, expect, it } from "vitest";
import { calculatePayloadBytes } from "@/config/measurement-modes";
import { buildCloudflareConfig } from "@/lib/measurement/cloudflare-adapter";

describe("Cloudflare adapter configuration", () => {
  it.each(["light", "standard", "detailed"] as const)("explicitly configures safe %s mode", (mode) => {
    const config = buildCloudflareConfig(mode);
    expect(config.autoStart).toBe(false);
    expect(config.logAimApiUrl).toBeNull();
    expect(config.logMeasurementApiUrl).toBeNull();
    expect(config.includeCredentials).toBe(false);
    expect(config.measureDownloadLoadedLatency).toBe(true);
    expect(config.measureUploadLoadedLatency).toBe(true);
    expect(config.measurements).toBeDefined();
    expect(config.measurements?.some((step) => step.type === "packetLoss")).toBe(false);
    expect(calculatePayloadBytes(config.measurements ?? [])).toBeGreaterThan(0);
  });
});
