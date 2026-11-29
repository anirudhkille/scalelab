import { useMemo } from "react";

import { CHALLENGES, type Challenge } from "@/features/challenges";
import { Badge } from "@/shared/ui/badge";

import { summarizeProgress } from "../stats";
import { selectAttempts, useAttemptStore } from "../store/attempt-store";

const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

type ProgressSummaryCardsProps = {
  readonly allChallenges: readonly Challenge[];
};

export function ProgressSummaryCards({ allChallenges }: ProgressSummaryCardsProps) {
  const attempts = useAttemptStore(selectAttempts);
  const summary = useMemo(
    () => summarizeProgress(attempts, allChallenges),
    [allChallenges, attempts],
  );

  return (
    <>
      <div className="mt-6 flex flex-wrap gap-2">
        <Badge variant="secondary">{NUMBER_FORMAT.format(attempts.length)} attempts</Badge>
        <Badge variant="secondary">
          {summary.totalStars}/{summary.maxStars} stars
        </Badge>
        <Badge variant="outline">
          {summary.completedChallenges}/{CHALLENGES.length} challenges passed
        </Badge>
        <Badge variant="outline">{summary.streakDays} day streak</Badge>
      </div>

      {summary.concepts.length > 0 ? (
        <section className="mt-6">
          <h2 className="text-xs font-semibold tracking-wider uppercase">Concepts practiced</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {summary.concepts.map((concept) => (
              <Badge key={concept} variant="secondary">
                {concept}
              </Badge>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
