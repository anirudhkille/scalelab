import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";

import { useDesignStore, type Architecture } from "@/features/architecture";
import { referenceArchitectureFor, type Challenge } from "@/features/challenges";
import { diagnoseFailure, type FailureDiagnosis } from "@/features/diagnosis";
import {
  attemptFromResult,
  selectAttempts,
  useAttemptStore,
  type AttemptRecord,
  type AttemptScore,
} from "@/features/progress";
import {
  selectRunHistory,
  selectRunTimeline,
  useRunStore,
  type RunChartSample,
  type RunResult,
  type SimulationStep,
} from "@/features/simulation";

type DialogKind = "result" | "failure" | null;

type RunReport = {
  readonly result: RunResult;
  readonly score: AttemptScore;
  readonly attempt: AttemptRecord;
  readonly diagnosis: FailureDiagnosis | null;
};

type ComparePair = {
  readonly current: AttemptRecord;
  readonly previous: AttemptRecord;
};

type WorkspaceFeedback = {
  readonly report: RunReport | null;
  readonly dialog: DialogKind;
  readonly comparePair: ComparePair | null;
  readonly history: readonly RunChartSample[];
  readonly timeline: readonly SimulationStep[];
  readonly hintsShown: number;
  readonly failedAttempts: number;
  readonly previousAttempt: AttemptRecord | undefined;
  readonly reset: () => void;
  readonly dialogOpenChange: (open: boolean) => void;
  readonly editDesign: () => void;
  readonly nextHint: () => void;
  readonly compare: () => void;
  readonly compareOpenChange: (open: boolean) => void;
  readonly restorePrevious: (attempt: AttemptRecord) => void;
  readonly showSampleSolution: () => void;
};

function createRunReport(
  result: RunResult,
  architecture: Architecture,
  challenge: Challenge,
): RunReport {
  const diagnosis =
    result.outcome.status === "failed"
      ? diagnoseFailure(architecture, challenge.requirements, result)
      : null;
  const scored = attemptFromResult({
    challengeId: challenge.id,
    architecture,
    requirements: challenge.requirements,
    maxUsersSustained: result.maxUsersSustained,
    costUsd: result.monthlyCostUsd,
    ...(result.availabilityRatio === undefined
      ? {}
      : { availabilityRatio: result.availabilityRatio }),
    ...(diagnosis === null ? {} : { failureSummary: diagnosis.headline }),
  });

  return { result, score: scored.score, attempt: scored.attempt, diagnosis };
}

export function useWorkspaceFeedback(
  challenge: Challenge,
  result: RunResult | null,
  runArchitectureRef: RefObject<Architecture>,
): WorkspaceFeedback {
  const attempts = useAttemptStore(selectAttempts);
  const addAttempt = useAttemptStore((state) => state.addAttempt);
  const saveDesign = useAttemptStore((state) => state.saveDesign);
  const loadArchitecture = useDesignStore((state) => state.loadArchitecture);
  const resetRun = useRunStore((state) => state.resetRun);
  const history = useRunStore(selectRunHistory);
  const timeline = useRunStore(selectRunTimeline);
  const hintsUnlocked = useAttemptStore((state) => state.hintsUnlocked[challenge.id] ?? 0);
  const setHintsUnlocked = useAttemptStore((state) => state.setHintsUnlocked);
  const [report, setReport] = useState<RunReport | null>(null);
  const [dialog, setDialog] = useState<DialogKind>(null);
  const [comparePair, setComparePair] = useState<ComparePair | null>(null);
  const recordedResultRef = useRef<RunResult | null>(null);

  useEffect(() => {
    if (!result || recordedResultRef.current === result) {
      return;
    }

    recordedResultRef.current = result;
    const next = createRunReport(result, runArchitectureRef.current, challenge);
    addAttempt(next.attempt);
    setReport(next);
    setDialog(result.outcome.status === "passed" ? "result" : "failure");
  }, [addAttempt, challenge, result, runArchitectureRef]);

  const failedAttempts = useMemo(
    () =>
      attempts.filter((attempt) => attempt.challengeId === challenge.id && attempt.stars === 0)
        .length,
    [attempts, challenge.id],
  );

  const previousAttempt = useMemo(() => {
    const currentId = report?.attempt.id;

    return attempts.find(
      (attempt) => attempt.challengeId === challenge.id && attempt.id !== currentId,
    );
  }, [attempts, challenge.id, report?.attempt.id]);

  const hintsShown = Math.min(hintsUnlocked, challenge.hints.length);

  const reset = useCallback(() => {
    setDialog(null);
    setReport(null);
  }, []);

  const dialogOpenChange = useCallback((open: boolean) => {
    if (!open) {
      setDialog(null);
    }
  }, []);

  const editDesign = useCallback(() => {
    setDialog(null);
  }, []);

  const nextHint = useCallback(() => {
    setHintsUnlocked(challenge.id, Math.min(hintsShown + 1, challenge.hints.length));
  }, [challenge.hints.length, challenge.id, hintsShown, setHintsUnlocked]);

  const compare = useCallback(() => {
    if (!report || !previousAttempt) {
      return;
    }

    setComparePair({ current: report.attempt, previous: previousAttempt });
  }, [previousAttempt, report]);

  const compareOpenChange = useCallback((open: boolean) => {
    if (!open) {
      setComparePair(null);
    }
  }, []);

  const restorePrevious = useCallback(
    (attempt: AttemptRecord) => {
      loadArchitecture(attempt.architecture);
      saveDesign(attempt.challengeId, attempt.architecture);
      resetRun();
      setReport(null);
      setDialog(null);
      setComparePair(null);
    },
    [loadArchitecture, resetRun, saveDesign],
  );

  const showSampleSolution = useCallback(() => {
    const reference = challenge.referenceSolution ?? referenceArchitectureFor(challenge.id);
    loadArchitecture(reference);
    saveDesign(challenge.id, reference);
    resetRun();
    setReport(null);
    setDialog(null);
  }, [challenge.id, challenge.referenceSolution, loadArchitecture, resetRun, saveDesign]);

  return {
    report,
    dialog,
    comparePair,
    history,
    timeline,
    hintsShown,
    failedAttempts,
    previousAttempt,
    reset,
    dialogOpenChange,
    editDesign,
    nextHint,
    compare,
    compareOpenChange,
    restorePrevious,
    showSampleSolution,
  };
}
