import type { ArchNode, Architecture, NodeId } from "@/features/architecture";
import type { ChallengeRequirements } from "@/features/challenges";
import type { NodeSnapshot, RunResult } from "@/features/simulation";

import { DIAGNOSIS_RULES } from "./rules/catalog";
import type { DiagnosisContext, DiagnosisEvidence, FailureDiagnosis, TrafficMix } from "./types";

export function trafficMixFor(requirements: ChallengeRequirements): TrafficMix {
  const writeRatio = Math.max(0, 1 - requirements.readRatio - requirements.staticRatio);

  if (requirements.staticRatio >= 0.4) {
    return "staticHeavy";
  }

  if (writeRatio >= 0.5) {
    return "writeHeavy";
  }

  if (requirements.readRatio >= 0.5) {
    return "readHeavy";
  }

  return "balanced";
}

function findRootSnapshot(result: RunResult, nodeId: NodeId): NodeSnapshot | null {
  return result.finalStep.nodes.find((snapshot) => snapshot.nodeId === nodeId) ?? null;
}

function findRootNode(architecture: Architecture, nodeId: NodeId): ArchNode | null {
  return architecture.nodes.find((node) => node.id === nodeId) ?? null;
}

function evidenceFor(
  result: RunResult,
  requirements: ChallengeRequirements,
  rootSnapshot: NodeSnapshot | null,
): DiagnosisEvidence {
  return {
    users: result.finalStep.metrics.users,
    nodeUtilizationRatio: rootSnapshot?.utilizationRatio ?? null,
    queueDepth: rootSnapshot?.queueDepth ?? null,
    errorRatio: result.finalStep.metrics.errorRatio,
    p95LatencyMs: result.finalStep.metrics.p95LatencyMs,
    latencySloMs: requirements.latencyP95Ms,
    monthlyCostUsd: result.monthlyCostUsd,
    monthlyBudgetUsd: requirements.monthlyBudgetUsd,
  };
}

/**
 * Build the explanation for a failed run.
 *
 * The simulation decides which node failed first. This layer turns that node,
 * the challenge shape and the rule catalog into a human-readable report.
 */
export function diagnoseFailure(
  architecture: Architecture,
  requirements: ChallengeRequirements,
  result: RunResult,
): FailureDiagnosis | null {
  const outcome = result.outcome;
  if (outcome.status !== "failed") {
    return null;
  }

  const rootSnapshot = findRootSnapshot(result, outcome.rootCauseNodeId);
  const rootNode = findRootNode(architecture, outcome.rootCauseNodeId);

  const context: DiagnosisContext = {
    architecture,
    requirements,
    result,
    outcome,
    rootNode,
    rootSnapshot,
    trafficMix: trafficMixFor(requirements),
    nodes: architecture.nodes,
    snapshots: result.finalStep.nodes,
    finalStep: result.finalStep,
    overBudget: result.monthlyCostUsd > requirements.monthlyBudgetUsd,
  };

  const rule = DIAGNOSIS_RULES.find((candidate) => candidate.matches(context));
  if (!rule) {
    return null;
  }

  return {
    ruleId: rule.id,
    headline: rule.headline,
    primaryBottleneckNodeId: rootNode?.id ?? null,
    primaryBottleneckLabel: rootNode?.label ?? "Architecture",
    summary: rule.summary(context),
    whyItMatters: rule.whyItMatters,
    nudge: rule.nudge,
    evidence: evidenceFor(result, requirements, rootSnapshot),
  };
}
