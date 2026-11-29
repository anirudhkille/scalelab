import { useMemo } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";

import { difficultyLabel, type Challenge } from "@/features/challenges";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";

import type { AttemptRecord } from "../schema";
import { bestStarsForChallenge, selectAttempts, useAttemptStore } from "../store/attempt-store";
import { AttemptRow } from "./attempt-row";
import { ProgressEmptyState } from "./progress-empty-state";
import { StarRating } from "./star-rating";

type ProgressHistoryProps = {
  readonly allChallenges: readonly Challenge[];
  readonly onCompare: (current: AttemptRecord, previous: AttemptRecord) => void;
  readonly onRestore: (attempt: AttemptRecord) => void;
};

export function ProgressHistory({ allChallenges, onCompare, onRestore }: ProgressHistoryProps) {
  const attempts = useAttemptStore(selectAttempts);
  const groups = useMemo(
    () =>
      allChallenges
        .map((challenge) => {
          const challengeAttempts = attempts.filter(
            (attempt) => attempt.challengeId === challenge.id,
          );

          return {
            challenge,
            attempts: challengeAttempts.slice(0, 5),
            total: challengeAttempts.length,
            bestStars: bestStarsForChallenge(challengeAttempts),
          };
        })
        .filter((group) => group.total > 0),
    [allChallenges, attempts],
  );

  if (groups.length === 0) {
    return <ProgressEmptyState />;
  }

  return (
    <div className="mt-8 space-y-5">
      {groups.map((group) => (
        <section key={group.challenge.id} className="rounded-2xl border border-border bg-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold">{group.challenge.title}</h2>
                <Badge variant="outline">{difficultyLabel(group.challenge.difficulty)}</Badge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {group.total} attempt{group.total === 1 ? "" : "s"} · showing latest{" "}
                {group.attempts.length}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StarRating stars={group.bestStars} />
              <Button
                variant="ghost"
                size="sm"
                nativeButton={false}
                render={<Link to={`/challenge/${group.challenge.id}`} />}
              >
                Open
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          </div>

          <ul className="mt-4 divide-y divide-border/70">
            {group.attempts.map((attempt, index) => (
              <AttemptRow
                key={attempt.id}
                attempt={attempt}
                previous={group.attempts[index + 1]}
                onCompare={onCompare}
                onRestore={onRestore}
              />
            ))}
          </ul>

          {group.total > group.attempts.length ? (
            <p className="mt-2 text-[11px] text-muted-foreground">
              {group.total - group.attempts.length} older attempt
              {group.total - group.attempts.length === 1 ? "" : "s"} saved locally.
            </p>
          ) : null}
        </section>
      ))}
    </div>
  );
}
