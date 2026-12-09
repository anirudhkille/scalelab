import { Lightbulb } from "lucide-react";

import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";

import type { FailureDiagnosis } from "../types";

type FailureHintsProps = {
  readonly diagnosis: FailureDiagnosis;
  readonly hints: readonly string[];
  readonly hintsShown: number;
  readonly failedAttempts: number;
  readonly onShowNextHint: () => void;
};

export function FailureHints({
  diagnosis,
  hints,
  hintsShown,
  failedAttempts,
  onShowNextHint,
}: FailureHintsProps) {
  const visibleHints = hints.slice(0, hintsShown);
  const canRevealHint = hintsShown < hints.length;

  return (
    <section aria-labelledby="hints-heading" className="rounded-lg border bg-card/60 p-4">
      <div className="flex items-center gap-2">
        <Lightbulb className="size-4 text-health-warm" />
        <h3 id="hints-heading" className="text-xs font-semibold tracking-wider uppercase">
          Hints
        </h3>
        <Badge variant="outline" className="ml-auto font-mono text-[10px]">
          {hintsShown}/{hints.length}
        </Badge>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{diagnosis.nudge}</p>
      {visibleHints.length > 0 ? (
        <ol className="mt-3 space-y-2">
          {visibleHints.map((hint, index) => (
            <li
              key={hint}
              className="flex gap-2 rounded-lg border border-border/70 bg-muted/30 px-3 py-2 text-sm"
            >
              <span className="font-mono text-[10px] text-muted-foreground">{index + 1}</span>
              <span>{hint}</span>
            </li>
          ))}
        </ol>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {canRevealHint ? (
          <Button variant="outline" size="sm" onClick={onShowNextHint}>
            <Lightbulb data-icon="inline-start" />
            Show next hint
          </Button>
        ) : (
          <p className="text-xs text-muted-foreground">All hints revealed.</p>
        )}
        <span className="text-[11px] text-muted-foreground">
          {failedAttempts} failed run{failedAttempts === 1 ? "" : "s"} on this challenge
        </span>
      </div>
    </section>
  );
}
