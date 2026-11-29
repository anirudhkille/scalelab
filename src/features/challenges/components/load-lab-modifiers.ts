import type { LoadModifiers } from "../schema";

export type LoadModifiersSectionProps = {
  readonly value: LoadModifiers;
  readonly onChange: (next: LoadModifiers) => void;
};

type PresetOverrides = {
  retryStorm?: LoadModifiers["retryStorm"];
  trafficWave?: LoadModifiers["trafficWave"];
  hotKey?: LoadModifiers["hotKey"];
  cacheFlushAtSec?: number;
};

export function withCacheFlush(modifiers: LoadModifiers, cacheFlushAtSec: number | undefined) {
  const { cacheFlushAtSec: _previous, ...rest } = modifiers;
  return cacheFlushAtSec === undefined ? rest : { ...rest, cacheFlushAtSec };
}

export function preset(modifiers: LoadModifiers, overrides: PresetOverrides): LoadModifiers {
  return {
    ...modifiers,
    retryStorm: overrides.retryStorm ?? { ...modifiers.retryStorm, enabled: false },
    trafficWave: overrides.trafficWave ?? { ...modifiers.trafficWave, enabled: false },
    hotKey: overrides.hotKey ?? { ...modifiers.hotKey, enabled: false },
    ...(overrides.cacheFlushAtSec === undefined
      ? {}
      : { cacheFlushAtSec: overrides.cacheFlushAtSec }),
  };
}
