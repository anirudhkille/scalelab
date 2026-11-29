import type { StoreApi } from "zustand";

import type { Architecture, ComponentParams } from "../model/schema";
import type { EdgeId, NodeId, NodeKind, RegionId, Vec2, ZoneId } from "../model/types";

export type DesignSelection =
  | { readonly type: "node"; readonly id: NodeId }
  | { readonly type: "edge"; readonly id: EdgeId }
  | null;

export type DesignState = {
  architecture: Architecture;
  selection: DesignSelection;
  past: Architecture[];
  future: Architecture[];
  loadArchitecture: (architecture: Architecture) => void;
  addNode: (kind: NodeKind, position: Vec2) => NodeId | null;
  addEdge: (source: NodeId, target: NodeId) => EdgeId | null;
  moveNode: (id: NodeId, position: Vec2) => void;
  commitHistory: (snapshot: Architecture) => void;
  updateNodeLabel: (id: NodeId, label: string) => boolean;
  updateNodeParams: (id: NodeId, params: ComponentParams) => boolean;
  updateNodePlacement: (id: NodeId, region: RegionId, zone: ZoneId) => boolean;
  removeNode: (id: NodeId) => boolean;
  removeEdge: (id: EdgeId) => boolean;
  duplicateSelectedNode: () => NodeId | null;
  selectNode: (id: NodeId) => void;
  selectEdge: (id: EdgeId) => void;
  clearSelection: () => void;
  undo: () => void;
  redo: () => void;
};

export type DesignSet = StoreApi<DesignState>["setState"];
export type DesignGet = StoreApi<DesignState>["getState"];
