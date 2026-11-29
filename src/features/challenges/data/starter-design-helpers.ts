import {
  asEdgeId,
  asNodeId,
  defaultComponentParams,
  type ArchEdge,
  type ArchNode,
  type ComponentParams,
  type NodeKind,
} from "@/features/architecture";

type NodeOptions = {
  readonly id: string;
  readonly kind: NodeKind;
  readonly label: string;
  readonly x: number;
  readonly y?: number;
  readonly params?: ComponentParams;
};

type RegionalNodeOptions = NodeOptions & {
  readonly region: "us-east" | "eu-west" | "ap-south";
  readonly y: number;
};

export function node({ id, kind, label, x, y = 160, params }: NodeOptions): ArchNode {
  return {
    id: asNodeId(id),
    label,
    position: { x, y },
    region: "us-east",
    zone: "a",
    params: params ?? defaultComponentParams(kind),
  };
}

export function regionalNode({
  id,
  kind,
  label,
  x,
  y,
  region,
  params,
}: RegionalNodeOptions): ArchNode {
  return {
    id: asNodeId(id),
    label,
    position: { x, y },
    region,
    zone: "a",
    params: params ?? defaultComponentParams(kind),
  };
}

export function edge(
  id: string,
  source: string,
  target: string,
  carries?: readonly ("read" | "write" | "static")[],
): ArchEdge {
  return {
    id: asEdgeId(id),
    source: asNodeId(source),
    target: asNodeId(target),
    ...(carries ? { carries } : {}),
  };
}

export function appServer(instances: number): ComponentParams {
  return {
    kind: "appServer",
    instances,
    rpsPerInstance: 300,
    baseLatencyMs: 30,
    statefulSessions: false,
  };
}

export function database(
  size: "small" | "medium" | "large" | "xlarge",
  readReplicas = 0,
  shards = 1,
  replication: "sync" | "async" = "async",
): ComponentParams {
  return {
    kind: "database",
    instanceSize: size,
    readReplicas,
    shards,
    replication,
  };
}

export function cache(memoryGb: number): ComponentParams {
  return {
    kind: "cache",
    memoryGb,
    ttlSec: 300,
    evictionPolicy: "lru",
    writeStrategy: "writeAround",
  };
}

export function cdn(hitRatio: number): ComponentParams {
  return { kind: "cdn", hitRatio };
}

export function gateway(limitRps: number): ComponentParams {
  return { kind: "apiGateway", limitRps };
}

export function rateLimiter(limitRps: number): ComponentParams {
  return { kind: "rateLimiter", limitRps };
}

export function queue(maxDepth: number, throughputRps: number): ComponentParams {
  return { kind: "queue", maxDepth, throughputRps };
}

export function workers(instances: number): ComponentParams {
  return { kind: "worker", instances, rpsPerInstance: 200 };
}
