import { asChallengeId, challengeSchema, type Challenge } from "../schema";
import {
  CHAT_NOTIFICATIONS_CHALLENGE,
  PAYMENTS_CHALLENGE,
  RIDE_HAILING_CHALLENGE,
} from "./catalog-consistency";
import { PERSONAL_BLOG_CHALLENGE, URL_SHORTENER_CHALLENGE } from "./catalog-fundamentals";
import type { RawChallenge } from "./catalog-raw";
import {
  FLASH_SALE_CHALLENGE,
  GLOBAL_SERVICE_CHALLENGE,
  RATE_LIMITED_API_CHALLENGE,
} from "./catalog-resilience";
import {
  NOTIFICATIONS_CHALLENGE,
  PHOTO_FEED_CHALLENGE,
  TIMELINE_FANOUT_CHALLENGE,
  VIDEO_STREAMING_CHALLENGE,
} from "./catalog-scale";
import { referenceArchitectureFor, starterArchitectureFor } from "./starter-designs";

const RAW_CHALLENGES = [
  PERSONAL_BLOG_CHALLENGE,
  URL_SHORTENER_CHALLENGE,
  PHOTO_FEED_CHALLENGE,
  CHAT_NOTIFICATIONS_CHALLENGE,
  FLASH_SALE_CHALLENGE,
  RIDE_HAILING_CHALLENGE,
  VIDEO_STREAMING_CHALLENGE,
  TIMELINE_FANOUT_CHALLENGE,
  RATE_LIMITED_API_CHALLENGE,
  PAYMENTS_CHALLENGE,
  NOTIFICATIONS_CHALLENGE,
  GLOBAL_SERVICE_CHALLENGE,
] as const satisfies readonly RawChallenge[];

function buildChallenge(raw: RawChallenge): Challenge {
  return challengeSchema.parse({
    ...raw,
    id: asChallengeId(raw.id),
    starterArchitecture: starterArchitectureFor(raw.id),
    referenceSolution: referenceArchitectureFor(raw.id),
  });
}

export const CHALLENGES: readonly Challenge[] = RAW_CHALLENGES.map(buildChallenge);

function fallbackChallenge(): Challenge {
  const challenge = CHALLENGES[0];

  if (!challenge) {
    throw new Error("At least one challenge is required");
  }

  return challenge;
}

export function challengeFor(challengeId: string): Challenge | null {
  return CHALLENGES.find((challenge) => challenge.id === challengeId) ?? null;
}

export function challengeOrFallback(challengeId: string): Challenge {
  return challengeFor(challengeId) ?? fallbackChallenge();
}
