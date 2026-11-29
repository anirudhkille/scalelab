import { useCallback } from "react";
import type { ChangeEvent } from "react";

import { Input } from "@/shared/ui/input";

import type { LoadModifiersSectionProps } from "./load-lab-modifiers";
import { LoadLabToggleRow } from "./load-lab-toggle-row";

export function LoadLabTrafficWave({ value, onChange }: LoadModifiersSectionProps) {
  const handleEnabledChange = useCallback(
    (enabled: boolean) => {
      onChange({ ...value, trafficWave: { ...value.trafficWave, enabled } });
    },
    [onChange, value],
  );

  const handleAmplitudeChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange({
        ...value,
        trafficWave: {
          ...value.trafficWave,
          amplitudeRatio: Math.min(1, Math.max(0, (Number(event.target.value) || 0) / 100)),
        },
      });
    },
    [onChange, value],
  );

  const handlePeriodChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange({
        ...value,
        trafficWave: {
          ...value.trafficWave,
          periodSec: Math.max(5, Number(event.target.value) || 5),
        },
      });
    },
    [onChange, value],
  );

  return (
    <>
      <LoadLabToggleRow
        label="Daily traffic wave"
        description="A sine wave rides on top of the load profile, so the system keeps meeting peaks and troughs."
        checked={value.trafficWave.enabled}
        onCheckedChange={handleEnabledChange}
      />
      {value.trafficWave.enabled ? (
        <div className="ml-3 grid grid-cols-2 gap-2">
          <label htmlFor="wave-amplitude" className="space-y-1 text-xs">
            <span className="text-muted-foreground">Amplitude</span>
            <div className="relative">
              <Input
                id="wave-amplitude"
                type="number"
                min={0}
                max={100}
                value={Math.round(value.trafficWave.amplitudeRatio * 100)}
                onChange={handleAmplitudeChange}
                className="pr-7"
              />
              <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center font-mono text-[10px] text-muted-foreground">
                %
              </span>
            </div>
          </label>
          <label htmlFor="wave-period" className="space-y-1 text-xs">
            <span className="text-muted-foreground">Period</span>
            <div className="relative">
              <Input
                id="wave-period"
                type="number"
                min={5}
                value={value.trafficWave.periodSec}
                onChange={handlePeriodChange}
                className="pr-8"
              />
              <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center font-mono text-[10px] text-muted-foreground">
                sec
              </span>
            </div>
          </label>
        </div>
      ) : null}
    </>
  );
}
