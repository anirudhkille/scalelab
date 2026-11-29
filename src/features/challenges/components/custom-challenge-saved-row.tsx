import { useCallback } from "react";
import { ArrowRight, Trash2 } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/shared/ui/button";

import type { CustomChallenge } from "../custom";
import { formatCount, formatUsd } from "./custom-challenge-format";

type CustomChallengeSavedRowProps = {
  readonly challenge: CustomChallenge;
  readonly onRemove: (id: string) => void;
};

export function CustomChallengeSavedRow({ challenge, onRemove }: CustomChallengeSavedRowProps) {
  const handleRemove = useCallback(() => {
    onRemove(challenge.id);
  }, [challenge.id, onRemove]);

  return (
    <li className="flex items-center gap-2 rounded-lg border border-border/70 p-2">
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium">{challenge.title}</p>
        <p className="font-mono text-[10px] text-muted-foreground">
          {formatCount(challenge.requirements.targetUsers)} users ·{" "}
          {formatUsd(challenge.requirements.monthlyBudgetUsd)}
        </p>
      </div>
      <Button
        variant="ghost"
        size="icon-sm"
        nativeButton={false}
        render={<Link to={`/challenge/${challenge.id}`} aria-label="Open challenge" />}
      >
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`Delete ${challenge.title}`}
        onClick={handleRemove}
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
      </Button>
    </li>
  );
}
