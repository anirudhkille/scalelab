import { useCallback } from "react";
import type { ChangeEvent } from "react";

import { Input } from "@/shared/ui/input";

import { withCacheFlush, type LoadModifiersSectionProps } from "./load-lab-modifiers";
import { LoadLabToggleRow } from "./load-lab-toggle-row";

export function LoadLabCacheFlush({ value, onChange }: LoadModifiersSectionProps) {
  const cacheFlushEnabled = value.cacheFlushAtSec !== undefined;

  const handleEnabledChange = useCallback(
    (enabled: boolean) => {
      onChange(withCacheFlush(value, enabled ? 20 : undefined));
    },
    [onChange, value],
  );

  const handleFlushAtChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange(withCacheFlush(value, Math.max(0, Number(event.target.value) || 0)));
    },
    [onChange, value],
  );

  return (
    <>
      <LoadLabToggleRow
        label="Flush the cache mid-run"
        description="A deploy or restart empties the cache. The next requests miss and stampede the database."
        checked={cacheFlushEnabled}
        onCheckedChange={handleEnabledChange}
      />
      {cacheFlushEnabled ? (
        <label
          htmlFor="cache-flush-at"
          className="ml-3 flex items-center justify-between gap-4 text-xs"
        >
          <span className="text-muted-foreground">Flush at simulated second</span>
          <Input
            id="cache-flush-at"
            type="number"
            min={0}
            value={value.cacheFlushAtSec ?? 20}
            onChange={handleFlushAtChange}
            className="w-20"
          />
        </label>
      ) : null}
    </>
  );
}
