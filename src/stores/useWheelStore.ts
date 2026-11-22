import { create } from 'zustand';
import {
  CustomPreset,
  SavedWheel,
  WheelCustomization,
  WheelEntry,
  WheelThemeId,
  WinnerRecord,
} from '../types';
import { createCustomizationFromTheme, DEFAULT_WHEEL_CUSTOMIZATION } from '../config/themes';
import {
  createEntry,
  decodeSharedWheel,
  extractSharedWheelTokenFromLocation,
  MAX_ENTRIES_LIMIT,
  sanitizeLabel,
  validateSavedWheelJson,
} from '../lib/security/sanitize';
import { cryptoShuffle } from '../lib/random/engine';
import { localDb } from '../lib/storage/db';
import { soundEngine } from '../lib/sound/audio';
import { normalizeHex } from '../lib/a11y/contrast';
import { trackEvent } from '../lib/analytics/tracker';

function normalizeTextColorSetting(val: unknown, fallback: 'auto' | string): 'auto' | string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  if (trimmed.toLowerCase() === 'auto') return 'auto';
  return normalizeHex(trimmed) ?? fallback;
}

const DEFAULT_ENTRIES: WheelEntry[] = [
  'Olivia Chen',
  'Marcus Vance',
  'Priya Patel',
  'Liam O’Connor',
  'Sofia Morales',
  'Noah Takahashi',
  'Hannah Brooks',
  'Daniel Kim',
].map((name) => createEntry(name));

interface WheelStoreState {
  hydrated: boolean;
  preserveHydratedRevealStyle: boolean;
  wheelTitle: string;
  entries: WheelEntry[];
  eliminatedEntries: WheelEntry[];
  history: WinnerRecord[];
  customization: WheelCustomization;
  weightedMode: boolean;
  autoRemoveWinner: boolean;
  winnerCount: number;
  withReplacement: boolean;
  savedWheels: SavedWheel[];
  customPresets: CustomPreset[];

  hydrate: () => Promise<void>;
  clearPreserveHydratedRevealStyle: () => void;
  setWheelTitle: (title: string) => void;
  setEntries: (entries: WheelEntry[]) => void;
  addEntry: (label: string, weight?: number) => void;
  updateEntry: (id: string, patch: Partial<WheelEntry>) => void;
  removeEntry: (id: string) => void;
  moveEntry: (index: number, direction: -1 | 1) => void;
  replaceFromText: (text: string) => void;
  importEntries: (items: Array<{ label: string; weight?: number; color?: string }>, mode: 'replace' | 'append') => void;
  shuffleEntries: () => void;
  sortEntries: (dir: 'asc' | 'desc') => void;
  deduplicateEntries: () => number;
  eliminateEntries: (ids: string[]) => void;
  restoreEliminated: (id?: string) => void;
  recordWinner: (record: WinnerRecord) => void;
  clearHistory: () => void;

  setCustomization: (patch: Partial<WheelCustomization>) => void;
  applyTheme: (themeId: WheelThemeId) => void;
  toggleSound: () => void;
  setWeightedMode: (weighted: boolean) => void;
  setAutoRemoveWinner: (auto: boolean) => void;
  setWinnerCount: (count: number) => void;
  setWithReplacement: (val: boolean) => void;

  saveCurrentWheel: (name: string, description?: string) => Promise<SavedWheel>;
  loadSavedWheel: (wheel: SavedWheel) => void;
  renameSavedWheel: (id: string, name: string) => Promise<void>;
  duplicateSavedWheel: (id: string) => Promise<void>;
  deleteSavedWheel: (id: string) => Promise<void>;
  importSavedWheelJson: (raw: unknown) => Promise<SavedWheel>;

  saveCustomPreset: (name: string) => Promise<CustomPreset>;
  applyCustomPreset: (preset: CustomPreset) => void;
  deleteCustomPreset: (id: string) => Promise<void>;

  loadTemplate: (name: string, entries: string[], themeId: WheelThemeId) => void;
  loadFromShareToken: (token: string) => boolean;
}

let persistTimeout: ReturnType<typeof setTimeout> | null = null;
let pendingPersistState: WheelStoreState | null = null;

function buildWorkingSnapshot(state: WheelStoreState) {
  return {
    wheelTitle: state.wheelTitle,
    entries: state.entries,
    eliminatedEntries: state.eliminatedEntries,
    history: state.history.slice(0, 100),
    customization: state.customization,
    weightedMode: state.weightedMode,
    autoRemoveWinner: state.autoRemoveWinner,
    winnerCount: state.winnerCount,
    withReplacement: state.withReplacement,
  };
}

function flushWorkingPersist() {
  if (persistTimeout) {
    clearTimeout(persistTimeout);
    persistTimeout = null;
  }
  if (!pendingPersistState) return;
  const snapshot = buildWorkingSnapshot(pendingPersistState);
  pendingPersistState = null;
  void localDb.saveWorkingState(snapshot);
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flushWorkingPersist);
}

function scheduleWorkingPersist(state: WheelStoreState, immediate = false) {
  if (typeof window === 'undefined') return;
  pendingPersistState = state;
  if (immediate) {
    flushWorkingPersist();
    return;
  }
  if (persistTimeout) clearTimeout(persistTimeout);
  persistTimeout = setTimeout(() => {
    flushWorkingPersist();
  }, 150);
}

export const useWheelStore = create<WheelStoreState>((set, get) => ({
  hydrated: false,
  preserveHydratedRevealStyle: false,
  wheelTitle: 'Spin the Wheel',
  entries: DEFAULT_ENTRIES,
  eliminatedEntries: [],
  history: [],
  customization: DEFAULT_WHEEL_CUSTOMIZATION,
  weightedMode: false,
  autoRemoveWinner: false,
  winnerCount: 1,
  withReplacement: false,
  savedWheels: [],
  customPresets: [],

  hydrate: async () => {
    if (get().hydrated) return;
    const [working, savedWheels, customPresets] = await Promise.all([
      localDb.loadWorkingState(),
      localDb.listSavedWheels(),
      localDb.listCustomPresets(),
    ]);

    // Check URL fragment (#wheel=...) or pre-captured legacy ?wheel=... token
    let sharedLoaded = false;
    if (typeof window !== 'undefined') {
      const w = window as unknown as { __RPF_PENDING_SHARE_TOKEN__?: string };
      const pending = w.__RPF_PENDING_SHARE_TOKEN__;
      if (pending) {
        delete w.__RPF_PENDING_SHARE_TOKEN__;
      }
      const { token } = extractSharedWheelTokenFromLocation(window.location, pending);
      if (token) {
        sharedLoaded = get().loadFromShareToken(token);
        // Remove encoded participant payload from the address bar so it never leaks to extensions or scripts
        try {
          const params = new URLSearchParams(window.location.search);
          params.delete('wheel');
          const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
          hashParams.delete('wheel');
          const cleanSearch = params.toString();
          const cleanHash = hashParams.toString();
          const cleanUrl =
            window.location.pathname +
            (cleanSearch ? `?${cleanSearch}` : '') +
            (cleanHash ? `#${cleanHash}` : '');
          window.history.replaceState(null, '', cleanUrl);
        } catch {
          // ignore history API failures in restricted frames
        }
      }
    }

    // Restore working state whenever a persisted working record exists,
    // including intentionally empty wheels (working.entries.length === 0).
    if (!sharedLoaded && working !== null) {
      const merged = { ...DEFAULT_WHEEL_CUSTOMIZATION, ...working.customization };
      const nextCustom: WheelCustomization = {
        ...merged,
        textColor: normalizeTextColorSetting(merged.textColor, DEFAULT_WHEEL_CUSTOMIZATION.textColor),
      };
      soundEngine.setMuted(!nextCustom.soundEnabled);
      set({
        wheelTitle: working.wheelTitle ? sanitizeLabel(working.wheelTitle) : 'Spin the Wheel',
        entries: Array.isArray(working.entries) ? working.entries : [],
        eliminatedEntries: working.eliminatedEntries ?? [],
        history: working.history ?? [],
        customization: nextCustom,
        weightedMode: Boolean(working.weightedMode),
        autoRemoveWinner: Boolean(working.autoRemoveWinner),
        winnerCount: Math.max(1, working.winnerCount || 1),
        withReplacement: Boolean(working.withReplacement),
        savedWheels,
        customPresets,
        hydrated: true,
        preserveHydratedRevealStyle: false,
      });
    } else {
      set({
        savedWheels,
        customPresets,
        hydrated: true,
        preserveHydratedRevealStyle: sharedLoaded,
      });
    }
  },

  clearPreserveHydratedRevealStyle: () => {
    if (get().preserveHydratedRevealStyle) {
      set({ preserveHydratedRevealStyle: false });
    }
  },

  setWheelTitle: (title) => {
    set({ wheelTitle: sanitizeLabel(title) || 'Untitled Wheel' });
    scheduleWorkingPersist(get());
  },

  setEntries: (entries) => {
    set({ entries: entries.slice(0, MAX_ENTRIES_LIMIT) });
    scheduleWorkingPersist(get());
  },

  addEntry: (label, weight = 1) => {
    const clean = sanitizeLabel(label);
    if (!clean) return;
    set((s) => ({
      entries: [...s.entries, createEntry(clean, { weight })].slice(0, MAX_ENTRIES_LIMIT),
    }));
    scheduleWorkingPersist(get());
  },

  updateEntry: (id, patch) => {
    set((s) => ({
      entries: s.entries.map((e) =>
        e.id === id
          ? {
              ...e,
              ...patch,
              label: patch.label !== undefined ? sanitizeLabel(patch.label) : e.label,
              weight: patch.weight !== undefined ? Math.max(0.1, Number(patch.weight) || 1) : e.weight,
            }
          : e
      ),
    }));
    scheduleWorkingPersist(get());
  },

  removeEntry: (id) => {
    set((s) => ({ entries: s.entries.filter((e) => e.id !== id) }));
    scheduleWorkingPersist(get());
  },

  moveEntry: (index, direction) => {
    set((s) => {
      const target = index + direction;
      if (target < 0 || target >= s.entries.length) return s;
      const copy = [...s.entries];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return { entries: copy };
    });
    scheduleWorkingPersist(get());
  },

  replaceFromText: (text) => {
    const lines = text
      .split(/\r?\n/)
      .map((l) => sanitizeLabel(l))
      .filter(Boolean)
      .slice(0, MAX_ENTRIES_LIMIT);
    const existing = get().entries;
    const next = lines.map((label, idx) => {
      const prev = existing[idx];
      if (prev && prev.label === label) return prev;
      return createEntry(label);
    });
    set({ entries: next });
    scheduleWorkingPersist(get());
  },

  importEntries: (items, mode) => {
    const created = items
      .map((i) => createEntry(i.label, { weight: i.weight ?? 1, color: i.color }))
      .filter((e) => e.label.length > 0);
    set((s) => ({
      entries: (mode === 'replace' ? created : [...s.entries, ...created]).slice(0, MAX_ENTRIES_LIMIT),
      weightedMode: s.weightedMode || created.some((c) => c.weight !== 1),
    }));
    scheduleWorkingPersist(get());
  },

  shuffleEntries: () => {
    set((s) => ({ entries: cryptoShuffle(s.entries) }));
    scheduleWorkingPersist(get());
  },

  sortEntries: (dir) => {
    set((s) => ({
      entries: [...s.entries].sort((a, b) =>
        dir === 'asc'
          ? a.label.localeCompare(b.label, undefined, { numeric: true, sensitivity: 'base' })
          : b.label.localeCompare(a.label, undefined, { numeric: true, sensitivity: 'base' })
      ),
    }));
    scheduleWorkingPersist(get());
  },

  deduplicateEntries: () => {
    const current = get().entries;
    const seen = new Set<string>();
    const unique: WheelEntry[] = [];
    for (const entry of current) {
      const key = entry.label.trim().toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(entry);
      }
    }
    const removed = current.length - unique.length;
    if (removed > 0) {
      set({ entries: unique });
      scheduleWorkingPersist(get());
    }
    return removed;
  },

  eliminateEntries: (ids) => {
    const idSet = new Set(ids);
    set((s) => {
      const toEliminate = s.entries.filter((e) => idSet.has(e.id));
      const remaining = s.entries.filter((e) => !idSet.has(e.id));
      return {
        entries: remaining,
        eliminatedEntries: [...toEliminate, ...s.eliminatedEntries],
      };
    });
    scheduleWorkingPersist(get());
  },

  restoreEliminated: (id) => {
    set((s) => {
      if (!id) {
        return {
          entries: [...s.entries, ...s.eliminatedEntries],
          eliminatedEntries: [],
        };
      }
      const target = s.eliminatedEntries.find((e) => e.id === id);
      if (!target) return s;
      return {
        entries: [...s.entries, target],
        eliminatedEntries: s.eliminatedEntries.filter((e) => e.id !== id),
      };
    });
    scheduleWorkingPersist(get());
  },

  recordWinner: (record) => {
    set((s) => ({ history: [record, ...s.history].slice(0, 100) }));
    scheduleWorkingPersist(get());
  },

  clearHistory: () => {
    set({ history: [] });
    scheduleWorkingPersist(get());
  },

  setCustomization: (patch) => {
    const normalizedPatch: Partial<WheelCustomization> = { ...patch };
    if (patch.textColor !== undefined) {
      normalizedPatch.textColor = normalizeTextColorSetting(
        patch.textColor,
        get().customization.textColor
      );
    }
    set((s) => {
      const next = { ...s.customization, ...normalizedPatch };
      if (normalizedPatch.soundEnabled !== undefined) {
        soundEngine.setMuted(!normalizedPatch.soundEnabled);
      }
      return { customization: next };
    });
    scheduleWorkingPersist(get(), patch.textColor !== undefined);
  },

  applyTheme: (themeId) => {
    set((s) => ({
      customization: createCustomizationFromTheme(themeId, {
        fontSize: s.customization.fontSize,
        spinDuration: s.customization.spinDuration,
        soundEnabled: s.customization.soundEnabled,
        confettiEnabled: s.customization.confettiEnabled,
        winnerMessage: s.customization.winnerMessage,
        revealStyle: s.customization.revealStyle,
        centerLogoText: s.customization.centerLogoText,
        centerLogoImage: s.customization.centerLogoImage,
      }),
    }));
    scheduleWorkingPersist(get(), true);
  },

  toggleSound: () => {
    const next = !get().customization.soundEnabled;
    soundEngine.setMuted(!next);
    set((s) => ({ customization: { ...s.customization, soundEnabled: next } }));
    scheduleWorkingPersist(get());
  },

  setWeightedMode: (weighted) => {
    set({ weightedMode: weighted });
    scheduleWorkingPersist(get());
  },

  setAutoRemoveWinner: (auto) => {
    set({ autoRemoveWinner: auto });
    scheduleWorkingPersist(get());
  },

  setWinnerCount: (count) => {
    set({ winnerCount: Math.max(1, Math.min(50, Math.floor(count) || 1)) });
    scheduleWorkingPersist(get());
  },

  setWithReplacement: (val) => {
    set({ withReplacement: val });
    scheduleWorkingPersist(get());
  },

  saveCurrentWheel: async (name, description) => {
    const s = get();
    const now = Date.now();
    const saved: SavedWheel = {
      id: typeof crypto?.randomUUID === 'function' ? crypto.randomUUID() : `wheel_${now}`,
      name: sanitizeLabel(name) || 'Saved Wheel',
      description: description ? sanitizeLabel(description) : undefined,
      entries: s.entries.map((e) => ({ ...e })),
      customization: { ...s.customization },
      weightedMode: s.weightedMode,
      autoRemoveWinner: s.autoRemoveWinner,
      winnerCount: s.winnerCount,
      withReplacement: s.withReplacement,
      createdAt: now,
      updatedAt: now,
    };
    await localDb.putSavedWheel(saved);
    const all = await localDb.listSavedWheels();
    set({ savedWheels: all, wheelTitle: saved.name });
    scheduleWorkingPersist(get());
    trackEvent('wheel_saved', { entry_count: s.entries.length });
    return saved;
  },

  loadSavedWheel: (wheel) => {
    const nextCustom = { ...DEFAULT_WHEEL_CUSTOMIZATION, ...wheel.customization };
    soundEngine.setMuted(!nextCustom.soundEnabled);
    // Reset history and eliminatedEntries to prevent history leakage between unrelated wheels
    set({
      wheelTitle: wheel.name,
      entries: wheel.entries.map((e) => ({ ...e })),
      eliminatedEntries: [],
      history: [],
      customization: nextCustom,
      weightedMode: Boolean(wheel.weightedMode),
      autoRemoveWinner: Boolean(wheel.autoRemoveWinner),
      winnerCount: Math.max(1, Math.min(50, wheel.winnerCount || 1)),
      withReplacement: Boolean(wheel.withReplacement),
    });
    scheduleWorkingPersist(get());
  },

  renameSavedWheel: async (id, name) => {
    const target = get().savedWheels.find((w) => w.id === id);
    if (!target) return;
    const updated: SavedWheel = {
      ...target,
      name: sanitizeLabel(name) || target.name,
      updatedAt: Date.now(),
    };
    await localDb.putSavedWheel(updated);
    set({ savedWheels: await localDb.listSavedWheels() });
  },

  duplicateSavedWheel: async (id) => {
    const target = get().savedWheels.find((w) => w.id === id);
    if (!target) return;
    const now = Date.now();
    const copy: SavedWheel = {
      ...target,
      id: typeof crypto?.randomUUID === 'function' ? crypto.randomUUID() : `wheel_${now}`,
      name: `${target.name} (Copy)`,
      entries: target.entries.map((e) => ({ ...e })),
      customization: { ...target.customization },
      createdAt: now,
      updatedAt: now,
    };
    await localDb.putSavedWheel(copy);
    set({ savedWheels: await localDb.listSavedWheels() });
  },

  deleteSavedWheel: async (id) => {
    await localDb.deleteSavedWheel(id);
    set({ savedWheels: await localDb.listSavedWheels() });
  },

  importSavedWheelJson: async (raw) => {
    const validated = validateSavedWheelJson(raw);
    if (!validated.ok) {
      throw new Error(validated.error);
    }
    await localDb.putSavedWheel(validated.wheel);
    set({ savedWheels: await localDb.listSavedWheels() });
    return validated.wheel;
  },

  saveCustomPreset: async (name) => {
    const preset: CustomPreset = {
      id: typeof crypto?.randomUUID === 'function' ? crypto.randomUUID() : `preset_${Date.now()}`,
      name: sanitizeLabel(name) || 'Custom Preset',
      customization: { ...get().customization },
      createdAt: Date.now(),
    };
    await localDb.putCustomPreset(preset);
    set({ customPresets: await localDb.listCustomPresets() });
    return preset;
  },

  applyCustomPreset: (preset) => {
    set({ customization: { ...DEFAULT_WHEEL_CUSTOMIZATION, ...preset.customization } });
    scheduleWorkingPersist(get());
  },

  deleteCustomPreset: async (id) => {
    await localDb.deleteCustomPreset(id);
    set({ customPresets: await localDb.listCustomPresets() });
  },

  loadTemplate: (name, entries, themeId) => {
    trackEvent('template_loaded', { template_id: name });
    const built = entries.map((e) => createEntry(e));
    // Reset history and eliminatedEntries to prevent history leakage from previous wheels
    set((s) => ({
      wheelTitle: name,
      entries: built,
      eliminatedEntries: [],
      history: [],
      weightedMode: false,
      autoRemoveWinner: false,
      winnerCount: 1,
      withReplacement: false,
      customization: createCustomizationFromTheme(themeId, {
        soundEnabled: s.customization.soundEnabled,
        confettiEnabled: s.customization.confettiEnabled,
      }),
    }));
    scheduleWorkingPersist(get());
  },

  loadFromShareToken: (token) => {
    const decoded = decodeSharedWheel(token);
    if (!decoded) return false;
    const built = decoded.entries.map((e) =>
      createEntry(e.l, { weight: e.w, color: e.c, enabled: e.e })
    );
    set((s) => ({
      wheelTitle: decoded.title || 'Shared Wheel',
      entries: built,
      eliminatedEntries: [],
      history: [],
      weightedMode: Boolean(decoded.weighted),
      autoRemoveWinner: Boolean(decoded.autoRemoveWinner),
      winnerCount: Math.max(1, Math.min(50, decoded.winnerCount || 1)),
      withReplacement: Boolean(decoded.withReplacement),
      customization: decoded.themeId
        ? createCustomizationFromTheme(decoded.themeId, {
            soundEnabled: s.customization.soundEnabled,
            revealStyle: decoded.revealStyle ?? s.customization.revealStyle,
          })
        : {
            ...s.customization,
            revealStyle: decoded.revealStyle ?? s.customization.revealStyle,
          },
    }));
    scheduleWorkingPersist(get());
    return true;
  },
}));
