import { useEffect } from "react";

import { useDesignStore, type DesignState } from "../store/design-store";

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  );
}

function handleHistoryShortcut(
  event: KeyboardEvent,
  store: DesignState,
  modifier: boolean,
): boolean {
  if (!modifier) {
    return false;
  }

  const key = event.key.toLowerCase();

  if (key === "z") {
    event.preventDefault();
    if (event.shiftKey) {
      store.redo();
    } else {
      store.undo();
    }
    return true;
  }

  if (key === "y") {
    event.preventDefault();
    store.redo();
    return true;
  }

  return false;
}

function handleDuplicateShortcut(
  event: KeyboardEvent,
  store: DesignState,
  modifier: boolean,
): boolean {
  if (!modifier || event.key.toLowerCase() !== "d") {
    return false;
  }

  if (store.selection?.type !== "node") {
    return true;
  }

  event.preventDefault();
  store.duplicateSelectedNode();
  return true;
}

function handleDeleteShortcut(event: KeyboardEvent, store: DesignState): boolean {
  if (event.key !== "Delete" && event.key !== "Backspace") {
    return false;
  }

  if (!store.selection) {
    return true;
  }

  event.preventDefault();
  if (store.selection.type === "node") {
    store.removeNode(store.selection.id);
  } else {
    store.removeEdge(store.selection.id);
  }
  return true;
}

function handleEscapeShortcut(event: KeyboardEvent, store: DesignState): boolean {
  if (event.key !== "Escape") {
    return false;
  }

  store.clearSelection();
  return true;
}

function dispatchShortcut(event: KeyboardEvent, enabled: boolean): void {
  if (!enabled || event.defaultPrevented || isEditableTarget(event.target)) {
    return;
  }

  const store = useDesignStore.getState();
  const modifier = event.metaKey || event.ctrlKey;

  if (handleHistoryShortcut(event, store, modifier)) {
    return;
  }

  if (handleDuplicateShortcut(event, store, modifier)) {
    return;
  }

  if (handleDeleteShortcut(event, store)) {
    return;
  }

  handleEscapeShortcut(event, store);
}

export function useDesignShortcuts(enabled = true): void {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => dispatchShortcut(event, enabled);

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [enabled]);
}
