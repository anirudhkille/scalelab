import { ReactFlowProvider } from "@xyflow/react";

import {
  ArchitectureCanvas,
  ComponentPalette,
  InspectorPanel,
  type EdgeId,
  type NodeHealth,
  type NodeId,
} from "@/features/architecture";
import { ParticleLayer } from "@/features/playback";

type WorkspaceStagePanelProps = {
  readonly running: boolean;
  readonly nodeHealthById: ReadonlyMap<NodeId, NodeHealth> | undefined;
  readonly edgeFlowById: ReadonlyMap<EdgeId, number> | undefined;
  readonly crowdUsers: number | undefined;
  readonly scenarioIssues: readonly string[];
};

export function WorkspaceStagePanel({
  running,
  nodeHealthById,
  edgeFlowById,
  crowdUsers,
  scenarioIssues,
}: WorkspaceStagePanelProps) {
  return (
    <ReactFlowProvider>
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[248px_minmax(0,1fr)_320px]">
        <ComponentPalette disabled={running} />
        <ArchitectureCanvas
          nodeHealthById={nodeHealthById}
          edgeFlowById={edgeFlowById}
          crowdUsers={crowdUsers}
          locked={running}
          flowing={running}
          extraIssues={scenarioIssues}
          overlay={<ParticleLayer />}
        />
        <InspectorPanel locked={running} />
      </div>
    </ReactFlowProvider>
  );
}
