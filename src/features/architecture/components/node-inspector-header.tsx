import { COMPONENT_CATALOG, monthlyCostUsd } from "../model/catalog";
import type { ArchNode } from "../model/schema";
import { ComponentIcon } from "./component-icon";

type NodeInspectorHeaderProps = {
  readonly node: ArchNode;
};

export function NodeInspectorHeader({ node }: NodeInspectorHeaderProps) {
  const catalog = COMPONENT_CATALOG[node.params.kind];

  return (
    <div className="flex items-start gap-2.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
        <ComponentIcon kind={node.params.kind} />
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{node.label}</p>
        <p className="text-[10px] tracking-wider text-muted-foreground uppercase">
          {catalog.label}
        </p>
      </div>
      <span className="ml-auto shrink-0 font-mono text-xs">${monthlyCostUsd(node.params)}/mo</span>
    </div>
  );
}
