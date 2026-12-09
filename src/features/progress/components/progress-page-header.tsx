import { useCallback, useRef, type ChangeEvent } from "react";
import { Download, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

import { useSettingsStore } from "@/features/settings";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";

import { buildExport, downloadExport, parseExport } from "../data-transfer";
import { selectProgressData, useAttemptStore } from "../store/attempt-store";

type ProgressPageHeaderProps = {
  readonly onResetOpenChange: (open: boolean) => void;
};

export function ProgressPageHeader({ onResetOpenChange }: ProgressPageHeaderProps) {
  const replaceProgress = useAttemptStore((state) => state.replaceProgress);
  const replaceSettings = useSettingsStore((state) => state.replaceSettings);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = useCallback(() => {
    const data = buildExport(
      useSettingsStore.getState().settings,
      selectProgressData(useAttemptStore.getState()),
    );
    downloadExport(data);
    toast.success("Progress exported", {
      description: "Keep the JSON file somewhere safe.",
    });
  }, []);

  const handleImportClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleImportFile = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = "";

      if (!file) {
        return;
      }

      let parsed: ReturnType<typeof parseExport>;

      try {
        parsed = parseExport(await file.text());
      } catch {
        parsed = {
          ok: false,
          error: "The file could not be read. Choose a ScaleLab export in JSON format.",
        };
      }

      if (!parsed.ok) {
        toast.error("Import failed", { description: parsed.error });
        return;
      }

      replaceProgress(parsed.data.progress);
      replaceSettings(parsed.data.settings);
      toast.success("Progress imported", {
        description: "Attempts, saved designs, hints, and settings were restored.",
      });
    },
    [replaceProgress, replaceSettings],
  );

  const handleResetOpen = useCallback(() => {
    onResetOpenChange(true);
  }, [onResetOpenChange]);

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <Badge variant="outline" className="font-mono text-[10px] tracking-[0.16em] uppercase">
          Saved locally
        </Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Progress & attempts</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Every completed run is scored on survival, budget, and headroom. Attempts, designs, hints,
          and settings live only in this browser.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download data-icon="inline-start" />
          Export
        </Button>
        <Button variant="outline" size="sm" onClick={handleImportClick}>
          <Upload data-icon="inline-start" />
          Import
        </Button>
        <Button variant="ghost" size="sm" onClick={handleResetOpen}>
          <Trash2 data-icon="inline-start" />
          Reset
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          aria-label="Import ScaleLab progress"
          className="sr-only"
          onChange={handleImportFile}
        />
      </div>
    </div>
  );
}
