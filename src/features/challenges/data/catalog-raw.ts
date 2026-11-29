import type { NodeKind } from "@/features/architecture";

import type { ChallengeRequirements, FailureEvent, LoadStage } from "../schema";

export type RawChallenge = {
  readonly id: string;
  readonly title: string;
  readonly difficulty: 1 | 2 | 3 | 4 | 5;
  readonly pack?: "fundamentals" | "scale" | "consistency" | "resilience";
  readonly concepts: readonly string[];
  readonly briefMd: string;
  readonly requirements: ChallengeRequirements;
  readonly loadProfile: readonly LoadStage[];
  readonly allowedComponents: readonly NodeKind[];
  readonly failureScenarios?: readonly FailureEvent[];
  readonly hints: readonly string[];
  readonly learningGoals: readonly string[];
};
