import { useState, useEffect } from 'react';
import { SeoHead } from '../../components/seo/SeoHead';
import { SeasonalToolContentSection } from '../../components/seasonal/SeasonalToolContentSection';
import { SpinWorkspace } from '../../components/wheel/SpinWorkspace';
import { getSeasonalToolByPath } from '../../config/seasonal';
import { NEW_YEAR_RESOLUTIONS } from '../../config/seasonalContent';
import { useWheelStore } from '../../stores/useWheelStore';
import { trackEvent } from '../../lib/analytics/tracker';
import { soundEngine } from '../../lib/sound/audio';
import { copyToClipboard } from '../../lib/export/exporter';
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
  RotateCcw,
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
    soundEngine.unlock();
    soundEngine.playSuccess();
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
    soundEngine.unlock();
    soundEngine.playSuccess();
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
    copyToClipboard(text).then((ok) => {
      if (ok) {
        setCopied(true);
        soundEngine.unlock();
        soundEngine.playSuccess();
        setTimeout(() => setCopied(false), 2000);
      }
    });
  };

  const handleResetResolutions = () => {
    setSelectedCategory('All');
    setLockedGoal(null);
    const initialGoals = NEW_YEAR_RESOLUTIONS.flatMap((c) => c.goals.slice(0, 3));
    loadTemplate('2027 Resolutions Wheel', initialGoals, 'golden-luxury');
    soundEngine.unlock();
    soundEngine.playSuccess();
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

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Minimal Standard Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {tool.name}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Spin through curated goals across fitness, career, financial growth, and daily habits for 2027.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetResolutions}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors self-start sm:self-auto cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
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
                      ? 'border-violet-600 bg-violet-600 text-white'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-violet-400 dark:hover:border-violet-500'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {lockedGoal && (
            <div className="p-3 rounded-xl border border-violet-200 dark:border-violet-900/60 bg-gradient-to-br from-violet-50/50 via-white to-slate-50 dark:from-violet-950/30 dark:via-slate-900 dark:to-slate-950 flex items-center gap-3">
              <div className="text-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-400 block">
                  Locked Resolution
                </span>
                <span className="font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">
                  "{lockedGoal}"
                </span>
              </div>
              <button
                type="button"
                onClick={copyGoalCard}
                className="px-2.5 py-1 rounded-lg bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700 transition-colors shrink-0 shadow-xs cursor-pointer"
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
