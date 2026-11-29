import type { Architecture } from "@/features/architecture";
import type { NodeSnapshot, SimulationStep } from "@/features/simulation";

export const SATURATION_THRESHOLD = 0.95;

export type SaturationPoint = {
  readonly timeSec: number;
  readonly nodeId: string;
  readonly label: string;
};

export function nodeLabel(architecture: Architecture, nodeId: string): string {
  return architecture.nodes.find((node) => node.id === nodeId)?.label ?? nodeId;
}

export function firstSaturation(
  architecture: Architecture,
  timeline: readonly SimulationStep[],
): SaturationPoint | null {
  for (const step of timeline) {
    for (const node of step.nodes) {
      if (node.utilizationRatio >= SATURATION_THRESHOLD || node.droppedRps > 0) {
        return {
          timeSec: step.timeSec,
          nodeId: node.nodeId,
          label: nodeLabel(architecture, node.nodeId),
        };
      }
    }
  }

  return null;
}

export function frameTime(step: SimulationStep | undefined): string {
  return step ? `${step.timeSec.toFixed(1)}s` : "—";
}

export function nodeRows(nodes: readonly NodeSnapshot[]): readonly NodeSnapshot[] {
  return nodes.toSorted((left, right) => right.utilizationRatio - left.utilizationRatio);
}
