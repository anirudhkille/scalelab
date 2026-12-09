import { ArrowRight } from "lucide-react";
import { Link } from "react-router";

import { PageMeta } from "@/shared/seo";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { ChallengeCard } from "../components/challenge-card";
import { CHALLENGES } from "../data/catalog";
import { CHALLENGE_PACKS, CHALLENGE_PACK_META } from "../packs";

export function HubPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-16">
      <PageMeta
        title="ScaleLab: system design stress testing"
        description="Build an architecture, run simulated traffic through it, and read the report when a node fails."
        path="/"
      />

      <section className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Find the first component that breaks.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Build an architecture, run a load profile through it, and read the report when a node
            fails. Everything runs in this browser.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button nativeButton={false} render={<Link to="/challenge/personal-blog" />}>
              Open the warm-up
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
            <Button
              nativeButton={false}
              render={<Link to="/challenge/flash-sale" />}
              variant="outline"
            >
              Run the flash sale
            </Button>
          </div>
          <p className="mt-3 font-mono text-[11px] text-muted-foreground">
            No account. No backend. Everything runs in your browser.
          </p>
        </div>

        <figure>
          <img
            src="/hero.png"
            alt="The ScaleLab workspace running the personal blog challenge. Traffic has reached 282 users, the app server is pinned at 100% utilization, and the run is marked failed."
            width={1600}
            height={664}
            className="w-full rounded-lg border border-border"
          />
          <figcaption className="mt-2 font-mono text-[11px] text-muted-foreground">
            Personal blog, 282 users. The app server is pinned at 100% and the run has failed.
          </figcaption>
        </figure>
      </section>

      <section className="mt-14" aria-labelledby="challenges-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="challenges-heading" className="text-lg font-semibold tracking-tight">
              Challenges
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Twelve systems grouped into four packs, from a static portfolio to a global service.
              Each one fails at a different layer, and later packs inject failures mid-run.
            </p>
          </div>
          <Badge variant="secondary">{CHALLENGES.length} challenges</Badge>
        </div>

        <div className="mt-6 space-y-8">
          {CHALLENGE_PACKS.map((pack) => {
            const challenges = CHALLENGES.filter((challenge) => challenge.pack === pack);
            const meta = CHALLENGE_PACK_META[pack];

            if (challenges.length === 0) {
              return null;
            }

            return (
              <div key={pack}>
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="text-sm font-semibold tracking-tight">{meta.label}</h3>
                  <p className="text-xs text-muted-foreground">{meta.description}</p>
                </div>
                <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {challenges.map((challenge) => (
                    <ChallengeCard key={challenge.id} challenge={challenge} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
