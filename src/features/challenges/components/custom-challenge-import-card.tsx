import { useCallback } from "react";
import type { ChangeEvent } from "react";
import { Upload } from "lucide-react";

import { Button } from "@/shared/ui/button";

type CustomChallengeImportCardProps = {
  readonly value: string;
  readonly onValueChange: (value: string) => void;
  readonly onImport: () => void;
};

export function CustomChallengeImportCard({
  value,
  onValueChange,
  onImport,
}: CustomChallengeImportCardProps) {
  const handleChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => {
      onValueChange(event.target.value);
    },
    [onValueChange],
  );

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <h2 className="font-medium">Import JSON</h2>
      <textarea
        className="mt-2 h-28 w-full resize-none rounded-lg border border-input bg-background p-2 font-mono text-[11px]"
        placeholder='{"title":"...","requirements":{...}}'
        value={value}
        onChange={handleChange}
      />
      <Button
        variant="outline"
        size="sm"
        className="mt-2 w-full"
        onClick={onImport}
        disabled={value.trim().length === 0}
      >
        <Upload className="size-3.5" aria-hidden="true" />
        Import challenge
      </Button>
    </div>
  );
}
