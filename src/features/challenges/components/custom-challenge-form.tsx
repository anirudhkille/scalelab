import { useCallback } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";

import { CHALLENGES } from "../data/catalog";
import { difficultyLabel, type ChallengeDifficulty } from "../difficulty";
import type { CustomChallengeDraft, CustomChallengePatch } from "./custom-challenge-draft";
import { CustomChallengeNumberFields } from "./custom-challenge-number-fields";

type CustomChallengeFormProps = {
  readonly draft: CustomChallengeDraft;
  readonly workingSetGb: number;
  readonly dataSizeGb: number;
  readonly onChange: (patch: CustomChallengePatch) => void;
  readonly onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function CustomChallengeForm({
  draft,
  workingSetGb,
  dataSizeGb,
  onChange,
  onSubmit,
}: CustomChallengeFormProps) {
  const handleTitleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange({ title: event.target.value });
    },
    [onChange],
  );

  const handleBaseDesignChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      onChange({ baseDesignId: event.target.value });
    },
    [onChange],
  );

  const handleDifficultyChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      onChange({ difficulty: Number(event.target.value) as ChallengeDifficulty });
    },
    [onChange],
  );

  return (
    <form onSubmit={onSubmit} className="rounded-lg border border-border bg-card p-5">
      <h2 className="font-medium">Challenge definition</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-xs font-medium sm:col-span-2" htmlFor="custom-title">
          Title
          <Input
            id="custom-title"
            className="mt-1.5"
            value={draft.title}
            maxLength={80}
            onChange={handleTitleChange}
            required
          />
        </label>
        <label className="text-xs font-medium">
          Starting design
          <select
            className="mt-1.5 h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
            value={draft.baseDesignId}
            onChange={handleBaseDesignChange}
          >
            {CHALLENGES.map((challenge) => (
              <option key={challenge.id} value={challenge.id}>
                {challenge.title}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium">
          Difficulty
          <select
            className="mt-1.5 h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
            value={draft.difficulty}
            onChange={handleDifficultyChange}
          >
            {[1, 2, 3, 4, 5].map((level) => (
              <option key={level} value={level}>
                Level {level} · {difficultyLabel(level as ChallengeDifficulty)}
              </option>
            ))}
          </select>
        </label>
        <CustomChallengeNumberFields draft={draft} onChange={onChange} />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Button type="submit">
          <Plus className="size-4" aria-hidden="true" />
          Save and open
        </Button>
        <span className="text-xs text-muted-foreground">
          Base pressure: {workingSetGb} GB working set · {dataSizeGb} GB stored
        </span>
      </div>
    </form>
  );
}
