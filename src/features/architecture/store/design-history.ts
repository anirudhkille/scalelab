import { architectureSchema, type Architecture } from "../model/schema";
import type { DesignGet, DesignSet, DesignState } from "./design-types";

const MAX_HISTORY = 50;

export function historyFor(state: DesignState, architecture: Architecture) {
  return {
    past: [...state.past, state.architecture].slice(-MAX_HISTORY),
    future: [] as Architecture[],
    architecture,
  };
}

export function createHistoryActions(set: DesignSet, get: DesignGet) {
  return {
    loadArchitecture: (architecture: Architecture) => {
      const next = architectureSchema.parse(architecture);

      set({
        architecture: next,
        selection: null,
        past: [],
        future: [],
      });
    },

    commitHistory: (snapshot: Architecture) => {
      const state = get();

      if (state.architecture === snapshot) {
        return;
      }

      set({
        past: [...state.past, snapshot].slice(-MAX_HISTORY),
        future: [],
      });
    },

    undo: () => {
      const state = get();
      const previous = state.past.at(-1);

      if (!previous) {
        return;
      }

      set({
        architecture: previous,
        selection: null,
        past: state.past.slice(0, -1),
        future: [state.architecture, ...state.future].slice(0, MAX_HISTORY),
      });
    },

    redo: () => {
      const state = get();
      const next = state.future[0];

      if (!next) {
        return;
      }

      set({
        architecture: next,
        selection: null,
        past: [...state.past, state.architecture].slice(-MAX_HISTORY),
        future: state.future.slice(1),
      });
    },
  };
}
