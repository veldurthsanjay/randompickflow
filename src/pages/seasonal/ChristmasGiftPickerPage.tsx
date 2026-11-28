import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { SeoHead } from '../../components/seo/SeoHead';
import { SeasonalToolContentSection } from '../../components/seasonal/SeasonalToolContentSection';
import { getSeasonalToolByPath } from '../../config/seasonal';
import { CHRISTMAS_GIFTS, GiftIdea } from '../../config/seasonalContent';
import { useWheelStore } from '../../stores/useWheelStore';
import { trackEvent } from '../../lib/analytics/tracker';
import { soundEngine } from '../../lib/sound/audio';
import { copyToClipboard } from '../../lib/export/exporter';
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
  'Boss',
  'Mom',
  'Dad',
  'Friend',
  'Partner',
  'Kids',
  'Grandparents',
  'Teacher',
  'Teens',
];

export function ChristmasGiftPickerPage() {
  const tool = getSeasonalToolByPath('/christmas-gift-picker')!;
  const navigate = useNavigate();
  const [currency, setCurrency] = useState<'USD' | 'INR' | 'GBP'>('USD');
  const [selectedBudget, setSelectedBudget] = useState('all');
  const [selectedRecipient, setSelectedRecipient] = useState('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [randomPick, setRandomPick] = useState<GiftIdea | null>(null);

  const formatPrice = (range: string) => {
    if (currency === 'INR') {
      if (range === '<$15') return 'Under ₹1,200';
      if (range === '$15-$30') return '₹1,200 – ₹2,500';
      if (range === '$30-$75') return '₹2,500 – ₹6,000';
      return '₹6,000+';
    }
    if (currency === 'GBP') {
      if (range === '<$15') return 'Under £12';
      if (range === '$15-$30') return '£12 – £25';
      if (range === '$30-$75') return '£25 – £60';
      return '£60+';
    }
    return range;
  };

  const budgetFilters = [
    { key: 'all', label: 'All Budgets' },
    { key: '<$15', label: formatPrice('<$15') },
    { key: '$15-$30', label: formatPrice('$15-$30') },
    { key: '$30-$75', label: formatPrice('$30-$75') },
    { key: '$75+', label: formatPrice('$75+') },
  ];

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
    soundEngine.unlock();
    soundEngine.playSuccess();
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
    soundEngine.unlock();
    soundEngine.playSuccess();
    navigate('/');
  };

  const handleCopy = (gift: GiftIdea) => {
    const text = `🎁 Gift Idea: ${gift.title} (${formatPrice(gift.priceRange)})\n${gift.description}`;
    copyToClipboard(text).then((ok) => {
      if (ok) {
        setCopiedId(gift.id);
        soundEngine.unlock();
        soundEngine.playSuccess();
        setTimeout(() => setCopiedId(null), 2000);
      }
    });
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

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Minimal Standard Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {tool.name}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Find holiday gift ideas for Secret Santa, family, co-workers, and friends. Filter by budget or spin the gift wheel.
            </p>
          </div>
        </div>

        {/* Filter and Generator Section */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm mb-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Filter Holiday Gift Ideas
                </h2>
              </div>
              <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setCurrency('USD')}
                  className={`px-2 py-1 rounded-md transition-all cursor-pointer ${
                    currency === 'USD'
                      ? 'bg-violet-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  USD ($)
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency('INR')}
                  className={`px-2 py-1 rounded-md transition-all cursor-pointer ${
                    currency === 'INR'
                      ? 'bg-violet-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  INR (₹)
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency('GBP')}
                  className={`px-2 py-1 rounded-md transition-all cursor-pointer ${
                    currency === 'GBP'
                      ? 'bg-violet-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  GBP (£)
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePickRandom}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 shadow-sm transition-all cursor-pointer"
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
                {budgetFilters.map((b) => (
                  <button
                    key={b.key}
                    type="button"
                    onClick={() => setSelectedBudget(b.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      selectedBudget === b.key
                        ? 'border-violet-600 bg-violet-600 text-white'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-violet-400 dark:hover:border-violet-500'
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
                        ? 'border-violet-600 bg-violet-600 text-white'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-violet-400 dark:hover:border-violet-500'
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
            <div className="mt-4 p-4 rounded-xl border border-violet-200 dark:border-violet-900/60 bg-gradient-to-br from-violet-50/50 via-white to-slate-50 dark:from-violet-950/30 dark:via-slate-900 dark:to-slate-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in shadow-xs">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-400">
                  Featured Pick
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <span>{randomPick.title}</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-950/80 text-violet-700 dark:text-violet-300">
                    {formatPrice(randomPick.priceRange)}
                  </span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {randomPick.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(randomPick)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700 transition-colors shrink-0 shadow-xs cursor-pointer"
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

          {filteredGifts.length === 0 ? (
            <div className="text-center py-12 rounded-xl border border-dashed border-slate-300 dark:border-slate-800 p-8 space-y-3">
              <Gift className="w-10 h-10 text-slate-400 mx-auto" />
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                No gift ideas found for this filter combination
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try switching your budget tier or recipient to explore more curated gift recommendations.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedBudget('all');
                  setSelectedRecipient('All');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold cursor-pointer shadow-sm transition-colors"
              >
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredGifts.map((gift) => (
                <div
                  key={gift.id}
                  className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-violet-400/90 dark:hover:border-violet-500/70 transition-all flex flex-col justify-between shadow-sm space-y-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {gift.title}
                      </h4>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 shrink-0">
                        {formatPrice(gift.priceRange)}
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
                      className="inline-flex items-center gap-1 font-semibold text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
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
          )}
        </div>
      </div>

      <SeasonalToolContentSection tool={tool} />
    </>
  );
}
