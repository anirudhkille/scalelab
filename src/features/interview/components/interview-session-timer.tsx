import { useMemo } from "react";
import { Clock } from "lucide-react";

import { formatClock } from "../use-interview-clock";
import type { InterviewSession } from "../schema";

type SessionTimerProps = {
  readonly session: InterviewSession | undefined;
  readonly completed: boolean;
  readonly expired: boolean;
  readonly remainingSec: number;
  readonly remainingRatio: number;
};

export function SessionTimer({
  session,
  completed,
  expired,
  remainingSec,
  remainingRatio,
}: SessionTimerProps) {
  const widthStyle = useMemo(() => ({ width: `${remainingRatio * 100}%` }), [remainingRatio]);

  if (!session) {
    return null;
  }

  return (
    <div className="w-full max-w-56 rounded-lg border bg-card/60 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[10px] tracking-wider text-muted-foreground uppercase">
          <Clock className="size-3" aria-hidden="true" />
          {completed ? "Finished" : expired ? "Time up" : "Remaining"}
        </span>
        <span
          className={`font-mono text-lg tabular-nums ${expired && !completed ? "text-failure" : ""}`}
        >
          {completed ? "done" : formatClock(remainingSec)}
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${
            expired ? "bg-failure" : "bg-primary"
          }`}
          style={widthStyle}
        />
      </div>
      <p className="mt-2 font-mono text-[10px] text-muted-foreground">
        {formatClock(session.durationSec)} drill ·{" "}
        {formatClock(Math.min(remainingSec, session.durationSec))} left
      </p>
    </div>
  );
}
