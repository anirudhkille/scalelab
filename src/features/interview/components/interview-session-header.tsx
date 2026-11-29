import type { InterviewSession } from "../schema";
import { SessionTimer } from "./interview-session-timer";

type InterviewSessionHeaderProps = {
  readonly title: string;
  readonly session: InterviewSession | undefined;
  readonly completed: boolean;
  readonly expired: boolean;
  readonly remainingSec: number;
  readonly remainingRatio: number;
};

export function InterviewSessionHeader({
  title,
  session,
  completed,
  expired,
  remainingSec,
  remainingRatio,
}: InterviewSessionHeaderProps) {
  return (
    <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
          Interview drill
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Talk through the numbers and tradeoffs behind your design. Answer before revealing the
          notes, then compare what you missed.
        </p>
      </div>
      <SessionTimer
        session={session}
        completed={completed}
        expired={expired}
        remainingSec={remainingSec}
        remainingRatio={remainingRatio}
      />
    </div>
  );
}
