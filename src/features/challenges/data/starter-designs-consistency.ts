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
  workers,
} from "./starter-design-helpers";

// Chat / notifications ------------------------------------------------------

export const CHAT_NOTIFICATIONS: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "chat-clients", kind: "clients", label: "Clients", x: 40 }),
    node({ id: "chat-dns", kind: "dns", label: "DNS", x: 300 }),
    node({ id: "chat-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({ id: "chat-app", kind: "appServer", label: "Chat service", x: 820 }),
    node({ id: "chat-queue", kind: "queue", label: "Message queue", x: 1_080 }),
    node({ id: "chat-worker", kind: "worker", label: "Fan-out workers", x: 1_340 }),
    node({ id: "chat-db", kind: "database", label: "Message store", x: 1_600 }),
  ],
  edges: [
    edge("edge-chat-clients-dns", "chat-clients", "chat-dns"),
    edge("edge-chat-dns-lb", "chat-dns", "chat-lb"),
    edge("edge-chat-lb-app", "chat-lb", "chat-app"),
    edge("edge-chat-app-queue", "chat-app", "chat-queue"),
    edge("edge-chat-queue-worker", "chat-queue", "chat-worker"),
    edge("edge-chat-worker-db", "chat-worker", "chat-db"),
  ],
};

export const CHAT_NOTIFICATIONS_REFERENCE: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "chat-clients", kind: "clients", label: "Clients", x: 40 }),
    node({ id: "chat-dns", kind: "dns", label: "DNS", x: 300 }),
    node({ id: "chat-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({
      id: "chat-app",
      kind: "appServer",
      label: "Chat service",
      x: 820,
      params: appServer(6),
    }),
    node({
      id: "chat-queue",
      kind: "queue",
      label: "Message queue",
      x: 1_080,
      params: queue(50_000, 5_000),
    }),
    node({
      id: "chat-worker",
      kind: "worker",
      label: "Fan-out workers",
      x: 1_340,
      params: workers(10),
    }),
    node({
      id: "chat-db",
      kind: "database",
      label: "Message store",
      x: 1_600,
      params: database("medium"),
    }),
  ],
  edges: [
    edge("edge-chat-clients-dns", "chat-clients", "chat-dns"),
    edge("edge-chat-dns-lb", "chat-dns", "chat-lb"),
    edge("edge-chat-lb-app", "chat-lb", "chat-app"),
    edge("edge-chat-app-queue", "chat-app", "chat-queue"),
    edge("edge-chat-queue-worker", "chat-queue", "chat-worker"),
    edge("edge-chat-worker-db", "chat-worker", "chat-db"),
  ],
};

// Ride hailing locations ----------------------------------------------------

export const RIDE_HAILING: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "ride-clients", kind: "clients", label: "Driver apps", x: 40 }),
    node({ id: "ride-dns", kind: "dns", label: "DNS", x: 300 }),
    node({ id: "ride-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({
      id: "ride-app",
      kind: "appServer",
      label: "Location service",
      x: 820,
      params: appServer(1),
    }),
    node({ id: "ride-db", kind: "database", label: "Location store", x: 1_080 }),
  ],
  edges: [
    edge("edge-ride-clients-dns", "ride-clients", "ride-dns"),
    edge("edge-ride-dns-lb", "ride-dns", "ride-lb"),
    edge("edge-ride-lb-app", "ride-lb", "ride-app"),
    edge("edge-ride-app-db", "ride-app", "ride-db"),
  ],
};

export const RIDE_HAILING_REFERENCE: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "ride-clients", kind: "clients", label: "Driver apps", x: 40 }),
    node({ id: "ride-dns", kind: "dns", label: "DNS", x: 300 }),
    node({ id: "ride-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({
      id: "ride-app",
      kind: "appServer",
      label: "Location service",
      x: 820,
      params: appServer(8),
    }),
    node({ id: "ride-cache", kind: "cache", label: "Hot locations", x: 1_080, params: cache(8) }),
    node({
      id: "ride-db",
      kind: "database",
      label: "Location store",
      x: 1_340,
      params: database("medium", 1, 2),
    }),
  ],
  edges: [
    edge("edge-ride-clients-dns", "ride-clients", "ride-dns"),
    edge("edge-ride-dns-lb", "ride-dns", "ride-lb"),
    edge("edge-ride-lb-app", "ride-lb", "ride-app"),
    edge("edge-ride-app-cache", "ride-app", "ride-cache"),
    edge("edge-ride-cache-db", "ride-cache", "ride-db"),
  ],
};

// Payments ledger -----------------------------------------------------------

export const PAYMENTS: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "pay-clients", kind: "clients", label: "Merchants", x: 40 }),
    node({ id: "pay-dns", kind: "dns", label: "DNS", x: 300 }),
    node({ id: "pay-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({
      id: "pay-app",
      kind: "appServer",
      label: "Payment service",
      x: 820,
      params: appServer(1),
    }),
    node({
      id: "pay-db",
      kind: "database",
      label: "Ledger",
      x: 1_080,
      params: database("small"),
    }),
  ],
  edges: [
    edge("edge-pay-clients-dns", "pay-clients", "pay-dns"),
    edge("edge-pay-dns-lb", "pay-dns", "pay-lb"),
    edge("edge-pay-lb-app", "pay-lb", "pay-app"),
    edge("edge-pay-app-db", "pay-app", "pay-db"),
  ],
};

export const PAYMENTS_REFERENCE: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "pay-clients", kind: "clients", label: "Merchants", x: 40 }),
    node({ id: "pay-dns", kind: "dns", label: "DNS", x: 260 }),
    node({
      id: "pay-gateway",
      kind: "apiGateway",
      label: "API gateway",
      x: 480,
      params: gateway(5_000),
    }),
    node({
      id: "pay-limiter",
      kind: "rateLimiter",
      label: "Abuse limiter",
      x: 700,
      params: rateLimiter(4_000),
    }),
    node({ id: "pay-lb", kind: "loadBalancer", label: "Load balancer", x: 920 }),
    node({
      id: "pay-app",
      kind: "appServer",
      label: "Payment service",
      x: 1_160,
      params: appServer(6),
    }),
    node({
      id: "pay-db",
      kind: "database",
      label: "Ledger",
      x: 1_420,
      y: 60,
      params: database("medium", 1, 1, "sync"),
    }),
    node({ id: "pay-assets", kind: "objectStorage", label: "Static assets", x: 1_420, y: 360 }),
    node({
      id: "pay-queue",
      kind: "queue",
      label: "Receipt queue",
      x: 1_420,
      y: 260,
      params: queue(10_000, 2_000),
    }),
    node({
      id: "pay-worker",
      kind: "worker",
      label: "Receipt workers",
      x: 1_680,
      y: 260,
      params: workers(4),
    }),
  ],
  edges: [
    edge("edge-pay-clients-dns", "pay-clients", "pay-dns"),
    edge("edge-pay-dns-gateway", "pay-dns", "pay-gateway"),
    edge("edge-pay-gateway-limiter", "pay-gateway", "pay-limiter"),
    edge("edge-pay-limiter-lb", "pay-limiter", "pay-lb"),
    edge("edge-pay-lb-app", "pay-lb", "pay-app"),
    edge("edge-pay-app-db", "pay-app", "pay-db", ["read", "write"]),
    edge("edge-pay-app-assets", "pay-app", "pay-assets", ["static"]),
    edge("edge-pay-app-queue", "pay-app", "pay-queue", ["write"]),
    edge("edge-pay-queue-worker", "pay-queue", "pay-worker"),
    edge("edge-pay-worker-db", "pay-worker", "pay-db", ["write"]),
  ],
};
