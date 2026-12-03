import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ADVERTISEMENT_CONFIG, AdvertisementGlobalConfig } from '../../config/advertisements';
import { AdPlacementId } from '../../types';
import { useAppStore } from '../../stores/useAppStore';

export type CmpStatus = 'none' | 'loading' | 'unverified' | 'failed' | 'verified';

export interface TcfPingReturn {
  gdprApplies?: boolean;
  cmpLoaded?: boolean;
  cmpStatus?: string;
  cmpId?: number;
}

export interface TcfData {
  gdprApplies?: boolean;
  eventStatus?: string;
  cmpStatus?: string;
  cmpId?: number;
  listenerId?: number;
  purpose?: {
    consents?: Record<string, boolean>;
  };
  vendor?: {
    consents?: Record<string, boolean>;
  };
}

type TcfApiFn = (
  command: 'ping' | 'addEventListener' | 'removeEventListener',
  version: number,
  callback: (data: unknown, success?: boolean) => void,
  parameter?: number
) => void;

const GOOGLE_ADVERTISING_VENDOR_ID = '755';
/** IAB TCF CMP ID for Google's official Privacy & messaging CMP */
export const GOOGLE_PRIVACY_MESSAGING_CMP_ID = 300;

export function isGoogleCertifiedCmpId(cmpId: unknown): boolean {
  return typeof cmpId === 'number' && cmpId === GOOGLE_PRIVACY_MESSAGING_CMP_ID;
}

export interface EffectiveAdConsentInput {
  cmpStatus: CmpStatus;
  tcfAdAllowed: boolean;
  localConsent: { advertising: boolean; decided: boolean };
}

/**
 * Resolves whether Google AdSense may load and render ads.
 * - Prevents local advertising consent from bypassing Google-certified CMP requirements.
 * - Suppresses ads whenever the CMP is missing, loading, unverified, or failed.
 * - Honors explicit local consent revocation even if CMP previously allowed ads.
 */
export function resolveEffectiveAdConsent(input: EffectiveAdConsentInput): boolean {
  if (input.cmpStatus !== 'verified' || !input.tcfAdAllowed) {
    return false;
  }
  if (input.localConsent.decided && !input.localConsent.advertising) {
    return false;
  }
  return true;
}

/**
 * Evaluates IAB TCF v2.2 tcData for Google Advertising Products (vendor 755) + Purpose 1.
 */
export function evaluateTcfConsent(tcData: TcfData | null | undefined): {
  decided: boolean;
  allowed: boolean;
} {
  if (!tcData || typeof tcData !== 'object') {
    return { decided: false, allowed: false };
  }

  // Outside GDPR/EEA jurisdiction, TCF does not restrict ad delivery
  if (tcData.gdprApplies === false) {
    return { decided: true, allowed: true };
  }

  const readyEvent =
    tcData.eventStatus === 'tcloaded' || tcData.eventStatus === 'useractioncomplete';
  if (!readyEvent) {
    return { decided: false, allowed: false };
  }

  const hasPurpose1 = Boolean(tcData.purpose?.consents?.['1']);
  const hasGoogleVendor = Boolean(tcData.vendor?.consents?.[GOOGLE_ADVERTISING_VENDOR_ID]);
  return {
    decided: true,
    allowed: hasPurpose1 && hasGoogleVendor,
  };
}

interface AdContextValue {
  config: AdvertisementGlobalConfig;
  canRenderSlot: (slotId: AdPlacementId) => boolean;
  isPreviewPlaceholder: boolean;
  scriptReady: boolean;
  scriptFailed: boolean;
  cmpStatus: CmpStatus;
  cmpVerified: boolean;
  hasGoogleCertifiedCmp: boolean;
}

const AdContext = createContext<AdContextValue | null>(null);
const ADSENSE_SCRIPT_ID = 'rpf-adsense-script';

function getTcfApi(): TcfApiFn | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { __tcfapi?: unknown };
  return typeof w.__tcfapi === 'function' ? (w.__tcfapi as TcfApiFn) : null;
}

export function AdProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { presentationMode, consent, adPreviewMode } = useAppStore();
  const [scriptReady, setScriptReady] = useState(false);
  const [scriptFailed, setScriptFailed] = useState(false);
  const [isDocumentFullscreen, setIsDocumentFullscreen] = useState(false);
  const [cmpStatus, setCmpStatus] = useState<CmpStatus>('none');
  const [tcfAdAllowed, setTcfAdAllowed] = useState<boolean>(false);

  // Track browser Fullscreen API so ads never render while presenting fullscreen
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const syncFullscreen = () => {
      setIsDocumentFullscreen(Boolean(document.fullscreenElement));
    };
    syncFullscreen();
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  // Verify Google's official Privacy & messaging CMP via __tcfapi('ping') + __tcfapi('addEventListener').
  // Presence of __tcfapi or ping alone is never treated as proof of Google certification.
  useEffect(() => {
    let cancelled = false;
    let activeListenerId: number | null = null;
    let boundApi: TcfApiFn | null = null;
    let retryTimer: number | null = null;
    let initTimeoutTimer: number | null = null;
    let retryCount = 0;
    let pingCmpId: number | undefined;

    const clearInitTimeout = () => {
      if (initTimeoutTimer !== null) {
        window.clearTimeout(initTimeoutTimer);
        initTimeoutTimer = null;
      }
    };

    const attachTcfListeners = (tcfapi: TcfApiFn) => {
      boundApi = tcfapi;
      setCmpStatus('loading');

      initTimeoutTimer = window.setTimeout(() => {
        if (cancelled) return;
        setCmpStatus((prev) => (prev === 'loading' ? 'failed' : prev));
        setTcfAdAllowed(false);
      }, 5000);

      try {
        tcfapi('ping', 2, (rawPing) => {
          if (cancelled) return;
          const ping = rawPing as TcfPingReturn | null;
          if (typeof ping?.cmpId === 'number') {
            pingCmpId = ping.cmpId;
          }
          if (ping?.cmpStatus === 'error') {
            clearInitTimeout();
            setCmpStatus('failed');
            setTcfAdAllowed(false);
            return;
          }
          const isStubCmp = Boolean(
            ping && (ping.cmpStatus === 'stub' || ping.cmpLoaded === false)
          );
          const isLoadedNonGoogle = Boolean(
            !isStubCmp &&
              ping &&
              ping.cmpLoaded === true &&
              ping.cmpStatus === 'loaded' &&
              !isGoogleCertifiedCmpId(ping.cmpId)
          );
          if (isLoadedNonGoogle) {
            clearInitTimeout();
            setCmpStatus('unverified');
            setTcfAdAllowed(false);
          }
        });

        // Register addEventListener to capture tcloaded / useractioncomplete and revocation events.
        tcfapi('addEventListener', 2, (rawTcData, success) => {
          if (cancelled) return;
          if (!success || !rawTcData) {
            clearInitTimeout();
            setCmpStatus('failed');
            setTcfAdAllowed(false);
            return;
          }
          const tcData = rawTcData as TcfData;
          if (typeof tcData.listenerId === 'number') {
            activeListenerId = tcData.listenerId;
          }
          if (tcData.cmpStatus === 'error') {
            clearInitTimeout();
            setCmpStatus('failed');
            setTcfAdAllowed(false);
            return;
          }
          const verdict = evaluateTcfConsent(tcData);
          if (verdict.decided) {
            clearInitTimeout();
            const resolvedCmpId = typeof tcData.cmpId === 'number' ? tcData.cmpId : pingCmpId;
            if (!isGoogleCertifiedCmpId(resolvedCmpId)) {
              setCmpStatus('unverified');
              setTcfAdAllowed(false);
              return;
            }
            setCmpStatus('verified');
            setTcfAdAllowed(verdict.allowed);
          }
        });
      } catch {
        if (!cancelled) {
          clearInitTimeout();
          setCmpStatus('failed');
          setTcfAdAllowed(false);
        }
      }
    };

    const discoverCmp = () => {
      if (cancelled) return;
      const tcfapi = getTcfApi();
      if (tcfapi) {
        attachTcfListeners(tcfapi);
        return;
      }

      // If ads are enabled, poll briefly for an asynchronously injected CMP stub (max ~3s)
      if (ADVERTISEMENT_CONFIG.globalEnabled && retryCount < 6) {
        retryCount += 1;
        retryTimer = window.setTimeout(discoverCmp, 500);
      } else {
        setCmpStatus('none');
        setTcfAdAllowed(false);
      }
    };

    discoverCmp();

    return () => {
      cancelled = true;
      clearInitTimeout();
      if (retryTimer !== null) {
        window.clearTimeout(retryTimer);
      }
      if (boundApi && activeListenerId !== null) {
        try {
          boundApi('removeEventListener', 2, () => {}, activeListenerId);
        } catch {
          // ignore CMP teardown errors
        }
      }
    };
  }, []);

  const cmpVerified = cmpStatus === 'verified';
  const effectiveAdConsent = resolveEffectiveAdConsent({
    cmpStatus,
    tcfAdAllowed,
    localConsent: consent,
  });

  const isPreviewPlaceholder = Boolean(
    import.meta.env.DEV && adPreviewMode && !presentationMode && !isDocumentFullscreen
  );

  // Dynamically load Google AdSense script ONLY when:
  // 1. Explicitly enabled via VITE_ADSENSE_ENABLED=true
  // 2. A valid ca-pub-XXXXXXXXXXXXXXXX publisher ID is configured
  // 3. Valid advertising consent is granted (either via verified TCF v2.2 CMP or local consent UI)
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (
      !ADVERTISEMENT_CONFIG.globalEnabled ||
      !ADVERTISEMENT_CONFIG.adsensePublisherId ||
      !effectiveAdConsent
    ) {
      setScriptReady(false);
      return;
    }

    const existing = document.getElementById(ADSENSE_SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      if (existing.dataset.rpfStatus === 'loaded') {
        setScriptReady(true);
        setScriptFailed(false);
      } else if (existing.dataset.rpfStatus === 'error') {
        setScriptReady(false);
        setScriptFailed(true);
      }
      return;
    }

    const script = document.createElement('script');
    script.id = ADSENSE_SCRIPT_ID;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.dataset.rpfStatus = 'loading';
    // Auto Ads intentionally disabled; only manually controlled <ins> slots render.
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
      ADVERTISEMENT_CONFIG.adsensePublisherId
    )}`;
    script.onload = () => {
      script.dataset.rpfStatus = 'loaded';
      setScriptReady(true);
      setScriptFailed(false);
    };
    script.onerror = () => {
      script.dataset.rpfStatus = 'error';
      setScriptReady(false);
      setScriptFailed(true);
    };
    document.head.appendChild(script);
  }, [effectiveAdConsent]);

  const canRenderSlot = (slotId: AdPlacementId): boolean => {
    // Strictly prohibited inside embed widgets, presentation mode, or browser fullscreen
    if (pathname.startsWith('/embed/') || presentationMode || isDocumentFullscreen) return false;

    const slot = ADVERTISEMENT_CONFIG.slots[slotId];
    if (!slot || !slot.enabled) return false;

    const pageOverride = ADVERTISEMENT_CONFIG.pageOverrides[pathname];
    if (pageOverride) {
      if (!pageOverride.enabled) return false;
      if (pageOverride.disabledSlots?.includes(slotId)) return false;
    }

    // In dev preview mode, allow visualizing approved placements to inspect CLS & spacing
    if (isPreviewPlaceholder) return true;

    // Never display empty ad containers when advertisements are disabled, blocked, or unconfigured
    if (!ADVERTISEMENT_CONFIG.globalEnabled) return false;
    if (!effectiveAdConsent) return false;

    const hasSponsorConfig = Boolean(slot.sponsor?.enabled);
    const hasAdSenseConfig = Boolean(
      ADVERTISEMENT_CONFIG.adsensePublisherId && slot.adsenseSlotId && !scriptFailed
    );
    if (!hasAdSenseConfig && !hasSponsorConfig) return false;

    return true;
  };

  return (
    <AdContext.Provider
      value={{
        config: ADVERTISEMENT_CONFIG,
        canRenderSlot,
        isPreviewPlaceholder,
        scriptReady,
        scriptFailed,
        cmpStatus,
        cmpVerified,
        hasGoogleCertifiedCmp: cmpVerified,
      }}
    >
      {children}
    </AdContext.Provider>
  );
}

export function useAds() {
  const ctx = useContext(AdContext);
  if (!ctx) {
    throw new Error('useAds must be used inside AdProvider');
  }
  return ctx;
}
