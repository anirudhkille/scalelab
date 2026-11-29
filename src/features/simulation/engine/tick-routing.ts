import {
  ZERO_TRAFFIC,
  addTraffic,
  trafficTotal,
  type ArchEdge,
  type ArchNode,
  type EdgeId,
  type NodeId,
  type TrafficRate,
} from "@/features/architecture/model";

import { CROSS_REGION_LATENCY_MS } from "./constants";
import type { EngineState } from "./engine-state";
import { applyFailureEffect, failureEffectFor } from "./failures";
import { nodeBehaviorFor } from "./nodes";
import type { TickLoad } from "./tick-load";
import type { EdgeFlow } from "./types";
import type { EdgeSnapshot, NodeSnapshot } from "../types";

export type TickRouting = {
  readonly nodes: readonly NodeSnapshot[];
  readonly edges: readonly EdgeSnapshot[];
};

type RoutingContext = {
  readonly state: EngineState;
  readonly incomingByNode: Map<NodeId, TrafficRate>;
  readonly edgeById: ReadonlyMap<EdgeId, ArchEdge>;
  readonly edgeRates: Map<EdgeId, TrafficRate>;
};

type ProcessedNode = {
  readonly snapshot: NodeSnapshot;
  readonly outputs: readonly EdgeFlow[];
};

const EMPTY_TRAFFIC: TrafficRate = { read: 0, write: 0, static: 0 };

/**
 * Push this node's outgoing flows into the next nodes and edge totals.
 *
 * Order matters: targets are updated in output order so downstream nodes see
 * exactly the same accumulated rates as before the refactor.
 */
function forwardFlows(context: RoutingContext, outputs: readonly EdgeFlow[]): void {
  for (const flow of outputs) {
    const edge = context.edgeById.get(flow.edgeId);
    if (!edge) {
      continue;
    }

    const current = context.incomingByNode.get(edge.target) ?? EMPTY_TRAFFIC;
    context.incomingByNode.set(edge.target, addTraffic(current, flow.rate));

    const edgeCurrent = context.edgeRates.get(flow.edgeId) ?? ZERO_TRAFFIC;
    context.edgeRates.set(flow.edgeId, addTraffic(edgeCurrent, flow.rate));
  }
}

function processNodeTick(context: RoutingContext, node: ArchNode): ProcessedNode {
  const { state } = context;
  const incoming = context.incomingByNode.get(node.id) ?? EMPTY_TRAFFIC;
  const behavior = nodeBehaviorFor(node.params.kind);
  const effect = failureEffectFor(
    node.id,
    state.graph.nodes,
    state.failureScenarios,
    state.timeSec,
  );
  const result = applyFailureEffect(
    behavior({
      node,
      incoming,
      outgoingEdges: state.graph.outgoingById.get(node.id) ?? [],
      upstreamNodes: state.upstreamNodesById.get(node.id) ?? [],
      requirements: state.requirements,
      timeSec: state.timeSec,
      dtSec: state.dtSec,
      queueDepth: state.queues.get(node.id) ?? 0,
      ...(state.loadModifiers === undefined ? {} : { loadModifiers: state.loadModifiers }),
    }),
    trafficTotal(incoming),
    effect,
  );

  const upstreamNodes = state.upstreamNodesById.get(node.id) ?? [];
  const crossesRegion = upstreamNodes.some((upstream) => upstream.region !== node.region);
  const crossRegionLatencyMs = crossesRegion ? CROSS_REGION_LATENCY_MS : 0;

  state.queues.set(node.id, result.queueDepth);

  const snapshot: NodeSnapshot = {
    nodeId: node.id,
    utilizationRatio: result.utilizationRatio,
    queueDepth: result.queueDepth,
    servedRps: result.servedRps,
    droppedRps: result.droppedRps,
    latencyMs: result.latencyMs + crossRegionLatencyMs,
    ...(result.hitRatio === undefined ? {} : { hitRatio: result.hitRatio }),
  };

  return { snapshot, outputs: result.outputs };
}

/** Stage 2: walk nodes in topological order, serving traffic and forwarding flows. */
export function routeTickTraffic(state: EngineState, load: TickLoad): TickRouting {
  const { graph } = state;
  const incomingByNode = new Map<NodeId, TrafficRate>();
  const edgeById = new Map<EdgeId, ArchEdge>(graph.edges.map((edge) => [edge.id, edge]));
  const edgeRates = new Map<EdgeId, TrafficRate>();

  for (const node of graph.nodes) {
    incomingByNode.set(node.id, { read: 0, write: 0, static: 0 });
  }
  for (const edge of graph.edges) {
    edgeRates.set(edge.id, ZERO_TRAFFIC);
  }
  incomingByNode.set(graph.clientId, load.offered);

  const context: RoutingContext = { state, incomingByNode, edgeById, edgeRates };
  const nodes: NodeSnapshot[] = [];

  for (const nodeId of graph.order) {
    const node = graph.nodeById.get(nodeId);
    if (!node) {
      continue;
    }

    const processed = processNodeTick(context, node);
    nodes.push(processed.snapshot);
    forwardFlows(context, processed.outputs);
  }

  const edges: EdgeSnapshot[] = graph.edges.map((edge) => ({
    edgeId: edge.id,
    rps: trafficTotal(edgeRates.get(edge.id) ?? ZERO_TRAFFIC),
  }));

  return { nodes, edges };
}
