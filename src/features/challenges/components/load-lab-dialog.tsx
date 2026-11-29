import { FlaskConical } from "lucide-react";

import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/dialog";

import type { LoadModifiers } from "../schema";
import { LoadLabCacheFlush } from "./load-lab-cache-flush";
import { LoadLabHotKey } from "./load-lab-hot-key";
import { LoadLabPresets } from "./load-lab-presets";
import { LoadLabRetryStorm } from "./load-lab-retry-storm";
import { LoadLabTrafficWave } from "./load-lab-traffic-wave";

type LoadLabDialogProps = {
  readonly value: LoadModifiers;
  readonly onChange: (next: LoadModifiers) => void;
  readonly disabled?: boolean;
};

export function LoadLabDialog({ value, onChange, disabled = false }: LoadLabDialogProps) {
  return (
    <Dialog>
      <DialogTrigger
        render={<Button type="button" variant="outline" size="sm" disabled={disabled} />}
      >
        <FlaskConical />
        Load lab
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Load lab</DialogTitle>
          <DialogDescription>
            Real traffic is not a clean ramp. Add failure loops, daily peaks, hot keys, and cache
            flushes to the next run.
          </DialogDescription>
        </DialogHeader>

        <LoadLabPresets value={value} onChange={onChange} />

        <div className="space-y-3">
          <LoadLabRetryStorm value={value} onChange={onChange} />
          <LoadLabTrafficWave value={value} onChange={onChange} />
          <LoadLabHotKey value={value} onChange={onChange} />
          <LoadLabCacheFlush value={value} onChange={onChange} />
        </div>

        <p className="rounded-lg border border-border/70 bg-muted/25 p-3 text-[11px] leading-relaxed text-muted-foreground">
          The modifiers apply to the next run only. Watch which node saturates first, then replay
          the failure timeline to see it spread.
        </p>
      </DialogContent>
    </Dialog>
  );
}
