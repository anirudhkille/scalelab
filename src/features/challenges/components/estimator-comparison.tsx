import { Badge } from "@/shared/ui/badge";

import type { EstimatorResult } from "../estimate";
import { formatCompact, formatGb, formatNumber, ratioCopy } from "./estimator-format";

type EstimatorComparisonProps = {
  readonly estimate: EstimatorResult;
  readonly challengePeakQps: number;
  readonly dataSizeGb: number;
  readonly latencyP95Ms: number;
};

export function EstimatorComparison({
  estimate,
  challengePeakQps,
  dataSizeGb,
  latencyP95Ms,
}: EstimatorComparisonProps) {
  const storageFactor = dataSizeGb > 0 ? estimate.annualStorageGb / dataSizeGb : 0;

  return (
    <section className="space-y-2">
      <h3 className="text-xs font-semibold tracking-wider uppercase">How your estimate compares</h3>
      <ul className="space-y-2 text-xs">
        <li className="flex items-center justify-between gap-3 rounded-lg border border-border/70 px-3 py-2">
          <span className="text-muted-foreground">Peak QPS</span>
          <span className="font-mono">
            {formatCompact(estimate.peakQps)} vs {formatCompact(challengePeakQps)}
          </span>
          <Badge variant="outline" className="shrink-0 font-normal">
            {ratioCopy(estimate.peakQps, challengePeakQps)}
          </Badge>
        </li>
        <li className="flex items-center justify-between gap-3 rounded-lg border border-border/70 px-3 py-2">
          <span className="text-muted-foreground">Dataset growth / yr</span>
          <span className="font-mono">
            {formatGb(estimate.annualStorageGb)} vs {formatGb(dataSizeGb)}
          </span>
          <Badge variant="outline" className="shrink-0 font-normal">
            {storageFactor > 0 ? `${formatNumber(storageFactor)}× the dataset` : "No dataset"}
          </Badge>
        </li>
        <li className="flex items-center justify-between gap-3 rounded-lg border border-border/70 px-3 py-2">
          <span className="text-muted-foreground">Latency budget</span>
          <span className="font-mono">{latencyP95Ms} ms p95</span>
          <Badge variant="outline" className="shrink-0 font-normal">
            {estimate.peakBandwidthMbps > 0
              ? `${formatNumber(800 / estimate.peakBandwidthMbps)} ms / 100 KB`
              : "No transfer"}
          </Badge>
        </li>
      </ul>
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        The simulator uses the challenge target of {formatCompact(challengePeakQps)} peak QPS.
        Change the inputs to see how sensitive the design is to user count, request size, and write
        share.
      </p>
    </section>
  );
}
