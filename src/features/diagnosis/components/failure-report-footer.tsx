import { GitCompareArrows, RefreshCw, Sparkles, Wrench } from "lucide-react";

import { Button } from "@/shared/ui/button";
import { DialogFooter } from "@/shared/ui/dialog";

type FailureReportFooterProps = {
  readonly canShowSample: boolean;
  readonly canCompare: boolean;
  readonly confirmSample: boolean;
  readonly onSampleAction: () => void;
  readonly onCompare: () => void;
  readonly onEditDesign: () => void;
  readonly onRunAgain: () => void;
};

export function FailureReportFooter({
  canShowSample,
  canCompare,
  confirmSample,
  onSampleAction,
  onCompare,
  onEditDesign,
  onRunAgain,
}: FailureReportFooterProps) {
  return (
    <DialogFooter className="flex-col items-stretch gap-2 sm:flex-row sm:items-center">
      {canShowSample ? (
        <Button
          variant={confirmSample ? "destructive" : "ghost"}
          size="sm"
          className="sm:mr-auto"
          onClick={onSampleAction}
        >
          <Sparkles data-icon="inline-start" />
          {confirmSample ? "Confirm: replace design" : "Show sample solution"}
        </Button>
      ) : (
        <span className="text-[11px] text-muted-foreground sm:mr-auto">
          Sample solution unlocks after 3 failed runs.
        </span>
      )}
      {canCompare ? (
        <Button variant="ghost" size="sm" onClick={onCompare}>
          <GitCompareArrows data-icon="inline-start" />
          Compare
        </Button>
      ) : null}
      <Button variant="outline" size="sm" onClick={onEditDesign}>
        <Wrench data-icon="inline-start" />
        Edit design
      </Button>
      <Button size="sm" onClick={onRunAgain}>
        <RefreshCw data-icon="inline-start" />
        Run again
      </Button>
    </DialogFooter>
  );
}
