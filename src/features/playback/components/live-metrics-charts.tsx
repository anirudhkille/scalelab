import { useMemo } from "react";

import type { RunChartSample } from "@/features/simulation";

import { MetricChart, type MetricSeries } from "./metric-chart";
import { formatInteger } from "./format-integer";

const USER_SERIES: readonly MetricSeries[] = [
  { key: "users", label: "Users", color: "var(--chart-1)" },
];
const THROUGHPUT_SERIES: readonly MetricSeries[] = [
  { key: "servedRps", label: "Served", color: "var(--health-ok)" },
  { key: "droppedRps", label: "Dropped", color: "var(--health-fail)" },
];
const P95_SERIES: readonly MetricSeries[] = [
  { key: "p95LatencyMs", label: "p95", color: "var(--chart-3)" },
];
const ERROR_SERIES: readonly MetricSeries[] = [
  { key: "errorPct", label: "Errors", color: "var(--chart-4)" },
];

type LiveMetricsChartsProps = {
  readonly history: readonly RunChartSample[];
  readonly p95SloMs: number;
  readonly maxErrorRatio: number;
};

export function LiveMetricsCharts({ history, p95SloMs, maxErrorRatio }: LiveMetricsChartsProps) {
  const chartData = useMemo(
    () =>
      history.map((sample) => ({
        ...sample,
        errorPct: sample.errorRatio * 100,
      })),
    [history],
  );
  const last = chartData[chartData.length - 1];
  const p95Slo = useMemo(() => ({ value: p95SloMs, label: `${p95SloMs} ms` }), [p95SloMs]);
  const errorSlo = useMemo(
    () => ({
      value: maxErrorRatio * 100,
      label: `${(maxErrorRatio * 100).toFixed(2)}%`,
    }),
    [maxErrorRatio],
  );

  return (
    <div className="mt-2 grid grid-cols-2 gap-2 xl:grid-cols-4">
      <MetricChart
        title="Users"
        value={`${formatInteger(last?.users ?? 0)} users`}
        data={chartData}
        series={USER_SERIES}
      />
      <MetricChart
        title="Throughput"
        value={`${formatInteger(last?.servedRps ?? 0)} / ${formatInteger(last?.droppedRps ?? 0)} rps`}
        data={chartData}
        series={THROUGHPUT_SERIES}
      />
      <MetricChart
        title="p95 latency"
        value={`${Math.round(last?.p95LatencyMs ?? 0)} ms`}
        data={chartData}
        series={P95_SERIES}
        slo={p95Slo}
      />
      <MetricChart
        title="Errors"
        value={`${(last?.errorPct ?? 0).toFixed(2)}%`}
        data={chartData}
        series={ERROR_SERIES}
        slo={errorSlo}
      />
    </div>
  );
}
