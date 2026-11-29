import { AlertTriangle } from "lucide-react";

import { Badge } from "@/shared/ui/badge";
import { DialogDescription, DialogHeader, DialogTitle } from "@/shared/ui/dialog";

import type { FailedRunOutcome } from "../types";

const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

function reasonLabel(reason: FailedRunOutcome["reason"]): string {
  switch (reason.type) {
    case "errorRate":
      return "Error rate crossed the challenge limit";
    case "latencySlo":
      return "p95 latency crossed the SLO";
    case "queueOverflow":
      return "A queue filled up and dropped work";
    case "storageExhausted":
      return "The database ran out of storage";
    case "timeout":
      return "The run timed out before the target was held";
  }
}

type FailureReportHeaderProps = {
  readonly challengeTitle: string;
  readonly outcome: FailedRunOutcome;
};

export function FailureReportHeader({ challengeTitle, outcome }: FailureReportHeaderProps) {
  return (
    <DialogHeader>
      <div className="flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-lg bg-health-fail/15 text-health-fail">
          <AlertTriangle className="size-4" />
        </span>
        <Badge variant="outline" className="border-health-fail/40 text-health-fail">
          Run failed
        </Badge>
      </div>
      <DialogTitle className="text-xl leading-tight">
        Your system fell over at {NUMBER_FORMAT.format(outcome.atUsers)} users.
      </DialogTitle>
      <DialogDescription>
        {challengeTitle} · {reasonLabel(outcome.reason)}
      </DialogDescription>
    </DialogHeader>
  );
}
