import { componentParamsSchema, type ComponentParams } from "../model/schema";
import type { NodeId, RegionId, Vec2, ZoneId } from "../model/types";
import { historyFor } from "./design-history";
import type { DesignGet, DesignSet } from "./design-types";

export function createEditActions(set: DesignSet, get: DesignGet) {
  return {
    moveNode: (id: NodeId, position: Vec2) => {
      set((state) => ({
        architecture: {
          ...state.architecture,
          nodes: state.architecture.nodes.map((node) =>
            node.id === id ? { ...node, position: { x: position.x, y: position.y } } : node,
          ),
        },
      }));
    },

    updateNodeLabel: (id: NodeId, label: string): boolean => {
      const state = get();
      const trimmed = label.trim();
      const node = state.architecture.nodes.find((item) => item.id === id);

      if (!node || trimmed.length === 0 || node.label === trimmed) {
        return false;
      }

      set(
        historyFor(state, {
          ...state.architecture,
          nodes: state.architecture.nodes.map((item) =>
            item.id === id ? Object.assign({}, item, { label: trimmed }) : item,
          ),
        }),
      );

      return true;
    },

    updateNodeParams: (id: NodeId, params: ComponentParams): boolean => {
      const state = get();
      const parsed = componentParamsSchema.safeParse(params);
      const node = state.architecture.nodes.find((item) => item.id === id);

      if (!parsed.success || !node || node.params.kind !== parsed.data.kind) {
        return false;
      }

      set(
        historyFor(state, {
          ...state.architecture,
          nodes: state.architecture.nodes.map((item) =>
            item.id === id ? Object.assign({}, item, { params: parsed.data }) : item,
          ),
        }),
      );

      return true;
    },

    updateNodePlacement: (id: NodeId, region: RegionId, zone: ZoneId): boolean => {
      const state = get();
      const node = state.architecture.nodes.find((item) => item.id === id);

      if (!node || (node.region === region && node.zone === zone)) {
        return false;
      }

      set(
        historyFor(state, {
          ...state.architecture,
          nodes: state.architecture.nodes.map((item) =>
            item.id === id ? Object.assign({}, item, { region, zone }) : item,
          ),
        }),
      );

      return true;
    },
  };
}
