import type { NodeKind } from "@/features/architecture/model";

import type { NodeBehavior } from "../types";
import { appServerBehavior } from "./app-server";
import { cacheBehavior } from "./cache";
import { cdnBehavior } from "./cdn";
import { clientsBehavior } from "./clients";
import { databaseBehavior } from "./database";
import { loadBalancerBehavior } from "./load-balancer";
import { messageQueueBehavior } from "./message-queue";
import { passThroughBehavior } from "./pass-through";
import { rateLimiterBehavior } from "./rate-limiter";
import { searchIndexBehavior } from "./search-index";
import { workerBehavior } from "./worker";

/**
 * Exhaustive kind-to-behavior table. `satisfies Record<NodeKind, NodeBehavior>`
 * makes a missing kind a type error, so no runtime fallback is needed.
 */
const BEHAVIOR_BY_KIND = {
  clients: clientsBehavior,
  cdn: cdnBehavior,
  loadBalancer: loadBalancerBehavior,
  appServer: appServerBehavior,
  cache: cacheBehavior,
  database: databaseBehavior,
  searchIndex: searchIndexBehavior,
  queue: messageQueueBehavior,
  worker: workerBehavior,
  rateLimiter: rateLimiterBehavior,
  dns: passThroughBehavior,
  apiGateway: passThroughBehavior,
  objectStorage: passThroughBehavior,
} as const satisfies Record<NodeKind, NodeBehavior>;

export function nodeBehaviorFor(kind: NodeKind): NodeBehavior {
  return BEHAVIOR_BY_KIND[kind];
}
