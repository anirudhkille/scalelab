import { useCallback, useState, type ReactNode } from "react";

import type { ChallengeRequirements } from "@/features/challenges";
import type { RunChartSample, SimulationStep } from "@/features/simulation";
import { Dialog, DialogContent } from "@/shared/ui/dialog";

import type { FailedRunOutcome, FailureDiagnosis } from "../types";
import { FailureEvidence } from "./failure-evidence";
import { FailureHints } from "./failure-hints";
import { FailureReportFooter } from "./failure-report-footer";
import { FailureReportHeader } from "./failure-report-header";
import { FailureWhyItMatters } from "./failure-why-it-matters";

type FailureReportDialogProps = {
  readonly open: boolean;
  readonly challengeTitle: string;
  readonly requirements: ChallengeRequirements;
  readonly diagnosis: FailureDiagnosis;
  readonly outcome: FailedRunOutcome;
  readonly finalStep: SimulationStep;
  readonly history: readonly RunChartSample[];
  readonly hints: readonly string[];
  readonly hintsShown: number;
  readonly failedAttempts: number;
  readonly canShowSample: boolean;
  readonly canCompare: boolean;
  readonly replay?: ReactNode;
  readonly onOpenChange: (open: boolean) => void;
  readonly onShowNextHint: () => void;
  readonly onCompare: () => void;
  readonly onRunAgain: () => void;
  readonly onEditDesign: () => void;
  readonly onShowSampleSolution: () => void;
};

export function FailureReportDialog({
  open,
  challengeTitle,
  requirements,
  diagnosis,
  outcome,
  finalStep,
  history,
  hints,
  hintsShown,
  failedAttempts,
  canShowSample,
  canCompare,
  replay,
  onOpenChange,
  onShowNextHint,
  onCompare,
  onRunAgain,
  onEditDesign,
  onShowSampleSolution,
}: FailureReportDialogProps) {
  const [confirmSample, setConfirmSample] = useState(false);

  const handleSampleAction = useCallback(() => {
    if (confirmSample) {
      onShowSampleSolution();
      return;
    }

    setConfirmSample(true);
  }, [confirmSample, onShowSampleSolution]);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        setConfirmSample(false);
      }

      onOpenChange(nextOpen);
    },
    [onOpenChange],
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <FailureReportHeader challengeTitle={challengeTitle} outcome={outcome} />

        <section className="rounded-lg border border-health-fail/25 bg-health-fail/5 p-4">
          <p className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Primary bottleneck
          </p>
          <p className="mt-1 font-medium">{diagnosis.primaryBottleneckLabel}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{diagnosis.summary}</p>
        </section>

        <FailureEvidence
          diagnosis={diagnosis}
          requirements={requirements}
          history={history}
          finalStep={finalStep}
        />

        {replay}

        <FailureWhyItMatters whyItMatters={diagnosis.whyItMatters} />

        <FailureHints
          diagnosis={diagnosis}
          hints={hints}
          hintsShown={hintsShown}
          failedAttempts={failedAttempts}
          onShowNextHint={onShowNextHint}
        />

        <FailureReportFooter
          canShowSample={canShowSample}
          canCompare={canCompare}
          confirmSample={confirmSample}
          onSampleAction={handleSampleAction}
          onCompare={onCompare}
          onEditDesign={onEditDesign}
          onRunAgain={onRunAgain}
        />
      </DialogContent>
    </Dialog>
  );
}
