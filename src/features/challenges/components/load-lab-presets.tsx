import { useCallback } from "react";

import { Button } from "@/shared/ui/button";

import { DEFAULT_LOAD_MODIFIERS, type LoadModifiers } from "../schema";
import { preset } from "./load-lab-modifiers";

type LoadLabPresetsProps = {
  readonly value: LoadModifiers;
  readonly onChange: (next: LoadModifiers) => void;
};

export function LoadLabPresets({ value, onChange }: LoadLabPresetsProps) {
  const applyRetryStorm = useCallback(() => {
    onChange(preset(value, { retryStorm: { enabled: true, maxAttempts: 4 } }));
  }, [onChange, value]);

  const applyCacheFlushWave = useCallback(() => {
    onChange(
      preset(value, {
        cacheFlushAtSec: 20,
        trafficWave: { enabled: true, amplitudeRatio: 0.4, periodSec: 40 },
      }),
    );
  }, [onChange, value]);

  const applyHotShard = useCallback(() => {
    onChange(preset(value, { hotKey: { enabled: true, target: "database", skewRatio: 0.7 } }));
  }, [onChange, value]);

  const reset = useCallback(() => {
    onChange(DEFAULT_LOAD_MODIFIERS);
  }, [onChange]);

  return (
    <div className="flex flex-wrap gap-1.5">
      <Button type="button" variant="secondary" size="sm" onClick={applyRetryStorm}>
        Retry storm
      </Button>
      <Button type="button" variant="secondary" size="sm" onClick={applyCacheFlushWave}>
        Cache flush + wave
      </Button>
      <Button type="button" variant="secondary" size="sm" onClick={applyHotShard}>
        Hot shard
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={reset}>
        Reset
      </Button>
    </div>
  );
}
