import type { Challenge } from "../schema";

function failureTarget(
  challenge: Challenge,
  failure: NonNullable<Challenge["failureScenarios"]>[number],
) {
  if (failure.nodeId === undefined) {
    return failure.zone ? `Zone ${failure.zone.toUpperCase()}` : "All nodes";
  }

  return (
    challenge.starterArchitecture?.nodes.find((node) => node.id === failure.nodeId)?.label ??
    failure.nodeId
  );
}

type RequirementsFailureSectionProps = {
  readonly challenge: Challenge;
};

export function RequirementsFailureSection({ challenge }: RequirementsFailureSectionProps) {
  const failures = challenge.failureScenarios ?? [];

  return (
    <section>
      <h3 className="text-xs font-semibold tracking-wider uppercase">Failure scenarios</h3>
      <ul className="mt-3 space-y-2">
        {failures.map((failure) => {
          const target = failureTarget(challenge, failure);

          return (
            <li
              key={`${failure.atSec}-${failure.kind}-${target}`}
              className="flex items-center justify-between gap-3 rounded-lg border border-border/70 px-3 py-2 text-xs"
            >
              <span className="text-muted-foreground">
                {failure.kind === "killNode"
                  ? "Node killed"
                  : failure.kind === "slowNode"
                    ? "Node degraded"
                    : "Zone outage"}
              </span>
              <span className="truncate font-mono">{target}</span>
              <span className="shrink-0 font-mono text-muted-foreground">
                {failure.atSec}s · {failure.durationSec}s
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
