import { PageMeta } from "@/shared/seo";

type Concept = {
  readonly title: string;
  readonly summary: string;
  readonly whenToUse: string;
  readonly tradeoff: string;
};

const CONCEPTS: readonly Concept[] = [
  {
    title: "Caching",
    summary: "Keep hot reads in memory so the database only sees misses.",
    whenToUse: "Read-heavy traffic with a working set that fits in memory.",
    tradeoff: "Freshness and memory cost. A cache that is too small barely helps.",
  },
  {
    title: "CDN",
    summary: "Serve static bytes from an edge close to the user.",
    whenToUse: "Images, scripts, media, and any cacheable response.",
    tradeoff: "Stale content and cache invalidation. Dynamic requests still hit origin.",
  },
  {
    title: "Queues",
    summary: "Accept work quickly, then drain it at a safe rate.",
    whenToUse: "Bursty writes or work that can finish after the response.",
    tradeoff: "Delivery lag and duplicate work. A full queue becomes a failure.",
  },
  {
    title: "Workers",
    summary: "Run background jobs at a predictable throughput.",
    whenToUse: "Fan-out, notifications, image processing, and async writes.",
    tradeoff: "More moving parts and eventual consistency. Workers can lag behind.",
  },
  {
    title: "Read replicas",
    summary: "Spread read traffic across copies of the database.",
    whenToUse: "Read-heavy systems whose primary is saturated by reads.",
    tradeoff: "Replication lag and extra cost. Writes still go to the primary.",
  },
  {
    title: "Sharding",
    summary: "Split data across databases by a shard key.",
    whenToUse: "Data or write volume that one primary cannot hold.",
    tradeoff: "Hot shards, cross-shard queries, and operational complexity.",
  },
  {
    title: "Rate limiting",
    summary: "Reject excess requests before they reach expensive tiers.",
    whenToUse: "Abuse, retry storms, and sudden flash-sale spikes.",
    tradeoff: "Legitimate users can be throttled. Limits must match real capacity.",
  },
  {
    title: "Backpressure",
    summary: "Let queue depth and latency tell you when to slow down.",
    whenToUse: "Any async pipeline whose producers can outrun consumers.",
    tradeoff: "Ignoring it turns a slow system into a dropping system.",
  },
  {
    title: "Multi-region",
    summary: "Place components close to users and survive a zone outage.",
    whenToUse: "Latency-sensitive users or availability targets above one zone.",
    tradeoff: "Cross-region calls add latency, and data consistency gets harder.",
  },
];

export function LearnPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <PageMeta
        title="System design concepts | ScaleLab"
        description="What caching, CDNs, queues, workers, replicas, sharding, rate limiting, backpressure, and multi-region placement do, and what each one costs."
        path="/learn"
      />

      <div className="max-w-2xl">
        <p className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
          Concept library
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance">
          The ideas behind every failure report
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          What each technique does, when to reach for it, and what it costs. These are the same
          terms the simulator and the report use.
        </p>
      </div>

      <div className="mt-10 grid gap-x-10 border-t border-border sm:grid-cols-2">
        {CONCEPTS.map((concept) => (
          <article key={concept.title} className="border-b border-border py-6">
            <h2 className="text-base font-medium">{concept.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {concept.summary}
            </p>
            <dl className="mt-3 space-y-1.5 text-xs leading-relaxed">
              <div className="flex gap-2">
                <dt className="w-20 shrink-0 font-medium text-foreground">Use it when</dt>
                <dd className="text-muted-foreground">{concept.whenToUse}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-20 shrink-0 font-medium text-foreground">Trade-off</dt>
                <dd className="text-muted-foreground">{concept.tradeoff}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </div>
  );
}
