import { useCallback } from "react";
import type { ChangeEvent } from "react";

import { Input } from "@/shared/ui/input";

type CustomChallengeNumberFieldProps = {
  readonly label: string;
  readonly value: number;
  readonly min: number;
  readonly max?: number;
  readonly step?: number;
  readonly onChange: (value: number) => void;
};

export function CustomChallengeNumberField({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: CustomChallengeNumberFieldProps) {
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const parsed = Number(event.target.value);

      if (Number.isFinite(parsed)) {
        onChange(parsed);
      }
    },
    [onChange],
  );

  return (
    <label className="text-xs font-medium">
      {label}
      <Input
        className="mt-1.5"
        type="number"
        min={min}
        max={max}
        step={step ?? 1}
        value={value}
        onChange={handleChange}
      />
    </label>
  );
}
