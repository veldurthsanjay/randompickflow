import { Link } from 'react-router-dom';
import { Gift } from 'lucide-react';
import { SpinWorkspace } from '../components/wheel/SpinWorkspace';
import { SeoHead } from '../components/seo/SeoHead';
import { ToolContentSection } from '../components/seo/ToolContentSection';
import { getToolBySlug } from '../config/tools';
import { useWheelStore } from '../stores/useWheelStore';
import { useAppStore } from '../stores/useAppStore';

const QUICK_NAME_LISTS = [
  {
    label: 'Standup Team (8)',
    names: ['Aiden', 'Becca', 'Carlos', 'Devika', 'Elena', 'Farid', 'Grace', 'Henry'],
  },
  {
    label: 'Workshop Group (12)',
    names: ['Maya', 'Noah', 'Chloe', 'Lucas', 'Priya', 'Ethan', 'Zara', 'Mateo', 'Nora', 'Owen', 'Sana', 'Leo'],
  },
  {
    label: 'Raffle Sample (20)',
    names: Array.from({ length: 20 }, (_, i) => `Participant #${String(i + 1).padStart(2, '0')}`),
  },
];

export function RandomNamePickerPage() {
  const tool = getToolBySlug('random-name-picker')!;
  const { loadTemplate, setWinnerCount, setAutoRemoveWinner, winnerCount, autoRemoveWinner } =
    useWheelStore();
  const presentationMode = useAppStore((s) => s.presentationMode);

  return (
    <>
      <SeoHead
        title={tool.seoTitle}
        description={tool.seoDescription}
        toolSlug={tool.slug}
        faqs={tool.faqs}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: tool.name, path: tool.path },
        ]}
      />

      {!presentationMode && (
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-slate-500 dark:text-slate-400">Quick sample lists:</span>
            {QUICK_NAME_LISTS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => loadTemplate(preset.label, preset.names, 'classic')}
                className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-violet-400 transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 dark:text-slate-300">
            <label className="inline-flex items-center gap-1.5">
              <span>Pick count:</span>
              <input
                type="number"
                min={1}
                max={25}
                value={winnerCount}
                onChange={(e) => setWinnerCount(Number(e.target.value))}
                className="w-14 h-7 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 font-mono tabular-nums"
              />
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={autoRemoveWinner}
                onChange={(e) => setAutoRemoveWinner(e.target.checked)}
                className="accent-violet-600"
              />
              <span>No-repeat (remove picked)</span>
            </label>
          </div>
        </div>
      )}

      <SpinWorkspace
        toolSlug="random-name-picker"
        heading="Random Name Picker"
        subheading="Pick a random name or draw multiple winners fairly using Name Shuffle, Spotlight, or a custom name picker wheel."
        defaultRevealStyle="name-shuffle"
      />

      {!presentationMode && (
        <section aria-label="Holiday seasonal recommendation" className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 mt-10">
          <div className="rounded-xl border border-violet-200 dark:border-violet-900/60 bg-gradient-to-r from-violet-50/70 via-white to-purple-50/60 dark:from-violet-950/30 dark:via-slate-900 dark:to-transparent p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm shadow-xs">
            <div className="flex items-center gap-2.5 text-slate-800 dark:text-slate-200">
              <Gift className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
              <span>
                <strong>Planning a holiday gift exchange?</strong> Draw names fairly with our free Secret Santa Generator with custom exclusion rules.
              </span>
            </div>
            <Link
              to="/secret-santa-generator"
              className="inline-flex items-center gap-1 font-semibold text-violet-700 dark:text-violet-400 hover:underline shrink-0"
            >
              <span>Try Secret Santa Generator &rarr;</span>
            </Link>
          </div>
        </section>
      )}

      <ToolContentSection tool={tool} />
    </>
  );
}
