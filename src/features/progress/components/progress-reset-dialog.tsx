import { useCallback } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

import { useSettingsStore } from "@/features/settings";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";

import { useAttemptStore } from "../store/attempt-store";

type ProgressResetDialogProps = {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
};

export function ProgressResetDialog({ open, onOpenChange }: ProgressResetDialogProps) {
  const resetProgress = useAttemptStore((state) => state.resetProgress);
  const resetSettings = useSettingsStore((state) => state.resetSettings);

  const handleReset = useCallback(() => {
    resetProgress();
    resetSettings();
    onOpenChange(false);
    toast.success("Local data reset", {
      description: "Attempts, saved designs, hints, and settings are back to defaults.",
    });
  }, [onOpenChange, resetProgress, resetSettings]);

  const handleCancel = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reset local data?</DialogTitle>
          <DialogDescription>
            This deletes every attempt, saved design, revealed hint, and setting in this browser.
            Export first if you want a backup.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={handleCancel}>
            Cancel
          </Button>
          <Button variant="destructive" size="sm" onClick={handleReset}>
            <Trash2 data-icon="inline-start" />
            Reset everything
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
