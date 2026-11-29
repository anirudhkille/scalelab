import { Link } from "react-router";
import { ArrowRight, LineChart } from "lucide-react";

import { Button } from "@/shared/ui/button";

export function ProgressEmptyState() {
  return (
    <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-border bg-card/40 px-6 py-14 text-center">
      <span className="flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground">
        <LineChart className="size-5" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-medium">No runs yet</h2>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">
        Open a challenge, build a design, and run the load profile. Your first attempt will land
        here with its stars and bottleneck.
      </p>
      <Button className="mt-5" nativeButton={false} render={<Link to="/challenge/personal-blog" />}>
        Run the warm-up
        <ArrowRight aria-hidden="true" />
      </Button>
    </div>
  );
}
