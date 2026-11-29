import { ArrowRight, Clock, Layers, ListChecks } from "lucide-react";
import { Link } from "react-router";

import {
  COMPONENT_CATALOG,
  architectureMonthlyCostUsd,
  type Architecture,
} from "@/features/architecture";
import type { ChallengeId, ChallengeRequirements } from "@/features/challenges";
import { Button } from "@/shared/ui/button";

const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

type InterviewSessionAsideProps = {
  readonly challengeId: ChallengeId;
  readonly architecture: Architecture;
  readonly requirements: ChallengeRequirements;
  readonly peakQps: number;
};

function Requirement({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <div>
      <dt className="text-[10px] tracking-wide text-muted-foreground uppercase">{label}</dt>
      <dd className="mt-0.5 font-mono text-foreground">{value}</dd>
    </div>
  );
}

function designSummary(architecture: Architecture): string {
  const counts = new Map<string, number>();

  for (const node of architecture.nodes) {
    counts.set(node.params.kind, (counts.get(node.params.kind) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([kind, count]) => {
      const label = COMPONENT_CATALOG[kind as keyof typeof COMPONENT_CATALOG].label;
      return `${count}× ${label}`;
    })
    .join(", ");
}

function RequirementsCard({
  requirements,
  peakQps,
}: {
  readonly requirements: ChallengeRequirements;
  readonly peakQps: number;
}) {
  return (
    <div className="rounded-xl border bg-card/60 p-4">
      <h2 className="flex items-center gap-2 text-sm font-medium">
        <ListChecks className="size-4 text-primary" aria-hidden="true" />
        Requirements
      </h2>
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
        <Requirement label="Target users" value={NUMBER_FORMAT.format(requirements.targetUsers)} />
        <Requirement
          label="Requests / user / s"
          value={requirements.requestsPerUserPerSec.toFixed(1)}
        />
        <Requirement label="Peak QPS" value={`${NUMBER_FORMAT.format(Math.round(peakQps))}`} />
        <Requirement label="p95 SLO" value={`${requirements.latencyP95Ms} ms`} />
        <Requirement label="Data" value={`${requirements.dataSizeGb} GB`} />
        <Requirement
          label="Availability"
          value={
            requirements.availabilityRatio === undefined
              ? "—"
              : `${(requirements.availabilityRatio * 100).toFixed(1)}%`
          }
        />
        <Requirement label="Read share" value={`${Math.round(requirements.readRatio * 100)}%`} />
        <Requirement
          label="Budget"
          value={`$${NUMBER_FORMAT.format(requirements.monthlyBudgetUsd)}/mo`}
        />
      </dl>
    </div>
  );
}

function DesignCard({
  challengeId,
  architecture,
}: {
  readonly challengeId: ChallengeId;
  readonly architecture: Architecture;
}) {
  const monthlyCost = architectureMonthlyCostUsd(architecture);

  return (
    <div className="rounded-xl border bg-card/60 p-4">
      <h2 className="flex items-center gap-2 text-sm font-medium">
        <Layers className="size-4 text-primary" aria-hidden="true" />
        Your design
      </h2>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        {designSummary(architecture)}
      </p>
      <p className="mt-2 font-mono text-[11px] text-muted-foreground">
        ${NUMBER_FORMAT.format(Math.round(monthlyCost))}/month · {architecture.nodes.length} nodes
      </p>
      <Button
        nativeButton={false}
        render={<Link to={`/challenge/${challengeId}`} />}
        variant="outline"
        size="sm"
        className="mt-3 w-full justify-between"
      >
        Edit in workspace
        <ArrowRight />
      </Button>
    </div>
  );
}

export function InterviewSessionAside({
  challengeId,
  architecture,
  requirements,
  peakQps,
}: InterviewSessionAsideProps) {
  return (
    <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
      <RequirementsCard requirements={requirements} peakQps={peakQps} />

      <DesignCard challengeId={challengeId} architecture={architecture} />

      <div className="rounded-xl border bg-card/40 p-4 text-xs leading-relaxed text-muted-foreground">
        <p className="flex items-center gap-2 font-medium text-foreground">
          <Clock className="size-3.5" aria-hidden="true" />
          Timed practice
        </p>
        <p className="mt-2">
          The clock keeps running if you leave the page. Answers and revealed notes are saved on
          this device only.
        </p>
      </div>
    </aside>
  );
}
