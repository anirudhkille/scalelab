import { ESTIMATOR_ASSUMPTIONS, type EstimatorResult } from "../estimate";
import { formatBandwidth, formatCompact, formatGb, formatNumber } from "./estimator-format";
import { EstimatorResultCard } from "./estimator-result-card";

type EstimatorResultsGridProps = {
  readonly estimate: EstimatorResult;
  readonly monthlyBudgetUsd: number;
  readonly peakToAverageRatio: number;
};

export function EstimatorResultsGrid({
  estimate,
  monthlyBudgetUsd,
  peakToAverageRatio,
}: EstimatorResultsGridProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <EstimatorResultCard
        label="Peak throughput"
        value={`${formatCompact(estimate.peakQps)} QPS`}
        detail={`${formatCompact(estimate.writeQps * peakToAverageRatio)} writes/s · ${formatCompact(estimate.readQps * peakToAverageRatio)} reads/s`}
      />
      <EstimatorResultCard
        label="Per day"
        value={`${formatCompact(estimate.dailyRequests)} req`}
        detail={`${formatCompact(estimate.dailyWriteGb)} GB written · 86,400 seconds/day`}
      />
      <EstimatorResultCard
        label="Storage / year"
        value={formatGb(estimate.annualStorageGb)}
        detail={`${formatCompact(estimate.dailyWriteGb)} GB/day × 365 days`}
      />
      <EstimatorResultCard
        label="Egress / year"
        value={formatCompact(
          (estimate.averageBandwidthMbps * ESTIMATOR_ASSUMPTIONS.secondsPerDay * 365) /
            (8 * 1024 * 1024),
        )}
        detail="TB of response bytes across the year"
      />
      <EstimatorResultCard
        label="Bandwidth at peak"
        value={formatBandwidth(estimate.peakBandwidthMbps)}
        detail={`${formatBandwidth(estimate.averageBandwidthMbps)} average`}
      />
      <EstimatorResultCard
        label="Daily budget"
        value={`$${formatNumber(monthlyBudgetUsd / 30)}`}
        detail={`$${formatNumber(monthlyBudgetUsd)}/mo challenge cap`}
      />
    </div>
  );
}
