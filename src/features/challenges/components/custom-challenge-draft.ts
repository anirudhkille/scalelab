import type { ChallengeDifficulty } from "../difficulty";

export type CustomChallengeDraft = {
  readonly title: string;
  readonly baseDesignId: string;
  readonly difficulty: ChallengeDifficulty;
  readonly targetUsers: number;
  readonly rpsPerUser: number;
  readonly readPercent: number;
  readonly staticPercent: number;
  readonly latencyP95Ms: number;
  readonly errorPercent: number;
  readonly budgetUsd: number;
  readonly rampSec: number;
  readonly holdSec: number;
};

export type CustomChallengePatch = Partial<CustomChallengeDraft>;

export const DEFAULT_CUSTOM_CHALLENGE_DRAFT: CustomChallengeDraft = {
  title: "My custom service",
  baseDesignId: "personal-blog",
  difficulty: 3,
  targetUsers: 500,
  rpsPerUser: 2,
  readPercent: 70,
  staticPercent: 20,
  latencyP95Ms: 250,
  errorPercent: 1,
  budgetUsd: 1_000,
  rampSec: 60,
  holdSec: 30,
};
