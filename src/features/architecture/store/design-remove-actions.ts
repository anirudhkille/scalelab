import type { EdgeId, NodeId } from "../model/types";
import { historyFor } from "./design-history";
import type { DesignGet, DesignSet } from "./design-types";

export function createRemoveActions(set: DesignSet, get: DesignGet) {
  return {
    removeNode: (id: NodeId): boolean => {
      const state = get();
      const node = state.architecture.nodes.find((item) => item.id === id);

      if (!node || node.params.kind === "clients") {
        return false;
      }

      set({
        ...historyFor(state, {
          ...state.architecture,
          nodes: state.architecture.nodes.filter((item) => item.id !== id),
          edges: state.architecture.edges.filter(
            (edge) => edge.source !== id && edge.target !== id,
          ),
        }),
        selection: null,
      });

      return true;
    },

    removeEdge: (id: EdgeId): boolean => {
      const state = get();

      if (!state.architecture.edges.some((edge) => edge.id === id)) {
        return false;
      }

      set({
        ...historyFor(state, {
          ...state.architecture,
          edges: state.architecture.edges.filter((edge) => edge.id !== id),
        }),
        selection: null,
      });

      return true;
    },
  };
}
