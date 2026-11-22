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
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  setWorkspaceMode: (mode: WorkspaceMode) => void;
  setPresentationMode: (active: boolean) => void;
  updateConsent: (next: Partial<ConsentState>) => void;
  setConsentModalOpen: (open: boolean) => void;
  setAdPreviewMode: (enabled: boolean) => void;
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

export const useAppStore = create<AppState>((set, get) => ({
  theme: getInitialTheme(),
  workspaceMode: getInitialWorkspaceMode(),
  presentationMode: false,
  consent: initialConsent,
  consentModalOpen: false,
  adPreviewMode: false,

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
}));
