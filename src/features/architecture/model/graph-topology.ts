import type { ArchEdge, ArchNode } from "./schema";
import type { NodeId } from "./types";

type MutableAdjacency = {
  readonly indegree: Map<NodeId, number>;
  readonly outgoing: Map<NodeId, NodeId[]>;
};

function emptyAdjacency(nodes: readonly ArchNode[]): MutableAdjacency {
  const indegree = new Map<NodeId, number>();
  const outgoing = new Map<NodeId, NodeId[]>();

  for (const node of nodes) {
    indegree.set(node.id, 0);
    outgoing.set(node.id, []);
  }

  return { indegree, outgoing };
}

function buildAdjacency(nodes: readonly ArchNode[], edges: readonly ArchEdge[]): MutableAdjacency {
  const adjacency = emptyAdjacency(nodes);

  for (const edge of edges) {
    if (!adjacency.indegree.has(edge.source) || !adjacency.indegree.has(edge.target)) {
      continue;
    }

    adjacency.outgoing.get(edge.source)?.push(edge.target);
    adjacency.indegree.set(edge.target, (adjacency.indegree.get(edge.target) ?? 0) + 1);
  }

  return adjacency;
}

/** Kahn's algorithm: returns the ids that could be removed in dependency order. */
function drainReadyQueue(
  nodes: readonly ArchNode[],
  adjacency: MutableAdjacency,
): readonly NodeId[] {
  const { indegree, outgoing } = adjacency;
  const ready = nodes.filter((node) => (indegree.get(node.id) ?? 0) === 0).map((node) => node.id);
  const order: NodeId[] = [];

  while (ready.length > 0) {
    const nodeId = ready.shift();
    if (!nodeId) {
      break;
    }

    order.push(nodeId);

    for (const target of outgoing.get(nodeId) ?? []) {
      const nextIndegree = (indegree.get(target) ?? 0) - 1;
      indegree.set(target, nextIndegree);

      if (nextIndegree === 0) {
        ready.push(target);
      }
    }
  }

  return order;
}

export function topologicalOrder(
  nodes: readonly ArchNode[],
  edges: readonly ArchEdge[],
): readonly NodeId[] | null {
  const order = drainReadyQueue(nodes, buildAdjacency(nodes, edges));
  return order.length === nodes.length ? order : null;
}

export function cyclicNodeIds(
  nodes: readonly ArchNode[],
  edges: readonly ArchEdge[],
): readonly NodeId[] {
  const removed = new Set(drainReadyQueue(nodes, buildAdjacency(nodes, edges)));
  return nodes.map((node) => node.id).filter((nodeId) => !removed.has(nodeId));
}

export function reachableFrom(start: NodeId, edges: readonly ArchEdge[]): ReadonlySet<NodeId> {
  const outgoing = new Map<NodeId, NodeId[]>();
  for (const edge of edges) {
    const targets = outgoing.get(edge.source);
    if (targets) {
      targets.push(edge.target);
    } else {
      outgoing.set(edge.source, [edge.target]);
    }
  }

  const visited = new Set<NodeId>();
  const stack: NodeId[] = [start];

  while (stack.length > 0) {
    const nodeId = stack.pop();
    if (!nodeId || visited.has(nodeId)) {
      continue;
    }

    visited.add(nodeId);
    for (const target of outgoing.get(nodeId) ?? []) {
      if (!visited.has(target)) {
        stack.push(target);
      }
    }
  }

  return visited;
}
