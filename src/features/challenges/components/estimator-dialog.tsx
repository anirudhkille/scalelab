import { useCallback, useMemo, useState } from "react";
import { Calculator, Clock3 } from "lucide-react";

import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";
import { Separator } from "@/shared/ui/separator";

import { ESTIMATOR_ASSUMPTIONS, estimateLoad, type EstimatorInput } from "../estimate";
import type { Challenge } from "../schema";
import { EstimatorComparison } from "./estimator-comparison";
import { formatCompact, formatNumber } from "./estimator-format";
import { EstimatorInputGrid } from "./estimator-input-grid";
import { EstimatorResultsGrid } from "./estimator-results-grid";

export function EstimatorDialog({ challenge }: { readonly challenge: Challenge }) {
  const requirements = challenge.requirements;
  const [input, setInput] = useState<EstimatorInput>(() => ({
    users: requirements.targetUsers,
    requestsPerUserPerSec: requirements.requestsPerUserPerSec,
    peakToAverageRatio: ESTIMATOR_ASSUMPTIONS.peakToAverageRatio,
    readRatio: requirements.readRatio,
    responseSizeKb: ESTIMATOR_ASSUMPTIONS.responseSizeKb,
    recordSizeKb: ESTIMATOR_ASSUMPTIONS.recordSizeKb,
  }));

  const estimate = useMemo(() => estimateLoad(input), [input]);
  const challengePeakQps = requirements.targetUsers * requirements.requestsPerUserPerSec;

  const update = useCallback(
    <Key extends keyof EstimatorInput>(key: Key, value: EstimatorInput[Key]) => {
      setInput((current) => ({ ...current, [key]: value }));
    },
    [],
  );

  return (
    <Dialog>
      <DialogTrigger render={<Button type="button" variant="outline" size="sm" />}>
        <Calculator />
        Estimate
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Back-of-envelope estimate</DialogTitle>
          <DialogDescription>
            Work out the load before you pick components. Start with users × requests, then divide
            by the seconds in a day.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2 rounded-lg border border-border/70 bg-muted/25 px-3 py-2 font-mono text-[11px] text-muted-foreground">
          <Clock3 className="size-3.5 shrink-0" aria-hidden="true" />
          {formatCompact(input.users)} users × {formatNumber(input.requestsPerUserPerSec)} req/s ={" "}
          {formatCompact(estimate.averageQps)} avg QPS · × {formatNumber(input.peakToAverageRatio)}{" "}
          peak = {formatCompact(estimate.peakQps)} QPS
        </div>

        <EstimatorInputGrid input={input} onUpdate={update} />

        <EstimatorResultsGrid
          estimate={estimate}
          monthlyBudgetUsd={requirements.monthlyBudgetUsd}
          peakToAverageRatio={input.peakToAverageRatio}
        />

        <Separator />

        <EstimatorComparison
          estimate={estimate}
          challengePeakQps={challengePeakQps}
          dataSizeGb={requirements.dataSizeGb}
          latencyP95Ms={requirements.latencyP95Ms}
        />
      </DialogContent>
    </Dialog>
  );
}
