import { CheckCircle2, RefreshCw } from "lucide-react";

import { Button } from "@/shared/ui/button";

type InterviewAttemptBannerProps = {
  readonly completed: boolean;
  readonly expired: boolean;
  readonly answeredCount: number;
  readonly promptCount: number;
  readonly onNewAttempt: () => void;
};

export function InterviewAttemptBanner({
  completed,
  expired,
  answeredCount,
  promptCount,
  onNewAttempt,
}: InterviewAttemptBannerProps) {
  if (completed) {
    return (
      <div className="mt-5 flex flex-wrap items-center gap-3 rounded-lg border border-primary/25 bg-primary/5 p-4">
        <CheckCircle2 className="size-5 text-primary" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">Attempt finished</p>
          <p className="text-xs text-muted-foreground">
            {answeredCount} of {promptCount} prompts answered. Notes are available so you can review
            the gaps.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onNewAttempt}>
          <RefreshCw data-icon="inline-start" />
          New attempt
        </Button>
      </div>
    );
  }

  if (expired) {
    return (
      <div className="border-failure/30 bg-failure/5 mt-5 rounded-lg border p-4 text-sm">
        Time is up. Answers are locked and the notes are open for review.
      </div>
    );
  }

  return null;
}
