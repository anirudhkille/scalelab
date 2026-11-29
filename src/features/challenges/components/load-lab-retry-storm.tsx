import { useCallback } from "react";
import type { ChangeEvent } from "react";

import { Input } from "@/shared/ui/input";

import type { LoadModifiersSectionProps } from "./load-lab-modifiers";
import { LoadLabToggleRow } from "./load-lab-toggle-row";

export function LoadLabRetryStorm({ value, onChange }: LoadModifiersSectionProps) {
  const handleEnabledChange = useCallback(
    (enabled: boolean) => {
      onChange({ ...value, retryStorm: { ...value.retryStorm, enabled } });
    },
    [onChange, value],
  );

  const handleMaxAttemptsChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange({
        ...value,
        retryStorm: {
          ...value.retryStorm,
          maxAttempts: Math.min(10, Math.max(1, Number(event.target.value) || 1)),
        },
      });
    },
    [onChange, value],
  );

  return (
    <>
      <LoadLabToggleRow
        label="Clients retry on error"
        description="Each failed request is retried. A small overload can snowball into a retry collapse."
        checked={value.retryStorm.enabled}
        onCheckedChange={handleEnabledChange}
      />
      {value.retryStorm.enabled ? (
        <label
          htmlFor="retry-max-attempts"
          className="ml-3 flex items-center justify-between gap-4 text-xs"
        >
          <span className="text-muted-foreground">Maximum attempts per request</span>
          <Input
            id="retry-max-attempts"
            type="number"
            min={1}
            max={10}
            value={value.retryStorm.maxAttempts}
            onChange={handleMaxAttemptsChange}
            className="w-20"
          />
        </label>
      ) : null}
    </>
  );
}
