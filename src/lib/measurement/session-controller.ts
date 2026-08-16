import type {
  MeasurementConfig,
  MeasurementProgress,
  MeasurementSessionOutcome,
  SpeedTestEngine,
} from "@/lib/measurement/types";

export class MeasurementSessionController {
  private creatingToken: symbol | null = null;
  private active:
    | { token: symbol; engine: SpeedTestEngine; promise: Promise<MeasurementSessionOutcome> }
    | null = null;

  constructor(private readonly factory: () => Promise<SpeedTestEngine>) {}

  get isRunning(): boolean {
    return this.creatingToken !== null || this.active !== null;
  }

  async run(
    config: MeasurementConfig,
    onProgress: (progress: MeasurementProgress) => void,
  ): Promise<MeasurementSessionOutcome> {
    if (this.isRunning) return { status: "failed", errorCategory: "already_running" };
    const token = Symbol("measurement-session");
    this.creatingToken = token;
    const engine = await this.factory();
    if (this.creatingToken !== token) {
      await engine.dispose();
      return { status: "cancelled" };
    }
    this.creatingToken = null;
    const promise = engine.run(config, (progress) => {
      if (this.active?.token === token) onProgress(progress);
    });
    this.active = { token, engine, promise };
    const outcome = await promise;
    if (this.active?.token !== token) return { status: "cancelled" };
    this.active = null;
    await engine.dispose();
    return outcome;
  }

  async cancel(): Promise<void> {
    this.creatingToken = null;
    const active = this.active;
    if (!active) return;
    this.active = null;
    await active.engine.cancel();
    await active.engine.dispose();
  }

  async dispose(): Promise<void> {
    await this.cancel();
  }
}
