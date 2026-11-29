import type { CustomChallenge } from "../custom";
import { CustomChallengeSavedRow } from "./custom-challenge-saved-row";

type CustomChallengeSavedListProps = {
  readonly challenges: readonly CustomChallenge[];
  readonly onRemove: (id: string) => void;
};

export function CustomChallengeSavedList({ challenges, onRemove }: CustomChallengeSavedListProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <h2 className="font-medium">Saved challenges</h2>
      {challenges.length === 0 ? (
        <p className="mt-2 text-xs text-muted-foreground">
          Nothing saved yet. Build one above or import JSON.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {challenges.map((challenge) => (
            <CustomChallengeSavedRow key={challenge.id} challenge={challenge} onRemove={onRemove} />
          ))}
        </ul>
      )}
    </div>
  );
}
