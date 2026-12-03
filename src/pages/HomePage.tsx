import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers, ShieldCheck, Sparkles, Upload, Workflow } from 'lucide-react';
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
import { InstallAppModal } from '../components/pwa/InstallAppModal';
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
  const {
    presentationMode,
    recentTools,
    favoriteTools,
    deferredInstallPrompt,
    isAppInstalled,
    clearLocalPreferences,
  } = useAppStore();
  const [selectedCategory, setSelectedCategory] = useState<'All' | ToolMeta['category']>('All');
  const [installGuideOpen, setInstallGuideOpen] = useState(false);

  const quickTools = Array.from(new Set([...favoriteTools, ...recentTools]))
    .map((p) => TOOLS.find((t) => t.path === p))
    .filter((t): t is ToolMeta => Boolean(t))
    .slice(0, 5);

  const handleInstallApp = async () => {
    const promptEvt = deferredInstallPrompt as { prompt?: () => Promise<void> } | null;
    if (promptEvt && typeof promptEvt.prompt === 'function') {
      await promptEvt.prompt();
      return;
    }
    setInstallGuideOpen(true);
  };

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
          {/* Compact Returning Visitor Quick Access & Seasonal Discovery Strip */}
          <section
            aria-label="Quick access and seasonal tools"
            className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 mt-6 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-violet-700 dark:text-violet-400">Holiday 2026–2027:</span>
              <Link
                to="/christmas-2026"
                onClick={() => trackEvent('seasonal_conversion', { event_category: 'christmas-2026' })}
                className="px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 font-medium hover:bg-emerald-100/80"
              >
                Christmas 2026 Tools
              </Link>
              <Link
                to="/happy-new-year-2027"
                onClick={() => trackEvent('seasonal_conversion', { event_category: 'happy-new-year-2027' })}
                className="px-2.5 py-1 rounded-full border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 font-medium hover:bg-amber-100/80"
              >
                Happy New Year 2027
              </Link>
              {quickTools.map((qt) => (
                <Link
                  key={qt.id}
                  to={qt.path}
                  className="px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-medium hover:border-violet-400"
                >
                  {qt.shortName}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs">
              {!isAppInstalled && (
                <button
                  type="button"
                  onClick={() => void handleInstallApp()}
                  className="px-3 py-1 rounded-full bg-violet-600 hover:bg-violet-700 text-white font-semibold cursor-pointer"
                >
                  Install RandomPickFlow
                </button>
              )}
              {(recentTools.length > 0 || favoriteTools.length > 0) && (
                <button
                  type="button"
                  onClick={clearLocalPreferences}
                  className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline underline-offset-2 cursor-pointer"
                >
                  Clear preferences
                </button>
              )}
            </div>
          </section>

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

          {/* Wheel of Names & Comparison Section */}
          <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 mt-14">
            <div className="rounded-2xl border border-violet-200 dark:border-violet-900/60 bg-gradient-to-r from-violet-50/70 via-white to-purple-50/60 dark:from-violet-950/30 dark:via-slate-900 dark:to-purple-950/20 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-100 dark:bg-violet-950/80 text-violet-700 dark:text-violet-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Wheel of Names Alternative</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  Looking for a modern, private Wheel of Names?
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  RandomPickFlow includes all classic Wheel of Names capabilities—plus 6 distinct reveal animations, multi-format file import (PDF, Excel, Word), balanced team generation, and zero required logins.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/wheel-of-names-alternative"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm cursor-pointer"
                >
                  <span>Compare Features & Migration</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/random-name-picker"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>Random Name Picker</span>
                </Link>
              </div>
            </div>
          </section>

          {/* Seasonal Tools Spotlight: Christmas 2026 & Happy New Year 2027 */}
          <section
            aria-label="Seasonal Tools Suite"
            className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 mt-12"
          >
            <div className="rounded-2xl border border-violet-200 dark:border-violet-900/60 bg-gradient-to-r from-violet-50/70 via-white to-purple-50/60 dark:from-violet-950/30 dark:via-slate-900 dark:to-purple-950/20 p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-sm">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-100 dark:bg-violet-950/80 text-violet-700 dark:text-violet-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Seasonal Tools</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  Celebrate the Holidays: Christmas 2026 &amp; Happy New Year 2027
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Plan holiday gift exchanges with our Secret Santa Generator, create custom photo greeting cards, explore multilingual New Year wishes, spin the 2027 Resolution Wheel, and watch live countdown clocks.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/seasonal-tools"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs sm:text-sm font-semibold transition-all shadow-sm cursor-pointer"
                >
                  <span>Explore Seasonal Tools</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/secret-santa-generator"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>Secret Santa</span>
                </Link>
                <Link
                  to="/happy-new-year-2027"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>New Year 2027</span>
                </Link>
              </div>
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
                <Link
                  to="/pickflow"
                  className="self-start inline-flex items-center gap-1 text-xs font-semibold text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
                >
                  <span>Try PickFlow Builder</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </section>

          <ToolContentSection tool={tool} />
        </>
      )}

      <InstallAppModal open={installGuideOpen} onClose={() => setInstallGuideOpen(false)} />
    </>
  );
}
