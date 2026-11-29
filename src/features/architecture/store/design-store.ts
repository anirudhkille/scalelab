import { create } from "zustand";

import { architectureMonthlyCostUsd } from "../model/catalog";
import type { ArchEdge, ArchNode, Architecture } from "../model/schema";
import type { EdgeId, NodeId } from "../model/types";
import { createCreateActions } from "./design-create-actions";
import { createEditActions } from "./design-edit-actions";
import { createHistoryActions } from "./design-history";
import { createRemoveActions } from "./design-remove-actions";
import type { DesignSelection, DesignState } from "./design-types";

export type { DesignSelection, DesignState } from "./design-types";

const EMPTY_ARCHITECTURE: Architecture = {
  nodes: [],
  edges: [],
  schemaVersion: 1,
};

export const useDesignStore = create<DesignState>()((set, get) => ({
  architecture: EMPTY_ARCHITECTURE,
  selection: null,
  past: [],
  future: [],

  ...createCreateActions(set, get),
  ...createEditActions(set, get),
  ...createHistoryActions(set, get),
  ...createRemoveActions(set, get),

  selectNode: (id: NodeId) => {
    if (!get().architecture.nodes.some((node) => node.id === id)) {
      return;
    }

    set({ selection: { type: "node", id } });
  },

  selectEdge: (id: EdgeId) => {
    if (!get().architecture.edges.some((edge) => edge.id === id)) {
      return;
    }

    set({ selection: { type: "edge", id } });
  },

  clearSelection: () => {
    set({ selection: null });
  },
}));

export const selectArchitecture = (state: DesignState): Architecture => state.architecture;
export const selectSelection = (state: DesignState): DesignSelection => state.selection;

export const selectSelectedNode = (state: DesignState): ArchNode | null => {
  if (state.selection?.type !== "node") {
    return null;
  }

  return state.architecture.nodes.find((node) => node.id === state.selection?.id) ?? null;
};

export const selectSelectedEdge = (state: DesignState): ArchEdge | null => {
  if (state.selection?.type !== "edge") {
    return null;
  }

  return state.architecture.edges.find((edge) => edge.id === state.selection?.id) ?? null;
};

export const selectCostUsd = (state: DesignState): number =>
  architectureMonthlyCostUsd(state.architecture);

export const selectCanUndo = (state: DesignState): boolean => state.past.length > 0;
export const selectCanRedo = (state: DesignState): boolean => state.future.length > 0;
export const selectNodeCount = (state: DesignState): number => state.architecture.nodes.length;
export const selectEdgeCount = (state: DesignState): number => state.architecture.edges.length;
