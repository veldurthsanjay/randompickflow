import { create } from 'zustand';
import {
  ConsentState,
  getAnalyticsConfig,
  loadConsentState,
  sanitizeConsentForDeployment,
  saveConsentState,
  syncAnalyticsConsent,
  trackEvent,
} from '../lib/analytics/tracker';
import { ADVERTISEMENT_CONFIG } from '../config/advertisements';

export type WorkspaceMode = 'basic' | 'advanced';

interface AppState {
  theme: 'light' | 'dark';
  workspaceMode: WorkspaceMode;
  presentationMode: boolean;
  consent: ConsentState;
  consentModalOpen: boolean;
  adPreviewMode: boolean;
  recentTools: string[];
  favoriteTools: string[];
  preferredLanguage: string;
  deferredInstallPrompt: Event | null;
  isAppInstalled: boolean;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  setWorkspaceMode: (mode: WorkspaceMode) => void;
  setPresentationMode: (active: boolean) => void;
  updateConsent: (next: Partial<ConsentState>) => void;
  setConsentModalOpen: (open: boolean) => void;
  setAdPreviewMode: (enabled: boolean) => void;
  recordToolVisit: (path: string) => void;
  toggleFavoriteTool: (path: string) => void;
  setPreferredLanguage: (lang: string) => void;
  setDeferredInstallPrompt: (evt: Event | null) => void;
  setIsAppInstalled: (installed: boolean) => void;
  clearLocalPreferences: () => void;
}

function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  if (document.documentElement.classList.contains('dark')) return 'dark';
  try {
    const saved = localStorage.getItem('rpf_theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

function getInitialWorkspaceMode(): WorkspaceMode {
  if (typeof window === 'undefined') return 'basic';
  try {
    const saved = localStorage.getItem('rpf_workspace_mode');
    if (saved === 'basic' || saved === 'advanced') return saved;
  } catch {
    // ignore
  }
  return 'basic';
}

function applyThemeToDom(theme: 'light' | 'dark') {
  if (typeof document === 'undefined') return;
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'dark' ? '#0F172A' : '#7C3AED');
  }
  try {
    localStorage.setItem('rpf_theme', theme);
  } catch {
    // ignore
  }
}

function getInitialConsent(): ConsentState {
  if (typeof window === 'undefined') {
    return { analytics: false, advertising: false, decided: false };
  }
  const raw = loadConsentState();
  return sanitizeConsentForDeployment(raw, {
    analyticsEnabled: getAnalyticsConfig().enabled,
    adsEnabled: ADVERTISEMENT_CONFIG.globalEnabled,
  });
}

const initialConsent: ConsentState = getInitialConsent();

if (typeof window !== 'undefined' && initialConsent.decided) {
  syncAnalyticsConsent(initialConsent);
}

function loadJsonStringArray(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function getInitialPreferredLanguage(): string {
  if (typeof window === 'undefined') return 'en';
  try {
    const raw = localStorage.getItem('rpf_preferred_lang');
    if (!raw || raw === 'all') return 'en';
    return raw;
  } catch {
    return 'en';
  }
}

export const useAppStore = create<AppState>((set, get) => ({
  theme: getInitialTheme(),
  workspaceMode: getInitialWorkspaceMode(),
  presentationMode: false,
  consent: initialConsent,
  consentModalOpen: false,
  adPreviewMode: false,
  recentTools: loadJsonStringArray('rpf_recent_tools'),
  favoriteTools: loadJsonStringArray('rpf_favorite_tools'),
  preferredLanguage: getInitialPreferredLanguage(),
  deferredInstallPrompt: null,
  isAppInstalled: false,

  setTheme: (theme) => {
    applyThemeToDom(theme);
    set({ theme });
  },

  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    applyThemeToDom(next);
    set({ theme: next });
  },

  setWorkspaceMode: (mode) => {
    try {
      localStorage.setItem('rpf_workspace_mode', mode);
    } catch {
      // ignore
    }
    set({ workspaceMode: mode });
  },

  setPresentationMode: (active) => {
    if (active) {
      trackEvent('presentation_started');
    }
    set({ presentationMode: active });
  },

  updateConsent: (next) => {
    const analyticsEnabled = getAnalyticsConfig().enabled;
    const adsEnabled = ADVERTISEMENT_CONFIG.globalEnabled;
    const updated = sanitizeConsentForDeployment(
      { ...get().consent, ...next, decided: true },
      { analyticsEnabled, adsEnabled }
    );
    saveConsentState(updated);
    set({ consent: updated, consentModalOpen: false });
  },

  setConsentModalOpen: (open) => set({ consentModalOpen: open }),

  setAdPreviewMode: (enabled) => set({ adPreviewMode: enabled }),

  recordToolVisit: (path) => {
    if (!path || path.startsWith('/embed/')) return;
    const next = [path, ...get().recentTools.filter((p) => p !== path)].slice(0, 5);
    try {
      localStorage.setItem('rpf_recent_tools', JSON.stringify(next));
    } catch {
      // ignore
    }
    set({ recentTools: next });
  },

  toggleFavoriteTool: (path) => {
    const current = get().favoriteTools;
    const exists = current.includes(path);
    const next = exists ? current.filter((p) => p !== path) : [path, ...current].slice(0, 10);
    try {
      localStorage.setItem('rpf_favorite_tools', JSON.stringify(next));
    } catch {
      // ignore
    }
    trackEvent('favorite_toggled', { tool: path });
    set({ favoriteTools: next });
  },

  setPreferredLanguage: (lang) => {
    try {
      localStorage.setItem('rpf_preferred_lang', lang);
    } catch {
      // ignore
    }
    trackEvent('language_selected', { language: lang });
    set({ preferredLanguage: lang });
  },

  setDeferredInstallPrompt: (evt) => set({ deferredInstallPrompt: evt }),

  setIsAppInstalled: (installed) => set({ isAppInstalled: installed }),

  clearLocalPreferences: () => {
    try {
      localStorage.removeItem('rpf_recent_tools');
      localStorage.removeItem('rpf_favorite_tools');
      localStorage.removeItem('rpf_preferred_lang');
      localStorage.removeItem('rpf_workspace_mode');
    } catch {
      // ignore
    }
    set({
      recentTools: [],
      favoriteTools: [],
      preferredLanguage: 'en',
      workspaceMode: 'basic',
    });
  },
}));
