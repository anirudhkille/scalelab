import { useCallback, type ChangeEvent } from "react";

import type { AttemptScore } from "@/features/progress";
import type { RunResult } from "@/features/simulation";
import { Separator } from "@/shared/ui/separator";

import { SANDBOX_DESIGNS, type SandboxSettings } from "../model/sandbox-config";
import { SandboxLoadSliders } from "./sandbox-load-sliders";
import { SandboxResultCard } from "./sandbox-result-card";

type SandboxSidebarProps = {
  readonly designId: string;
  readonly settings: SandboxSettings;
  readonly running: boolean;
  readonly result: RunResult | null;
  readonly score: AttemptScore | null;
  readonly onDesignChange: (id: string) => void;
  readonly onPatch: (key: keyof SandboxSettings, value: number) => void;
};

export function SandboxSidebar({
  designId,
  settings,
  running,
  result,
  score,
  onDesignChange,
  onPatch,
}: SandboxSidebarProps) {
  const handleDesignChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => onDesignChange(event.target.value),
    [onDesignChange],
  );

  return (
    <aside className="space-y-4 overflow-y-auto border-b p-4 lg:border-r lg:border-b-0">
      <div className="space-y-1.5">
        <label htmlFor="sandbox-design" className="text-xs font-medium">
          Base design
        </label>
        <select
          id="sandbox-design"
          className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
          value={designId}
          disabled={running}
          onChange={handleDesignChange}
        >
          {SANDBOX_DESIGNS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <Separator />

      <SandboxLoadSliders settings={settings} running={running} onPatch={onPatch} />

      <p className="rounded-lg border border-border/70 bg-muted/25 p-3 text-[11px] leading-relaxed text-muted-foreground">
        The sandbox runs the selected reference design against 2× your target users. Change any
        input and run again — nothing is saved to progress.
      </p>

      {result && score ? <SandboxResultCard result={result} score={score} /> : null}
    </aside>
  );
}
