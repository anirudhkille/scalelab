import { useCallback } from "react";
import { Copy, Trash2 } from "lucide-react";

import { Button } from "@/shared/ui/button";

import type { ArchNode } from "../model/schema";
import { useDesignStore } from "../store/design-store";

type NodeInspectorActionsProps = {
  readonly node: ArchNode;
};

export function NodeInspectorActions({ node }: NodeInspectorActionsProps) {
  const removeNode = useDesignStore((state) => state.removeNode);
  const duplicateSelectedNode = useDesignStore((state) => state.duplicateSelectedNode);
  const isClients = node.params.kind === "clients";

  const handleDuplicate = useCallback(() => {
    duplicateSelectedNode();
  }, [duplicateSelectedNode]);

  const handleRemove = useCallback(() => {
    removeNode(node.id);
  }, [node.id, removeNode]);

  return (
    <div className="grid grid-cols-2 gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isClients}
        title={isClients ? "The traffic source cannot be duplicated" : "Duplicate (Ctrl+D)"}
        onClick={handleDuplicate}
      >
        <Copy />
        Duplicate
      </Button>
      <Button
        type="button"
        variant="destructive"
        size="sm"
        disabled={isClients}
        title={isClients ? "The traffic source cannot be deleted" : "Delete (Del)"}
        onClick={handleRemove}
      >
        <Trash2 />
        Delete
      </Button>
    </div>
  );
}
