import {
  compileArchitectureGraph,
  monthlyCostUsd,
  type Architecture,
  type ArchitectureGraph,
  type ArchNode,
  type GraphIssue,
  type NodeId,
} from "@/features/architecture/model";
import type { ChallengeRequirements, FailureEvent, LoadModifiers } from "@/features/challenges";

import { DEFAULT_MAX_SIMULATED_SEC, ENGINE_DT_SEC } from "./constants";
import { databaseStorageExceeded } from "./nodes/database";
import type { FailureBreach } from "./types";
import type { RunOutcome, SimulationConfig, SimulationStep } from "../types";

/**
 * Mutable state shared by the tick stages. The engine advances this object step
 * by step; stages read and write it in a fixed order so runs stay deterministic.
 */
export type EngineState = {
  readonly graph: ArchitectureGraph;
  readonly config: SimulationConfig;
  readonly requirements: ChallengeRequirements;
  readonly dtSec: number;
  readonly maxSimulatedSec: number;
  readonly failureScenarios: readonly FailureEvent[];
  readonly loadModifiers: LoadModifiers | undefined;
  readonly retryStorm: LoadModifiers["retryStorm"] | undefined;
  readonly monthlyCostUsd: number;
  readonly storageExhaustedNodeIds: readonly NodeId[];
  readonly queues: Map<NodeId, number>;
  readonly upstreamNodesById: Map<NodeId, readonly ArchNode[]>;
  timeSec: number;
  outcome: RunOutcome | null;
  maxUsersSustained: number;
  successHoldSec: number;
  failureHoldSec: number;
  activeFailureKey: string | null;
  pendingBreach: FailureBreach | null;
  lastStep: SimulationStep | null;
  elapsedSec: number;
  availableSec: number;
  retryPressure: number;
};

export type EngineStateSetup =
  | { readonly ok: true; readonly state: EngineState }
  | { readonly ok: false; readonly issues: readonly GraphIssue[] };

function upstreamNodesFor(graph: ArchitectureGraph, nodeId: NodeId): readonly ArchNode[] {
  return (graph.incomingById.get(nodeId) ?? [])
    .map((edge) => graph.nodeById.get(edge.source))
    .filter((candidate): candidate is ArchNode => candidate !== undefined);
}

function buildQueuesAndUpstream(
  graph: ArchitectureGraph,
): Pick<EngineState, "queues" | "upstreamNodesById"> {
  const queues = new Map<NodeId, number>();
  const upstreamNodesById = new Map<NodeId, readonly ArchNode[]>();

  for (const node of graph.nodes) {
    queues.set(node.id, 0);
    upstreamNodesById.set(node.id, upstreamNodesFor(graph, node.id));
  }

  return { queues, upstreamNodesById };
}

/** Validate the design and build the initial mutable engine state. */
export function buildEngineState(
  architecture: Architecture,
  config: SimulationConfig,
): EngineStateSetup {
  const validation = compileArchitectureGraph(architecture);
  if (!validation.ok) {
    return { ok: false, issues: validation.issues };
  }

  const { graph } = validation;
  const requirements = config.requirements;
  const loadModifiers = config.loadModifiers;
  const monthlyCost = graph.nodes.reduce((total, node) => total + monthlyCostUsd(node.params), 0);
  const storageExhaustedNodeIds = graph.nodes
    .filter(
      (node) =>
        node.params.kind === "database" &&
        databaseStorageExceeded(node.params, requirements.dataSizeGb),
    )
    .map((node) => node.id);

  return {
    ok: true,
    state: {
      graph,
      config,
      requirements,
      dtSec: config.dtSec ?? ENGINE_DT_SEC,
      maxSimulatedSec: config.maxSimulatedSec ?? DEFAULT_MAX_SIMULATED_SEC,
      failureScenarios: config.failureScenarios ?? [],
      loadModifiers,
      retryStorm: loadModifiers?.retryStorm,
      monthlyCostUsd: monthlyCost,
      storageExhaustedNodeIds,
      ...buildQueuesAndUpstream(graph),
      timeSec: 0,
      outcome: null,
      maxUsersSustained: 0,
      successHoldSec: 0,
      failureHoldSec: 0,
      activeFailureKey: null,
      pendingBreach: null,
      lastStep: null,
      elapsedSec: 0,
      availableSec: 0,
      retryPressure: 0,
    },
  };
}
