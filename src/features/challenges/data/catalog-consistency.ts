import { asNodeId } from "@/features/architecture";

import type { RawChallenge } from "./catalog-raw";

export const CHAT_NOTIFICATIONS_CHALLENGE = {
  id: "chat-notifications",
  pack: "consistency",
  title: "Chat / Notifications",
  difficulty: 4,
  concepts: ["write-heavy traffic", "queues", "workers", "backpressure"],
  briefMd:
    "Chat writes are bursty and fan out to many recipients. Accepting a message quickly is not the same as delivering it; queues and workers absorb the spike.",
  requirements: {
    targetUsers: 300,
    requestsPerUserPerSec: 2.2,
    readRatio: 0.3,
    staticRatio: 0.02,
    workingSetGb: 1,
    dataSizeGb: 5,
    latencyP95Ms: 250,
    maxErrorRatio: 0.01,
    availabilityRatio: 0.995,
    monthlyBudgetUsd: 950,
  },
  loadProfile: [
    { durationSec: 30, fromUsers: 0, toUsers: 600 },
    { durationSec: 20, fromUsers: 600, toUsers: 600 },
    { durationSec: 10, fromUsers: 600, toUsers: 800 },
    { durationSec: 20, fromUsers: 800, toUsers: 800 },
  ],
  failureScenarios: [
    {
      atSec: 42,
      kind: "slowNode",
      nodeId: asNodeId("chat-worker"),
      durationSec: 8,
      severityRatio: 0.65,
    },
  ],
  allowedComponents: [
    "clients",
    "dns",
    "loadBalancer",
    "apiGateway",
    "rateLimiter",
    "appServer",
    "cache",
    "database",
    "queue",
    "worker",
  ],
  hints: [
    "Does a successful write have to be stored before the sender gets a response?",
    "What absorbs a short burst that is larger than worker capacity?",
    "Put a queue between the API and the fan-out workers, then size the workers for the write rate.",
  ],
  learningGoals: [
    "Use asynchronous writes to absorb bursts.",
    "Read queue depth as a backpressure signal.",
    "Separate API capacity from worker capacity.",
  ],
} as const satisfies RawChallenge;

export const RIDE_HAILING_CHALLENGE = {
  id: "ride-hailing",
  pack: "consistency",
  title: "Ride Hailing Locations",
  difficulty: 3,
  concepts: ["write-heavy traffic", "hot data", "sharding", "cache"],
  briefMd:
    "Driver locations change every few seconds and riders read a small, hot set of nearby drivers. The write stream is constant, but most reads should never touch a single primary database.",
  requirements: {
    targetUsers: 400,
    requestsPerUserPerSec: 2.5,
    readRatio: 0.45,
    staticRatio: 0.02,
    workingSetGb: 2,
    dataSizeGb: 50,
    latencyP95Ms: 180,
    maxErrorRatio: 0.01,
    availabilityRatio: 0.995,
    monthlyBudgetUsd: 1_400,
  },
  loadProfile: [
    { durationSec: 60, fromUsers: 0, toUsers: 800 },
    { durationSec: 30, fromUsers: 800, toUsers: 800 },
  ],
  allowedComponents: [
    "clients",
    "dns",
    "loadBalancer",
    "apiGateway",
    "rateLimiter",
    "appServer",
    "cache",
    "database",
    "queue",
    "worker",
    "objectStorage",
  ],
  hints: [
    "Which records are read constantly but updated every few seconds?",
    "Can one database shard hold every city's location traffic?",
    "Cache hot locations and shard the write store across cities.",
  ],
  learningGoals: [
    "Separate hot reads from a steady write stream.",
    "Reason about shard count and replica capacity.",
    "Use cache memory to protect the primary database.",
  ],
} as const satisfies RawChallenge;

export const PAYMENTS_CHALLENGE = {
  id: "payments",
  pack: "consistency",
  title: "Payments Ledger",
  difficulty: 4,
  concepts: ["write consistency", "sync replication", "idempotency", "backpressure"],
  briefMd:
    "A payment is a write that must not be lost or applied twice. Traffic ramps with a burst of checkout retries, so the ledger needs synchronous durability, idempotent requests, and a front door that sheds abuse before it reaches the primary.",
  requirements: {
    targetUsers: 400,
    requestsPerUserPerSec: 3,
    readRatio: 0.55,
    staticRatio: 0.02,
    workingSetGb: 2,
    dataSizeGb: 50,
    latencyP95Ms: 250,
    maxErrorRatio: 0.001,
    availabilityRatio: 0.999,
    monthlyBudgetUsd: 1_200,
  },
  loadProfile: [
    { durationSec: 60, fromUsers: 0, toUsers: 800 },
    { durationSec: 30, fromUsers: 800, toUsers: 800 },
  ],
  allowedComponents: [
    "clients",
    "dns",
    "loadBalancer",
    "apiGateway",
    "rateLimiter",
    "appServer",
    "cache",
    "database",
    "queue",
    "worker",
    "objectStorage",
  ],
  hints: [
    "Which write must finish before the client sees a success?",
    "Where should a duplicate retry be stopped before it becomes a second charge?",
    "Use synchronous replication for the ledger and push receipts or notifications off the request path.",
  ],
  learningGoals: [
    "Separate the durable write path from asynchronous side effects.",
    "See the write-capacity cost of synchronous replication.",
    "Size request-idempotency and rate limiting before the database.",
  ],
} as const satisfies RawChallenge;
