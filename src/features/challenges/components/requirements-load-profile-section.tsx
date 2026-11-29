import type { Challenge } from "../schema";

const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

function withStartTimes(
  stages: Challenge["loadProfile"],
): readonly (Challenge["loadProfile"][number] & {
  readonly startSec: number;
  readonly stageNumber: number;
})[] {
  let elapsedSec = 0;

  return stages.map((stage, index) => {
    const startSec = elapsedSec;
    elapsedSec += stage.durationSec;
    return { ...stage, startSec, stageNumber: index + 1 };
  });
}

type RequirementsLoadProfileSectionProps = {
  readonly loadProfile: Challenge["loadProfile"];
};

export function RequirementsLoadProfileSection({
  loadProfile,
}: RequirementsLoadProfileSectionProps) {
  return (
    <section>
      <h3 className="text-xs font-semibold tracking-wider uppercase">Load profile</h3>
      <ol className="mt-3 space-y-2">
        {withStartTimes(loadProfile).map((stage) => (
          <li
            key={stage.startSec}
            className="flex items-center justify-between gap-3 rounded-lg border border-border/70 px-3 py-2 text-xs"
          >
            <span className="text-muted-foreground">Stage {stage.stageNumber}</span>
            <span className="font-mono">
              {NUMBER_FORMAT.format(stage.fromUsers)} → {NUMBER_FORMAT.format(stage.toUsers)} users
            </span>
            <span className="font-mono text-muted-foreground">{stage.durationSec}s</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
