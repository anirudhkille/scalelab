import {
  Activity,
  Database,
  Gauge,
  HardDrive,
  Percent,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";

import type { ChallengeRequirements } from "../schema";

const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

function percent(ratio: number): string {
  return `${Math.round(ratio * 100)}%`;
}

function requirementRows(requirements: ChallengeRequirements) {
  return [
    {
      icon: Users,
      label: "Target users",
      value: NUMBER_FORMAT.format(requirements.targetUsers),
    },
    {
      icon: Activity,
      label: "Requests / user / sec",
      value: requirements.requestsPerUserPerSec.toFixed(1),
    },
    {
      icon: Gauge,
      label: "p95 latency SLO",
      value: `${requirements.latencyP95Ms} ms`,
    },
    {
      icon: Percent,
      label: "Max error rate",
      value: percent(requirements.maxErrorRatio),
    },
    {
      icon: HardDrive,
      label: "Working set",
      value: `${requirements.workingSetGb} GB`,
    },
    {
      icon: Database,
      label: "Data size",
      value: `${requirements.dataSizeGb} GB`,
    },
    {
      icon: ShieldCheck,
      label: "Availability",
      value: percent(requirements.availabilityRatio ?? 0.99),
    },
    {
      icon: Target,
      label: "Monthly budget",
      value: `$${NUMBER_FORMAT.format(requirements.monthlyBudgetUsd)}`,
    },
  ] as const;
}

type RequirementsNumbersSectionProps = {
  readonly requirements: ChallengeRequirements;
};

export function RequirementsNumbersSection({ requirements }: RequirementsNumbersSectionProps) {
  return (
    <section>
      <h3 className="text-xs font-semibold tracking-wider uppercase">Numbers</h3>
      <dl className="mt-3 grid grid-cols-2 gap-2">
        {requirementRows(requirements).map((row) => (
          <div key={row.label} className="rounded-lg border border-border/70 bg-muted/25 p-2.5">
            <dt className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <row.icon className="size-3" aria-hidden="true" />
              {row.label}
            </dt>
            <dd className="mt-1 font-mono text-sm">{row.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
        Traffic mix: {percent(requirements.readRatio)} reads · {percent(1 - requirements.readRatio)}{" "}
        writes · {percent(requirements.staticRatio)} static.
      </p>
    </section>
  );
}
