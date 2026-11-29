import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

import {
  CHALLENGES,
  customChallengeToChallenge,
  selectCustomChallenges,
  useCustomChallengeStore,
} from "@/features/challenges";
import { PageMeta } from "@/shared/seo";

import { AttemptCompareDialog } from "../components/attempt-compare-dialog";
import { ProgressHistory } from "../components/progress-history";
import { ProgressPageHeader } from "../components/progress-page-header";
import { ProgressResetDialog } from "../components/progress-reset-dialog";
import { ProgressSummaryCards } from "../components/progress-summary-cards";
import type { AttemptRecord } from "../schema";
import { useAttemptStore } from "../store/attempt-store";

type ComparePair = {
  readonly current: AttemptRecord;
  readonly previous: AttemptRecord;
};

export function ProgressPage() {
  const customChallenges = useCustomChallengeStore(selectCustomChallenges);
  const saveDesign = useAttemptStore((state) => state.saveDesign);
  const navigate = useNavigate();
  const [compare, setCompare] = useState<ComparePair | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const allChallenges = useMemo(
    () => [...CHALLENGES, ...customChallenges.map((custom) => customChallengeToChallenge(custom))],
    [customChallenges],
  );

  const handleCompareOpenChange = useCallback((open: boolean) => {
    if (!open) {
      setCompare(null);
    }
  }, []);

  const handleCompare = useCallback((current: AttemptRecord, previous: AttemptRecord) => {
    setCompare({ current, previous });
  }, []);

  const handleRestore = useCallback(
    (attempt: AttemptRecord) => {
      saveDesign(attempt.challengeId, attempt.architecture);
      toast.success("Design restored", {
        description: "The challenge will open with this architecture.",
      });
      navigate(`/challenge/${attempt.challengeId}`);
    },
    [navigate, saveDesign],
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <PageMeta
        title="Progress & Attempts — ScaleLab"
        description="Review your ScaleLab attempts, star scores, saved designs, and the system design concepts you have practiced."
        path="/progress"
        noIndex
      />

      <ProgressPageHeader onResetOpenChange={setResetOpen} />
      <ProgressSummaryCards allChallenges={allChallenges} />
      <ProgressHistory
        allChallenges={allChallenges}
        onCompare={handleCompare}
        onRestore={handleRestore}
      />

      {compare ? (
        <AttemptCompareDialog
          open
          challengeTitle={
            CHALLENGES.find((challenge) => challenge.id === compare.current.challengeId)?.title ??
            "Challenge"
          }
          current={compare.current}
          previous={compare.previous}
          onOpenChange={handleCompareOpenChange}
          onRestorePrevious={handleRestore}
        />
      ) : null}

      <ProgressResetDialog open={resetOpen} onOpenChange={setResetOpen} />
    </div>
  );
}
