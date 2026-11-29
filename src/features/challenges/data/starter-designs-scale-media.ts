import type { Architecture } from "@/features/architecture";

import { appServer, cache, cdn, database, edge, node } from "./starter-design-helpers";

// Photo feed ----------------------------------------------------------------

export const PHOTO_FEED: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "photo-clients", kind: "clients", label: "Clients", x: 40 }),
    node({ id: "photo-cdn", kind: "cdn", label: "CDN", x: 300 }),
    node({ id: "photo-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({ id: "photo-app", kind: "appServer", label: "Feed service", x: 820 }),
    node({ id: "photo-storage", kind: "objectStorage", label: "Media bucket", x: 1_080, y: 60 }),
    node({ id: "photo-db", kind: "database", label: "Feed metadata", x: 1_080, y: 260 }),
  ],
  edges: [
    edge("edge-photo-clients-cdn", "photo-clients", "photo-cdn"),
    edge("edge-photo-cdn-lb", "photo-cdn", "photo-lb"),
    edge("edge-photo-lb-app", "photo-lb", "photo-app"),
    edge("edge-photo-app-storage", "photo-app", "photo-storage", ["static"]),
    edge("edge-photo-app-db", "photo-app", "photo-db", ["read", "write"]),
  ],
};

export const PHOTO_FEED_REFERENCE: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "photo-clients", kind: "clients", label: "Clients", x: 40 }),
    node({ id: "photo-cdn", kind: "cdn", label: "CDN", x: 300, params: cdn(0.9) }),
    node({ id: "photo-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({
      id: "photo-app",
      kind: "appServer",
      label: "Feed service",
      x: 820,
      params: appServer(10),
    }),
    node({
      id: "photo-cache",
      kind: "cache",
      label: "Feed cache",
      x: 1_080,
      y: 60,
      params: cache(16),
    }),
    node({ id: "photo-storage", kind: "objectStorage", label: "Media bucket", x: 1_080, y: 260 }),
    node({
      id: "photo-db",
      kind: "database",
      label: "Feed metadata",
      x: 1_340,
      params: database("medium"),
    }),
  ],
  edges: [
    edge("edge-photo-clients-cdn", "photo-clients", "photo-cdn"),
    edge("edge-photo-cdn-lb", "photo-cdn", "photo-lb"),
    edge("edge-photo-lb-app", "photo-lb", "photo-app"),
    edge("edge-photo-app-cache", "photo-app", "photo-cache", ["read"]),
    edge("edge-photo-app-db", "photo-app", "photo-db", ["write"]),
    edge("edge-photo-app-storage", "photo-app", "photo-storage", ["static"]),
    edge("edge-photo-cache-db", "photo-cache", "photo-db"),
  ],
};

// Video streaming -----------------------------------------------------------

export const VIDEO_STREAMING: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "video-clients", kind: "clients", label: "Viewers", x: 40 }),
    node({ id: "video-cdn", kind: "cdn", label: "CDN", x: 300 }),
    node({ id: "video-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({
      id: "video-app",
      kind: "appServer",
      label: "Stream service",
      x: 820,
      params: appServer(1),
    }),
    node({ id: "video-storage", kind: "objectStorage", label: "Video bucket", x: 1_080, y: 60 }),
    node({
      id: "video-db",
      kind: "database",
      label: "Catalog",
      x: 1_080,
      y: 260,
      params: database("small"),
    }),
  ],
  edges: [
    edge("edge-video-clients-cdn", "video-clients", "video-cdn"),
    edge("edge-video-cdn-lb", "video-cdn", "video-lb"),
    edge("edge-video-lb-app", "video-lb", "video-app"),
    edge("edge-video-app-storage", "video-app", "video-storage", ["static"]),
    edge("edge-video-app-db", "video-app", "video-db", ["read", "write"]),
  ],
};

export const VIDEO_STREAMING_REFERENCE: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "video-clients", kind: "clients", label: "Viewers", x: 40 }),
    node({ id: "video-cdn", kind: "cdn", label: "CDN", x: 300, params: cdn(0.95) }),
    node({ id: "video-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({
      id: "video-app",
      kind: "appServer",
      label: "Stream service",
      x: 820,
      params: appServer(6),
    }),
    node({ id: "video-storage", kind: "objectStorage", label: "Video bucket", x: 1_080, y: 60 }),
    node({
      id: "video-db",
      kind: "database",
      label: "Catalog",
      x: 1_080,
      y: 260,
      params: database("large"),
    }),
  ],
  edges: [
    edge("edge-video-clients-cdn", "video-clients", "video-cdn"),
    edge("edge-video-cdn-lb", "video-cdn", "video-lb"),
    edge("edge-video-lb-app", "video-lb", "video-app"),
    edge("edge-video-app-storage", "video-app", "video-storage", ["static"]),
    edge("edge-video-app-db", "video-app", "video-db", ["read", "write"]),
  ],
};
