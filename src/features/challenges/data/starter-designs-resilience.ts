import type { Architecture } from "@/features/architecture";

import {
  appServer,
  cache,
  database,
  edge,
  gateway,
  node,
  queue,
  rateLimiter,
  regionalNode,
  workers,
} from "./starter-design-helpers";

// Flash sale ----------------------------------------------------------------

export const FLASH_SALE: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "sale-clients", kind: "clients", label: "Clients", x: 40 }),
    node({ id: "sale-dns", kind: "dns", label: "DNS", x: 300 }),
    node({ id: "sale-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({ id: "sale-app", kind: "appServer", label: "Checkout service", x: 820 }),
    node({ id: "sale-db", kind: "database", label: "Orders", x: 1_080 }),
  ],
  edges: [
    edge("edge-sale-clients-dns", "sale-clients", "sale-dns"),
    edge("edge-sale-dns-lb", "sale-dns", "sale-lb"),
    edge("edge-sale-lb-app", "sale-lb", "sale-app"),
    edge("edge-sale-app-db", "sale-app", "sale-db"),
  ],
};

export const FLASH_SALE_REFERENCE: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "sale-clients", kind: "clients", label: "Clients", x: 40 }),
    node({ id: "sale-dns", kind: "dns", label: "DNS", x: 300 }),
    node({ id: "sale-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({
      id: "sale-app",
      kind: "appServer",
      label: "Checkout service",
      x: 820,
      params: appServer(12),
    }),
    node({
      id: "sale-queue",
      kind: "queue",
      label: "Order queue",
      x: 1_080,
      params: queue(50_000, 5_000),
    }),
    node({
      id: "sale-worker",
      kind: "worker",
      label: "Order workers",
      x: 1_340,
      params: workers(10),
    }),
    node({
      id: "sale-db",
      kind: "database",
      label: "Orders",
      x: 1_600,
      params: database("medium"),
    }),
  ],
  edges: [
    edge("edge-sale-clients-dns", "sale-clients", "sale-dns"),
    edge("edge-sale-dns-lb", "sale-dns", "sale-lb"),
    edge("edge-sale-lb-app", "sale-lb", "sale-app"),
    edge("edge-sale-app-queue", "sale-app", "sale-queue", ["write"]),
    edge("edge-sale-app-db", "sale-app", "sale-db", ["read", "static"]),
    edge("edge-sale-queue-worker", "sale-queue", "sale-worker"),
    edge("edge-sale-worker-db", "sale-worker", "sale-db"),
  ],
};

// Rate-limited public API ---------------------------------------------------

export const RATE_LIMITED_API: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "api-clients", kind: "clients", label: "API clients", x: 40 }),
    node({ id: "api-dns", kind: "dns", label: "DNS", x: 300 }),
    node({ id: "api-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({ id: "api-app", kind: "appServer", label: "API service", x: 820, params: appServer(1) }),
    node({ id: "api-db", kind: "database", label: "API store", x: 1_080 }),
  ],
  edges: [
    edge("edge-api-clients-dns", "api-clients", "api-dns"),
    edge("edge-api-dns-lb", "api-dns", "api-lb"),
    edge("edge-api-lb-app", "api-lb", "api-app"),
    edge("edge-api-app-db", "api-app", "api-db"),
  ],
};

export const RATE_LIMITED_API_REFERENCE: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "api-clients", kind: "clients", label: "API clients", x: 40 }),
    node({ id: "api-dns", kind: "dns", label: "DNS", x: 260 }),
    node({
      id: "api-gateway",
      kind: "apiGateway",
      label: "API gateway",
      x: 480,
      params: gateway(8_000),
    }),
    node({
      id: "api-limiter",
      kind: "rateLimiter",
      label: "Rate limiter",
      x: 700,
      params: rateLimiter(6_000),
    }),
    node({ id: "api-lb", kind: "loadBalancer", label: "Load balancer", x: 920 }),
    node({
      id: "api-app",
      kind: "appServer",
      label: "API service",
      x: 1_160,
      params: appServer(20),
    }),
    node({
      id: "api-cache",
      kind: "cache",
      label: "Response cache",
      x: 1_400,
      y: 60,
      params: cache(4),
    }),
    node({
      id: "api-db",
      kind: "database",
      label: "API store",
      x: 1_400,
      y: 260,
      params: database("medium", 1),
    }),
  ],
  edges: [
    edge("edge-api-clients-dns", "api-clients", "api-dns"),
    edge("edge-api-dns-gateway", "api-dns", "api-gateway"),
    edge("edge-api-gateway-limiter", "api-gateway", "api-limiter"),
    edge("edge-api-limiter-lb", "api-limiter", "api-lb"),
    edge("edge-api-lb-app", "api-lb", "api-app"),
    edge("edge-api-app-cache", "api-app", "api-cache"),
    edge("edge-api-cache-db", "api-cache", "api-db"),
  ],
};

// Global multi-region service -----------------------------------------------

export const GLOBAL_SERVICE: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "global-clients", kind: "clients", label: "Worldwide users", x: 40 }),
    node({ id: "global-dns", kind: "dns", label: "Geo DNS", x: 300 }),
    node({ id: "global-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({
      id: "global-app",
      kind: "appServer",
      label: "API service",
      x: 820,
      params: appServer(1),
    }),
    node({
      id: "global-db",
      kind: "database",
      label: "Primary store",
      x: 1_080,
      params: database("small"),
    }),
  ],
  edges: [
    edge("edge-global-clients-dns", "global-clients", "global-dns"),
    edge("edge-global-dns-lb", "global-dns", "global-lb"),
    edge("edge-global-lb-app", "global-lb", "global-app"),
    edge("edge-global-app-db", "global-app", "global-db"),
  ],
};

export const GLOBAL_SERVICE_REFERENCE: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "global-clients", kind: "clients", label: "Worldwide users", x: 40, y: 220 }),
    node({ id: "global-dns", kind: "dns", label: "Geo DNS", x: 280, y: 220 }),
    regionalNode({
      id: "global-lb-us",
      kind: "loadBalancer",
      label: "US load balancer",
      x: 540,
      y: 80,
      region: "us-east",
    }),
    regionalNode({
      id: "global-app-us",
      kind: "appServer",
      label: "US API",
      x: 800,
      y: 80,
      region: "us-east",
      params: appServer(4),
    }),
    regionalNode({
      id: "global-cache-us",
      kind: "cache",
      label: "US cache",
      x: 1_060,
      y: 80,
      region: "us-east",
      params: cache(8),
    }),
    regionalNode({
      id: "global-lb-eu",
      kind: "loadBalancer",
      label: "EU load balancer",
      x: 540,
      y: 220,
      region: "eu-west",
    }),
    regionalNode({
      id: "global-app-eu",
      kind: "appServer",
      label: "EU API",
      x: 800,
      y: 220,
      region: "eu-west",
      params: appServer(4),
    }),
    regionalNode({
      id: "global-cache-eu",
      kind: "cache",
      label: "EU cache",
      x: 1_060,
      y: 220,
      region: "eu-west",
      params: cache(8),
    }),
    regionalNode({
      id: "global-lb-ap",
      kind: "loadBalancer",
      label: "APAC load balancer",
      x: 540,
      y: 360,
      region: "ap-south",
    }),
    regionalNode({
      id: "global-app-ap",
      kind: "appServer",
      label: "APAC API",
      x: 800,
      y: 360,
      region: "ap-south",
      params: appServer(4),
    }),
    regionalNode({
      id: "global-cache-ap",
      kind: "cache",
      label: "APAC cache",
      x: 1_060,
      y: 360,
      region: "ap-south",
      params: cache(8),
    }),
    regionalNode({
      id: "global-db",
      kind: "database",
      label: "Primary store",
      x: 1_320,
      y: 220,
      region: "us-east",
      params: database("medium", 1),
    }),
  ],
  edges: [
    edge("edge-global-clients-dns", "global-clients", "global-dns"),
    edge("edge-global-dns-lb-us", "global-dns", "global-lb-us"),
    edge("edge-global-dns-lb-eu", "global-dns", "global-lb-eu"),
    edge("edge-global-dns-lb-ap", "global-dns", "global-lb-ap"),
    edge("edge-global-lb-us-app", "global-lb-us", "global-app-us"),
    edge("edge-global-lb-eu-app", "global-lb-eu", "global-app-eu"),
    edge("edge-global-lb-ap-app", "global-lb-ap", "global-app-ap"),
    edge("edge-global-app-us-cache", "global-app-us", "global-cache-us"),
    edge("edge-global-app-eu-cache", "global-app-eu", "global-cache-eu"),
    edge("edge-global-app-ap-cache", "global-app-ap", "global-cache-ap"),
    edge("edge-global-cache-us-db", "global-cache-us", "global-db"),
    edge("edge-global-cache-eu-db", "global-cache-eu", "global-db"),
    edge("edge-global-cache-ap-db", "global-cache-ap", "global-db"),
  ],
};
