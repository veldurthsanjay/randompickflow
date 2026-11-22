import { Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../../stores/useAppStore';
import { useAds } from '../ads/AdProvider';
import { getAnalyticsConfig, shouldDisplayConsentBanner } from '../../lib/analytics/tracker';

/**
 * Non-intrusive first-visit privacy & consent banner.
 * - Strictly hidden when BOTH optional analytics and advertising are disabled.
 * - Only displayed when optional tracking or advertising is actually enabled in the deployment.
 * - Defers to a Google-certified CMP (window.__tcfapi) when applicable to avoid duplicate prompts.
 * - Never blocks access to any free picker tool if the visitor rejects optional tracking.
 */
export function ConsentBanner() {
  const { consent, presentationMode, consentModalOpen, updateConsent, setConsentModalOpen } =
    useAppStore();
  const { config: adConfig, cmpVerified } = useAds();

  const analyticsEnabled = getAnalyticsConfig().enabled;
  const adsEnabled = adConfig.globalEnabled;

  const visible = shouldDisplayConsentBanner({
    analyticsEnabled,
    adsEnabled,
    decided: consent.decided,
    presentationMode,
    modalOpen: consentModalOpen,
    cmpVerified,
  });

  if (!visible) {
    return null;
  }

  const activeServicesSummary =
    analyticsEnabled && adsEnabled
      ? 'optional anonymous product analytics or advertising support'
      : analyticsEnabled
      ? 'optional anonymous product analytics'
      : 'optional advertising support';

  return (
    <div
      role="region"
      aria-label="Privacy and cookie preferences"
      className="fixed bottom-4 inset-x-4 z-40 pointer-events-none flex justify-center"
    >
      <div className="pointer-events-auto w-full max-w-[1040px] rounded-2xl border border-slate-200/95 dark:border-slate-700/90 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-xl px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <Shield
            aria-hidden="true"
            className="w-5 h-5 text-violet-600 dark:text-violet-400 shrink-0 mt-0.5"
          />
          <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <span className="font-semibold text-slate-900 dark:text-slate-50">
              Your lists stay private in your browser.
            </span>{' '}
            RandomPickFlow uses essential local storage for saved wheels and theme settings. Choose whether to allow {activeServicesSummary}. Rejecting optional cookies never limits any free tool.{' '}
            <Link
              to="/privacy-policy"
              className="font-medium text-violet-700 dark:text-violet-400 underline underline-offset-2 hover:text-violet-900 dark:hover:text-violet-300"
            >
              Privacy Policy
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => updateConsent({ analytics: false, advertising: false })}
            className="min-h-[38px] px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            Reject Optional
          </button>
          <button
            type="button"
            onClick={() => setConsentModalOpen(true)}
            className="min-h-[38px] px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
          >
            Customize Preferences
          </button>
          <button
            type="button"
            onClick={() =>
              updateConsent({
                analytics: analyticsEnabled,
                advertising: adsEnabled,
              })
            }
            className="min-h-[38px] px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
