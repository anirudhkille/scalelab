import type { Architecture } from "@/features/architecture";
import type { NodeSnapshot } from "@/features/simulation";

import { SATURATION_THRESHOLD, nodeLabel } from "./replay-summary";

const NUMBER_FORMAT = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const RATIO_FORMAT = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 0,
});

type ReplayNodeTableProps = {
  readonly architecture: Architecture;
  readonly rows: readonly NodeSnapshot[];
};

export function ReplayNodeTable({ architecture, rows }: ReplayNodeTableProps) {
  return (
    <div className="mt-3 max-h-48 overflow-y-auto rounded-lg border">
      <table className="w-full text-left text-xs">
        <thead className="sticky top-0 bg-muted/80 text-[10px] tracking-wider text-muted-foreground uppercase backdrop-blur">
          <tr>
            <th className="px-2 py-1.5 font-medium">Component</th>
            <th className="px-2 py-1.5 text-right font-medium">Util</th>
            <th className="px-2 py-1.5 text-right font-medium">Queue</th>
            <th className="px-2 py-1.5 text-right font-medium">Dropped</th>
            <th className="px-2 py-1.5 text-right font-medium">Latency</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((node) => (
            <tr
              key={node.nodeId}
              className={
                node.utilizationRatio >= SATURATION_THRESHOLD
                  ? "border-t border-border/60 bg-health-fail/5"
                  : "border-t border-border/60"
              }
            >
              <td className="px-2 py-1.5">{nodeLabel(architecture, node.nodeId)}</td>
              <td className="px-2 py-1.5 text-right font-mono">
                {RATIO_FORMAT.format(node.utilizationRatio)}
              </td>
              <td className="px-2 py-1.5 text-right font-mono">
                {NUMBER_FORMAT.format(node.queueDepth)}
              </td>
              <td className="px-2 py-1.5 text-right font-mono">
                {NUMBER_FORMAT.format(node.droppedRps)}
              </td>
              <td className="px-2 py-1.5 text-right font-mono">
                {NUMBER_FORMAT.format(node.latencyMs)} ms
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
