import { RETRY_PRESSURE_DECAY_PER_SEC, RETRY_PRESSURE_GROWTH_PER_SEC } from "./constants";
import type { EngineState } from "./engine-state";
import { computeRunMetrics } from "./metrics";
import type { TickLoad } from "./tick-load";
import type { NodeSnapshot, RunMetrics } from "../types";

export type TickMetrics = {
  readonly metrics: RunMetrics;
  readonly elapsedSec: number;
  readonly availableSec: number;
  readonly retryPressure: number;
};

function nextRetryPressure(state: EngineState, errorRatio: number): number {
  const retryStorm = state.retryStorm;
  if (!retryStorm?.enabled || retryStorm.maxAttempts <= 1) {
    return 0;
  }

  const ceiling = retryStorm.maxAttempts - 1;
  if (errorRatio > 0) {
    return Math.min(
      ceiling,
      state.retryPressure + errorRatio * ceiling * RETRY_PRESSURE_GROWTH_PER_SEC * state.dtSec,
    );
  }

  return state.retryPressure * Math.exp(-RETRY_PRESSURE_DECAY_PER_SEC * state.dtSec);
}

/** Stage 3: derive run metrics, availability bookkeeping, and retry feedback. */
export function advanceTickMetrics(
  state: EngineState,
  load: TickLoad,
  nodes: readonly NodeSnapshot[],
): TickMetrics {
  const elapsedSec = state.elapsedSec + state.dtSec;
  const baseMetrics = computeRunMetrics({
    users: load.users,
    offeredRps: load.offeredRps,
    nodes,
    monthlyCostUsd: state.monthlyCostUsd,
  });
  // Availability is request success, not healthy-tick uptime: a tick with
  // 0.5% errors contributes 99.5% of its duration.
  const availableSec = state.availableSec + state.dtSec * (1 - baseMetrics.errorRatio);
  const availabilityRatio = elapsedSec > 0 ? availableSec / elapsedSec : 1;
  const metrics: RunMetrics = {
    ...baseMetrics,
    availabilityRatio,
    retryAmplification: load.retryAmplification,
  };

  return {
    metrics,
    elapsedSec,
    availableSec,
    retryPressure: nextRetryPressure(state, metrics.errorRatio),
  };
}
