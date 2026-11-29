import { useCallback } from "react";

import type { CustomChallengeDraft, CustomChallengePatch } from "./custom-challenge-draft";
import { CustomChallengeNumberField } from "./custom-challenge-number-field";

type CustomChallengeNumberFieldsProps = {
  readonly draft: CustomChallengeDraft;
  readonly onChange: (patch: CustomChallengePatch) => void;
};

export function CustomChallengeNumberFields({ draft, onChange }: CustomChallengeNumberFieldsProps) {
  const handleTargetUsersChange = useCallback(
    (targetUsers: number) => {
      onChange({ targetUsers });
    },
    [onChange],
  );

  const handleRpsPerUserChange = useCallback(
    (rpsPerUser: number) => {
      onChange({ rpsPerUser });
    },
    [onChange],
  );

  const handleReadPercentChange = useCallback(
    (readPercent: number) => {
      onChange({ readPercent });
    },
    [onChange],
  );

  const handleStaticPercentChange = useCallback(
    (staticPercent: number) => {
      onChange({ staticPercent });
    },
    [onChange],
  );

  const handleLatencyChange = useCallback(
    (latencyP95Ms: number) => {
      onChange({ latencyP95Ms });
    },
    [onChange],
  );

  const handleErrorPercentChange = useCallback(
    (errorPercent: number) => {
      onChange({ errorPercent });
    },
    [onChange],
  );

  const handleBudgetChange = useCallback(
    (budgetUsd: number) => {
      onChange({ budgetUsd });
    },
    [onChange],
  );

  const handleRampChange = useCallback(
    (rampSec: number) => {
      onChange({ rampSec });
    },
    [onChange],
  );

  const handleHoldChange = useCallback(
    (holdSec: number) => {
      onChange({ holdSec });
    },
    [onChange],
  );

  return (
    <>
      <CustomChallengeNumberField
        label="Target users"
        value={draft.targetUsers}
        min={50}
        onChange={handleTargetUsersChange}
      />
      <CustomChallengeNumberField
        label="Requests / user / sec"
        value={draft.rpsPerUser}
        min={0.2}
        step={0.1}
        onChange={handleRpsPerUserChange}
      />
      <CustomChallengeNumberField
        label="Read share %"
        value={draft.readPercent}
        min={0}
        max={100}
        onChange={handleReadPercentChange}
      />
      <CustomChallengeNumberField
        label="Static share %"
        value={draft.staticPercent}
        min={0}
        max={100}
        onChange={handleStaticPercentChange}
      />
      <CustomChallengeNumberField
        label="p95 SLO (ms)"
        value={draft.latencyP95Ms}
        min={50}
        onChange={handleLatencyChange}
      />
      <CustomChallengeNumberField
        label="Error budget %"
        value={draft.errorPercent}
        min={0.1}
        max={10}
        step={0.1}
        onChange={handleErrorPercentChange}
      />
      <CustomChallengeNumberField
        label="Monthly budget (USD)"
        value={draft.budgetUsd}
        min={100}
        step={50}
        onChange={handleBudgetChange}
      />
      <CustomChallengeNumberField
        label="Ramp seconds"
        value={draft.rampSec}
        min={10}
        onChange={handleRampChange}
      />
      <CustomChallengeNumberField
        label="Hold seconds"
        value={draft.holdSec}
        min={10}
        onChange={handleHoldChange}
      />
    </>
  );
}
