import { MessagesSquare, Redo2, Share2, Undo2 } from "lucide-react";
import { Link } from "react-router";

import {
  EstimatorDialog,
  LoadLabDialog,
  RequirementsSheet,
  type Challenge,
  type LoadModifiers,
} from "@/features/challenges";
import type { SimSpeed } from "@/features/settings";
import type { RunStatus } from "@/features/simulation";
import { Button } from "@/shared/ui/button";

import { WorkspaceRunControl } from "./workspace-run-control";
import { WorkspaceSpeedSelect } from "./workspace-speed-select";
import { WorkspaceToolbarBadges } from "./workspace-toolbar-badges";

type WorkspaceToolbarActionsProps = {
  readonly challenge: Challenge;
  readonly status: RunStatus;
  readonly speed: SimSpeed;
  readonly costUsd: number;
  readonly isValid: boolean;
  readonly issueCount: number;
  readonly firstIssueMessage: string | null;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  readonly loadModifiers: LoadModifiers;
  readonly onLoadModifiersChange: (next: LoadModifiers) => void;
  readonly onUndo: () => void;
  readonly onRedo: () => void;
  readonly onShare: () => void;
  readonly onSpeedChange: (value: string | null) => void;
  readonly onRun: () => void;
  readonly onStop: () => void;
};

export function WorkspaceToolbarActions({
  challenge,
  status,
  speed,
  costUsd,
  isValid,
  issueCount,
  firstIssueMessage,
  canUndo,
  canRedo,
  loadModifiers,
  onLoadModifiersChange,
  onUndo,
  onRedo,
  onShare,
  onSpeedChange,
  onRun,
  onStop,
}: WorkspaceToolbarActionsProps) {
  const running = status === "running";
  const hasFinished = status === "passed" || status === "failed" || status === "stopped";

  return (
    <div className="ml-auto flex flex-wrap items-center gap-1.5">
      <WorkspaceToolbarBadges
        costUsd={costUsd}
        isValid={isValid}
        issueCount={issueCount}
        firstIssueMessage={firstIssueMessage}
      />

      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Undo"
        title="Undo (Ctrl+Z)"
        disabled={running || !canUndo}
        onClick={onUndo}
      >
        <Undo2 />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Redo"
        title="Redo (Ctrl+Shift+Z)"
        disabled={running || !canRedo}
        onClick={onRedo}
      >
        <Redo2 />
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Copy share link"
        title="Copy share link"
        onClick={onShare}
      >
        <Share2 />
      </Button>

      <WorkspaceSpeedSelect speed={speed} onSpeedChange={onSpeedChange} />

      <LoadLabDialog value={loadModifiers} onChange={onLoadModifiersChange} disabled={running} />
      <EstimatorDialog challenge={challenge} />
      <RequirementsSheet challenge={challenge} />
      <Button
        variant="ghost"
        size="sm"
        nativeButton={false}
        render={<Link to={`/interview/${challenge.id}`} />}
        title="Practice this design in interview mode"
      >
        <MessagesSquare />
        Interview
      </Button>

      <WorkspaceRunControl
        running={running}
        hasFinished={hasFinished}
        canRun={isValid}
        onRun={onRun}
        onStop={onStop}
      />
    </div>
  );
}
