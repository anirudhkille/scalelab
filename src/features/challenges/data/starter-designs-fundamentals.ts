import type { Architecture } from "@/features/architecture";

import { appServer, cache, database, edge, node } from "./starter-design-helpers";

// Personal blog / portfolio -------------------------------------------------

export const PERSONAL_BLOG: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "blog-clients", kind: "clients", label: "Clients", x: 40 }),
    node({ id: "blog-dns", kind: "dns", label: "DNS", x: 300 }),
    node({ id: "blog-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({ id: "blog-app", kind: "appServer", label: "App server", x: 820, params: appServer(1) }),
    node({ id: "blog-db", kind: "database", label: "Database", x: 1_080 }),
  ],
  edges: [
    edge("edge-blog-clients-dns", "blog-clients", "blog-dns"),
    edge("edge-blog-dns-lb", "blog-dns", "blog-lb"),
    edge("edge-blog-lb-app", "blog-lb", "blog-app"),
    edge("edge-blog-app-db", "blog-app", "blog-db"),
  ],
};

export const PERSONAL_BLOG_REFERENCE: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "blog-clients", kind: "clients", label: "Clients", x: 40 }),
    node({ id: "blog-dns", kind: "dns", label: "DNS", x: 300 }),
    node({ id: "blog-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({ id: "blog-app", kind: "appServer", label: "App server", x: 820, params: appServer(4) }),
    node({
      id: "blog-db",
      kind: "database",
      label: "Database",
      x: 1_080,
      params: database("small"),
    }),
  ],
  edges: [
    edge("edge-blog-clients-dns", "blog-clients", "blog-dns"),
    edge("edge-blog-dns-lb", "blog-dns", "blog-lb"),
    edge("edge-blog-lb-app", "blog-lb", "blog-app"),
    edge("edge-blog-app-db", "blog-app", "blog-db"),
  ],
};

// URL shortener -------------------------------------------------------------

export const URL_SHORTENER: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "short-clients", kind: "clients", label: "Clients", x: 40 }),
    node({ id: "short-dns", kind: "dns", label: "DNS", x: 300 }),
    node({ id: "short-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({
      id: "short-app",
      kind: "appServer",
      label: "Redirect service",
      x: 820,
      params: appServer(1),
    }),
    node({ id: "short-db", kind: "database", label: "Link store", x: 1_080 }),
  ],
  edges: [
    edge("edge-short-clients-dns", "short-clients", "short-dns"),
    edge("edge-short-dns-lb", "short-dns", "short-lb"),
    edge("edge-short-lb-app", "short-lb", "short-app"),
    edge("edge-short-app-db", "short-app", "short-db"),
  ],
};

export const URL_SHORTENER_REFERENCE: Architecture = {
  schemaVersion: 1,
  nodes: [
    node({ id: "short-clients", kind: "clients", label: "Clients", x: 40 }),
    node({ id: "short-dns", kind: "dns", label: "DNS", x: 300 }),
    node({ id: "short-lb", kind: "loadBalancer", label: "Load balancer", x: 560 }),
    node({
      id: "short-app",
      kind: "appServer",
      label: "Redirect service",
      x: 820,
      params: appServer(3),
    }),
    node({
      id: "short-cache",
      kind: "cache",
      label: "Link cache",
      x: 1_080,
      params: cache(8),
    }),
    node({
      id: "short-db",
      kind: "database",
      label: "Link store",
      x: 1_340,
      params: database("small"),
    }),
  ],
  edges: [
    edge("edge-short-clients-dns", "short-clients", "short-dns"),
    edge("edge-short-dns-lb", "short-dns", "short-lb"),
    edge("edge-short-lb-app", "short-lb", "short-app"),
    edge("edge-short-app-cache", "short-app", "short-cache"),
    edge("edge-short-cache-db", "short-cache", "short-db"),
  ],
};
