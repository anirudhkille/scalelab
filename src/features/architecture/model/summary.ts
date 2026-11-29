import type { ComponentParams, ComponentParamsByKind } from "./schema";
import type { NodeKind } from "./types";

const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

const CONSTANT_SUMMARIES = {
  clients: "Traffic source",
  dns: "Name resolution · 20 ms",
  objectStorage: "Blob storage · unlimited",
} as const satisfies Partial<Record<NodeKind, string>>;

type ConstantSummaryKind = keyof typeof CONSTANT_SUMMARIES;
type ConstantSummaryParams = Extract<ComponentParams, { kind: ConstantSummaryKind }>;
type DetailedParams = Exclude<ComponentParams, ConstantSummaryParams>;

function formatNumber(value: number): string {
  return NUMBER_FORMAT.format(Math.round(value));
}

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function plural(count: number, singular: string): string {
  return `${count} ${singular}${count === 1 ? "" : "s"}`;
}

function hasConstantSummary(params: ComponentParams): params is ConstantSummaryParams {
  return params.kind in CONSTANT_SUMMARIES;
}

function instanceSummary(
  params: ComponentParamsByKind["appServer"] | ComponentParamsByKind["worker"],
): string {
  return `${params.instances} × ${formatNumber(params.rpsPerInstance)} rps`;
}

function limitSummary(
  params: ComponentParamsByKind["apiGateway"] | ComponentParamsByKind["rateLimiter"],
): string {
  return `${formatNumber(params.limitRps)} rps limit`;
}

function cdnSummary(params: ComponentParamsByKind["cdn"]): string {
  return `${Math.round(params.hitRatio * 100)}% static hit`;
}

function cacheSummary(params: ComponentParamsByKind["cache"]): string {
  return `${formatNumber(params.memoryGb)} GB · ${formatNumber(params.ttlSec)}s TTL`;
}

function databaseSummary(params: ComponentParamsByKind["database"]): string {
  const replicas = plural(params.readReplicas, "replica");
  const shards = plural(params.shards, "shard");
  return `${titleCase(params.instanceSize)} · ${replicas} · ${shards}`;
}

function searchIndexSummary(params: ComponentParamsByKind["searchIndex"]): string {
  const shards = plural(params.shards, "shard");
  return `${shards} · ${formatNumber(params.rpsPerShard)} rps`;
}

function queueSummary(params: ComponentParamsByKind["queue"]): string {
  return `${formatNumber(params.maxDepth)} depth · ${formatNumber(params.throughputRps)} rps`;
}

function detailedSummary(params: DetailedParams): string {
  switch (params.kind) {
    case "cdn":
      return cdnSummary(params);
    case "loadBalancer":
      return `${formatNumber(params.capacityRps)} rps · ${params.algorithm}`;
    case "apiGateway":
    case "rateLimiter":
      return limitSummary(params);
    case "appServer":
    case "worker":
      return instanceSummary(params);
    case "cache":
      return cacheSummary(params);
    case "database":
      return databaseSummary(params);
    case "searchIndex":
      return searchIndexSummary(params);
    case "queue":
      return queueSummary(params);
  }
}

export function componentSummary(params: ComponentParams): string {
  if (hasConstantSummary(params)) {
    return CONSTANT_SUMMARIES[params.kind];
  }

  return detailedSummary(params);
}
