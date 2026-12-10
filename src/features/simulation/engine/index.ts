export { CACHE_WARMUP_SEC } from "./constants";
export { detectFailure } from "./failure";
export { applyFailureEffect, failureEffectFor, validateFailureScenarios } from "./failures";
export { cacheWarmupTimeSec, hotKeyCapacityFactor } from "./load-modifiers";
export { trafficWaveMultiplier, usersAtTime } from "./load-profile";

export { cacheHitRatioAtTime, cacheSteadyHitRatio } from "./nodes/cache";
export {
  databaseCapacities,
  databaseReplicationLagMs,
  databaseStorageExceeded,
  processDatabaseTick,
} from "./nodes/database";
export { processQueue } from "./queue";
export { createSimulationEngine, runSimulation } from "./runner";
export { distributeTraffic } from "./traffic";
export type { NodeBehaviorContext, NodeBehaviorResult } from "./types";
