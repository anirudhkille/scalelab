import { Play, RotateCcw, Square } from "lucide-react";

import { Button } from "@/shared/ui/button";

type WorkspaceRunControlProps = {
  readonly running: boolean;
  readonly hasFinished: boolean;
  readonly canRun: boolean;
  readonly onRun: () => void;
  readonly onStop: () => void;
};

export function WorkspaceRunControl({
  running,
  hasFinished,
  canRun,
  onRun,
  onStop,
}: WorkspaceRunControlProps) {
  if (running) {
    return (
      <Button type="button" variant="destructive" size="sm" onClick={onStop}>
        <Square />
        Stop
      </Button>
    );
  }

  return (
    <Button
      type="button"
      size="sm"
      onClick={onRun}
      disabled={!canRun}
      title={canRun ? "Run the simulated load profile" : "Fix validation issues first"}
    >
      {hasFinished ? <RotateCcw /> : <Play />}
      {hasFinished ? "Run again" : "Run load test"}
    </Button>
  );
}
