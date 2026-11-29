import { useCallback } from "react";
import type { ChangeEvent } from "react";

import { Input } from "@/shared/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

import type { LoadModifiers } from "../schema";
import type { LoadModifiersSectionProps } from "./load-lab-modifiers";
import { LoadLabToggleRow } from "./load-lab-toggle-row";

export function LoadLabHotKey({ value, onChange }: LoadModifiersSectionProps) {
  const handleEnabledChange = useCallback(
    (enabled: boolean) => {
      onChange({ ...value, hotKey: { ...value.hotKey, enabled } });
    },
    [onChange, value],
  );

  const handleTargetChange = useCallback(
    (target: LoadModifiers["hotKey"]["target"] | null) => {
      if (target === "cache" || target === "database" || target === "searchIndex") {
        onChange({ ...value, hotKey: { ...value.hotKey, target } });
      }
    },
    [onChange, value],
  );

  const handleSkewChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange({
        ...value,
        hotKey: {
          ...value.hotKey,
          skewRatio: Math.min(1, Math.max(0, (Number(event.target.value) || 0) / 100)),
        },
      });
    },
    [onChange, value],
  );

  return (
    <>
      <LoadLabToggleRow
        label="Hot key"
        description="One shard or cache key takes most of the traffic, so its effective capacity drops."
        checked={value.hotKey.enabled}
        onCheckedChange={handleEnabledChange}
      />
      {value.hotKey.enabled ? (
        <div className="ml-3 grid grid-cols-2 gap-2">
          <div className="space-y-1 text-xs">
            <span className="text-muted-foreground">Target</span>
            <Select value={value.hotKey.target} onValueChange={handleTargetChange}>
              <SelectTrigger size="sm" className="w-full" aria-label="Hot key target">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cache">Cache</SelectItem>
                <SelectItem value="database">Database</SelectItem>
                <SelectItem value="searchIndex">Search index</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <label htmlFor="hot-key-skew" className="space-y-1 text-xs">
            <span className="text-muted-foreground">Skew</span>
            <div className="relative">
              <Input
                id="hot-key-skew"
                type="number"
                min={0}
                max={100}
                value={Math.round(value.hotKey.skewRatio * 100)}
                onChange={handleSkewChange}
                className="pr-7"
              />
              <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center font-mono text-[10px] text-muted-foreground">
                %
              </span>
            </div>
          </label>
        </div>
      ) : null}
    </>
  );
}
