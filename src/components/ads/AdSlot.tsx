import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AdPlacementId } from '../../types';
import { useAds } from './AdProvider';

interface AdSlotProps {
  placement: AdPlacementId;
  className?: string;
}

const initializedInsNodes = new WeakSet<HTMLElement>();

/**
 * Safely initializes a specific AdSense `<ins>` DOM element strictly once.
 * Freshly remounted `<ins>` elements (e.g., after presentation mode or consent changes)
 * will initialize cleanly once, while the same DOM node will never double-push.
 */
export function initializeAdSenseElement(
  el: HTMLElement | null,
  pushFn: () => void
): 'initialized' | 'already-initialized' | 'skipped' | 'error' {
  if (!el) return 'skipped';
  if (
    initializedInsNodes.has(el) ||
    el.dataset.rpfAdInitialized === 'true' ||
    el.dataset.adsbygoogleStatus === 'done'
  ) {
    return 'already-initialized';
  }

  try {
    pushFn();
    initializedInsNodes.add(el);
    el.dataset.rpfAdInitialized = 'true';
    return 'initialized';
  } catch {
    return 'error';
  }
}

/**
 * Reusable, zero-CLS advertisement container.
 * - Renders null cleanly in production when ads are disabled, unconfigured, blocked, or lack consent.
 * - Reserves fixed min-height only when an active ad or dev preview is actually rendered.
 * - Tracks initialization per actual `<ins>` DOM node so remounts after fullscreen/presentation mode
 *   initialize properly while never double-pushing the same `<ins>` element.
 * - Collapses gracefully if ad script initialization fails or is blocked by an ad blocker.
 */
export function AdSlot({ placement, className = '' }: AdSlotProps) {
  const { pathname } = useLocation();
  const { config, canRenderSlot, isPreviewPlaceholder, scriptReady, scriptFailed } = useAds();
  const insRef = useRef<HTMLModElement | null>(null);
  const [slotFailed, setSlotFailed] = useState(false);

  const visible = canRenderSlot(placement);
  const slotConfig = config.slots[placement];

  // Reset transient slot failure whenever container hides or route changes
  useEffect(() => {
    setSlotFailed(false);
  }, [visible, pathname]);

  useEffect(() => {
    if (!visible || isPreviewPlaceholder || slotFailed) return;
    if (slotConfig?.sponsor?.enabled) return;
    if (!config.adsensePublisherId || !slotConfig?.adsenseSlotId || !scriptReady || scriptFailed) return;

    const status = initializeAdSenseElement(insRef.current, () => {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
    });

    if (status === 'error') {
      setSlotFailed(true);
    }
  }, [
    visible,
    pathname,
    placement,
    isPreviewPlaceholder,
    scriptReady,
    scriptFailed,
    slotFailed,
    config.adsensePublisherId,
    slotConfig?.adsenseSlotId,
    slotConfig?.sponsor?.enabled,
  ]);

  if (!visible || !slotConfig || slotFailed) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className={`my-8 flex flex-col items-center justify-center ${className}`}
    >
      <span className="text-[11px] font-medium tracking-wide text-slate-400 dark:text-slate-500 mb-1.5">
        {slotConfig.label}
      </span>

      <div
        style={{
          minHeight: `${slotConfig.mobileSize.height || slotConfig.desktopSize.height}px`,
          maxWidth: `${Math.max(slotConfig.desktopSize.width, slotConfig.mobileSize.width)}px`,
        }}
        className="w-full rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex items-center justify-center overflow-hidden"
      >
        {slotConfig.sponsor?.enabled ? (
          <a
            href={slotConfig.sponsor.url}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="w-full px-5 py-3 flex items-center justify-between gap-4 text-left hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
          >
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {slotConfig.sponsor.title}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">
                {slotConfig.sponsor.description}
              </div>
            </div>
            <span className="text-xs font-semibold text-violet-700 dark:text-violet-400 whitespace-nowrap shrink-0">
              {slotConfig.sponsor.ctaText}
            </span>
          </a>
        ) : isPreviewPlaceholder ? (
          <div className="px-4 py-3 text-center text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Advertisement space ({placement})
          </div>
        ) : (
          <ins
            key={`${pathname}-${placement}`}
            ref={insRef}
            className="adsbygoogle block w-full"
            data-ad-client={config.adsensePublisherId}
            data-ad-slot={slotConfig.adsenseSlotId}
            data-ad-format="horizontal"
            data-full-width-responsive="true"
          />
        )}
      </div>
    </aside>
  );
}
