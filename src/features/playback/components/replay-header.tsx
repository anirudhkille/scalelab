import type { SimulationStep } from "@/features/simulation";
import { Badge } from "@/shared/ui/badge";

import { frameTime, type SaturationPoint } from "./replay-summary";

type ReplayHeaderProps = {
  readonly step: SimulationStep | undefined;
  readonly lastStep: SimulationStep | undefined;
  readonly saturation: SaturationPoint | null;
};

export function ReplayHeader({ step, lastStep, saturation }: ReplayHeaderProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <h3 id="replay-heading" className="text-xs font-semibold tracking-wider uppercase">
        Replay
      </h3>
      <Badge variant="outline" className="font-mono text-[10px]">
        {frameTime(step)} / {frameTime(lastStep)}
      </Badge>
      {saturation ? (
        <Badge variant="outline" className="ml-auto border-health-warm/40 text-health-warm">
          First saturation: {saturation.label} at {saturation.timeSec.toFixed(1)}s
        </Badge>
      ) : (
        <Badge variant="outline" className="ml-auto text-muted-foreground">
          No saturation captured
        </Badge>
      )}
    </div>
  );
}
