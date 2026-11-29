import { COMPONENT_CATALOG, defaultComponentParams } from "../model/catalog";
import { newEdgeId, newNodeId } from "../model/ids";
import type { ArchEdge, ArchNode } from "../model/schema";
import {
  DEFAULT_REGION,
  DEFAULT_ZONE,
  type EdgeId,
  type NodeId,
  type NodeKind,
  type Vec2,
} from "../model/types";
import { historyFor } from "./design-history";
import type { DesignGet, DesignSet } from "./design-types";

export function createCreateActions(set: DesignSet, get: DesignGet) {
  return {
    addNode: (kind: NodeKind, position: Vec2): NodeId | null => {
      const state = get();

      if (
        kind === "clients" &&
        state.architecture.nodes.some((node) => node.params.kind === "clients")
      ) {
        return null;
      }

      const nextId = newNodeId();
      const count = state.architecture.nodes.filter((node) => node.params.kind === kind).length;
      const label =
        count === 0
          ? COMPONENT_CATALOG[kind].label
          : `${COMPONENT_CATALOG[kind].label} ${count + 1}`;
      const node: ArchNode = {
        id: nextId,
        label,
        position: { x: position.x, y: position.y },
        region: DEFAULT_REGION,
        zone: DEFAULT_ZONE,
        params: defaultComponentParams(kind),
      };

      set({
        ...historyFor(state, {
          ...state.architecture,
          nodes: [...state.architecture.nodes, node],
        }),
        selection: { type: "node", id: nextId },
      });

      return nextId;
    },

    addEdge: (source: NodeId, target: NodeId): EdgeId | null => {
      const state = get();
      const sourceNode = state.architecture.nodes.find((node) => node.id === source);
      const targetNode = state.architecture.nodes.find((node) => node.id === target);

      if (!sourceNode || !targetNode || source === target) {
        return null;
      }

      if (targetNode.params.kind === "clients") {
        return null;
      }

      const duplicate = state.architecture.edges.some(
        (edge) => edge.source === source && edge.target === target,
      );

      if (duplicate) {
        return null;
      }

      const nextId = newEdgeId();
      const edge: ArchEdge = { id: nextId, source, target };

      set({
        ...historyFor(state, {
          ...state.architecture,
          edges: [...state.architecture.edges, edge],
        }),
        selection: { type: "edge", id: nextId },
      });

      return nextId;
    },

    duplicateSelectedNode: (): NodeId | null => {
      const state = get();

      if (state.selection?.type !== "node") {
        return null;
      }

      const source = state.architecture.nodes.find((node) => node.id === state.selection?.id);

      if (!source || source.params.kind === "clients") {
        return null;
      }

      const nextId = newNodeId();
      const duplicate: ArchNode = {
        ...source,
        id: nextId,
        label: `${source.label} copy`,
        position: { x: source.position.x + 32, y: source.position.y + 32 },
      };

      set({
        ...historyFor(state, {
          ...state.architecture,
          nodes: [...state.architecture.nodes, duplicate],
        }),
        selection: { type: "node", id: nextId },
      });

      return nextId;
    },
  };
}
