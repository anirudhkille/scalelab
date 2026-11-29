import { StarRating, type AttemptScore } from "@/features/progress";
import type { RunResult } from "@/features/simulation";
import { Badge } from "@/shared/ui/badge";

type SandboxResultCardProps = {
  readonly result: RunResult;
  readonly score: AttemptScore;
};

export function SandboxResultCard({ result, score }: SandboxResultCardProps) {
  return (
    <div className="space-y-2 rounded-lg border border-border/70 p-3 text-xs">
      <div className="flex items-center justify-between gap-2">
        <p className="font-medium">
          {result.outcome.status === "passed" ? "Passed" : "Failed"} at{" "}
          {result.maxUsersSustained.toLocaleString("en-US")} users
        </p>
        <StarRating stars={score.stars} />
      </div>
      <p className="font-mono text-muted-foreground">
        ${Math.round(result.monthlyCostUsd)}/mo ·{" "}
        {result.availabilityRatio === undefined
          ? "availability n/a"
          : `${(result.availabilityRatio * 100).toFixed(2)}% available`}
      </p>
      <div className="flex flex-wrap gap-1.5">
        <Badge variant={score.sloMet ? "secondary" : "destructive"}>
          {score.sloMet ? "Target met" : "Target missed"}
        </Badge>
        <Badge variant={score.withinBudget ? "secondary" : "destructive"}>
          {score.withinBudget ? "In budget" : "Over budget"}
        </Badge>
        <Badge variant={score.availabilityMet ? "secondary" : "destructive"}>
          {score.availabilityMet ? "Availability met" : "Availability missed"}
        </Badge>
      </div>
    </div>
  );
}
