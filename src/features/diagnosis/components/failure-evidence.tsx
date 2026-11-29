import type { ChallengeRequirements } from "@/features/challenges";
import type { RunChartSample, SimulationStep } from "@/features/simulation";

import type { FailureDiagnosis } from "../types";
import { P95Sparkline } from "./p95-sparkline";

const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

function EvidenceValue({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <div className="rounded-lg border bg-muted/30 px-3 py-2">
      <dt className="text-[10px] tracking-wider text-muted-foreground uppercase">{label}</dt>
      <dd className="mt-0.5 font-mono text-sm">{value}</dd>
    </div>
  );
}

type FailureEvidenceProps = {
  readonly diagnosis: FailureDiagnosis;
  readonly requirements: ChallengeRequirements;
  readonly history: readonly RunChartSample[];
  readonly finalStep: SimulationStep;
};

export function FailureEvidence({
  diagnosis,
  requirements,
  history,
  finalStep,
}: FailureEvidenceProps) {
  const utilization = diagnosis.evidence.nodeUtilizationRatio;
  const queueDepth = diagnosis.evidence.queueDepth;

  return (
    <section aria-labelledby="evidence-heading">
      <h3 id="evidence-heading" className="text-xs font-semibold tracking-wider uppercase">
        Evidence
      </h3>
      <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <EvidenceValue
          label="Utilization"
          value={utilization === null ? "—" : `${Math.round(utilization * 100)}%`}
        />
        <EvidenceValue
          label="Queue"
          value={queueDepth === null ? "—" : NUMBER_FORMAT.format(Math.round(queueDepth))}
        />
        <EvidenceValue
          label="Errors"
          value={`${(diagnosis.evidence.errorRatio * 100).toFixed(1)}%`}
        />
        <EvidenceValue
          label="p95"
          value={`${Math.round(diagnosis.evidence.p95LatencyMs)} / ${requirements.latencyP95Ms} ms`}
        />
      </dl>
      <div className="mt-3 rounded-lg border bg-card/60">
        <P95Sparkline
          history={history}
          endTimeSec={finalStep.timeSec}
          sloMs={requirements.latencyP95Ms}
        />
      </div>
    </section>
  );
}
