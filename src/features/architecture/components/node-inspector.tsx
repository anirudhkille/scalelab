import { useCallback, useId, useState, type ChangeEvent, type KeyboardEvent } from "react";

import { Input } from "@/shared/ui/input";
import { Separator } from "@/shared/ui/separator";

import { COMPONENT_PARAM_SPECS } from "../model/param-specs";
import type { ArchNode, ComponentParams } from "../model/schema";
import { useDesignStore } from "../store/design-store";
import { NodeInspectorActions } from "./node-inspector-actions";
import { NodeInspectorHeader } from "./node-inspector-header";
import { NodeInspectorPlacement } from "./node-inspector-placement";
import { ParamField } from "./param-field";

type NodeInspectorProps = {
  readonly node: ArchNode;
};

export function NodeInspector({ node }: NodeInspectorProps) {
  const updateNodeLabel = useDesignStore((state) => state.updateNodeLabel);
  const updateNodeParams = useDesignStore((state) => state.updateNodeParams);
  const [label, setLabel] = useState(node.label);
  const labelId = useId();
  const fields = COMPONENT_PARAM_SPECS[node.params.kind];

  const commitLabel = useCallback(() => {
    if (!updateNodeLabel(node.id, label)) {
      setLabel(node.label);
    }
  }, [label, node.id, node.label, updateNodeLabel]);

  const patchParam = useCallback(
    (key: string, value: unknown) => {
      const next = { ...node.params, [key]: value } as ComponentParams;
      updateNodeParams(node.id, next);
    },
    [node.id, node.params, updateNodeParams],
  );

  const handleLabelChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setLabel(event.target.value);
  }, []);

  const handleLabelBlur = useCallback(() => commitLabel(), [commitLabel]);

  const handleLabelKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Enter") {
        event.currentTarget.blur();
      } else if (event.key === "Escape") {
        setLabel(node.label);
        event.currentTarget.blur();
      }
    },
    [node.label],
  );

  return (
    <div className="flex flex-col gap-4 p-4">
      <NodeInspectorHeader node={node} />

      <Separator />

      <div className="space-y-1.5">
        <label htmlFor={labelId} className="text-xs font-medium">
          Label
        </label>
        <Input
          key={node.label}
          id={labelId}
          value={label}
          maxLength={48}
          onChange={handleLabelChange}
          onBlur={handleLabelBlur}
          onKeyDown={handleLabelKeyDown}
        />
      </div>

      <NodeInspectorPlacement node={node} />

      {fields.length > 0 ? (
        <div className="space-y-4">
          <p className="text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
            Parameters
          </p>
          {fields.map((field) => (
            <ParamField key={field.key} field={field} params={node.params} onPatch={patchParam} />
          ))}
        </div>
      ) : (
        <p className="rounded-lg bg-muted/40 p-2.5 text-[11px] leading-relaxed text-muted-foreground">
          This component has no tunable parameters yet.
        </p>
      )}

      <Separator />

      <NodeInspectorActions node={node} />
    </div>
  );
}
