import { useCallback } from "react";

import type { EstimatorInput } from "../estimate";
import { EstimatorNumberField } from "./estimator-number-field";

type EstimatorInputGridProps = {
  readonly input: EstimatorInput;
  readonly onUpdate: <Key extends keyof EstimatorInput>(
    key: Key,
    value: EstimatorInput[Key],
  ) => void;
};

export function EstimatorInputGrid({ input, onUpdate }: EstimatorInputGridProps) {
  const handleUsersChange = useCallback(
    (value: number) => {
      onUpdate("users", value);
    },
    [onUpdate],
  );

  const handleRequestsPerUserChange = useCallback(
    (value: number) => {
      onUpdate("requestsPerUserPerSec", value);
    },
    [onUpdate],
  );

  const handlePeakToAverageChange = useCallback(
    (value: number) => {
      onUpdate("peakToAverageRatio", value);
    },
    [onUpdate],
  );

  const handleReadShareChange = useCallback(
    (value: number) => {
      onUpdate("readRatio", value / 100);
    },
    [onUpdate],
  );

  const handleResponseSizeChange = useCallback(
    (value: number) => {
      onUpdate("responseSizeKb", value);
    },
    [onUpdate],
  );

  const handleRecordSizeChange = useCallback(
    (value: number) => {
      onUpdate("recordSizeKb", value);
    },
    [onUpdate],
  );

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <EstimatorNumberField
        label="Users at peak"
        value={input.users}
        min={0}
        onChange={handleUsersChange}
      />
      <EstimatorNumberField
        label="Requests / user / sec"
        value={input.requestsPerUserPerSec}
        min={0}
        step={0.1}
        onChange={handleRequestsPerUserChange}
      />
      <EstimatorNumberField
        label="Peak-to-average"
        value={input.peakToAverageRatio}
        min={1}
        step={0.5}
        suffix="×"
        onChange={handlePeakToAverageChange}
      />
      <EstimatorNumberField
        label="Read share"
        value={Math.round(input.readRatio * 100)}
        min={0}
        max={100}
        suffix="%"
        onChange={handleReadShareChange}
      />
      <EstimatorNumberField
        label="Response size"
        value={input.responseSizeKb}
        min={0}
        step={0.5}
        suffix="KB"
        onChange={handleResponseSizeChange}
      />
      <EstimatorNumberField
        label="Stored record"
        value={input.recordSizeKb}
        min={0}
        step={0.5}
        suffix="KB"
        onChange={handleRecordSizeChange}
      />
    </div>
  );
}
