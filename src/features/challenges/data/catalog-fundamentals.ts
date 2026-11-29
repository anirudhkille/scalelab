import type { RawChallenge } from "./catalog-raw";

export const PERSONAL_BLOG_CHALLENGE = {
  id: "personal-blog",
  pack: "fundamentals",
  title: "Personal Blog / Portfolio",
  difficulty: 1,
  concepts: ["static assets", "single-server limits", "CDN"],
  briefMd:
    "A personal site is mostly static pages with a few dynamic reads. It is the warm-up: find the first tier that cannot keep up when traffic ramps to double the target.",
  requirements: {
    targetUsers: 300,
    requestsPerUserPerSec: 1.4,
    readRatio: 0.85,
    staticRatio: 0.2,
    workingSetGb: 1.5,
    dataSizeGb: 2,
    latencyP95Ms: 250,
    maxErrorRatio: 0.01,
    availabilityRatio: 0.99,
    monthlyBudgetUsd: 300,
  },
  loadProfile: [
    { durationSec: 60, fromUsers: 0, toUsers: 600 },
    { durationSec: 30, fromUsers: 600, toUsers: 600 },
  ],
  allowedComponents: [
    "clients",
    "dns",
    "cdn",
    "loadBalancer",
    "appServer",
    "cache",
    "database",
    "objectStorage",
  ],
  hints: [
    "Which requests never need to reach your application server?",
    "Where does a repeated read land after the first miss?",
    "Put static traffic behind a CDN, then size the app tier for the 2x burst.",
  ],
  learningGoals: [
    "Separate static delivery from dynamic requests.",
    "See where a single app server saturates.",
    "Use headroom, not just target capacity, for bonus stars.",
  ],
} as const satisfies RawChallenge;

export const URL_SHORTENER_CHALLENGE = {
  id: "url-shortener",
  pack: "fundamentals",
  title: "URL Shortener",
  difficulty: 2,
  concepts: ["read-heavy traffic", "cache hit ratio", "read replicas"],
  briefMd:
    "Short links are read far more often than they are created. The redirect path must survive a 100:1 read/write mix without hammering the primary database.",
  requirements: {
    targetUsers: 200,
    requestsPerUserPerSec: 2,
    readRatio: 0.95,
    staticRatio: 0.05,
    workingSetGb: 0.5,
    dataSizeGb: 1,
    latencyP95Ms: 200,
    maxErrorRatio: 0.005,
    availabilityRatio: 0.99,
    monthlyBudgetUsd: 250,
  },
  loadProfile: [
    { durationSec: 60, fromUsers: 0, toUsers: 400 },
    { durationSec: 30, fromUsers: 400, toUsers: 400 },
  ],
  allowedComponents: [
    "clients",
    "dns",
    "cdn",
    "loadBalancer",
    "apiGateway",
    "rateLimiter",
    "appServer",
    "cache",
    "database",
    "objectStorage",
  ],
  hints: [
    "What fraction of redirects could be answered from memory?",
    "Which database resource is exhausted first when reads dominate?",
    "Cache the hot links and keep writes on the primary; add replicas only if misses still hurt.",
  ],
  learningGoals: [
    "Reason about read/write ratios.",
    "Connect cache hit ratio to database load.",
    "Trade memory cost against database capacity.",
  ],
} as const satisfies RawChallenge;
