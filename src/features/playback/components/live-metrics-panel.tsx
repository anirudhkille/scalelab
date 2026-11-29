import {
  selectRunError,
  selectRunHistory,
  selectRunStatus,
  selectRunStep,
  useRunStore,
} from "@/features/simulation";

import { LiveMetricsCharts } from "./live-metrics-charts";
import { LiveMetricsSummary } from "./live-metrics-summary";

type LiveMetricsPanelProps = {
  readonly p95SloMs: number;
  readonly maxErrorRatio: number;
};

export function LiveMetricsPanel({ p95SloMs, maxErrorRatio }: LiveMetricsPanelProps) {
  const status = useRunStore(selectRunStatus);
  const step = useRunStore(selectRunStep);
  const history = useRunStore(selectRunHistory);
  const error = useRunStore(selectRunError);
  const last = history[history.length - 1];

  return (
    <section className="shrink-0 border-t border-border/70 bg-card/35 px-4 py-2.5">
      <LiveMetricsSummary
        status={status}
        timeSec={step?.timeSec ?? 0}
        users={last?.users ?? 0}
        maxUtilizationRatio={last?.maxUtilizationRatio ?? 0}
        error={error}
      />

      {history.length === 0 ? (
        <p className="mt-2 rounded-lg border border-dashed border-border/70 px-3 py-3 text-center text-[11px] text-muted-foreground">
          Run a load test to stream users, throughput, latency, and errors here.
        </p>
      ) : (
        <LiveMetricsCharts history={history} p95SloMs={p95SloMs} maxErrorRatio={maxErrorRatio} />
      )}
    </section>
  );
}
