import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Layers, ShieldCheck, Upload, Workflow } from 'lucide-react';
import { SpinWorkspace } from '../components/wheel/SpinWorkspace';
import { SeoHead } from '../components/seo/SeoHead';
import { ToolContentSection } from '../components/seo/ToolContentSection';
import { ToolDiscoveryCard } from '../components/tools/ToolDiscoveryCard';
import { TemplateCard } from '../components/templates/TemplateCard';
import { getToolBySlug, TOOLS } from '../config/tools';
import { WHEEL_TEMPLATES } from '../config/templates';
import { useWheelStore } from '../stores/useWheelStore';
import { useAppStore } from '../stores/useAppStore';
import { trackEvent } from '../lib/analytics/tracker';
import { ToolMeta } from '../types';

const TOOL_CATEGORY_FILTERS: Array<'All' | ToolMeta['category']> = [
  'All',
  'Wheel',
  'Names & Teams',
  'Numbers & Games',
  'Education',
  'Workflows',
];

export function HomePage() {
  const tool = getToolBySlug('spin-the-wheel')!;
  const loadTemplate = useWheelStore((s) => s.loadTemplate);
  const presentationMode = useAppStore((s) => s.presentationMode);
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<'All' | ToolMeta['category']>('All');

  const popularTemplates = WHEEL_TEMPLATES.slice(0, 8);
  const visibleTools =
    selectedCategory === 'All'
      ? TOOLS
      : TOOLS.filter((t) => t.category === selectedCategory);

  const handleLaunchTemplate = (tpl: (typeof WHEEL_TEMPLATES)[number]) => {
    loadTemplate(tpl.name, tpl.entries, tpl.themeId);
    trackEvent('template_loaded', { template_id: tpl.id });
    trackEvent('template_used', { template_id: tpl.id });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <SeoHead
        title={tool.seoTitle}
        description={tool.seoDescription}
        toolSlug={tool.slug}
        faqs={tool.faqs}
        breadcrumbs={[{ name: 'Home', path: '/' }]}
      />

      {/* Immediately functional interactive wheel above the fold */}
      <SpinWorkspace
        toolSlug="spin-the-wheel"
        heading="Spin the Wheel"
        subheading="Free online wheel spinner and random picker with custom weights, themes, and sound effects."
        defaultRevealStyle="wheel"
      />

      {!presentationMode && (
        <>
          {/* Illustrated 14-Tool Discovery Gallery */}
          <section aria-label="RandomPickFlow tool suite" className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 mt-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  Explore all 14 random picker tools
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Every tool delivers fair random results instantly with no sign-up and easy exports.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Filter picker tools by category"
                className="flex flex-wrap items-center gap-1.5"
              >
                {TOOL_CATEGORY_FILTERS.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? 'bg-violet-600 text-white'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-violet-400 dark:hover:border-violet-500'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {visibleTools.map((item) => (
                <ToolDiscoveryCard
                  key={item.id}
                  tool={item}
                  active={item.path === '/'}
                />
              ))}
            </div>
          </section>

          {/* Popular Wheel Templates */}
          <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 mt-14">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  Popular wheel templates
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Load a curated preset into the wheel with one click.
                </p>
              </div>
              <Link
                to="/templates"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 dark:text-violet-400 hover:underline whitespace-nowrap shrink-0"
              >
                <span>Browse all 12 templates</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {popularTemplates.map((tpl) => (
                <TemplateCard
                  key={tpl.id}
                  template={tpl}
                  onLaunch={handleLaunchTemplate}
                  showThemeSwatches
                  ctaLabel="Load into wheel"
                />
              ))}
            </div>
          </section>

          {/* Advanced RandomPickFlow Features */}
          <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 mt-16">
            <div className="max-w-2xl mb-7">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
                Built for fair, fast decisions every day
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                Designed for teachers, creators, teams, and everyday choices where clear and fair results matter.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 space-y-2.5">
                <ShieldCheck className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Fair Random Results
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Every pick is genuinely random and unbiased. When weighted odds are turned on, they are always clearly shown.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 space-y-2.5">
                <Upload className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Smart Import
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Import Excel, CSV, Word, PDF, public Google Sheets, or photos of printed lists in seconds.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 space-y-2.5">
                <Layers className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  6 Reveal Styles
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Switch smoothly between Classic Wheel, Mystery Box, Slot Machine, Card Flip, Name Shuffle, and Spotlight.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 flex flex-col justify-between gap-3">
                <div className="space-y-2.5">
                  <Workflow className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Multi-Step PickFlow
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    Chain steps together: import 100 names, pick 20 finalists, build 4 balanced teams, choose captains, and export.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/pickflow')}
                  className="self-start inline-flex items-center gap-1 text-xs font-semibold text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
                >
                  <span>Try PickFlow Builder</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </section>

          <ToolContentSection tool={tool} />
        </>
      )}
    </>
  );
}
