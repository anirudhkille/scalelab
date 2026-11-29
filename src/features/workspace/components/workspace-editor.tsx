import { useCallback } from "react";

import { useDesignShortcuts } from "@/features/architecture";
import { referenceArchitectureFor, type Challenge } from "@/features/challenges";
import { FailureReportDialog } from "@/features/diagnosis";
import { LiveMetricsPanel, ReplayScrubber } from "@/features/playback";
import { AttemptCompareDialog, ResultDialog } from "@/features/progress";
import { PageMeta } from "@/shared/seo";

import { useWorkspaceFeedback } from "../hooks/use-workspace-feedback";
import { useWorkspaceSession } from "../hooks/use-workspace-session";
import { WorkspaceStagePanel } from "./workspace-stage-panel";
import { WorkspaceTopbar } from "./workspace-topbar";

type WorkspaceEditorProps = {
  readonly challenge: Challenge;
};

export function WorkspaceEditor({ challenge }: WorkspaceEditorProps) {
  const session = useWorkspaceSession(challenge);
  const feedback = useWorkspaceFeedback(challenge, session.result, session.runArchitectureRef);
  const { report, dialog, comparePair, history, timeline, reset } = feedback;
  const { start } = session;

  const handleRun = useCallback(() => {
    reset();
    start();
  }, [reset, start]);

  useDesignShortcuts(!session.running);

  const failedOutcome = report?.result.outcome.status === "failed" ? report.result.outcome : null;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageMeta
        title={`${challenge.title} — ScaleLab`}
        description={`Practice the ${challenge.title} challenge: ${challenge.concepts.slice(0, 3).join(", ")}. Build the system, run the load test, and diagnose the bottleneck.`}
        path={`/challenge/${challenge.id}`}
      />

      <WorkspaceTopbar
        challenge={challenge}
        status={session.status}
        speed={session.simSpeed}
        scenarioIssues={session.scenarioIssueMessages}
        loadModifiers={session.loadModifiers}
        onLoadModifiersChange={session.setLoadModifiers}
        onRun={handleRun}
        onStop={session.stop}
        onSpeedChange={session.changeSpeed}
      />

      <WorkspaceStagePanel
        running={session.running}
        nodeHealthById={session.nodeHealthById}
        edgeFlowById={session.edgeFlowById}
        crowdUsers={session.step?.metrics.users}
        scenarioIssues={session.scenarioIssueMessages}
      />

      <LiveMetricsPanel
        p95SloMs={session.runConfig.requirements.latencyP95Ms}
        maxErrorRatio={session.runConfig.requirements.maxErrorRatio}
      />

      {report?.result.outcome.status === "passed" ? (
        <ResultDialog
          open={dialog === "result"}
          challengeTitle={challenge.title}
          requirements={challenge.requirements}
          score={report.score}
          architecture={report.attempt.architecture}
          reference={challenge.referenceSolution ?? referenceArchitectureFor(challenge.id)}
          maxUsersSustained={report.attempt.maxUsersSustained}
          costUsd={report.attempt.costUsd}
          onOpenChange={feedback.dialogOpenChange}
          onRunAgain={handleRun}
          onEditDesign={feedback.editDesign}
        />
      ) : null}

      {report?.diagnosis && failedOutcome ? (
        <FailureReportDialog
          key={report.attempt.id}
          open={dialog === "failure"}
          challengeTitle={challenge.title}
          requirements={challenge.requirements}
          diagnosis={report.diagnosis}
          outcome={failedOutcome}
          finalStep={report.result.finalStep}
          history={history}
          hints={challenge.hints}
          hintsShown={feedback.hintsShown}
          failedAttempts={feedback.failedAttempts}
          canShowSample={feedback.failedAttempts >= 3}
          canCompare={feedback.previousAttempt !== undefined}
          replay={<ReplayScrubber architecture={report.attempt.architecture} timeline={timeline} />}
          onOpenChange={feedback.dialogOpenChange}
          onShowNextHint={feedback.nextHint}
          onCompare={feedback.compare}
          onRunAgain={handleRun}
          onEditDesign={feedback.editDesign}
          onShowSampleSolution={feedback.showSampleSolution}
        />
      ) : null}

      {comparePair ? (
        <AttemptCompareDialog
          open
          challengeTitle={challenge.title}
          current={comparePair.current}
          previous={comparePair.previous}
          onOpenChange={feedback.compareOpenChange}
          onRestorePrevious={feedback.restorePrevious}
        />
      ) : null}
    </div>
  );
}
