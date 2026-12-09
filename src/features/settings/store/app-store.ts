import { toast } from "sonner";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import { backupCorruptEntry, safeJSONStorage } from "@/shared/storage";

import {
  persistedSettingsSchema,
  settingsSchema,
  type ReducedMotionPreference,
  type Settings,
  type SimSpeed,
  type ThemeId,
} from "../schema";
import { DEFAULT_THEME, STORAGE_KEY, isThemeId } from "../themes";

export type SettingsState = {
  settings: Settings;
  setTheme: (theme: ThemeId) => void;
  setSimSpeed: (speed: SimSpeed) => void;
  setReducedMotion: (preference: ReducedMotionPreference) => void;
  toggleParticles: () => void;
  completeOnboarding: () => void;
  restartOnboarding: () => void;
  replaceSettings: (settings: Settings) => void;
  resetSettings: () => void;
};

type PersistedSettings = {
  settings: Settings;
};

function prefersLightScheme(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: light)").matches
  );
}

export function getInitialTheme(): ThemeId {
  return prefersLightScheme() ? "paper" : DEFAULT_THEME;
}

const initialSettings: Settings = {
  theme: getInitialTheme(),
  simSpeed: 1,
  reducedMotion: "system",
  particles: true,
  onboardingComplete: false,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    immer((set) => ({
      settings: initialSettings,

      setTheme: (theme) => {
        if (!isThemeId(theme)) return;
        set((state) => {
          state.settings.theme = theme;
        });
      },

      setSimSpeed: (simSpeed) => {
        set((state) => {
          state.settings.simSpeed = simSpeed;
        });
      },

      setReducedMotion: (reducedMotion) => {
        set((state) => {
          state.settings.reducedMotion = reducedMotion;
        });
      },

      toggleParticles: () => {
        set((state) => {
          state.settings.particles = !state.settings.particles;
        });
      },

      completeOnboarding: () => {
        set((state) => {
          state.settings.onboardingComplete = true;
        });
      },

      restartOnboarding: () => {
        set((state) => {
          state.settings.onboardingComplete = false;
        });
      },

      replaceSettings: (settings) => {
        const parsed = settingsSchema.safeParse(settings);

        if (!parsed.success) {
          return;
        }

        set((state) => {
          state.settings = parsed.data;
        });
      },

      resetSettings: () => {
        set((state) => {
          state.settings = initialSettings;
        });
      },
    })),
    {
      name: STORAGE_KEY,
      version: 2,
      storage: safeJSONStorage<PersistedSettings>(),
      partialize: (state): PersistedSettings => ({ settings: state.settings }),

      // Validate whatever is in localStorage before trusting it. Corrupt or
      // stale slices fall back to defaults instead of crashing hydration.
      merge: (persistedState, currentState) => {
        const parsed = persistedSettingsSchema.safeParse(persistedState);

        if (parsed.success) {
          return { ...currentState, settings: parsed.data.settings };
        }

        if (backupCorruptEntry(STORAGE_KEY)) {
          toast.error("Saved settings were corrupt", {
            description: "A backup was kept and ScaleLab restored the defaults.",
          });
        }

        return currentState;
      },

      // v2 dropped the violet and terminal palettes. Keep the rest of the
      // saved settings and move those users to midnight.
      migrate: (persistedState) => {
        const state = persistedState as PersistedSettings | undefined;
        const theme: unknown = state?.settings?.theme;

        if ((theme === "violet" || theme === "terminal") && state?.settings) {
          return { ...state, settings: { ...state.settings, theme: DEFAULT_THEME } };
        }

        return state ?? { settings: initialSettings };
      },
    },
  ),
);

export const selectSettings = (state: SettingsState): Settings => state.settings;
