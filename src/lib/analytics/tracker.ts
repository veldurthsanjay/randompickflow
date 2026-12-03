/**
 * Consent-aware, privacy-preserving Google Analytics 4 (GA4) tracker.
 * - Measurement ID: G-WPN3141XBC (or configured via VITE_GA_MEASUREMENT_ID)
 * - Basic Consent Mode: gtag.js is strictly NOT loaded until explicit user analytics consent is granted.
 * - Revocation & Opt-Out: Immediately honored via window['ga-disable-G-XXXX'] and gtag('consent', 'update').
 * - Advertising personalization disabled (allow_google_signals: false, allow_ad_personalization_signals: false).
 * - Strips all query parameters (?wheel=...) and URL fragments (#wheel=...) before transmission.
 * - Only non-sensitive parameters (tool type, reveal style, entry count, export format) are allowlisted.
 * - Participant names, student rosters, uploaded files, and custom entries are never transmitted.
 * - Deduplicates page views across React Router navigations and StrictMode remounts.
 */

import { SITE_CONFIG } from '../../config/site';

export type SafeAnalyticsEvent =
  | 'wheel_spin'
  | 'name_pick'
  | 'team_generated'
  | 'number_generated'
  | 'dice_roll'
  | 'coin_flip'
  | 'giveaway_draw'
  | 'template_loaded'
  | 'tool_used'
  | 'wheel_saved'
  | 'result_exported'
  | 'presentation_started'
  | 'pickflow_completed'
  // Seasonal analytics events
  | 'seasonal_tools_view'
  | 'seasonal_event_view'
  | 'christmas_tool_open'
  | 'new_year_tool_open'
  | 'secret_santa_generated'
  | 'christmas_wish_generated'
  | 'new_year_wish_generated'
  | 'greeting_card_created'
  | 'greeting_card_downloaded'
  | 'greeting_shared'
  | 'personalized_greeting_opened'
  | 'countdown_viewed'
  | 'resolution_wheel_spin'
  | 'party_game_started'
  | 'related_tool_clicked'
  // Preserved event names for compatibility
  | 'tool_viewed'
  | 'wheel_spun'
  | 'selection_completed'
  | 'template_used'
  | 'file_import_completed'
  | 'workflow_completed'
  | 'referral_attributed'
  | 'result_shared'
  | 'share_link_created'
  | 'embed_loaded'
  | 'language_selected'
  | 'pwa_installed'
  | 'favorite_toggled'
  | 'seasonal_conversion'
  | 'app_error';

const ALLOWED_PARAM_KEYS = new Set([
  'tool',
  'reveal_style',
  'entry_count',
  'entry_count_bucket',
  'weighted',
  'template_id',
  'file_type',
  'export_format',
  'step_count',
  'team_count',
  'error_code',
  // Safe referral attribution parameters (origin/category only, zero PII)
  'referral_source',
  'referral_category',
  // Safe seasonal parameters
  'tool_type',
  'event_category',
  'template_category',
  'share_method',
  'language',
  'game_mode',
  'budget_tier',
]);

export interface ConsentState {
  analytics: boolean;
  advertising: boolean;
  decided: boolean;
}

const CONSENT_STORAGE_KEY = 'rpf_consent_v1';
const GA_ID_REGEX = /^G-[A-Z0-9]{6,20}$/i;
export const DEFAULT_GA_MEASUREMENT_ID = 'G-WPN3141XBC';

export function getAnalyticsConfig(env: Record<string, unknown> = import.meta.env as Record<string, unknown>) {
  const rawId = env.VITE_GA_MEASUREMENT_ID !== undefined
    ? String(env.VITE_GA_MEASUREMENT_ID).trim()
    : DEFAULT_GA_MEASUREMENT_ID;
  const validId = GA_ID_REGEX.test(rawId);
  const enabledFlag = env.VITE_ANALYTICS_ENABLED !== undefined
    ? String(env.VITE_ANALYTICS_ENABLED).toLowerCase() === 'true'
    : validId;
  return {
    enabled: enabledFlag && validId,
    measurementId: validId ? rawId : '',
  };
}

export interface ConsentBannerVisibilityInput {
  analyticsEnabled: boolean;
  adsEnabled: boolean;
  decided: boolean;
  presentationMode: boolean;
  modalOpen: boolean;
  cmpVerified?: boolean;
  /** @deprecated Use cmpVerified instead */
  hasGoogleCertifiedCmp?: boolean;
}

/**
 * Ensures disabled services cannot store premature `true` consent flags.
 * Only services actively configured in the deployment may store `true`.
 */
export function sanitizeConsentForDeployment(
  next: Partial<ConsentState>,
  flags: { analyticsEnabled: boolean; adsEnabled: boolean }
): ConsentState {
  return {
    analytics: flags.analyticsEnabled ? Boolean(next.analytics) : false,
    advertising: flags.adsEnabled ? Boolean(next.advertising) : false,
    decided: Boolean(next.decided ?? true),
  };
}

/**
 * Determines whether the first-visit optional cookie consent banner should be displayed.
 * - Never displays when BOTH optional analytics and advertising are disabled.
 * - Never displays once the visitor has made a choice, during presentation mode, or while the modal is open.
 * - Defers to a verified Google-certified CMP when advertising is active and first-party analytics is disabled.
 */
export function shouldDisplayConsentBanner(input: ConsentBannerVisibilityInput): boolean {
  if (input.decided || input.presentationMode || input.modalOpen) return false;
  if (!input.analyticsEnabled && !input.adsEnabled) return false;
  const verifiedCmp = Boolean(input.cmpVerified ?? input.hasGoogleCertifiedCmp);
  if (verifiedCmp && !input.analyticsEnabled) return false;
  return true;
}

/**
 * Normalizes any pathname into a strict canonical URL with zero query parameters or hash fragments.
 */
export function getSanitizedCanonicalUrl(
  rawPathname: string,
  baseUrl: string = SITE_CONFIG.url
): { pagePath: string; pageLocation: string } {
  const withoutHash = String(rawPathname || '/').split('#')[0] ?? '/';
  const withoutQuery = withoutHash.split('?')[0] ?? '/';
  const normalizedPath = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
  const cleanPath = normalizedPath.length > 1 ? normalizedPath.replace(/\/+$/, '') : '/';
  const cleanBase = baseUrl.replace(/\/+$/, '');
  return {
    pagePath: cleanPath,
    pageLocation: `${cleanBase}${cleanPath}`,
  };
}

export function loadConsentState(): ConsentState {
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return { analytics: false, advertising: false, decided: false };
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    return {
      analytics: Boolean(parsed.analytics),
      advertising: Boolean(parsed.advertising),
      decided: Boolean(parsed.decided),
    };
  } catch {
    return { analytics: false, advertising: false, decided: false };
  }
}

export function saveConsentState(state: ConsentState) {
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota failures for consent preference
  }
  syncAnalyticsConsent(state);
}

let gtagScriptInjected = false;
let lastTrackedPagePath: string | null = null;
let referralAttributedThisSession = false;

/**
 * Resets internal page-view and script injection state (used in unit tests).
 */
export function __resetAnalyticsTrackerForTests(): void {
  gtagScriptInjected = false;
  lastTrackedPagePath = null;
  referralAttributedThisSession = false;
}

/**
 * Sanitizes document.referrer to origin-only for external referrers.
 * Strips all paths, query strings, and fragments; returns '' for same-origin or invalid URLs.
 */
export function sanitizeExternalReferrer(
  rawReferrer: string,
  ownHost: string = new URL(SITE_CONFIG.url).host
): string {
  if (!rawReferrer) return '';
  try {
    const parsed = new URL(rawReferrer);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    if (parsed.host.toLowerCase() === ownHost.toLowerCase()) return '';
    return `${parsed.origin}/`;
  } catch {
    return '';
  }
}

export type ReferralCategory = 'ai_search' | 'organic_search' | 'social' | 'other' | 'direct';

/**
 * Classifies inbound AI, search, and social referrals using sanitized referrer hostname and utm_source.
 */
export function classifyReferralSource(
  rawReferrer: string,
  rawSearch: string = ''
): { referral_source: string; referral_category: ReferralCategory } {
  let utmSource = '';
  try {
    if (rawSearch) {
      utmSource = (new URLSearchParams(rawSearch).get('utm_source') || '').toLowerCase().trim();
    }
  } catch {
    utmSource = '';
  }

  let refHost = '';
  try {
    if (rawReferrer) {
      refHost = new URL(rawReferrer).hostname.toLowerCase();
    }
  } catch {
    refHost = '';
  }

  const signal = utmSource || refHost;
  if (!signal) return { referral_source: 'direct', referral_category: 'direct' };

  const matchers: Array<[RegExp, string, ReferralCategory]> = [
    [/chatgpt\.com|chat\.openai\.com|^chatgpt$/i, 'chatgpt', 'ai_search'],
    [/gemini\.google\.com|^gemini$/i, 'gemini', 'ai_search'],
    [/copilot\.microsoft\.com|bing\.com\/chat|^copilot$/i, 'copilot', 'ai_search'],
    [/perplexity\.ai|^perplexity$/i, 'perplexity', 'ai_search'],
    [/claude\.ai|^claude$/i, 'claude', 'ai_search'],
    [/grok\.com|x\.ai|^grok$/i, 'grok', 'ai_search'],
    [/(^|\.)google\./i, 'google', 'organic_search'],
    [/(^|\.)bing\.com$/i, 'bing', 'organic_search'],
    [/duckduckgo\.com/i, 'duckduckgo', 'organic_search'],
    [/search\.yahoo\.com|yahoo\.com/i, 'yahoo', 'organic_search'],
    [/search\.brave\.com|brave\.com/i, 'brave', 'organic_search'],
    [/pinterest\./i, 'pinterest', 'social'],
    [/t\.me|telegram\./i, 'telegram', 'social'],
    [/wa\.me|whatsapp\.com/i, 'whatsapp', 'social'],
    [/facebook\.com|fb\.com/i, 'facebook', 'social'],
    [/reddit\.com/i, 'reddit', 'social'],
  ];

  for (const [regex, source, category] of matchers) {
    if (regex.test(signal)) {
      return { referral_source: source, referral_category: category };
    }
  }

  if (refHost && refHost !== new URL(SITE_CONFIG.url).hostname.toLowerCase()) {
    return { referral_source: 'other', referral_category: 'other' };
  }

  return { referral_source: 'direct', referral_category: 'direct' };
}

/**
 * Synchronizes GA4 script loading and Google Consent Mode state with user preferences.
 * Implements Google Basic Consent Mode: gtag.js is only injected when analytics consent is granted.
 */
export function syncAnalyticsConsent(consent: ConsentState): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const { enabled, measurementId } = getAnalyticsConfig();
  if (!enabled || !measurementId) return;

  const w = window as unknown as Record<string, unknown> & {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  };

  // Honor revocation immediately via standard Google Analytics opt-out property
  w[`ga-disable-${measurementId}`] = !consent.analytics;

  if (typeof w.gtag === 'function') {
    w.gtag('consent', 'update', {
      analytics_storage: consent.analytics ? 'granted' : 'denied',
      ad_storage: consent.advertising ? 'granted' : 'denied',
      ad_user_data: consent.advertising ? 'granted' : 'denied',
      ad_personalization: consent.advertising ? 'granted' : 'denied',
    });
  }

  // Google Basic Consent Mode:
  // Only inject gtag.js when analytics consent is explicitly granted
  const existingScript = document.querySelector<HTMLScriptElement>(
    'script[data-rpf-analytics="ga4"], script[src*="googletagmanager.com/gtag/js"]'
  );
  if (consent.analytics && (!gtagScriptInjected || !existingScript)) {
    gtagScriptInjected = true;
    w.dataLayer = w.dataLayer || [];
    function gtag(..._args: unknown[]) {
      // Standard Google Analytics gtag function: MUST pass native arguments object, NOT an Array.
      // gtag.js checks Object.prototype.toString.call(entry) === '[object Arguments]'.
      // Passing a JavaScript Array causes gtag.js to silently skip queued commands.
      // eslint-disable-next-line prefer-rest-params
      (w.dataLayer = w.dataLayer || []).push(arguments);
    }
    w.gtag = gtag;

    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: consent.advertising ? 'granted' : 'denied',
      ad_user_data: consent.advertising ? 'granted' : 'denied',
      ad_personalization: consent.advertising ? 'granted' : 'denied',
    });
    gtag('js', new Date());

    // Disable automatic page_view and advertising personalization
    gtag('config', measurementId, {
      anonymize_ip: true,
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      restricted_data_processing: true,
    });

    if (!existingScript) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
      script.dataset.rpfAnalytics = 'ga4';
      document.head.appendChild(script);
    }

    // Emit one sanitized initial page_view for the current route
    trackPageView(window.location.pathname, document.title);
  }
}

/**
 * Emits a single sanitized canonical page_view event to GA4 (never includes query strings or fragments).
 * Deduplicates consecutive emissions for the same route path.
 */
export function trackPageView(pathname: string, pageTitle?: string): void {
  if (typeof window === 'undefined') return;
  const { enabled } = getAnalyticsConfig();
  if (!enabled) return;

  const consent = loadConsentState();
  if (!consent.analytics) return;

  const { pagePath, pageLocation } = getSanitizedCanonicalUrl(pathname);
  if (lastTrackedPagePath === pagePath) return;

  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  if (typeof w.gtag !== 'function') return;

  lastTrackedPagePath = pagePath;
  const externalReferrer =
    typeof document !== 'undefined' ? sanitizeExternalReferrer(document.referrer || '') : '';
  w.gtag('event', 'page_view', {
    page_location: pageLocation,
    page_path: pagePath,
    page_title: pageTitle || document.title || SITE_CONFIG.name,
    page_referrer: externalReferrer,
  });

  if (!referralAttributedThisSession) {
    referralAttributedThisSession = true;
    const rawRef = typeof document !== 'undefined' ? document.referrer || '' : '';
    const rawSearch = typeof window !== 'undefined' ? window.location.search || '' : '';
    const { referral_source, referral_category } = classifyReferralSource(rawRef, rawSearch);
    if (referral_category !== 'direct') {
      trackEvent('referral_attributed', { referral_source, referral_category });
    }
  }
}

export function bucketEntryCount(count: number): string {
  if (count <= 5) return '1-5';
  if (count <= 20) return '6-20';
  if (count <= 100) return '21-100';
  if (count <= 500) return '101-500';
  return '500+';
}

export function sanitizeAnalyticsParams(
  params: Record<string, string | number | boolean>
): Record<string, string | number | boolean> {
  const safeParams: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(params)) {
    if (ALLOWED_PARAM_KEYS.has(k)) {
      safeParams[k] = typeof v === 'string' ? v.slice(0, 64) : v;
    }
  }
  return safeParams;
}

export function trackEvent(
  event: SafeAnalyticsEvent,
  params: Record<string, string | number | boolean> = {}
) {
  if (typeof window === 'undefined') return;
  const { enabled } = getAnalyticsConfig();
  if (!enabled) return;

  const consent = loadConsentState();
  if (!consent.analytics) return;

  const safeParams = sanitizeAnalyticsParams(params);
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  if (typeof w.gtag === 'function') {
    w.gtag('event', event, safeParams);
  }
}
