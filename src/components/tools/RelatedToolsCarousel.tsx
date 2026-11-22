import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { TOOLS } from '../../config/tools';
import { ToolMeta } from '../../types';
import { ToolDiscoveryCard } from './ToolDiscoveryCard';

interface RelatedToolsCarouselProps {
  currentSlug: string;
}

/**
 * Returns all 13 other picker tools (excluding the currently active tool),
 * ordered with the current tool's curated relatedSlugs first, followed by
 * the remaining tools in canonical order.
 */
export function getOrderedRelatedTools(currentSlug: string): ToolMeta[] {
  const currentTool = TOOLS.find((t) => t.slug === currentSlug);
  const preferredOrder = currentTool?.relatedSlugs ?? [];
  const preferredSet = new Set(preferredOrder);

  const prioritized = preferredOrder
    .map((slug) => TOOLS.find((t) => t.slug === slug))
    .filter((t): t is ToolMeta => Boolean(t && t.slug !== currentSlug));

  const remaining = TOOLS.filter(
    (t) => t.slug !== currentSlug && !preferredSet.has(t.slug)
  );

  return [...prioritized, ...remaining];
}

export function RelatedToolsCarousel({ currentSlug }: RelatedToolsCarouselProps) {
  const orderedTools = useMemo(() => getOrderedRelatedTools(currentSlug), [currentSlug]);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateScrollEdges = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft < maxScroll - 8);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollLeft = 0;
    updateScrollEdges();

    const onScroll = () => updateScrollEdges();
    el.addEventListener('scroll', onScroll, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateScrollEdges);
      ro.observe(el);
    }

    return () => {
      el.removeEventListener('scroll', onScroll);
      ro?.disconnect();
    };
  }, [currentSlug, updateScrollEdges]);

  const scrollByStep = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const cardStep = Math.max(260, Math.floor(el.clientWidth * 0.78));
    el.scrollBy({ left: direction * cardStep, behavior: 'smooth' });
  };

  const handleTrackKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollByStep(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollByStep(-1);
    }
  };

  if (orderedTools.length === 0) return null;

  return (
    <section aria-labelledby="related-tools-heading" className="space-y-4 overflow-hidden">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2
            id="related-tools-heading"
            className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
          >
            Related tools
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Explore all {orderedTools.length} other free pickers. Swipe or use the arrows to browse.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => scrollByStep(-1)}
            disabled={!canPrev}
            aria-label="Scroll related tools left"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByStep(1)}
            disabled={!canNext}
            aria-label="Scroll related tools right"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Snapping Track with partial next-card preview & zero page overflow */}
      <div className="relative">
        <div
          ref={trackRef}
          tabIndex={0}
          role="region"
          aria-label="Related random picker tools"
          onKeyDown={handleTrackKeyDown}
          className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-2 -mx-1 px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-xl"
        >
          {orderedTools.map((rel) => (
            <div
              key={rel.id}
              className="w-[260px] sm:w-[276px] lg:w-[292px] shrink-0 snap-start flex"
            >
              <div className="w-full">
                <ToolDiscoveryCard tool={rel} compact />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
