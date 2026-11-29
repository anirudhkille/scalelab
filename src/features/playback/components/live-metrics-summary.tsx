import { Badge } from "@/shared/ui/badge";

import type { RunStatus } from "@/features/simulation";

import { formatInteger } from "./format-integer";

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

type LiveMetricsSummaryProps = {
  readonly status: RunStatus;
  readonly timeSec: number;
  readonly users: number;
  readonly maxUtilizationRatio: number;
  readonly error: string | null;
};

export function LiveMetricsSummary({
  status,
  timeSec,
  users,
  maxUtilizationRatio,
  error,
}: LiveMetricsSummaryProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <p className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
        Live load
      </p>
      <Badge variant="outline" className={STATUS_CLASS[status]}>
        {STATUS_LABEL[status]}
      </Badge>
      <span className="font-mono text-[10px] text-muted-foreground">T+{timeSec.toFixed(1)}s</span>
      <span className="font-mono text-[10px] text-muted-foreground">
        users {formatInteger(users)}
      </span>
      <span className="font-mono text-[10px] text-muted-foreground">
        peak util {Math.round(maxUtilizationRatio * 100)}%
      </span>
      {error ? (
        <span className="max-w-full truncate font-mono text-[10px] text-health-fail">{error}</span>
      ) : null}
    </div>
  );
}
