import { useEffect, useMemo, type ReactNode } from "react";
import { MarkerType, useUpdateNodeInternals } from "@xyflow/react";

import { useCanvasInteractions } from "../hooks/use-canvas-interactions";
import { validateArchitecture, type GraphIssue } from "../model/graph";
import type { NodeHealth } from "../model/health";
import type { ArchEdge, ArchNode } from "../model/schema";
import type { EdgeId, NodeId } from "../model/types";
import {
  selectArchitecture,
  selectSelection,
  useDesignStore,
  type DesignSelection,
} from "../store/design-store";
import type { ArchitectureFlowEdge } from "./architecture-edge";
import type { ArchitectureFlowNode } from "./architecture-node";
import { CanvasFlowView } from "./canvas-flow-view";

const EMPTY_ISSUES: readonly GraphIssue[] = [];
const EMPTY_MESSAGES: readonly string[] = [];

type ArchitectureCanvasProps = {
  readonly nodeHealthById?: ReadonlyMap<NodeId, NodeHealth>;
  readonly edgeFlowById?: ReadonlyMap<EdgeId, number>;
  readonly crowdUsers?: number;
  readonly locked?: boolean;
  readonly flowing?: boolean;
  readonly extraIssues?: readonly string[];
  readonly overlay?: ReactNode;
};

type FlowNodeContext = {
  readonly selection: DesignSelection;
  readonly nodeHealthById?: ReadonlyMap<NodeId, NodeHealth>;
  readonly crowdUsers?: number;
  readonly locked: boolean;
};

type FlowEdgeContext = {
  readonly selection: DesignSelection;
  readonly edgeFlowById?: ReadonlyMap<EdgeId, number>;
  readonly flowing: boolean;
  readonly locked: boolean;
};

function toFlowNode(node: ArchNode, context: FlowNodeContext): ArchitectureFlowNode {
  const health = context.nodeHealthById?.get(node.id);
  const showCrowd = node.params.kind === "clients" && context.crowdUsers !== undefined;

  return {
    id: node.id,
    type: "architecture",
    position: node.position,
    data: {
      label: node.label,
      params: node.params,
      ...(health ? { health } : {}),
      ...(showCrowd ? { crowdUsers: context.crowdUsers } : {}),
    },
    selected: context.selection?.type === "node" && context.selection.id === node.id,
    deletable: !context.locked && node.params.kind !== "clients",
  };
}

function toFlowEdge(edge: ArchEdge, context: FlowEdgeContext): ArchitectureFlowEdge {
  const selected = context.selection?.type === "edge" && context.selection.id === edge.id;
  const flowRps = context.edgeFlowById?.get(edge.id) ?? 0;

  return {
    id: edge.id,
    type: "architecture",
    source: edge.source,
    target: edge.target,
    selected,
    deletable: !context.locked,
    data: { flowRps, active: context.flowing && flowRps > 0 },
    markerEnd: {
      type: MarkerType.ArrowClosed,
      width: 14,
      height: 14,
      color: selected ? "var(--edge-active)" : "var(--edge)",
    },
  };
}

export function ArchitectureCanvas({
  nodeHealthById,
  edgeFlowById,
  crowdUsers,
  locked = false,
  flowing = false,
  extraIssues = EMPTY_MESSAGES,
  overlay,
}: ArchitectureCanvasProps) {
  const architecture = useDesignStore(selectArchitecture);
  const selection = useDesignStore(selectSelection);
  const updateNodeInternals = useUpdateNodeInternals();
  const handlers = useCanvasInteractions(locked);

  const validation = useMemo(() => validateArchitecture(architecture), [architecture]);
  const issues = useMemo(() => (validation.ok ? EMPTY_ISSUES : validation.issues), [validation]);

  const flowNodes = useMemo(() => {
    const context: FlowNodeContext = { selection, locked, crowdUsers, nodeHealthById };
    return architecture.nodes.map((node) => toFlowNode(node, context));
  }, [architecture.nodes, crowdUsers, locked, nodeHealthById, selection]);

  const flowEdges = useMemo(() => {
    const context: FlowEdgeContext = { selection, locked, flowing, edgeFlowById };
    return architecture.edges.map((edge) => toFlowEdge(edge, context));
  }, [architecture.edges, edgeFlowById, flowing, locked, selection]);

  useEffect(() => {
    if (architecture.nodes.length === 0) {
      return;
    }

    updateNodeInternals(architecture.nodes.map((node) => node.id));
  }, [architecture.nodes, updateNodeInternals]);

  return (
    <CanvasFlowView
      nodes={flowNodes}
      edges={flowEdges}
      handlers={handlers}
      issues={issues}
      extraIssues={extraIssues}
      locked={locked}
      overlay={overlay}
    />
  );
}
