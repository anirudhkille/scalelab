import type { SimulationStep } from "@/features/simulation";

const NUMBER_FORMAT = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

function FrameMetric({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <div className="rounded-lg border bg-muted/30 px-3 py-2">
      <p className="text-[10px] tracking-wider text-muted-foreground uppercase">{label}</p>
      <p className="mt-0.5 font-mono text-sm">{value}</p>
    </div>
  );
}

export function ReplayFrameMetrics({ step }: { readonly step: SimulationStep }) {
  return (
    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
      <FrameMetric label="Users" value={NUMBER_FORMAT.format(step.metrics.users)} />
      <FrameMetric label="Offered" value={`${NUMBER_FORMAT.format(step.metrics.offeredRps)} rps`} />
      <FrameMetric label="Dropped" value={`${NUMBER_FORMAT.format(step.metrics.droppedRps)} rps`} />
      <FrameMetric label="p95" value={`${NUMBER_FORMAT.format(step.metrics.p95LatencyMs)} ms`} />
    </div>
  );
}
