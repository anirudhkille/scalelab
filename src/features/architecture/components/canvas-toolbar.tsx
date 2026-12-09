import { Panel } from "@xyflow/react";

type CanvasToolbarProps = {
  readonly locked: boolean;
};

export function CanvasToolbar({ locked }: CanvasToolbarProps) {
  return (
    <Panel
      position="top-left"
      className="rounded-lg border bg-card px-3 py-2 text-[11px] text-muted-foreground"
    >
      {locked
        ? "Run in progress. The design is locked until playback ends."
        : "Drag a component in. Connect the handles. Select to tune it."}
    </Panel>
  );
}
