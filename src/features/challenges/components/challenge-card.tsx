import { ArrowRight } from "lucide-react";
import { Link } from "react-router";

import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";

import { difficultyLabel } from "../difficulty";
import type { Challenge } from "../schema";

type ChallengeCardProps = {
  readonly challenge: Challenge;
};

export function ChallengeCard({ challenge }: ChallengeCardProps) {
  const requirements = challenge.requirements;

  return (
    <article className="group flex flex-col rounded-lg border border-border bg-card p-5 transition-colors hover:border-ring/50">
      <Badge variant="outline" className="font-mono text-[10px] tracking-wider uppercase">
        {difficultyLabel(challenge.difficulty)}
      </Badge>

      <h3 className="mt-3 text-lg font-semibold tracking-tight">{challenge.title}</h3>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {challenge.concepts.slice(0, 3).map((concept) => (
          <span
            key={concept}
            className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground"
          >
            {concept}
          </span>
        ))}
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-border/70 pt-3 font-mono text-[10px] text-muted-foreground">
        <div>
          <dt>Users</dt>
          <dd className="mt-0.5 text-foreground">
            {requirements.targetUsers.toLocaleString("en-US")}
          </dd>
        </div>
        <div>
          <dt>p95</dt>
          <dd className="mt-0.5 text-foreground">{requirements.latencyP95Ms} ms</dd>
        </div>
        <div>
          <dt>Budget</dt>
          <dd className="mt-0.5 text-foreground">
            ${requirements.monthlyBudgetUsd.toLocaleString("en-US")}
          </dd>
        </div>
      </dl>

      <Button
        nativeButton={false}
        render={<Link to={`/challenge/${challenge.id}`} />}
        variant="outline"
        size="sm"
        className="mt-4 w-full justify-between group-hover:bg-muted/60"
      >
        Open challenge
        <ArrowRight />
      </Button>
    </article>
  );
}
