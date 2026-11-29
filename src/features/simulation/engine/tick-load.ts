import { trafficFromLoad, trafficTotal, type TrafficRate } from "@/features/architecture/model";

import type { EngineState } from "./engine-state";
import { usersAtTime } from "./load-profile";

export type TickLoad = {
  readonly retryAmplification: number;
  readonly users: number;
  readonly offered: TrafficRate;
  readonly offeredRps: number;
};

/** Stage 1: turn the load profile plus retry pressure into this tick's offered traffic. */
export function resolveTickLoad(state: EngineState): TickLoad {
  const retryAmplification = 1 + state.retryPressure;
  const users =
    usersAtTime(state.config.loadProfile, state.timeSec, state.loadModifiers?.trafficWave) *
    retryAmplification;
  const offered = trafficFromLoad(
    users,
    state.requirements.requestsPerUserPerSec,
    state.requirements.readRatio,
    state.requirements.staticRatio,
  );

  return { retryAmplification, users, offered, offeredRps: trafficTotal(offered) };
}
