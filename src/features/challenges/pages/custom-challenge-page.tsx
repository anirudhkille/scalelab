import { useCallback, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { ZodError } from "zod";

import { PageMeta } from "@/shared/seo";

import { CustomChallengeForm } from "../components/custom-challenge-form";
import {
  DEFAULT_CUSTOM_CHALLENGE_DRAFT,
  type CustomChallengeDraft,
  type CustomChallengePatch,
} from "../components/custom-challenge-draft";
import { formatCount } from "../components/custom-challenge-format";
import { CustomChallengeImportCard } from "../components/custom-challenge-import-card";
import { CustomChallengeSavedList } from "../components/custom-challenge-saved-list";
import {
  createCustomChallenge,
  customChallengeSchema,
  customChallengesSchema,
  type CustomChallenge,
} from "../custom";
import { challengeOrFallback } from "../data/catalog";
import { selectCustomChallenges, useCustomChallengeStore } from "../store/custom-challenge-store";

function CustomChallengeIntro() {
  return (
    <>
      <PageMeta
        title="Custom challenge | ScaleLab"
        description="Build a custom system-design challenge with your own traffic, SLO, budget, and load profile."
        path="/custom"
      />

      <h1 className="text-3xl font-semibold tracking-tight">Build a custom challenge</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Pick a starting design, set the numbers, and run it like any built-in challenge. Custom
        challenges stay in your browser and are never uploaded.
      </p>
    </>
  );
}

type ImportOutcome =
  | { readonly ok: true; readonly count: number }
  | { readonly ok: false; readonly description: string };

type ParsedImport =
  { readonly challenges: readonly CustomChallenge[] } | { readonly error: string };

function parseChallengeImport(json: string): ParsedImport {
  let parsed: unknown;

  try {
    parsed = JSON.parse(json);
  } catch {
    return {
      error: "That text is not valid JSON. Paste a saved challenge or an array of them.",
    };
  }

  const single = customChallengeSchema.safeParse(parsed);
  const many = customChallengesSchema.safeParse(parsed);

  if (single.success) {
    return { challenges: [single.data] };
  }

  if (many.success) {
    return { challenges: many.data };
  }

  const issue = single.error?.issues[0] ?? many.error?.issues[0];
  const path = issue?.path.join(".");

  return {
    error:
      issue && path
        ? `${path}: ${issue.message}`
        : "The JSON does not match the custom challenge shape.",
  };
}

function importCustomChallenges(
  json: string,
  save: (challenge: CustomChallenge) => void,
): ImportOutcome {
  const parsed = parseChallengeImport(json);

  if ("error" in parsed) {
    return { ok: false, description: parsed.error };
  }

  try {
    for (const challenge of parsed.challenges) {
      save(challenge);
    }
  } catch (error) {
    return {
      ok: false,
      description: firstIssueMessage(error, "The challenge could not be saved to this browser."),
    };
  }

  return { ok: true, count: parsed.challenges.length };
}

function firstIssueMessage(error: unknown, fallback: string): string {
  if (!(error instanceof ZodError)) {
    return fallback;
  }

  const issue = error.issues[0];

  if (!issue) {
    return fallback;
  }

  const path = issue.path.join(".");

  return path ? `${path}: ${issue.message}` : issue.message;
}

export function CustomChallengePage() {
  const navigate = useNavigate();
  const customChallenges = useCustomChallengeStore(selectCustomChallenges);
  const saveCustomChallenge = useCustomChallengeStore((state) => state.saveCustomChallenge);
  const removeCustomChallenge = useCustomChallengeStore((state) => state.removeCustomChallenge);
  const [draft, setDraft] = useState<CustomChallengeDraft>(DEFAULT_CUSTOM_CHALLENGE_DRAFT);
  const [importJson, setImportJson] = useState("");
  const base = useMemo(() => challengeOrFallback(draft.baseDesignId), [draft.baseDesignId]);

  const handleDraftChange = useCallback((patch: CustomChallengePatch) => {
    setDraft((current) => ({ ...current, ...patch }));
  }, []);

  const handleSave = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      try {
        const challenge = createCustomChallenge({
          title: draft.title,
          difficulty: draft.difficulty,
          concepts: [...base.concepts],
          briefMd: `A custom variant of ${base.title}. Build for ${formatCount(draft.targetUsers)} users and keep p95 under ${draft.latencyP95Ms} ms.`,
          requirements: {
            targetUsers: draft.targetUsers,
            requestsPerUserPerSec: draft.rpsPerUser,
            readRatio: draft.readPercent / 100,
            staticRatio: draft.staticPercent / 100,
            workingSetGb: base.requirements.workingSetGb,
            dataSizeGb: base.requirements.dataSizeGb,
            latencyP95Ms: draft.latencyP95Ms,
            maxErrorRatio: draft.errorPercent / 100,
            availabilityRatio: base.requirements.availabilityRatio ?? 0.99,
            monthlyBudgetUsd: draft.budgetUsd,
          },
          loadProfile: [
            { durationSec: draft.rampSec, fromUsers: 0, toUsers: draft.targetUsers * 2 },
            {
              durationSec: draft.holdSec,
              fromUsers: draft.targetUsers * 2,
              toUsers: draft.targetUsers * 2,
            },
          ],
          allowedComponents: [...base.allowedComponents],
          hints: [...base.hints],
          learningGoals: [...base.learningGoals],
          baseDesignId: draft.baseDesignId,
        });

        saveCustomChallenge(challenge);
        toast.success("Custom challenge saved");
        navigate(`/challenge/${challenge.id}`);
      } catch (error) {
        toast.error("Custom challenge not saved", {
          description: firstIssueMessage(error, "Check the traffic, SLO, and budget values."),
        });
      }
    },
    [base, draft, navigate, saveCustomChallenge],
  );

  const handleImport = useCallback(() => {
    const outcome = importCustomChallenges(importJson, saveCustomChallenge);

    if (!outcome.ok) {
      toast.error("Import failed", { description: outcome.description });
      return;
    }

    setImportJson("");
    toast.success(
      outcome.count === 1
        ? "Custom challenge imported"
        : `${outcome.count} custom challenges imported`,
    );
  }, [importJson, saveCustomChallenge]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <CustomChallengeIntro />

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <CustomChallengeForm
          draft={draft}
          workingSetGb={base.requirements.workingSetGb}
          dataSizeGb={base.requirements.dataSizeGb}
          onChange={handleDraftChange}
          onSubmit={handleSave}
        />

        <aside className="space-y-4">
          <CustomChallengeImportCard
            value={importJson}
            onValueChange={setImportJson}
            onImport={handleImport}
          />

          <CustomChallengeSavedList
            challenges={customChallenges}
            onRemove={removeCustomChallenge}
          />
        </aside>
      </div>
    </div>
  );
}
