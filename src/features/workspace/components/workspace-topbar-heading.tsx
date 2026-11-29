import { Link } from "react-router";

import type { RunStatus } from "@/features/simulation";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";

const STATUS_LABEL: Record<RunStatus, string> = {
  idle: "Ready",
  running: "Running",
  passed: "Passed",
  failed: "Failed",
  stopped: "Stopped",
};

const STATUS_CLASS: Record<RunStatus, string> = {
  idle: "text-muted-foreground",
  running: "border-health-ok/40 bg-health-ok/10 text-health-ok",
  passed: "border-health-ok/40 bg-health-ok/10 text-health-ok",
  failed: "border-health-fail/40 bg-health-fail/10 text-health-fail",
  stopped: "border-health-warm/40 bg-health-warm/10 text-health-warm",
};

type WorkspaceTopbarHeadingProps = {
  readonly challengeTitle: string;
  readonly status: RunStatus;
};

export function WorkspaceTopbarHeading({ challengeTitle, status }: WorkspaceTopbarHeadingProps) {
  return (
    <>
      <Button variant="ghost" size="sm" nativeButton={false} render={<Link to="/" />}>
        Challenges
      </Button>
      <span className="text-muted-foreground">/</span>
      <h1 className="text-sm font-medium">{challengeTitle}</h1>
      <Badge variant="outline" className={STATUS_CLASS[status]} aria-live="polite">
        {STATUS_LABEL[status]}
      </Badge>
    </>
  );
}
