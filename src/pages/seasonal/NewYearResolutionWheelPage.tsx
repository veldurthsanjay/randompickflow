import { useState, useEffect } from 'react';
import { SeoHead } from '../../components/seo/SeoHead';
import { SeasonalToolContentSection } from '../../components/seasonal/SeasonalToolContentSection';
import { SpinWorkspace } from '../../components/wheel/SpinWorkspace';
import { getSeasonalToolByPath } from '../../config/seasonal';
import { NEW_YEAR_RESOLUTIONS } from '../../config/seasonalContent';
import { useWheelStore } from '../../stores/useWheelStore';
import { trackEvent } from '../../lib/analytics/tracker';
import {
  Sparkles,
  Target,
  Check,
  Copy,
  Shuffle,
  Compass,
  Heart,
  TrendingUp,
  Brain,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export function NewYearResolutionWheelPage() {
  const tool = getSeasonalToolByPath('/new-year-resolution-wheel')!;
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [lockedGoal, setLockedGoal] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const loadTemplate = useWheelStore((s) => s.loadTemplate);

  const loadResolutions = (category: string) => {
    setSelectedCategory(category);
    let goals: string[] = [];
    if (category === 'All') {
      goals = NEW_YEAR_RESOLUTIONS.flatMap((c) => c.goals.slice(0, 3));
    } else {
      const found = NEW_YEAR_RESOLUTIONS.find((c) => c.category === category);
      goals = found ? found.goals : NEW_YEAR_RESOLUTIONS[0].goals;
    }

    loadTemplate(`2027 Goals: ${category}`, goals, 'golden-luxury');
    trackEvent('resolution_wheel_spin', {
      template_category: category,
      tool_type: 'resolution_wheel',
    });
  };

  // Initial load
  useEffect(() => {
    const initialGoals = NEW_YEAR_RESOLUTIONS.flatMap((c) => c.goals.slice(0, 3));
    loadTemplate('2027 Resolutions Wheel', initialGoals, 'golden-luxury');
  }, [loadTemplate]);

  const handleLockGoal = (goal: string) => {
    setLockedGoal(goal);
    confetti({
      particleCount: 40,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#F59E0B', '#8B5CF6', '#10B981'],
    });
  };

  const copyGoalCard = () => {
    if (!lockedGoal) return;
    const text = `🎯 My Official 2027 New Year Resolution:\n"${lockedGoal}"\n\nChosen on RandomPickFlow: https://randompickflow.online/new-year-resolution-wheel`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <SeoHead
        title={tool.seoTitle}
        description={tool.seoDescription}
        faqs={tool.faqs}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Seasonal Tools', path: '/seasonal-tools' },
          { name: 'Happy New Year 2027', path: '/happy-new-year-2027' },
          { name: 'New Year Resolution Wheel 2027', path: tool.path },
        ]}
      />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8">
        {/* Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-amber-500 via-violet-600 to-indigo-900 text-white p-6 sm:p-8 shadow-lg mb-8 relative overflow-hidden">
          <div className="max-w-3xl relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Happy New Year 2027 Seasonal Tool
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              New Year Resolution Wheel 2027
            </h1>
            <p className="mt-2 text-white/90 text-sm sm:text-base leading-relaxed">
              Break resolution paralysis! Spin through curated goals across fitness, career, financial growth, and daily habits. Edit entries or lock in your 2027 ambition.
            </p>
          </div>
        </div>

        {/* Goal Category Fast Switcher */}
        <div className="mb-6 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Load Curated 2027 Goal Presets:
            </h2>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {['All', ...NEW_YEAR_RESOLUTIONS.map((r) => r.category)].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => loadResolutions(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 font-bold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {lockedGoal && (
            <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/30 flex items-center gap-3">
              <div className="text-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                  Locked Resolution
                </span>
                <span className="font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">
                  "{lockedGoal}"
                </span>
              </div>
              <button
                type="button"
                onClick={copyGoalCard}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors shrink-0"
              >
                {copied ? 'Copied' : 'Share'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Embedded Spin Workspace */}
      <SpinWorkspace
        toolSlug="new-year-resolution-wheel"
        heading="2027 Resolution Wheel"
        subheading="Spin to randomly pick an achievable, transformative goal for 2027. You can edit or add custom entries anytime."
        defaultRevealStyle="wheel"
      />

      <SeasonalToolContentSection tool={tool} />
    </>
  );
}
