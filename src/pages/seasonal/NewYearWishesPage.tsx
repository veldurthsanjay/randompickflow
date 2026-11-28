import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../../components/seo/SeoHead';
import { SeasonalToolContentSection } from '../../components/seasonal/SeasonalToolContentSection';
import { getSeasonalToolByPath } from '../../config/seasonal';
import { MULTILINGUAL_NEW_YEAR_WISHES, SeasonalWish } from '../../config/seasonalContent';
import { trackEvent } from '../../lib/analytics/tracker';
import { soundEngine } from '../../lib/sound/audio';
import {
  Sparkles,
  Shuffle,
  Copy,
  Check,
  Share2,
  Globe,
  Heart,
  Smile,
  Zap,
  Briefcase,
  ArrowRight,
  Filter,
  RotateCcw,
} from 'lucide-react';

const LANGUAGES = [
  { code: 'all', name: 'All Languages' },
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिन्दी (Hindi)' },
  { code: 'te', name: 'తెలుగు (Telugu)' },
  { code: 'ta', name: 'தமிழ் (Tamil)' },
  { code: 'kn', name: 'ಕನ್ನಡ (Kannada)' },
  { code: 'ml', name: 'മലയാളം (Malayalam)' },
  { code: 'mr', name: 'मराठी (Marathi)' },
  { code: 'bn', name: 'বাংলা (Bengali)' },
  { code: 'es', name: 'Español (Spanish)' },
];

const CATEGORIES = [
  { key: 'all', label: 'All Tones' },
  { key: 'inspirational', label: 'Inspirational' },
  { key: 'heartfelt', label: 'Heartfelt' },
  { key: 'short', label: 'Short & Punchy' },
  { key: 'funny', label: 'Funny' },
  { key: 'romantic', label: 'Romantic' },
  { key: 'professional', label: 'Professional' },
];

export function NewYearWishesPage() {
  const tool = getSeasonalToolByPath('/new-year-wishes-generator')!;
  const [selectedLang, setSelectedLang] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [recipient, setRecipient] = useState('Alex');
  const [sender, setSender] = useState('Jordan');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const filteredWishes = useMemo(() => {
    return MULTILINGUAL_NEW_YEAR_WISHES.filter((w) => {
      const matchLang = selectedLang === 'all' || w.language === selectedLang;
      const matchCat = selectedCategory === 'all' || w.category === selectedCategory;
      return matchLang && matchCat;
    });
  }, [selectedLang, selectedCategory]);

  const currentWish =
    filteredWishes[activeIndex % (filteredWishes.length || 1)] ||
    MULTILINGUAL_NEW_YEAR_WISHES[0];

  const formatWish = (text: string) => {
    const to = recipient.trim() || 'Friend';
    const from = sender.trim() || 'Me';
    return text.replaceAll('{recipient}', to).replaceAll('{sender}', from);
  };

  const formattedCurrentText = formatWish(currentWish.text);

  const handleRandom = () => {
    if (filteredWishes.length > 1) {
      let next = Math.floor(Math.random() * filteredWishes.length);
      if (next === activeIndex) next = (next + 1) % filteredWishes.length;
      setActiveIndex(next);
    }
    soundEngine.unlock();
    soundEngine.playTick(0.6);
    trackEvent('new_year_wish_generated', {
      tool_type: 'wishes_generator',
      language: selectedLang,
    });
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    soundEngine.unlock();
    soundEngine.playSuccess();
    setTimeout(() => setCopiedId(null), 2000);
    trackEvent('greeting_shared', { share_method: 'clipboard' });
  };

  const handleWhatsApp = (text: string) => {
    soundEngine.unlock();
    soundEngine.playSuccess();
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    trackEvent('greeting_shared', { share_method: 'whatsapp' });
  };

  const handleReset = () => {
    setSelectedLang('all');
    setSelectedCategory('all');
    setRecipient('Alex');
    setSender('Jordan');
    setActiveIndex(0);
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
          { name: 'New Year Wishes Generator', path: tool.path },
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
              Multilingual Happy New Year 2027 greetings and messages across 9 languages.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors self-start sm:self-auto cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls */}
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <Globe className="w-4 h-4 text-amber-500" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Language &amp; Tone Filters
                </h2>
              </div>

              {/* Names input */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    To (Recipient)
                  </label>
                  <input
                    type="text"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    placeholder="Recipient's Name"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    From (Sender)
                  </label>
                  <input
                    type="text"
                    value={sender}
                    onChange={(e) => setSender(e.target.value)}
                    placeholder="Your Name"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Language Selector */}
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Language
                </label>
                <select
                  value={selectedLang}
                  onChange={(e) => {
                    setSelectedLang(e.target.value);
                    setActiveIndex(0);
                  }}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Tone / Category Selector */}
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                  Tone of Greeting
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cat) => {
                    const isActive = selectedCategory === cat.key;
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(cat.key);
                          setActiveIndex(0);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                          isActive
                            ? 'border-violet-600 bg-violet-600 text-white'
                            : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-violet-400 dark:hover:border-violet-500'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Random button */}
              <button
                type="button"
                onClick={handleRandom}
                className="w-full py-2.5 px-4 rounded-xl font-bold text-white bg-violet-600 hover:bg-violet-700 shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer text-xs"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Next Random 2027 Wish</span>
              </button>
            </div>
          </div>

          {/* Featured Wish Card */}
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-2xl border border-violet-200 dark:border-violet-900/60 bg-gradient-to-br from-violet-50/40 via-white to-slate-50 dark:from-violet-950/20 dark:via-slate-900 dark:to-slate-950 p-6 sm:p-8 shadow-sm flex flex-col justify-between min-h-[340px]">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300">
                    <Sparkles className="w-3 h-3" />
                    Happy New Year 2027
                  </span>
                  <span className="text-xs text-slate-400">
                    {currentWish.languageName || 'Multilingual'}
                  </span>
                </div>

                <blockquote className="text-lg sm:text-xl font-medium text-slate-900 dark:text-slate-100 leading-relaxed italic border-l-4 border-violet-600 pl-4 py-1">
                  "{formattedCurrentText}"
                </blockquote>
              </div>

              <div className="pt-6 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(currentWish.id, formattedCurrentText)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shadow-sm cursor-pointer"
                  >
                    {copiedId === currentWish.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Wish</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleWhatsApp(formattedCurrentText)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shadow-sm cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </button>
                </div>

                <Link
                  to={`/new-year-wishes-with-name?to=${encodeURIComponent(
                    recipient
                  )}&from=${encodeURIComponent(sender)}&msg=${encodeURIComponent(
                    formattedCurrentText
                  )}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 dark:text-violet-400 hover:underline"
                >
                  <span>Design 2027 Card With Name</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* More matching wishes list */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                More Happy New Year 2027 Wishes
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredWishes.map((w, idx) => {
                  const txt = formatWish(w.text);
                  const isCurrent = idx === activeIndex;
                  return (
                    <div
                      key={w.id}
                      onClick={() => setActiveIndex(idx)}
                      className={`p-4 rounded-xl border text-xs cursor-pointer transition-all flex flex-col justify-between gap-3 ${
                        isCurrent
                          ? 'border-amber-500 bg-amber-50/40 dark:bg-amber-950/30'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
                      }`}
                    >
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        "{txt}"
                      </p>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400">
                        <span>{w.languageName || 'English'}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopy(w.id, txt);
                          }}
                          className="hover:text-amber-600 font-semibold"
                        >
                          {copiedId === w.id ? 'Copied!' : 'Copy'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <SeasonalToolContentSection tool={tool} />
    </>
  );
}
