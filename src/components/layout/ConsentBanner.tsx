import { Link } from 'react-router-dom';
import { useAppStore } from '../../stores/useAppStore';
import { useAds } from '../ads/AdProvider';
import { getAnalyticsConfig, shouldDisplayConsentBanner } from '../../lib/analytics/tracker';

/**
 * Clean, compact first-visit privacy & cookie consent popup.
 * - Exact Title: "Your Privacy Choices"
 * - Exact Message: "We use cookies to improve your experience. You can choose what to allow."
 * - Two equally prominent buttons: "Reject All" and "Accept All"
 * - Accessible Privacy link without cluttering the popup.
 * - Shows strictly when consent is required.
 */
export function ConsentBanner() {
  const { consent, presentationMode, consentModalOpen, updateConsent } = useAppStore();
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

  return (
    <aside
      aria-label="Your Privacy Choices"
      className="fixed bottom-4 inset-x-4 z-40 pointer-events-none flex justify-center"
    >
      <div className="pointer-events-auto w-full max-w-lg rounded-2xl border border-slate-200/95 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Your Privacy Choices
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            We use cookies to improve your experience. You can choose what to allow.{' '}
            <Link
              to="/privacy-policy"
              className="text-violet-600 dark:text-violet-400 underline underline-offset-2 hover:text-violet-700 dark:hover:text-violet-300"
            >
              Privacy
            </Link>
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => updateConsent({ analytics: false, advertising: false })}
            className="flex-1 sm:flex-initial min-h-[38px] px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer whitespace-nowrap text-center"
          >
            Reject All
          </button>
          <button
            type="button"
            onClick={() => updateConsent({ analytics: true, advertising: true })}
            className="flex-1 sm:flex-initial min-h-[38px] px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap text-center shadow-xs"
          >
            Accept All
          </button>
        </div>
      </div>
    </aside>
  );
}
