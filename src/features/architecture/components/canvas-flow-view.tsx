import { useCallback, type ReactNode } from "react";
import {
  Background,
  BackgroundVariant,
  ConnectionLineType,
  Controls,
  Panel,
  ReactFlow,
  type ReactFlowInstance,
} from "@xyflow/react";

import type { CanvasInteractionHandlers } from "../hooks/use-canvas-interactions";
import type { GraphIssue } from "../model/graph";
import { ArchitectureEdge, type ArchitectureFlowEdge } from "./architecture-edge";
import { ArchitectureNode, type ArchitectureFlowNode } from "./architecture-node";
import { CanvasToolbar } from "./canvas-toolbar";
import { ValidationPanel } from "./validation-panel";

const NODE_TYPES = { architecture: ArchitectureNode };
const EDGE_TYPES = { architecture: ArchitectureEdge };
const CONNECTION_LINE_STYLE = { stroke: "var(--edge-active)", strokeWidth: 2 };
const SNAP_GRID: [number, number] = [16, 16];
const FIT_VIEW_OPTIONS = { padding: 0.2 };

type CanvasFlowViewProps = {
  readonly nodes: ArchitectureFlowNode[];
  readonly edges: ArchitectureFlowEdge[];
  readonly handlers: CanvasInteractionHandlers;
  readonly issues: readonly GraphIssue[];
  readonly extraIssues: readonly string[];
  readonly locked: boolean;
  readonly overlay?: ReactNode;
};

export function CanvasFlowView({
  nodes,
  edges,
  handlers,
  issues,
  extraIssues,
  locked,
  overlay,
}: CanvasFlowViewProps) {
  const handleInit = useCallback(
    (instance: ReactFlowInstance<ArchitectureFlowNode, ArchitectureFlowEdge>) => {
      void instance.fitView(FIT_VIEW_OPTIONS);
    },
    [],
  );

  return (
    <div
      data-scalelab-canvas
      className="relative h-full min-h-105 w-full bg-canvas-bg"
      onDragOver={handlers.onDragOver}
      onDrop={handlers.onDrop}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={NODE_TYPES}
        edgeTypes={EDGE_TYPES}
        onInit={handleInit}
        onNodesChange={handlers.onNodesChange}
        onEdgesChange={handlers.onEdgesChange}
        onConnect={handlers.onConnect}
        onNodeClick={handlers.onNodeClick}
        onEdgeClick={handlers.onEdgeClick}
        onPaneClick={handlers.onPaneClick}
        onNodeDragStart={handlers.onNodeDragStart}
        onNodeDragStop={handlers.onNodeDragStop}
        connectionLineType={ConnectionLineType.SmoothStep}
        connectionLineStyle={CONNECTION_LINE_STYLE}
        deleteKeyCode={null}
        multiSelectionKeyCode={null}
        nodesDraggable={!locked}
        nodesConnectable={!locked}
        nodeDragThreshold={6}
        fitView
        fitViewOptions={FIT_VIEW_OPTIONS}
        minZoom={0.25}
        maxZoom={1.6}
        snapToGrid
        snapGrid={SNAP_GRID}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="var(--canvas-grid)" />
        <Controls position="bottom-left" showInteractive={false} />
        <CanvasToolbar locked={locked} />
        <Panel position="bottom-right">
          <ValidationPanel issues={issues} extraIssues={extraIssues} />
        </Panel>
      </ReactFlow>

      {overlay ? <div className="pointer-events-none absolute inset-0 z-10">{overlay}</div> : null}
    </div>
  );
}
