import { AlertTriangle, CheckCircle2, CircleDollarSign } from "lucide-react";

import { Badge } from "@/shared/ui/badge";

type WorkspaceToolbarBadgesProps = {
  readonly costUsd: number;
  readonly isValid: boolean;
  readonly issueCount: number;
  readonly firstIssueMessage: string | null;
};

export function WorkspaceToolbarBadges({
  costUsd,
  isValid,
  issueCount,
  firstIssueMessage,
}: WorkspaceToolbarBadgesProps) {
  return (
    <>
      <Badge variant="secondary" className="gap-1.5 font-mono">
        <CircleDollarSign className="size-3" aria-hidden="true" />${Math.round(costUsd)}/mo
      </Badge>

      <Badge
        variant={isValid ? "outline" : "destructive"}
        className="gap-1.5"
        title={firstIssueMessage ?? "Design is ready to run"}
      >
        {isValid ? (
          <CheckCircle2 className="size-3" aria-hidden="true" />
        ) : (
          <AlertTriangle className="size-3" aria-hidden="true" />
        )}
        {isValid ? "Valid" : `${issueCount} issue${issueCount === 1 ? "" : "s"}`}
      </Badge>
    </>
  );
}
