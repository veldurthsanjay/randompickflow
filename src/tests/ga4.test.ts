import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  __resetAnalyticsTrackerForTests,
  classifyReferralSource,
  DEFAULT_GA_MEASUREMENT_ID,
  getAnalyticsConfig,
  getSanitizedCanonicalUrl,
  SafeAnalyticsEvent,
  sanitizeAnalyticsParams,
  sanitizeExternalReferrer,
  saveConsentState,
  syncAnalyticsConsent,
  trackEvent,
  trackPageView,
} from '../lib/analytics/tracker';

class MockStorage {
  private map = new Map<string, string>();
  getItem(k: string) {
    return this.map.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, String(v));
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
  clear() {
    this.map.clear();
  }
}

interface MockScript {
  tagName: string;
  dataset: Record<string, string>;
  src: string;
  async: boolean;
  remove: () => void;
}

let mockHeadScripts: MockScript[] = [];

if (typeof globalThis.localStorage === 'undefined') {
  Object.defineProperty(globalThis, 'localStorage', {
    value: new MockStorage(),
    writable: true,
    configurable: true,
  });
}

if (typeof globalThis.document === 'undefined') {
  const mockDoc = {
    title: 'RandomPickFlow',
    head: {
      appendChild: (el: MockScript) => {
        mockHeadScripts.push(el);
      },
      querySelector: (selector: string) => {
        if (selector.includes('rpf-analytics') || selector.includes('gtag')) {
          return mockHeadScripts.find((s) => s.dataset?.rpfAnalytics === 'ga4') || null;
        }
        return null;
      },
      querySelectorAll: (selector: string) => {
        if (selector.includes('rpf-analytics') || selector.includes('gtag')) {
          return mockHeadScripts.filter((s) => s.dataset?.rpfAnalytics === 'ga4');
        }
        return [];
      },
    },
    createElement: (tag: string): MockScript => {
      const s: MockScript = {
        tagName: tag.toUpperCase(),
        dataset: {},
        src: '',
        async: false,
        remove: () => {
          mockHeadScripts = mockHeadScripts.filter((x) => x !== s);
        },
      };
      return s;
    },
    querySelector: (selector: string) => {
      if (selector.includes('rpf-analytics') || selector.includes('gtag')) {
        return mockHeadScripts.find((s) => s.dataset?.rpfAnalytics === 'ga4') || null;
      }
      return null;
    },
    querySelectorAll: (selector: string) => {
      if (selector.includes('rpf-analytics') || selector.includes('gtag')) {
        return mockHeadScripts.filter((s) => s.dataset?.rpfAnalytics === 'ga4');
      }
      return [];
    },
  };

  Object.defineProperty(globalThis, 'document', {
    value: mockDoc,
    writable: true,
    configurable: true,
  });
}

if (typeof globalThis.window === 'undefined') {
  const mockWin = {
    location: {
      pathname: '/',
      search: '',
      hash: '',
    },
    document: globalThis.document,
    localStorage: globalThis.localStorage,
  };
  Object.defineProperty(globalThis, 'window', {
    value: mockWin,
    writable: true,
    configurable: true,
  });
}

describe('Google Analytics 4 (GA4) Integration & Google Basic Consent Mode', () => {
  beforeEach(() => {
    localStorage.clear();
    mockHeadScripts = [];
    __resetAnalyticsTrackerForTests();
    delete (window as unknown as Record<string, unknown>).dataLayer;
    delete (window as unknown as Record<string, unknown>).gtag;
    delete (window as unknown as Record<string, unknown>)[`ga-disable-${DEFAULT_GA_MEASUREMENT_ID}`];
  });

  afterEach(() => {
    localStorage.clear();
    mockHeadScripts = [];
    __resetAnalyticsTrackerForTests();
    delete (window as unknown as Record<string, unknown>).dataLayer;
    delete (window as unknown as Record<string, unknown>).gtag;
  });

  it('Requirement 2: configures default measurement ID G-WPN3141XBC and supports environment variables', () => {
    const defaultConfig = getAnalyticsConfig({});
    expect(defaultConfig.enabled).toBe(true);
    expect(defaultConfig.measurementId).toBe('G-WPN3141XBC');

    const customConfig = getAnalyticsConfig({
      VITE_ANALYTICS_ENABLED: 'true',
      VITE_GA_MEASUREMENT_ID: 'G-CUSTOM1234',
    });
    expect(customConfig.enabled).toBe(true);
    expect(customConfig.measurementId).toBe('G-CUSTOM1234');

    const disabledConfig = getAnalyticsConfig({
      VITE_ANALYTICS_ENABLED: 'false',
      VITE_GA_MEASUREMENT_ID: 'G-WPN3141XBC',
    });
    expect(disabledConfig.enabled).toBe(false);

    const invalidConfig = getAnalyticsConfig({
      VITE_ANALYTICS_ENABLED: 'true',
      VITE_GA_MEASUREMENT_ID: 'invalid-id-123',
    });
    expect(invalidConfig.enabled).toBe(false);
  });

  it('Requirement 8: Google Basic Consent Mode does not load gtag.js until analytics consent is granted', () => {
    syncAnalyticsConsent({ analytics: false, advertising: false, decided: true });
    expect(document.querySelector('script[data-rpf-analytics="ga4"]')).toBeNull();

    syncAnalyticsConsent({ analytics: true, advertising: false, decided: true });
    const script = document.querySelector('script[data-rpf-analytics="ga4"]') as MockScript | null;
    expect(script).not.toBeNull();
    expect(script?.src).toContain('https://www.googletagmanager.com/gtag/js?id=G-WPN3141XBC');

    const w = window as unknown as { dataLayer: unknown[][]; gtag: (...args: unknown[]) => void };
    expect(w.dataLayer).toBeDefined();
    expect(typeof w.gtag).toBe('function');
  });

  it('Requirement 8: respects rejection and subsequent consent withdrawal', () => {
    syncAnalyticsConsent({ analytics: true, advertising: false, decided: true });
    expect((window as unknown as Record<string, unknown>)[`ga-disable-${DEFAULT_GA_MEASUREMENT_ID}`]).toBe(false);

    const gtagCalls: unknown[][] = [];
    const w = window as unknown as { gtag: (...args: unknown[]) => void };
    const origGtag = w.gtag;
    w.gtag = (...args: unknown[]) => {
      gtagCalls.push(args);
      origGtag(...args);
    };

    syncAnalyticsConsent({ analytics: false, advertising: false, decided: true });
    expect((window as unknown as Record<string, unknown>)[`ga-disable-${DEFAULT_GA_MEASUREMENT_ID}`]).toBe(true);

    const consentUpdate = gtagCalls.find((call) => call[0] === 'consent' && call[1] === 'update');
    expect(consentUpdate).toBeDefined();
    expect(consentUpdate?.[2]).toMatchObject({
      analytics_storage: 'denied',
      ad_storage: 'denied',
    });

    saveConsentState({ analytics: false, advertising: false, decided: true });
    gtagCalls.length = 0;
    trackEvent('wheel_spin', { tool: 'spin-the-wheel' });
    expect(gtagCalls.length).toBe(0);
  });

  it('Requirement 9: disables advertising personalization and advertising-related tracking', () => {
    syncAnalyticsConsent({ analytics: true, advertising: false, decided: true });
    const w = window as unknown as { dataLayer: unknown[][] };

    const configCall = w.dataLayer.find((call) => call[0] === 'config');
    expect(configCall).toBeDefined();
    expect(configCall?.[2]).toMatchObject({
      anonymize_ip: true,
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      restricted_data_processing: true,
    });

    const defaultConsent = w.dataLayer.find((call) => call[0] === 'consent' && call[1] === 'default');
    expect(defaultConsent).toBeDefined();
    expect(defaultConsent?.[2]).toMatchObject({
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
  });

  it('Requirement 7: removes sensitive URL parameters and hashes from page_location', () => {
    const sanitized = getSanitizedCanonicalUrl(
      '/random-name-picker?wheel=SECRET_TOKEN&participant=John#wheel=HASH_TOKEN',
      'https://randompickflow.online'
    );
    expect(sanitized.pagePath).toBe('/random-name-picker');
    expect(sanitized.pageLocation).toBe('https://randompickflow.online/random-name-picker');
    expect(sanitized.pageLocation).not.toContain('SECRET_TOKEN');
    expect(sanitized.pageLocation).not.toContain('John');
    expect(sanitized.pageLocation).not.toContain('HASH_TOKEN');
  });

  it('Requirement 6 & 7: allows only non-sensitive event parameters and strips private fields', () => {
    const raw = {
      tool: 'spin-the-wheel',
      reveal_style: 'wheel',
      entry_count: 24,
      entry_count_bucket: '21-100',
      export_format: 'csv',
      weighted: true,
      participant_name: 'Alice Johnson',
      student_roster: 'Student A, Student B',
      wheel_entries: 'Prize 1, Prize 2',
      uploaded_file: 'roster.xlsx',
      winner_name: 'Winner X',
    };

    const sanitized = sanitizeAnalyticsParams(raw);
    expect(sanitized).toEqual({
      tool: 'spin-the-wheel',
      reveal_style: 'wheel',
      entry_count: 24,
      entry_count_bucket: '21-100',
      export_format: 'csv',
      weighted: true,
    });
    expect((sanitized as Record<string, unknown>).participant_name).toBeUndefined();
    expect((sanitized as Record<string, unknown>).student_roster).toBeUndefined();
    expect((sanitized as Record<string, unknown>).wheel_entries).toBeUndefined();
    expect((sanitized as Record<string, unknown>).uploaded_file).toBeUndefined();
    expect((sanitized as Record<string, unknown>).winner_name).toBeUndefined();
  });

  it('Requirement 4 & 11: tracks page views exactly once per navigation and prevents duplicates under React StrictMode', () => {
    saveConsentState({ analytics: true, advertising: false, decided: true });

    const pageViewEvents: unknown[][] = [];
    const w = window as unknown as { gtag: (...args: unknown[]) => void };
    w.gtag = (...args: unknown[]) => {
      if (args[0] === 'event' && args[1] === 'page_view') {
        pageViewEvents.push(args);
      }
    };

    trackPageView('/random-name-picker', 'Random Name Picker | RandomPickFlow');
    expect(pageViewEvents.length).toBe(1);
    expect(pageViewEvents[0][2]).toMatchObject({
      page_path: '/random-name-picker',
      page_location: 'https://randompickflow.online/random-name-picker',
    });

    trackPageView('/random-name-picker', 'Random Name Picker | RandomPickFlow');
    expect(pageViewEvents.length).toBe(1);

    trackPageView('/team-generator', 'Random Team Generator | RandomPickFlow');
    expect(pageViewEvents.length).toBe(2);
    expect(pageViewEvents[1][2]).toMatchObject({
      page_path: '/team-generator',
    });
  });

  it('Requirement 11: prevents duplicate script tag insertion on repeated sync calls', () => {
    syncAnalyticsConsent({ analytics: true, advertising: false, decided: true });
    syncAnalyticsConsent({ analytics: true, advertising: false, decided: true });
    syncAnalyticsConsent({ analytics: true, advertising: true, decided: true });

    const scripts = document.querySelectorAll('script[data-rpf-analytics="ga4"]');
    expect(scripts.length).toBe(1);
  });

  it('Requirement 5: supports and delivers all 13 required custom events', () => {
    saveConsentState({ analytics: true, advertising: false, decided: true });

    const eventsFired: Array<{ event: string; params: unknown }> = [];
    const w = window as unknown as { gtag: (...args: unknown[]) => void };
    w.gtag = (...args: unknown[]) => {
      if (args[0] === 'event') {
        eventsFired.push({ event: args[1] as string, params: args[2] });
      }
    };

    const requiredEvents: SafeAnalyticsEvent[] = [
      'wheel_spin',
      'name_pick',
      'team_generated',
      'number_generated',
      'dice_roll',
      'coin_flip',
      'giveaway_draw',
      'template_loaded',
      'tool_used',
      'wheel_saved',
      'result_exported',
      'presentation_started',
      'pickflow_completed',
    ];

    for (const evt of requiredEvents) {
      trackEvent(evt, {
        tool: 'test-tool',
        reveal_style: 'wheel',
        entry_count: 10,
        export_format: 'csv',
      });
    }

    const eventNames = eventsFired.map((e) => e.event);
    for (const required of requiredEvents) {
      expect(eventNames).toContain(required);
    }
    expect(eventsFired.length).toBe(13);
  });

  it('sanitizes external referrers and classifies AI, search, and social referrals without leaking query strings', () => {
    expect(sanitizeExternalReferrer('https://chatgpt.com/c/secret-id?foo=bar')).toBe('https://chatgpt.com/');
    expect(sanitizeExternalReferrer('https://randompickflow.online/?wheel=secret')).toBe('');
    expect(sanitizeExternalReferrer('javascript:alert(1)')).toBe('');

    expect(classifyReferralSource('https://chatgpt.com/')).toEqual({
      referral_source: 'chatgpt',
      referral_category: 'ai_search',
    });
    expect(classifyReferralSource('', '?utm_source=chatgpt.com')).toEqual({
      referral_source: 'chatgpt',
      referral_category: 'ai_search',
    });
    expect(classifyReferralSource('https://www.perplexity.ai/search/123')).toEqual({
      referral_source: 'perplexity',
      referral_category: 'ai_search',
    });
    expect(classifyReferralSource('https://gemini.google.com/app')).toEqual({
      referral_source: 'gemini',
      referral_category: 'ai_search',
    });
    expect(classifyReferralSource('https://copilot.microsoft.com/')).toEqual({
      referral_source: 'copilot',
      referral_category: 'ai_search',
    });
    expect(classifyReferralSource('https://claude.ai/chat/abc')).toEqual({
      referral_source: 'claude',
      referral_category: 'ai_search',
    });
    expect(classifyReferralSource('https://grok.com/')).toEqual({
      referral_source: 'grok',
      referral_category: 'ai_search',
    });
    expect(classifyReferralSource('https://www.google.com/search?q=spin+the+wheel')).toEqual({
      referral_source: 'google',
      referral_category: 'organic_search',
    });
    expect(classifyReferralSource('https://www.bing.com/')).toEqual({
      referral_source: 'bing',
      referral_category: 'organic_search',
    });
    expect(classifyReferralSource('https://duckduckgo.com/')).toEqual({
      referral_source: 'duckduckgo',
      referral_category: 'organic_search',
    });
    expect(classifyReferralSource('https://www.reddit.com/r/teachers')).toEqual({
      referral_source: 'reddit',
      referral_category: 'social',
    });
    expect(classifyReferralSource('')).toEqual({
      referral_source: 'direct',
      referral_category: 'direct',
    });
  });
});
