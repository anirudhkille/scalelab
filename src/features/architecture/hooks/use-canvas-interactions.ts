import { useCallback, useRef, type DragEvent, type MouseEvent as ReactMouseEvent } from "react";
import {
  useReactFlow,
  type Connection,
  type OnEdgesChange,
  type OnNodesChange,
} from "@xyflow/react";
import { toast } from "sonner";

import type { ArchitectureFlowEdge } from "../components/architecture-edge";
import type { ArchitectureFlowNode } from "../components/architecture-node";
import { COMPONENT_DRAG_MIME, NODE_CARD_HEIGHT, NODE_CARD_WIDTH } from "../model/editor";
import { asEdgeId, asNodeId } from "../model/ids";
import type { Architecture } from "../model/schema";
import { isNodeKind, type NodeKind } from "../model/types";
import { useDesignStore } from "../store/design-store";

const INVALID_CONNECTION_MESSAGE =
  "That connection is not valid. Check for duplicates or self-links.";

function addNodeErrorMessage(kind: NodeKind): string {
  return kind === "clients"
    ? "The design already has a traffic source."
    : "Could not add that component.";
}

export type CanvasInteractionHandlers = {
  readonly onNodesChange: OnNodesChange<ArchitectureFlowNode>;
  readonly onEdgesChange: OnEdgesChange<ArchitectureFlowEdge>;
  readonly onConnect: (connection: Connection) => void;
  readonly onNodeClick: (event: ReactMouseEvent, node: ArchitectureFlowNode) => void;
  readonly onEdgeClick: (event: ReactMouseEvent, edge: ArchitectureFlowEdge) => void;
  readonly onPaneClick: () => void;
  readonly onNodeDragStart: () => void;
  readonly onNodeDragStop: () => void;
  readonly onDragOver: (event: DragEvent<HTMLDivElement>) => void;
  readonly onDrop: (event: DragEvent<HTMLDivElement>) => void;
};

export function useCanvasInteractions(locked: boolean): CanvasInteractionHandlers {
  const addNode = useDesignStore((state) => state.addNode);
  const addEdge = useDesignStore((state) => state.addEdge);
  const moveNode = useDesignStore((state) => state.moveNode);
  const commitHistory = useDesignStore((state) => state.commitHistory);
  const removeNode = useDesignStore((state) => state.removeNode);
  const removeEdge = useDesignStore((state) => state.removeEdge);
  const selectNode = useDesignStore((state) => state.selectNode);
  const selectEdge = useDesignStore((state) => state.selectEdge);
  const clearSelection = useDesignStore((state) => state.clearSelection);
  const { screenToFlowPosition } = useReactFlow();
  const dragSnapshotRef = useRef<Architecture | null>(null);

  const onNodesChange = useCallback<OnNodesChange<ArchitectureFlowNode>>(
    (changes) => {
      for (const change of changes) {
        if (change.type === "position" && change.position) {
          moveNode(asNodeId(change.id), change.position);
        } else if (change.type === "remove") {
          removeNode(asNodeId(change.id));
        }
      }
    },
    [moveNode, removeNode],
  );

  const onEdgesChange = useCallback<OnEdgesChange<ArchitectureFlowEdge>>(
    (changes) => {
      for (const change of changes) {
        if (change.type === "remove") {
          removeEdge(asEdgeId(change.id));
        }
      }
    },
    [removeEdge],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      if (locked || !connection.source || !connection.target) {
        return;
      }

      const id = addEdge(asNodeId(connection.source), asNodeId(connection.target));

      if (!id) {
        toast.error(INVALID_CONNECTION_MESSAGE);
      }
    },
    [addEdge, locked],
  );

  const onNodeClick = useCallback(
    (_event: ReactMouseEvent, node: ArchitectureFlowNode) => selectNode(asNodeId(node.id)),
    [selectNode],
  );

  const onEdgeClick = useCallback(
    (_event: ReactMouseEvent, edge: ArchitectureFlowEdge) => selectEdge(asEdgeId(edge.id)),
    [selectEdge],
  );

  const onNodeDragStart = useCallback(() => {
    dragSnapshotRef.current = useDesignStore.getState().architecture;
  }, []);

  const onNodeDragStop = useCallback(() => {
    const snapshot = dragSnapshotRef.current;
    dragSnapshotRef.current = null;

    if (snapshot) {
      commitHistory(snapshot);
    }
  }, [commitHistory]);

  const onDragOver = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      if (locked) {
        return;
      }

      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
    },
    [locked],
  );

  const onDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();

      if (locked) {
        return;
      }

      const kind = event.dataTransfer.getData(COMPONENT_DRAG_MIME);

      if (!isNodeKind(kind)) {
        return;
      }

      const point = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      const id = addNode(kind, {
        x: point.x - NODE_CARD_WIDTH / 2,
        y: point.y - NODE_CARD_HEIGHT / 2,
      });

      if (!id) {
        toast.error(addNodeErrorMessage(kind));
      }
    },
    [addNode, locked, screenToFlowPosition],
  );

  return {
    onNodesChange,
    onEdgesChange,
    onConnect,
    onNodeClick,
    onEdgeClick,
    onPaneClick: clearSelection,
    onNodeDragStart,
    onNodeDragStop,
    onDragOver,
    onDrop,
  };
}
