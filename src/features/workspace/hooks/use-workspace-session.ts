import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useSearchParams } from "react-router";

import {
  decodeArchitecture,
  selectArchitecture,
  useDesignStore,
  type Architecture,
  type EdgeId,
  type NodeHealth,
  type NodeId,
} from "@/features/architecture";
import {
  defaultLoadModifiersFor,
  runConfigForChallenge,
  starterArchitectureFor,
  type Challenge,
  type ChallengeRunConfig,
  type LoadModifiers,
} from "@/features/challenges";
import { useAttemptStore } from "@/features/progress";
import { isSimSpeed, useSettingsStore, type SimSpeed } from "@/features/settings";
import {
  selectRunResult,
  selectRunStatus,
  selectRunStep,
  useRunSimulation,
  useRunStore,
  validateFailureScenarios,
  type RunResult,
  type RunStatus,
  type SimulationStep,
} from "@/features/simulation";

type WorkspaceSession = {
  readonly status: RunStatus;
  readonly running: boolean;
  readonly step: SimulationStep | null;
  readonly result: RunResult | null;
  readonly runConfig: ChallengeRunConfig;
  readonly scenarioIssueMessages: readonly string[];
  readonly nodeHealthById: ReadonlyMap<NodeId, NodeHealth> | undefined;
  readonly edgeFlowById: ReadonlyMap<EdgeId, number> | undefined;
  readonly loadModifiers: LoadModifiers;
  readonly setLoadModifiers: (next: LoadModifiers) => void;
  readonly simSpeed: SimSpeed;
  readonly runArchitectureRef: RefObject<Architecture>;
  readonly start: () => void;
  readonly stop: () => void;
  readonly changeSpeed: (speed: SimSpeed) => void;
};

export function useWorkspaceSession(challenge: Challenge): WorkspaceSession {
  const [searchParams] = useSearchParams();
  const architecture = useDesignStore(selectArchitecture);
  const loadArchitecture = useDesignStore((state) => state.loadArchitecture);
  const saveDesign = useAttemptStore((state) => state.saveDesign);
  const resetRun = useRunStore((state) => state.resetRun);
  const status = useRunStore(selectRunStatus);
  const step = useRunStore(selectRunStep);
  const result = useRunStore(selectRunResult);
  const { startRun, stopRun, setRunSpeed } = useRunSimulation();
  const simSpeed = useSettingsStore((state) => state.settings.simSpeed);
  const setSimSpeed = useSettingsStore((state) => state.setSimSpeed);
  const [loadModifiers, setLoadModifiers] = useState<LoadModifiers>(() =>
    defaultLoadModifiersFor(challenge),
  );
  const runArchitectureRef = useRef<Architecture>(architecture);

  useState(() => {
    const sharedDesign = decodeArchitecture(searchParams.get("design") ?? "");
    const savedDesign = useAttemptStore.getState().designs[challenge.id];
    loadArchitecture(
      sharedDesign ??
        savedDesign ??
        challenge.starterArchitecture ??
        starterArchitectureFor(challenge.id),
    );
    resetRun();
    return true;
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      saveDesign(challenge.id, architecture);
    }, 500);

    return () => {
      window.clearTimeout(timer);
    };
  }, [architecture, challenge.id, saveDesign]);

  const runConfig = useMemo(() => runConfigForChallenge(challenge), [challenge]);
  const activeRunConfig = useMemo(
    () => ({ ...runConfig, loadModifiers }),
    [loadModifiers, runConfig],
  );
  const scenarioIssueMessages = useMemo(
    () =>
      validateFailureScenarios(architecture.nodes, runConfig.failureScenarios ?? []).map(
        (issue) => issue.message,
      ),
    [architecture.nodes, runConfig.failureScenarios],
  );
  const running = status === "running";

  const nodeHealthById = useMemo<ReadonlyMap<NodeId, NodeHealth> | undefined>(() => {
    if (!step) {
      return undefined;
    }

    return new Map(step.nodes.map((node) => [node.nodeId, node]));
  }, [step]);

  const edgeFlowById = useMemo<ReadonlyMap<EdgeId, number> | undefined>(() => {
    if (!step) {
      return undefined;
    }

    return new Map(step.edges.map((edge) => [edge.edgeId, edge.rps]));
  }, [step]);

  const start = useCallback(() => {
    runArchitectureRef.current = architecture;
    startRun(architecture, activeRunConfig, simSpeed);
  }, [activeRunConfig, architecture, simSpeed, startRun]);

  const changeSpeed = useCallback(
    (speed: SimSpeed) => {
      if (!isSimSpeed(speed)) {
        return;
      }

      setSimSpeed(speed);
      setRunSpeed(speed);
    },
    [setRunSpeed, setSimSpeed],
  );

  return {
    status,
    running,
    step,
    result,
    runConfig,
    scenarioIssueMessages,
    nodeHealthById,
    edgeFlowById,
    loadModifiers,
    setLoadModifiers,
    simSpeed,
    runArchitectureRef,
    start,
    stop: stopRun,
    changeSpeed,
  };
}
