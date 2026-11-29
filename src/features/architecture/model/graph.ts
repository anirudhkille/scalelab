import { assertNever } from "@/shared/lib/assert-never";

import { cyclicNodeIds, reachableFrom, topologicalOrder } from "./graph-topology";
import type { ArchEdge, ArchNode, Architecture } from "./schema";
import type { NodeId, NodeKind } from "./types";

export type GraphIssue =
  | { readonly code: "no-clients" }
  | { readonly code: "multiple-clients"; readonly nodeIds: readonly NodeId[] }
  | { readonly code: "clients-has-incoming"; readonly nodeId: NodeId }
  | { readonly code: "duplicate-node-id"; readonly nodeId: NodeId }
  | { readonly code: "duplicate-edge-id"; readonly edgeId: ArchEdge["id"] }
  | { readonly code: "dangling-edge"; readonly edgeId: ArchEdge["id"] }
  | { readonly code: "self-edge"; readonly edgeId: ArchEdge["id"] }
  | { readonly code: "cycle"; readonly nodeIds: readonly NodeId[] }
  | { readonly code: "unreachable-node"; readonly nodeId: NodeId }
  | { readonly code: "missing-required-kind"; readonly kind: NodeKind };

export type ArchitectureGraph = {
  readonly architecture: Architecture;
  readonly nodes: readonly ArchNode[];
  readonly edges: readonly ArchEdge[];
  readonly nodeById: ReadonlyMap<NodeId, ArchNode>;
  readonly outgoingById: ReadonlyMap<NodeId, readonly ArchEdge[]>;
  readonly incomingById: ReadonlyMap<NodeId, readonly ArchEdge[]>;
  readonly order: readonly NodeId[];
  readonly clientId: NodeId;
};

export type ArchitectureValidation =
  | { readonly ok: true; readonly graph: ArchitectureGraph }
  | { readonly ok: false; readonly issues: readonly GraphIssue[] };

export type GraphValidationOptions = {
  readonly requiredKinds?: readonly NodeKind[];
};

type StructureScan = {
  readonly clientNodes: readonly ArchNode[];
  readonly issues: readonly GraphIssue[];
};

type FlowScan = {
  readonly order: readonly NodeId[] | null;
  readonly issues: readonly GraphIssue[];
};

function nodeKind(node: ArchNode): NodeKind {
  return node.params.kind;
}

function pushClientCountIssue(clientNodes: readonly ArchNode[], issues: GraphIssue[]): void {
  if (clientNodes.length === 0) {
    issues.push({ code: "no-clients" });
  } else if (clientNodes.length > 1) {
    issues.push({
      code: "multiple-clients",
      nodeIds: clientNodes.map((node) => node.id),
    });
  }
}

function scanEdges(
  edges: readonly ArchEdge[],
  nodeIds: ReadonlySet<NodeId>,
  issues: GraphIssue[],
): void {
  const edgeIds = new Set<ArchEdge["id"]>();

  for (const edge of edges) {
    if (edgeIds.has(edge.id)) {
      issues.push({ code: "duplicate-edge-id", edgeId: edge.id });
    } else {
      edgeIds.add(edge.id);
    }

    const dangling = !nodeIds.has(edge.source) || !nodeIds.has(edge.target);
    if (dangling) {
      issues.push({ code: "dangling-edge", edgeId: edge.id });
    }

    if (edge.source === edge.target) {
      issues.push({ code: "self-edge", edgeId: edge.id });
    }
  }
}

function scanStructure(architecture: Architecture): StructureScan {
  const nodeIds = new Set<NodeId>();
  const clientNodes: ArchNode[] = [];
  const issues: GraphIssue[] = [];

  for (const node of architecture.nodes) {
    if (nodeIds.has(node.id)) {
      issues.push({ code: "duplicate-node-id", nodeId: node.id });
    } else {
      nodeIds.add(node.id);
    }

    if (nodeKind(node) === "clients") {
      clientNodes.push(node);
    }
  }

  scanEdges(architecture.edges, nodeIds, issues);
  pushClientCountIssue(clientNodes, issues);

  return { clientNodes, issues };
}

function unreachableIssues(architecture: Architecture, clientId: NodeId): readonly GraphIssue[] {
  const reachable = reachableFrom(clientId, architecture.edges);

  return architecture.nodes
    .filter((node) => !reachable.has(node.id))
    .map((node): GraphIssue => ({ code: "unreachable-node", nodeId: node.id }));
}

function missingKindIssues(
  nodes: readonly ArchNode[],
  requiredKinds: readonly NodeKind[],
): readonly GraphIssue[] {
  const presentKinds = new Set(nodes.map(nodeKind));

  return requiredKinds
    .filter((kind) => !presentKinds.has(kind))
    .map((kind): GraphIssue => ({ code: "missing-required-kind", kind }));
}

function scanFlow(
  architecture: Architecture,
  clientId: NodeId,
  requiredKinds: readonly NodeKind[],
): FlowScan {
  const issues: GraphIssue[] = [];

  for (const edge of architecture.edges) {
    if (edge.target === clientId) {
      issues.push({ code: "clients-has-incoming", nodeId: clientId });
    }
  }

  const order = topologicalOrder(architecture.nodes, architecture.edges);
  if (!order) {
    issues.push({
      code: "cycle",
      nodeIds: cyclicNodeIds(architecture.nodes, architecture.edges),
    });
  }

  issues.push(...unreachableIssues(architecture, clientId));
  issues.push(...missingKindIssues(architecture.nodes, requiredKinds));

  return { order, issues };
}

function buildGraph(
  architecture: Architecture,
  clientId: NodeId,
  order: readonly NodeId[],
): ArchitectureGraph {
  const nodeById = new Map<NodeId, ArchNode>();
  const outgoingById = new Map<NodeId, ArchEdge[]>();
  const incomingById = new Map<NodeId, ArchEdge[]>();

  for (const node of architecture.nodes) {
    nodeById.set(node.id, node);
    outgoingById.set(node.id, []);
    incomingById.set(node.id, []);
  }

  for (const edge of architecture.edges) {
    outgoingById.get(edge.source)?.push(edge);
    incomingById.get(edge.target)?.push(edge);
  }

  return {
    architecture,
    nodes: architecture.nodes,
    edges: architecture.edges,
    nodeById,
    outgoingById,
    incomingById,
    order,
    clientId,
  };
}

/**
 * Validate the design and compile the adjacency maps used by the engine.
 *
 * The graph must have exactly one source (`clients`), be acyclic, and every
 * other node must be reachable from that source.
 */
export function compileArchitectureGraph(
  architecture: Architecture,
  options: GraphValidationOptions = {},
): ArchitectureValidation {
  const { clientNodes, issues: structureIssues } = scanStructure(architecture);
  const clientNode = clientNodes[0];

  if (!clientNode || structureIssues.length > 0) {
    return { ok: false, issues: structureIssues };
  }

  const { order, issues: flowIssues } = scanFlow(
    architecture,
    clientNode.id,
    options.requiredKinds ?? [],
  );

  if (flowIssues.length > 0) {
    return { ok: false, issues: flowIssues };
  }

  return { ok: true, graph: buildGraph(architecture, clientNode.id, order ?? []) };
}

export function validateArchitecture(
  architecture: Architecture,
  options: GraphValidationOptions = {},
): ArchitectureValidation {
  return compileArchitectureGraph(architecture, options);
}

export function formatGraphIssue(issue: GraphIssue): string {
  switch (issue.code) {
    case "no-clients":
      return "Add a Clients node. It is the source of all simulated traffic.";
    case "multiple-clients":
      return "Use exactly one Clients node as the traffic source.";
    case "clients-has-incoming":
      return "Clients cannot receive traffic. Remove the incoming connection.";
    case "duplicate-node-id":
      return `Duplicate node id: ${issue.nodeId}.`;
    case "duplicate-edge-id":
      return `Duplicate edge id: ${issue.edgeId}.`;
    case "dangling-edge":
      return `Connection ${issue.edgeId} points at a missing node.`;
    case "self-edge":
      return "A component cannot connect to itself.";
    case "cycle":
      return "The architecture contains a cycle. Traffic must flow in one direction.";
    case "unreachable-node":
      return `Node ${issue.nodeId} is not reachable from Clients.`;
    case "missing-required-kind":
      return `This challenge requires a ${issue.kind} node.`;
    default:
      return assertNever(issue);
  }
}
