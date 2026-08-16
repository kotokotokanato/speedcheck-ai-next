import { describe, expect, it, vi } from "vitest";
import { MeasurementSessionController } from "@/lib/measurement/session-controller";
import type { MeasurementConfig, MeasurementSessionOutcome, SpeedTestEngine } from "@/lib/measurement/types";

const config: MeasurementConfig = {
  mode: "light",
  context: { accessType: "unknown", connectionType: "unknown", purpose: "unknown" },
  baseResultId: null,
  experimentId: null,
  freeFixId: null,
};

function deferredEngine() {
  let resolveOutcome: (outcome: MeasurementSessionOutcome) => void = () => undefined;
  const runPromise = new Promise<MeasurementSessionOutcome>((resolve) => {
    resolveOutcome = resolve;
  });
  const engine: SpeedTestEngine = {
    run: vi.fn(() => runPromise),
    cancel: vi.fn(() => resolveOutcome({ status: "cancelled" })),
    dispose: vi.fn(),
  };
  return { engine, resolveOutcome };
}

describe("MeasurementSessionController", () => {
  it("prevents double start", async () => {
    const { engine, resolveOutcome } = deferredEngine();
    const controller = new MeasurementSessionController(async () => engine);
    const first = controller.run(config, () => undefined);
    await Promise.resolve();
    await expect(controller.run(config, () => undefined)).resolves.toEqual({ status: "failed", errorCategory: "already_running" });
    resolveOutcome({ status: "failed", errorCategory: "done" });
    await first;
    expect(engine.run).toHaveBeenCalledTimes(1);
  });

  it("invalidates a cancelled session before delayed completion", async () => {
    const { engine, resolveOutcome } = deferredEngine();
    const controller = new MeasurementSessionController(async () => engine);
    const progress = vi.fn();
    const pending = controller.run(config, progress);
    await Promise.resolve();
    await controller.cancel();
    resolveOutcome({ status: "failed", errorCategory: "late" });
    await expect(pending).resolves.toEqual({ status: "cancelled" });
    expect(engine.cancel).toHaveBeenCalledTimes(1);
  });
});
