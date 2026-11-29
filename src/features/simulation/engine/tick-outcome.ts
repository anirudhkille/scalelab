import type { NodeId } from "@/features/architecture/model";
import type { ChallengeRequirements } from "@/features/challenges";

import {
  EPSILON_RPS,
  FAILURE_WINDOW_SEC,
  SUCCESS_HOLD_SEC,
  TARGET_REACHED_RATIO,
} from "./constants";
import type { EngineState } from "./engine-state";
import { detectFailure } from "./failure";
import type { FailureBreach } from "./types";
import type { NodeSnapshot, RunMetrics, SimulationStep } from "../types";

function isHealthy(metrics: RunMetrics, requirements: ChallengeRequirements): boolean {
  return (
    metrics.errorRatio <= requirements.maxErrorRatio &&
    metrics.p95LatencyMs <= requirements.latencyP95Ms
  );
}

function failureKey(breach: FailureBreach): string {
  return `${breach.reason.type}:${breach.rootCauseNodeId}`;
}

function mostUtilizedNode(nodes: readonly NodeSnapshot[], fallback: NodeId): NodeId {
  let worst: NodeSnapshot | null = null;

  for (const node of nodes) {
    if (!worst || node.utilizationRatio > worst.utilizationRatio) {
      worst = node;
    }
  }

  return worst?.nodeId ?? fallback;
}

function advanceSuccessHold(state: EngineState, metrics: RunMetrics, users: number): void {
  const healthy = isHealthy(metrics, state.requirements);
  if (healthy) {
    state.maxUsersSustained = Math.max(state.maxUsersSustained, users);
  }

  if (healthy && users >= state.requirements.targetUsers * TARGET_REACHED_RATIO) {
    state.successHoldSec += state.dtSec;
  } else {
    state.successHoldSec = 0;
  }
}

function detectTickBreach(
  state: EngineState,
  metrics: RunMetrics,
  nodes: readonly NodeSnapshot[],
): FailureBreach | null {
  return detectFailure({
    requirements: state.requirements,
    metrics,
    nodes,
    order: state.graph.order,
    architecture: state.graph.architecture,
    storageExhaustedNodeIds: state.storageExhaustedNodeIds,
  });
}

function updateFailureHold(state: EngineState, breach: FailureBreach, users: number): void {
  const key = failureKey(breach);
  if (key === state.activeFailureKey) {
    state.failureHoldSec += state.dtSec;
  } else {
    state.activeFailureKey = key;
    state.failureHoldSec = state.dtSec;
    state.pendingBreach = breach;
  }

  const pending = state.pendingBreach;
  if (state.failureHoldSec + EPSILON_RPS >= FAILURE_WINDOW_SEC && pending) {
    state.outcome = {
      status: "failed",
      atUsers: users,
      reason: pending.reason,
      rootCauseNodeId: pending.rootCauseNodeId,
    };
  }
}

function clearFailureHold(state: EngineState): void {
  state.activeFailureKey = null;
  state.failureHoldSec = 0;
  state.pendingBreach = null;
}

function maybePass(state: EngineState): void {
  if (state.outcome || state.failureHoldSec > EPSILON_RPS) {
    return;
  }

  if (state.successHoldSec + EPSILON_RPS < SUCCESS_HOLD_SEC) {
    return;
  }

  state.outcome = {
    status: "passed",
    maxUsersSustained: state.maxUsersSustained,
    costUsd: state.monthlyCostUsd,
  };
}

/** Stage 4: update hold counters, detect a breach, and decide pass/fail. */
export function recordTickOutcome(state: EngineState, step: SimulationStep, users: number): void {
  advanceSuccessHold(state, step.metrics, users);

  const breach = detectTickBreach(state, step.metrics, step.nodes);
  if (breach) {
    updateFailureHold(state, breach, users);
  } else {
    clearFailureHold(state);
  }

  maybePass(state);
}

/** Stage 5: after time advances, stop a run that exceeded its simulation budget. */
export function applyTickTimeout(
  state: EngineState,
  users: number,
  nodes: readonly NodeSnapshot[],
): void {
  if (state.outcome || state.timeSec < state.maxSimulatedSec) {
    return;
  }

  state.outcome = {
    status: "failed",
    atUsers: users,
    reason: { type: "timeout", elapsedSec: state.maxSimulatedSec },
    rootCauseNodeId: mostUtilizedNode(nodes, state.graph.clientId),
  };
}
