import { useState, useMemo } from 'react';
import { SeoHead } from '../../components/seo/SeoHead';
import { SeasonalToolContentSection } from '../../components/seasonal/SeasonalToolContentSection';
import { getSeasonalToolByPath } from '../../config/seasonal';
import { CHRISTMAS_GIFTS, GiftIdea } from '../../config/seasonalContent';
import { useWheelStore } from '../../stores/useWheelStore';
import { trackEvent } from '../../lib/analytics/tracker';
import {
  Gift,
  DollarSign,
  Users,
  Sparkles,
  Shuffle,
  Copy,
  Check,
  Filter,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import confetti from 'canvas-confetti';

const BUDGET_FILTERS = [
  { key: 'all', label: 'All Budgets' },
  { key: '<$15', label: 'Under $15' },
  { key: '$15-$30', label: '$15 – $30' },
  { key: '$30-$75', label: '$30 – $75' },
  { key: '$75+', label: '$75 and above' },
];

const RECIPIENT_FILTERS = [
  'All',
  'Secret Santa',
  'Co-worker',
  'Mom',
  'Dad',
  'Friend',
  'Partner',
  'Kids',
];

export function ChristmasGiftPickerPage() {
  const tool = getSeasonalToolByPath('/christmas-gift-picker')!;
  const [selectedBudget, setSelectedBudget] = useState('all');
  const [selectedRecipient, setSelectedRecipient] = useState('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [randomPick, setRandomPick] = useState<GiftIdea | null>(null);

  const loadTemplate = useWheelStore((s) => s.loadTemplate);

  const filteredGifts = useMemo(() => {
    return CHRISTMAS_GIFTS.filter((g) => {
      const matchBudget = selectedBudget === 'all' || g.priceRange === selectedBudget;
      const matchRecipient =
        selectedRecipient === 'All' || g.recipients.includes(selectedRecipient);
      return matchBudget && matchRecipient;
    });
  }, [selectedBudget, selectedRecipient]);

  const handlePickRandom = () => {
    if (filteredGifts.length === 0) return;
    const item = filteredGifts[Math.floor(Math.random() * filteredGifts.length)];
    setRandomPick(item);
    confetti({
      particleCount: 30,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#DC2626', '#16A34A', '#F59E0B'],
    });
    trackEvent('christmas_tool_open', {
      tool_type: 'gift_picker',
      budget_tier: selectedBudget,
    });
  };

  const handleLoadWheel = () => {
    const entries = filteredGifts.map((g) => g.title);
    if (entries.length === 0) return;
    loadTemplate('Christmas Gift Ideas', entries, 'celebration');
    window.location.href = '/';
  };

  const handleCopy = (gift: GiftIdea) => {
    const text = `🎁 Gift Idea: ${gift.title} (${gift.priceRange})\n${gift.description}`;
    navigator.clipboard.writeText(text);
    setCopiedId(gift.id);
    setTimeout(() => setCopiedId(null), 2000);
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
          { name: 'Christmas 2026', path: '/christmas-2026' },
          { name: 'Christmas Gift Picker', path: tool.path },
        ]}
      />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8">
        {/* Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-emerald-700 text-white p-6 sm:p-8 shadow-lg mb-8 relative overflow-hidden">
          <div className="max-w-3xl relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-semibold mb-3">
              <Gift className="w-3.5 h-3.5" />
              Christmas 2026 Seasonal Tool
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Christmas Gift Picker
            </h1>
            <p className="mt-2 text-white/90 text-sm sm:text-base leading-relaxed">
              Find thoughtful, crowd-pleasing gift ideas for Secret Santa, family, co-workers, and friends. Filter by budget or spin the Christmas gift wheel!
            </p>
          </div>
        </div>

        {/* Filter and Generator Section */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm mb-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-red-600" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Filter Holiday Gift Ideas
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePickRandom}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-sm transition-all cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Pick Random Gift Idea</span>
              </button>

              <button
                type="button"
                onClick={handleLoadWheel}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Spin on Wheel</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Budget filter */}
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                Budget Tier
              </label>
              <div className="flex flex-wrap gap-1.5">
                {BUDGET_FILTERS.map((b) => (
                  <button
                    key={b.key}
                    type="button"
                    onClick={() => setSelectedBudget(b.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      selectedBudget === b.key
                        ? 'border-red-600 bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Recipient filter */}
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                Recipient
              </label>
              <div className="flex flex-wrap gap-1.5">
                {RECIPIENT_FILTERS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSelectedRecipient(r)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      selectedRecipient === r
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Random Pick Spotlight */}
          {randomPick && (
            <div className="mt-4 p-4 rounded-xl border-2 border-emerald-500/40 bg-emerald-50/50 dark:bg-emerald-950/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Featured Pick
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <span>{randomPick.title}</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200">
                    {randomPick.priceRange}
                  </span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {randomPick.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(randomPick)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors shrink-0"
              >
                {copiedId === randomPick.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === randomPick.id ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Gift Cards Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Curated Gift Suggestions ({filteredGifts.length})
            </h3>
            <span className="text-xs text-slate-500">Unbiased, non-sponsored recommendations</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredGifts.map((gift) => (
              <div
                key={gift.id}
                className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-red-400 transition-all flex flex-col justify-between shadow-sm space-y-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {gift.title}
                    </h4>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 shrink-0">
                      {gift.priceRange}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    {gift.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400 truncate max-w-[150px]">
                    {gift.recipients.join(', ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(gift)}
                    className="inline-flex items-center gap-1 font-semibold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                  >
                    {copiedId === gift.id ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <SeasonalToolContentSection tool={tool} />
    </>
  );
}
