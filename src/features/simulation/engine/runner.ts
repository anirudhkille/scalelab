import type { Architecture } from "@/features/architecture/model";

import { buildEngineState, type EngineState } from "./engine-state";
import { advanceTickMetrics } from "./tick-metrics";
import { resolveTickLoad } from "./tick-load";
import { applyTickTimeout, recordTickOutcome } from "./tick-outcome";
import { routeTickTraffic } from "./tick-routing";
import type { SimulationEngine, SimulationRunResult, SimulationSetup } from "./types";
import type { RunResult, SimulationConfig, SimulationStep } from "../types";

/**
 * Run one deterministic tick. Stages execute in a fixed order: load, routing,
 * metrics, outcome, then time bookkeeping, so seeded output stays stable.
 */
function runTick(state: EngineState): SimulationStep {
  const load = resolveTickLoad(state);
  const routing = routeTickTraffic(state, load);
  const timing = advanceTickMetrics(state, load, routing.nodes);

  const step: SimulationStep = {
    timeSec: state.timeSec,
    metrics: timing.metrics,
    nodes: routing.nodes,
    edges: routing.edges,
  };

  state.elapsedSec = timing.elapsedSec;
  state.availableSec = timing.availableSec;
  state.retryPressure = timing.retryPressure;

  recordTickOutcome(state, step, load.users);

  state.lastStep = step;
  state.timeSec += state.dtSec;

  applyTickTimeout(state, load.users, routing.nodes);

  return step;
}

function completeRun(state: EngineState): RunResult {
  const outcome = state.outcome;
  if (!outcome || !state.lastStep) {
    throw new Error("Simulation ended without an outcome");
  }

  return {
    outcome,
    finalStep: state.lastStep,
    maxUsersSustained: state.maxUsersSustained,
    monthlyCostUsd: state.monthlyCostUsd,
    availabilityRatio: state.elapsedSec > 0 ? state.availableSec / state.elapsedSec : 1,
  };
}

function createEngine(state: EngineState): SimulationEngine {
  const engine: SimulationEngine = {
    get timeSec() {
      return state.timeSec;
    },
    get outcome() {
      return state.outcome;
    },
    get maxUsersSustained() {
      return state.maxUsersSustained;
    },
    get monthlyCostUsd() {
      return state.monthlyCostUsd;
    },
    step() {
      if (state.outcome) {
        return null;
      }

      return runTick(state);
    },
    run() {
      for (;;) {
        const step = engine.step();
        if (!step || state.outcome) {
          break;
        }
      }

      return completeRun(state);
    },
  };

  return engine;
}

/**
 * Create a deterministic, rate-based simulation for one design.
 *
 * The engine is a pure state machine: callers drive it with `step()` for live
 * playback or `run()` to get the terminal result immediately.
 */
export function createSimulationEngine(
  architecture: Architecture,
  config: SimulationConfig,
): SimulationSetup {
  const setup = buildEngineState(architecture, config);
  if (!setup.ok) {
    return { ok: false, issues: setup.issues };
  }

  return { ok: true, engine: createEngine(setup.state) };
}

export function runSimulation(
  architecture: Architecture,
  config: SimulationConfig,
): SimulationRunResult {
  const setup = createSimulationEngine(architecture, config);
  if (!setup.ok) {
    return { ok: false, issues: setup.issues };
  }

  return { ok: true, result: setup.engine.run() };
}
