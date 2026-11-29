import { SIM_SPEEDS, type SimSpeed } from "@/features/settings";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

const SPEED_ITEMS = SIM_SPEEDS.map((value) => ({
  value: String(value),
  label: `${value}×`,
}));

type WorkspaceSpeedSelectProps = {
  readonly speed: SimSpeed;
  readonly onSpeedChange: (value: string | null) => void;
};

export function WorkspaceSpeedSelect({ speed, onSpeedChange }: WorkspaceSpeedSelectProps) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="hidden text-[10px] tracking-wider text-muted-foreground uppercase sm:inline">
        Speed
      </span>
      <Select items={SPEED_ITEMS} value={String(speed)} onValueChange={onSpeedChange}>
        <SelectTrigger size="sm" className="w-18.5" aria-label="Simulation speed">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SIM_SPEEDS.map((value) => (
            <SelectItem key={value} value={String(value)}>
              {value}×
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
