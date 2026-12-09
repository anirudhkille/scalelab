import { useCallback, useMemo } from "react";
import { toast } from "sonner";

import {
  MAX_SHARE_LINK_LENGTH,
  encodeArchitecture,
  formatGraphIssue,
  selectArchitecture,
  selectCanRedo,
  selectCanUndo,
  selectCostUsd,
  useDesignStore,
  validateArchitecture,
} from "@/features/architecture";
import type { Challenge, LoadModifiers } from "@/features/challenges";
import { isSimSpeed, type SimSpeed } from "@/features/settings";
import type { RunStatus } from "@/features/simulation";

import { WorkspaceToolbarActions } from "./workspace-toolbar-actions";
import { WorkspaceTopbarHeading } from "./workspace-topbar-heading";

type WorkspaceTopbarProps = {
  readonly challenge: Challenge;
  readonly status: RunStatus;
  readonly speed: SimSpeed;
  readonly scenarioIssues: readonly string[];
  readonly loadModifiers: LoadModifiers;
  readonly onLoadModifiersChange: (next: LoadModifiers) => void;
  readonly onRun: () => void;
  readonly onStop: () => void;
  readonly onSpeedChange: (speed: SimSpeed) => void;
};

export function WorkspaceTopbar({
  challenge,
  status,
  speed,
  scenarioIssues,
  loadModifiers,
  onLoadModifiersChange,
  onRun,
  onStop,
  onSpeedChange,
}: WorkspaceTopbarProps) {
  const architecture = useDesignStore(selectArchitecture);
  const costUsd = useDesignStore(selectCostUsd);
  const canUndo = useDesignStore(selectCanUndo);
  const canRedo = useDesignStore(selectCanRedo);
  const undo = useDesignStore((state) => state.undo);
  const redo = useDesignStore((state) => state.redo);
  const validation = useMemo(() => validateArchitecture(architecture), [architecture]);
  const graphIssueCount = validation.ok ? 0 : validation.issues.length;
  const firstGraphIssue = validation.ok ? null : validation.issues[0];
  const firstScenarioIssue = scenarioIssues[0] ?? null;
  const issueCount = graphIssueCount + scenarioIssues.length;
  const isValid = validation.ok && scenarioIssues.length === 0;
  const firstIssueMessage =
    firstScenarioIssue ?? (firstGraphIssue ? formatGraphIssue(firstGraphIssue) : null);

  const handleShare = useCallback(async () => {
    const payload = encodeArchitecture(architecture);

    if (payload.length > MAX_SHARE_LINK_LENGTH) {
      toast.error("This design is too large to share as a link", {
        description: "Remove a few components or use export to keep a copy.",
      });
      return;
    }

    const url = new URL(window.location.href);
    url.searchParams.set("design", payload);

    try {
      await navigator.clipboard.writeText(url.toString());
      toast.success("Share link copied", {
        description: "Anyone with the link can open this exact design.",
      });
    } catch {
      toast.error("Clipboard permission denied", {
        description: "Copy the URL from the address bar instead.",
      });
    }
  }, [architecture]);

  const handleSpeedChange = useCallback(
    (value: string | null) => {
      if (value === null) {
        return;
      }

      const next = Number(value);
      if (isSimSpeed(next)) {
        onSpeedChange(next);
      }
    },
    [onSpeedChange],
  );

  return (
    <div className="flex flex-wrap items-center gap-2 border-b bg-card/40 px-4 py-2.5">
      <WorkspaceTopbarHeading challengeTitle={challenge.title} status={status} />
      <WorkspaceToolbarActions
        challenge={challenge}
        status={status}
        speed={speed}
        costUsd={costUsd}
        isValid={isValid}
        issueCount={issueCount}
        firstIssueMessage={firstIssueMessage}
        canUndo={canUndo}
        canRedo={canRedo}
        loadModifiers={loadModifiers}
        onLoadModifiersChange={onLoadModifiersChange}
        onUndo={undo}
        onRedo={redo}
        onShare={handleShare}
        onSpeedChange={handleSpeedChange}
        onRun={onRun}
        onStop={onStop}
      />
    </div>
  );
}
