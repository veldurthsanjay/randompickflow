import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { TemplateCard } from '../components/templates/TemplateCard';
import { WHEEL_TEMPLATES } from '../config/templates';
import { WHEEL_THEMES } from '../config/themes';
import { useWheelStore } from '../stores/useWheelStore';
import { trackEvent } from '../lib/analytics/tracker';
import { useDialogFocusTrap } from '../hooks/useDialogFocusTrap';
import { TemplateItem } from '../types';

const CATEGORIES = ['All', 'Classroom', 'Events', 'Social', 'Work', 'Lifestyle', 'Fitness'] as const;

export function TemplatesPage() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [query, setQuery] = useState('');
  const [preview, setPreview] = useState<TemplateItem | null>(null);
  const previewModalRef = useRef<HTMLDivElement | null>(null);
  const loadTemplate = useWheelStore((s) => s.loadTemplate);
  const navigate = useNavigate();

  useDialogFocusTrap(previewModalRef, Boolean(preview), () => setPreview(null));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WHEEL_TEMPLATES.filter((tpl) => {
      if (category !== 'All' && tpl.category !== category) return false;
      if (!q) return true;
      return (
        tpl.name.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q) ||
        tpl.entries.some((e) => e.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  const handleUseTemplate = (tpl: TemplateItem) => {
    loadTemplate(tpl.name, tpl.entries, tpl.themeId);
    trackEvent('template_loaded', { template_id: tpl.id });
    trackEvent('template_used', { template_id: tpl.id });
    navigate('/');
  };

  return (
    <>
      <SeoHead
        title="Wheel Templates Library: Ready-to-Spin Presets | RandomPickFlow"
        description="Browse ready-made random wheel templates for classrooms, giveaways, dinner decisions, office lucky draws, fitness circuits, and party games. Preview and launch instantly."
        toolSlug="templates"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Templates', path: '/templates' },
        ]}
      />

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Wheel Templates Library
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Preview any ready-made picker wheel template or random choice picker preset and start spinning immediately.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search templates…"
              aria-label="Search templates"
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>
        </div>

        {/* Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter templates by category"
          className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 max-w-full w-fit"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                category === cat
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Illustrated Template Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-12 text-center text-sm text-slate-500 dark:text-slate-400">
            No templates matched "{query}". Try a different keyword or category.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((tpl) => (
              <TemplateCard
                key={tpl.id}
                template={tpl}
                onLaunch={handleUseTemplate}
                onPreview={setPreview}
                showEntryPreview
                showThemeSwatches
                ctaLabel="Use Template"
              />
            ))}
          </div>
        )}
      </section>

      {/* Template Preview Modal */}
      {preview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tpl-preview-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreview(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-4"
        >
          <div
            ref={previewModalRef}
            tabIndex={-1}
            className="w-full max-w-lg max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden outline-none"
          >
            {/* Fixed Modal Header */}
            <div className="shrink-0 flex items-start justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
              <div className="min-w-0">
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {preview.category} · Theme: {WHEEL_THEMES[preview.themeId].name}
                </div>
                <h2
                  id="tpl-preview-title"
                  className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5 leading-snug break-words"
                >
                  {preview.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreview(null)}
                aria-label="Close template preview"
                className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Single Scrollable Content Area */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-5 py-4 space-y-4">
              <div className="w-full max-w-[232px] sm:max-w-[264px] mx-auto aspect-[16/10] rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
                <img
                  src={`/illustrations/templates/${preview.id}.svg`}
                  alt={`${preview.name} wheel template illustration`}
                  width={320}
                  height={200}
                  decoding="async"
                  className="block w-full h-full object-contain object-center"
                />
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {preview.description}
              </p>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                  Included Entries ({preview.entries.length})
                </div>
                <ol className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-sm">
                  {preview.entries.map((entry, idx) => (
                    <li key={idx} className="px-3.5 py-2 flex items-center gap-3">
                      <span className="font-mono text-xs text-slate-400 tabular-nums w-5 shrink-0">
                        {idx + 1}.
                      </span>
                      <span className="text-slate-800 dark:text-slate-200 break-words min-w-0">
                        {entry}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Fixed Modal Footer */}
            <div className="shrink-0 flex items-center justify-end gap-2 px-4 sm:px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleUseTemplate(preview)}
                className="px-5 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Load into Wheel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
