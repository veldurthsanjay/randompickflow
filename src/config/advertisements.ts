import { AdPlacementId, AdSlotConfig } from '../types';

const ADSENSE_PUBLISHER_ID_REGEX = /^ca-pub-\d{16}$/;
const ADSENSE_SLOT_ID_REGEX = /^\d{8,12}$/;

/**
 * Validates a real Google AdSense publisher ID (format: ca-pub-XXXXXXXXXXXXXXXX).
 * Rejects placeholders, partial IDs, or malformed values.
 */
export function isValidAdSensePublisherId(value: string): boolean {
  return ADSENSE_PUBLISHER_ID_REGEX.test(value.trim());
}

/**
 * Validates a numeric Google AdSense ad unit slot ID (8–12 digits).
 */
export function isValidAdSenseSlotId(value: string): boolean {
  return ADSENSE_SLOT_ID_REGEX.test(value.trim());
}

export interface AdvertisementGlobalConfig {
  /** Master switch: strictly requires explicit VITE_ADSENSE_ENABLED=true AND a valid publisher ID */
  globalEnabled: boolean;
  /** Validated Google AdSense publisher ID loaded from Vite env var (empty string if invalid/unset) */
  adsensePublisherId: string;
  /** True when a valid publisher ID is provided for verification even if live slot rendering is off */
  hasValidPublisherId: boolean;
  /** Disable intrusive Auto Ads; only allow manually controlled slots */
  autoAdsEnabled: false;
  /** Never refresh ads on wheel spin or user draw interactions */
  refreshOnInteraction: false;
  /** Approved placements only (strictly outside interactive controls, modals, fullscreen, and presentation mode) */
  slots: Record<AdPlacementId, AdSlotConfig>;
  /** Per-route enablement overrides (private/legal pages disabled by default) */
  pageOverrides: Record<string, { enabled: boolean; disabledSlots?: AdPlacementId[] }>;
}

export function createAdvertisementConfig(env: Record<string, unknown>): AdvertisementGlobalConfig {
  const envEnabled = String(env.VITE_ADSENSE_ENABLED ?? 'false').toLowerCase() === 'true';
  const rawPublisherId = String(env.VITE_ADSENSE_PUBLISHER_ID ?? '').trim();
  const validPublisherId = isValidAdSensePublisherId(rawPublisherId) ? rawPublisherId : '';

  const readValidSlot = (raw: unknown): string => {
    const trimmed = String(raw ?? '').trim();
    return isValidAdSenseSlotId(trimmed) ? trimmed : '';
  };

  return {
    globalEnabled: envEnabled && validPublisherId.length > 0,
    adsensePublisherId: validPublisherId,
    hasValidPublisherId: validPublisherId.length > 0,
    autoAdsEnabled: false,
    refreshOnInteraction: false,
    slots: {
      'below-workspace': {
        id: 'below-workspace',
        label: 'Advertisement',
        enabled: true,
        desktopSize: { width: 728, height: 90 },
        mobileSize: { width: 320, height: 100 },
        adsenseSlotId: readValidSlot(env.VITE_ADSENSE_SLOT_BELOW_WORKSPACE),
      },
      'content-mid': {
        id: 'content-mid',
        label: 'Advertisement',
        enabled: true,
        desktopSize: { width: 728, height: 90 },
        mobileSize: { width: 300, height: 250 },
        adsenseSlotId: readValidSlot(env.VITE_ADSENSE_SLOT_CONTENT_MID),
      },
      'desktop-sidebar': {
        id: 'desktop-sidebar',
        label: 'Advertisement',
        enabled: false,
        desktopSize: { width: 300, height: 250 },
        mobileSize: { width: 0, height: 0 },
        adsenseSlotId: readValidSlot(env.VITE_ADSENSE_SLOT_SIDEBAR),
      },
      'below-recommendations': {
        id: 'below-recommendations',
        label: 'Advertisement',
        enabled: true,
        desktopSize: { width: 728, height: 90 },
        mobileSize: { width: 320, height: 50 },
        adsenseSlotId: readValidSlot(env.VITE_ADSENSE_SLOT_FOOTER),
      },
    },
    pageOverrides: {
      '/saved-wheels': { enabled: false },
      '/privacy-policy': { enabled: false },
      '/terms-of-service': { enabled: false },
      '/cookie-policy': { enabled: false },
      '/contact': { enabled: false },
      '/404': { enabled: false },
    },
  };
}

export const ADVERTISEMENT_CONFIG: AdvertisementGlobalConfig = createAdvertisementConfig(
  import.meta.env as Record<string, unknown>
);
