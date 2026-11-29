import { useCallback } from "react";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

import type { ArchNode } from "../model/schema";
import { REGION_IDS, ZONE_IDS, type RegionId, type ZoneId } from "../model/types";
import { useDesignStore } from "../store/design-store";

const REGION_OPTIONS = [
  { value: "us-east", label: "US East" },
  { value: "eu-west", label: "EU West" },
  { value: "ap-south", label: "AP South" },
] as const;

const ZONE_OPTIONS = [
  { value: "a", label: "Zone A" },
  { value: "b", label: "Zone B" },
  { value: "c", label: "Zone C" },
] as const;

type NodeInspectorPlacementProps = {
  readonly node: ArchNode;
};

export function NodeInspectorPlacement({ node }: NodeInspectorPlacementProps) {
  const updateNodePlacement = useDesignStore((state) => state.updateNodePlacement);

  const handleRegionChange = useCallback(
    (value: unknown) => {
      if (typeof value !== "string") return;
      if (!(REGION_IDS as readonly string[]).includes(value)) return;
      updateNodePlacement(node.id, value as RegionId, node.zone);
    },
    [node.id, node.zone, updateNodePlacement],
  );

  const handleZoneChange = useCallback(
    (value: unknown) => {
      if (typeof value !== "string") return;
      if (!(ZONE_IDS as readonly string[]).includes(value)) return;
      updateNodePlacement(node.id, node.region, value as ZoneId);
    },
    [node.id, node.region, updateNodePlacement],
  );

  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="space-y-1.5">
        <span className="text-xs font-medium">Region</span>
        <Select items={REGION_OPTIONS} value={node.region} onValueChange={handleRegionChange}>
          <SelectTrigger size="sm" className="w-full" aria-label="Node region">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {REGION_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <span className="text-xs font-medium">Zone</span>
        <Select items={ZONE_OPTIONS} value={node.zone} onValueChange={handleZoneChange}>
          <SelectTrigger size="sm" className="w-full" aria-label="Node availability zone">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ZONE_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
