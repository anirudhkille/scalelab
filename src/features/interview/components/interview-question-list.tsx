import { useCallback } from "react";
import { CheckCircle2 } from "lucide-react";

import { Button } from "@/shared/ui/button";

import type { TradeoffPrompt } from "../prompt-catalog";
import { TradeoffCard } from "./tradeoff-card";

type InterviewQuestionListProps = {
  readonly prompts: readonly TradeoffPrompt[];
  readonly answers: Readonly<Record<string, string>>;
  readonly revealed: readonly string[];
  readonly completed: boolean;
  readonly locked: boolean;
  readonly answeredCount: number;
  readonly onAnswerChange: (promptId: string, answer: string) => void;
  readonly onReveal: (promptId: string) => void;
  readonly onFinish: () => void;
};

type TradeoffCardItemProps = {
  readonly prompt: TradeoffPrompt;
  readonly index: number;
  readonly answer: string;
  readonly revealed: boolean;
  readonly locked: boolean;
  readonly onAnswerChange: (promptId: string, answer: string) => void;
  readonly onReveal: (promptId: string) => void;
};

function TradeoffCardItem({
  prompt,
  index,
  answer,
  revealed,
  locked,
  onAnswerChange,
  onReveal,
}: TradeoffCardItemProps) {
  const handleChange = useCallback(
    (next: string) => {
      onAnswerChange(prompt.id, next);
    },
    [onAnswerChange, prompt.id],
  );
  const handleReveal = useCallback(() => {
    onReveal(prompt.id);
  }, [onReveal, prompt.id]);

  return (
    <TradeoffCard
      prompt={prompt}
      index={index}
      answer={answer}
      revealed={revealed}
      locked={locked}
      onChange={handleChange}
      onReveal={handleReveal}
    />
  );
}

export function InterviewQuestionList({
  prompts,
  answers,
  revealed,
  completed,
  locked,
  answeredCount,
  onAnswerChange,
  onReveal,
  onFinish,
}: InterviewQuestionListProps) {
  return (
    <section aria-label="Tradeoff questions" className="space-y-3">
      {prompts.map((prompt, index) => (
        <TradeoffCardItem
          key={prompt.id}
          prompt={prompt}
          index={index}
          answer={answers[prompt.id] ?? ""}
          revealed={completed || revealed.includes(prompt.id)}
          locked={locked}
          onAnswerChange={onAnswerChange}
          onReveal={onReveal}
        />
      ))}

      {!completed ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card/40 p-4">
          <p className="text-xs text-muted-foreground">
            {answeredCount} of {prompts.length} answered. Finishing locks every answer.
          </p>
          <Button type="button" onClick={onFinish} disabled={answeredCount === 0}>
            <CheckCircle2 data-icon="inline-start" />
            Finish attempt
          </Button>
        </div>
      ) : null}
    </section>
  );
}
