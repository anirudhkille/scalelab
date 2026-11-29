import { useCallback, useEffect, useMemo, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";

import type { Architecture } from "@/features/architecture";
import type { SimulationStep } from "@/features/simulation";
import { Button } from "@/shared/ui/button";
import { Slider } from "@/shared/ui/slider";

import { ReplayFrameMetrics } from "./replay-frame-metrics";
import { ReplayHeader } from "./replay-header";
import { ReplayNodeTable } from "./replay-node-table";
import { firstSaturation, nodeRows } from "./replay-summary";

const REPLAY_INTERVAL_MS = 200;

type ReplayScrubberProps = {
  readonly architecture: Architecture;
  readonly timeline: readonly SimulationStep[];
};

export function ReplayScrubber({ architecture, timeline }: ReplayScrubberProps) {
  const lastIndex = Math.max(0, timeline.length - 1);
  const [selection, setSelection] = useState({ length: timeline.length, index: lastIndex });
  const [playing, setPlaying] = useState(false);
  const selected =
    selection.length === timeline.length ? Math.min(selection.index, lastIndex) : lastIndex;
  const isPlaying = playing && selected < lastIndex;

  useEffect(() => {
    if (!playing) {
      return;
    }

    const timer = window.setInterval(() => {
      setSelection((current) => {
        if (current.length !== timeline.length) {
          return { length: timeline.length, index: lastIndex };
        }

        return {
          length: timeline.length,
          index: Math.min(lastIndex, current.index + 1),
        };
      });
    }, REPLAY_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [lastIndex, playing, timeline.length]);

  const saturation = useMemo(
    () => firstSaturation(architecture, timeline),
    [architecture, timeline],
  );
  const step = timeline[Math.min(selected, lastIndex)];
  const rows = useMemo(() => nodeRows(step?.nodes ?? []), [step]);
  const sliderValue = useMemo(() => [selected], [selected]);

  const handleTogglePlayback = useCallback(() => {
    if (selected >= lastIndex) {
      setSelection({ length: timeline.length, index: 0 });
      setPlaying(true);
      return;
    }

    setPlaying((current) => !current);
  }, [lastIndex, selected, timeline.length]);

  const handleJumpToStart = useCallback(() => {
    setPlaying(false);
    setSelection({ length: timeline.length, index: 0 });
  }, [timeline.length]);

  const handleSliderChange = useCallback(
    (value: number | readonly number[]) => {
      setPlaying(false);
      const next = Array.isArray(value) ? value[0] : value;
      setSelection({
        length: timeline.length,
        index: Math.max(0, Math.min(lastIndex, next ?? 0)),
      });
    },
    [lastIndex, timeline.length],
  );

  if (timeline.length === 0) {
    return (
      <section className="rounded-xl border bg-muted/25 p-4 text-sm text-muted-foreground">
        No timeline was captured for this run.
      </section>
    );
  }

  return (
    <section aria-labelledby="replay-heading" className="rounded-xl border bg-card/60 p-4">
      <ReplayHeader step={step} lastStep={timeline[lastIndex]} saturation={saturation} />

      <div className="mt-3 flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={isPlaying ? "Pause replay" : "Play replay"}
          onClick={handleTogglePlayback}
        >
          {isPlaying ? <Pause /> : <Play />}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Jump to start"
          onClick={handleJumpToStart}
        >
          <RotateCcw />
        </Button>
        <Slider
          className="min-w-0 flex-1"
          min={0}
          max={lastIndex}
          step={1}
          value={sliderValue}
          aria-label="Replay timeline"
          onValueChange={handleSliderChange}
        />
        <span className="w-12 shrink-0 text-right font-mono text-[10px] text-muted-foreground">
          {Math.round((selected / Math.max(1, lastIndex)) * 100)}%
        </span>
      </div>

      {step ? <ReplayFrameMetrics step={step} /> : null}

      <ReplayNodeTable architecture={architecture} rows={rows} />

      {saturation ? (
        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          Scrub to {saturation.timeSec.toFixed(1)}s to see {saturation.label} cross the saturation
          line before downstream nodes feel the backlog.
        </p>
      ) : null}
    </section>
  );
}
