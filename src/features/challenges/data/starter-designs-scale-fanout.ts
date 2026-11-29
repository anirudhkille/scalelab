import type { Architecture } from "@/features/architecture";

import { appServer, cache, database, edge, node, queue, workers } from "./starter-design-helpers";

// Twitter-like timeline -----------------------------------------------------

export const TIMELINE: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "timeline-clients", kind: "clients", label: "Clients", x: 40 }),
    node({ id: "timeline-dns", kind: "dns", label: "DNS", x: 300 }),
    node({ id: "timeline-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({
      id: "timeline-app",
      kind: "appServer",
      label: "Timeline service",
      x: 820,
      params: appServer(1),
    }),
    node({ id: "timeline-db", kind: "database", label: "Timeline store", x: 1_080 }),
  ],
  edges: [
    edge("edge-timeline-clients-dns", "timeline-clients", "timeline-dns"),
    edge("edge-timeline-dns-lb", "timeline-dns", "timeline-lb"),
    edge("edge-timeline-lb-app", "timeline-lb", "timeline-app"),
    edge("edge-timeline-app-db", "timeline-app", "timeline-db"),
  ],
};

export const TIMELINE_REFERENCE: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "timeline-clients", kind: "clients", label: "Clients", x: 40 }),
    node({ id: "timeline-dns", kind: "dns", label: "DNS", x: 300 }),
    node({ id: "timeline-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({
      id: "timeline-app",
      kind: "appServer",
      label: "Timeline service",
      x: 820,
      params: appServer(6),
    }),
    node({
      id: "timeline-cache",
      kind: "cache",
      label: "Timeline cache",
      x: 1_080,
      y: 60,
      params: cache(16),
    }),
    node({
      id: "timeline-queue",
      kind: "queue",
      label: "Fan-out queue",
      x: 1_080,
      y: 260,
      params: queue(20_000, 4_000),
    }),
    node({
      id: "timeline-worker",
      kind: "worker",
      label: "Fan-out workers",
      x: 1_340,
      y: 260,
      params: workers(8),
    }),
    node({
      id: "timeline-db",
      kind: "database",
      label: "Timeline store",
      x: 1_600,
      params: database("medium", 1),
    }),
  ],
  edges: [
    edge("edge-timeline-clients-dns", "timeline-clients", "timeline-dns"),
    edge("edge-timeline-dns-lb", "timeline-dns", "timeline-lb"),
    edge("edge-timeline-lb-app", "timeline-lb", "timeline-app"),
    edge("edge-timeline-app-cache", "timeline-app", "timeline-cache", ["read"]),
    edge("edge-timeline-app-queue", "timeline-app", "timeline-queue", ["write"]),
    edge("edge-timeline-app-db", "timeline-app", "timeline-db", ["static"]),
    edge("edge-timeline-cache-db", "timeline-cache", "timeline-db"),
    edge("edge-timeline-queue-worker", "timeline-queue", "timeline-worker"),
    edge("edge-timeline-worker-db", "timeline-worker", "timeline-db"),
  ],
};

// Notifications fan-out -----------------------------------------------------

export const NOTIFICATIONS: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "notif-clients", kind: "clients", label: "Product services", x: 40 }),
    node({ id: "notif-dns", kind: "dns", label: "DNS", x: 300 }),
    node({ id: "notif-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({
      id: "notif-app",
      kind: "appServer",
      label: "Notification API",
      x: 820,
      params: appServer(1),
    }),
    node({
      id: "notif-db",
      kind: "database",
      label: "Subscriptions",
      x: 1_080,
      params: database("small"),
    }),
  ],
  edges: [
    edge("edge-notif-clients-dns", "notif-clients", "notif-dns"),
    edge("edge-notif-dns-lb", "notif-dns", "notif-lb"),
    edge("edge-notif-lb-app", "notif-lb", "notif-app"),
    edge("edge-notif-app-db", "notif-app", "notif-db"),
  ],
};

export const NOTIFICATIONS_REFERENCE: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "notif-clients", kind: "clients", label: "Product services", x: 40 }),
    node({ id: "notif-dns", kind: "dns", label: "DNS", x: 300 }),
    node({ id: "notif-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({
      id: "notif-app",
      kind: "appServer",
      label: "Notification API",
      x: 820,
      params: appServer(8),
    }),
    node({
      id: "notif-queue",
      kind: "queue",
      label: "Delivery queue",
      x: 1_080,
      y: 260,
      params: queue(30_000, 6_000),
    }),
    node({
      id: "notif-worker",
      kind: "worker",
      label: "Channel workers",
      x: 1_340,
      y: 260,
      params: workers(12),
    }),
    node({
      id: "notif-db",
      kind: "database",
      label: "Subscriptions",
      x: 1_080,
      y: 60,
      params: database("medium", 1),
    }),
    node({ id: "notif-assets", kind: "objectStorage", label: "Email templates", x: 1_340, y: 60 }),
  ],
  edges: [
    edge("edge-notif-clients-dns", "notif-clients", "notif-dns"),
    edge("edge-notif-dns-lb", "notif-dns", "notif-lb"),
    edge("edge-notif-lb-app", "notif-lb", "notif-app"),
    edge("edge-notif-app-db", "notif-app", "notif-db", ["read"]),
    edge("edge-notif-app-assets", "notif-app", "notif-assets", ["static"]),
    edge("edge-notif-app-queue", "notif-app", "notif-queue", ["write"]),
    edge("edge-notif-queue-worker", "notif-queue", "notif-worker"),
    edge("edge-notif-worker-db", "notif-worker", "notif-db", ["write"]),
  ],
};
