import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { useAds } from '../ads/AdProvider';
import { getAnalyticsConfig } from '../../lib/analytics/tracker';
import { useDialogFocusTrap } from '../../hooks/useDialogFocusTrap';

export function ConsentModal() {
  const { consent, consentModalOpen, setConsentModalOpen, updateConsent } = useAppStore();
  const { config: adConfig } = useAds();
  const [analytics, setAnalytics] = useState(consent.analytics);
  const [advertising, setAdvertising] = useState(consent.advertising);
  const dialogRef = useRef<HTMLDivElement>(null);

  const analyticsEnabled = getAnalyticsConfig().enabled;
  const adsEnabled = adConfig.globalEnabled;
  const anyOptionalEnabled = analyticsEnabled || adsEnabled;

  useEffect(() => {
    if (consentModalOpen) {
      setAnalytics(analyticsEnabled ? consent.analytics : false);
      setAdvertising(adsEnabled ? consent.advertising : false);
    }
  }, [consentModalOpen, consent.analytics, consent.advertising, analyticsEnabled, adsEnabled]);

  useDialogFocusTrap(dialogRef, consentModalOpen, () => setConsentModalOpen(false));

  if (!consentModalOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setConsentModalOpen(false);
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-4"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-md max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden focus:outline-none"
      >
        {/* Fixed Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <h2 id="consent-modal-title" className="text-base font-bold text-slate-900 dark:text-slate-50">
            Privacy & Cookie Preferences
          </h2>
          <button
            type="button"
            onClick={() => setConsentModalOpen(false)}
            aria-label="Close privacy preferences"
            className="shrink-0 w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Single Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4 space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Your wheel lists, classroom rosters, and saved workflows stay private in your browser and are never shared with analytics or advertising networks. Turning off optional cookies never limits any RandomPickFlow tool.
          </p>

          {!anyOptionalEnabled && (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/70 dark:bg-emerald-950/30 px-3.5 py-2.5 text-xs text-emerald-800 dark:text-emerald-200 leading-relaxed">
              Optional analytics and third-party ads are currently turned off on this site. Only essential browser storage is used to remember your theme and saved lists.
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3 py-2 border-b border-slate-200 dark:border-slate-800">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">Essential Browser Storage</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Saves your light or dark theme along with your wheels, rosters, and workflows on this device.
                </div>
              </div>
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
                Always On
              </span>
            </div>

            <label
              className={`flex items-start justify-between gap-3 py-2 border-b border-slate-200 dark:border-slate-800 ${
                analyticsEnabled ? 'cursor-pointer' : 'opacity-65 cursor-not-allowed'
              }`}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Anonymous Usage Analytics
                  </span>
                  {!analyticsEnabled && (
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      (Currently off)
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Measures general tool usage without collecting names, entries, or shared links.
                </div>
              </div>
              <input
                type="checkbox"
                disabled={!analyticsEnabled}
                checked={analyticsEnabled && analytics}
                onChange={(e) => setAnalytics(e.target.checked)}
                className="mt-1 shrink-0 accent-violet-600 disabled:cursor-not-allowed"
              />
            </label>

            <label
              className={`flex items-start justify-between gap-3 py-2 ${
                adsEnabled ? 'cursor-pointer' : 'opacity-65 cursor-not-allowed'
              }`}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Advertising Support
                  </span>
                  {!adsEnabled && (
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      (Currently off)
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Allows non-intrusive ads below tool workspaces when advertising is active.
                </div>
              </div>
              <input
                type="checkbox"
                disabled={!adsEnabled}
                checked={adsEnabled && advertising}
                onChange={(e) => setAdvertising(e.target.checked)}
                className="mt-1 shrink-0 accent-violet-600 disabled:cursor-not-allowed"
              />
            </label>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            You can update your choices anytime from the site footer, or read our{' '}
            <Link
              to="/privacy-policy"
              onClick={() => setConsentModalOpen(false)}
              className="text-violet-700 dark:text-violet-400 underline underline-offset-2"
            >
              Privacy Policy
            </Link>
            . In regions with additional privacy consent rules (EEA, UK, and Switzerland), an approved regional consent notice is used when ads are enabled.
          </p>
        </div>

        {/* Fixed Footer */}
        <div className="shrink-0 flex flex-wrap items-center justify-end gap-2 px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
          <button
            type="button"
            onClick={() => updateConsent({ analytics: false, advertising: false })}
            className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            Reject Optional
          </button>
          {anyOptionalEnabled && (
            <button
              type="button"
              onClick={() =>
                updateConsent({
                  analytics: analyticsEnabled,
                  advertising: adsEnabled,
                })
              }
              className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Accept All
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              updateConsent({
                analytics: analyticsEnabled && analytics,
                advertising: adsEnabled && advertising,
              })
            }
            className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold cursor-pointer"
          >
            {anyOptionalEnabled ? 'Save Preferences' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}
