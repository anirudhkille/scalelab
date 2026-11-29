import { useCallback } from "react";

import type { SandboxSettings } from "../model/sandbox-config";
import { SandboxSlider } from "./sandbox-slider";

type SandboxLoadSlidersProps = {
  readonly settings: SandboxSettings;
  readonly running: boolean;
  readonly onPatch: (key: keyof SandboxSettings, value: number) => void;
};

export function SandboxLoadSliders({ settings, running, onPatch }: SandboxLoadSlidersProps) {
  const handleUsers = useCallback((value: number) => onPatch("targetUsers", value), [onPatch]);
  const handleRequests = useCallback(
    (value: number) => onPatch("requestsPerUserPerSec", value),
    [onPatch],
  );
  const handleRead = useCallback((value: number) => onPatch("readRatio", value / 100), [onPatch]);
  const handleStatic = useCallback(
    (value: number) => onPatch("staticRatio", value / 100),
    [onPatch],
  );
  const handleLatency = useCallback((value: number) => onPatch("latencyP95Ms", value), [onPatch]);
  const handleBudget = useCallback(
    (value: number) => onPatch("monthlyBudgetUsd", value),
    [onPatch],
  );

  return (
    <>
      <SandboxSlider
        id="sandbox-users"
        label="Target users"
        value={settings.targetUsers}
        min={50}
        max={5_000}
        step={50}
        disabled={running}
        onChange={handleUsers}
      />
      <SandboxSlider
        id="sandbox-rps"
        label="Requests / user / sec"
        value={settings.requestsPerUserPerSec}
        min={0.2}
        max={8}
        step={0.2}
        suffix=" rps"
        disabled={running}
        onChange={handleRequests}
      />
      <SandboxSlider
        id="sandbox-read"
        label="Read share"
        value={Math.round(settings.readRatio * 100)}
        min={0}
        max={100}
        step={5}
        suffix="%"
        disabled={running}
        onChange={handleRead}
      />
      <SandboxSlider
        id="sandbox-static"
        label="Static share"
        value={Math.round(settings.staticRatio * 100)}
        min={0}
        max={100}
        step={5}
        suffix="%"
        disabled={running}
        onChange={handleStatic}
      />
      <SandboxSlider
        id="sandbox-latency"
        label="p95 SLO"
        value={settings.latencyP95Ms}
        min={50}
        max={1_000}
        step={25}
        suffix=" ms"
        disabled={running}
        onChange={handleLatency}
      />
      <SandboxSlider
        id="sandbox-budget"
        label="Monthly budget"
        value={settings.monthlyBudgetUsd}
        min={100}
        max={10_000}
        step={100}
        suffix=" USD"
        disabled={running}
        onChange={handleBudget}
      />
    </>
  );
}
