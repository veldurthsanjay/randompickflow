import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../../components/seo/SeoHead';
import { SeasonalToolContentSection } from '../../components/seasonal/SeasonalToolContentSection';
import { getSeasonalToolByPath } from '../../config/seasonal';
import { CHRISTMAS_WISHES, CHRISTMAS_WISH_LANGUAGES, SeasonalWish } from '../../config/seasonalContent';
import { trackEvent } from '../../lib/analytics/tracker';
import { soundEngine } from '../../lib/sound/audio';
import { copyToClipboard } from '../../lib/export/exporter';
import {
  Sparkles,
  Shuffle,
  Copy,
  Check,
  Share2,
  Heart,
  Smile,
  Zap,
  Briefcase,
  Church,
  Instagram,
  ArrowRight,
  Filter,
  RotateCcw,
} from 'lucide-react';

const CATEGORIES: Array<{ key: SeasonalWish['category']; label: string; icon: typeof Heart }> = [
  { key: 'heartfelt', label: 'Heartfelt', icon: Heart },
  { key: 'funny', label: 'Funny & Witty', icon: Smile },
  { key: 'short', label: 'Short & Sweet', icon: Zap },
  { key: 'inspirational', label: 'Inspirational', icon: Sparkles },
  { key: 'professional', label: 'Professional', icon: Briefcase },
  { key: 'religious', label: 'Religious & Holy', icon: Church },
  { key: 'caption', label: 'Social & Captions', icon: Instagram },
];

const RELATIONSHIPS = [
  { key: 'all', label: 'All Recipients' },
  { key: 'friends', label: 'Friends' },
  { key: 'family', label: 'Family' },
  { key: 'parents', label: 'Parents (Mom & Dad)' },
  { key: 'partner', label: 'Partner (Boyfriend/Girlfriend/Spouse)' },
  { key: 'colleagues', label: 'Colleagues & Clients' },
];

export function ChristmasWishesPage() {
  const tool = getSeasonalToolByPath('/christmas-wishes-generator')!;
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState<SeasonalWish['category']>('heartfelt');
  const [selectedRel, setSelectedRel] = useState('all');
  const [recipientName, setRecipientName] = useState('Alex');
  const [senderName, setSenderName] = useState('Jordan');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredWishes = useMemo(() => {
    const list = CHRISTMAS_WISHES.filter((w) => {
      const matchLang = selectedLanguage === 'all' || w.language === selectedLanguage;
      const matchCat = selectedLanguage !== 'all' || w.category === selectedCategory;
      const matchRel =
        selectedRel === 'all' || w.relationship === selectedRel || w.relationship === 'general';
      return matchLang && matchCat && matchRel;
    });
    return list.length > 0 ? list : CHRISTMAS_WISHES;
  }, [selectedCategory, selectedRel, selectedLanguage]);

  const [activeWishIndex, setActiveWishIndex] = useState(0);

  const currentWish = filteredWishes[activeWishIndex % (filteredWishes.length || 1)] || CHRISTMAS_WISHES[0];

  const formatWish = (text: string) => {
    const to = recipientName.trim() || 'My Friend';
    const from = senderName.trim() || 'Me';
    return text.replaceAll('{recipient}', to).replaceAll('{sender}', from);
  };

  const formattedCurrentText = formatWish(currentWish.text);

  const handleRandomWish = () => {
    if (filteredWishes.length > 1) {
      let next = Math.floor(Math.random() * filteredWishes.length);
      if (next === activeWishIndex) next = (next + 1) % filteredWishes.length;
      setActiveWishIndex(next);
    }
    soundEngine.unlock();
    soundEngine.playTick(0.6);
    trackEvent('christmas_wish_generated', {
      tool_type: 'wishes_generator',
      template_category: selectedCategory,
    });
  };

  const handleCopy = (id: string, text: string) => {
    copyToClipboard(text).then((ok) => {
      if (ok) {
        setCopiedId(id);
        soundEngine.unlock();
        soundEngine.playSuccess();
        setTimeout(() => setCopiedId(null), 2000);
        trackEvent('greeting_shared', { share_method: 'clipboard' });
      }
    });
  };

  const handleWhatsApp = (text: string) => {
    soundEngine.unlock();
    soundEngine.playSuccess();
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    trackEvent('greeting_shared', { share_method: 'whatsapp' });
  };

  const handleReset = () => {
    setSelectedLanguage('all');
    setSelectedCategory('heartfelt');
    setSelectedRel('all');
    setRecipientName('Alex');
    setSenderName('Jordan');
    setActiveWishIndex(0);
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
          { name: 'Christmas 2026', path: '/christmas-2026' },
          { name: 'Christmas Wishes Generator', path: tool.path },
        ]}
      />

      {/* Main Interactive Tool Workspace */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Minimal Standard Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {tool.name}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Personalized holiday wishes and quotes for family, friends, colleagues, and clients.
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

        {/* Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls Column */}
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <Filter className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Wish Personalization &amp; Style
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
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Friend's Name"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-violet-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    From (Sender)
                  </label>
                  <input
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Your Name"
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-violet-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Language Selector */}
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Language
                </label>
                <select
                  value={selectedLanguage}
                  onChange={(e) => {
                    setSelectedLanguage(e.target.value);
                    setActiveWishIndex(0);
                  }}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-violet-600 focus:outline-none"
                >
                  {CHRISTMAS_WISH_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Recipient Relationship */}
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Recipient Relationship
                </label>
                <select
                  value={selectedRel}
                  onChange={(e) => {
                    setSelectedRel(e.target.value);
                    setActiveWishIndex(0);
                  }}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-violet-600 focus:outline-none"
                >
                  {RELATIONSHIPS.map((rel) => (
                    <option key={rel.key} value={rel.key}>
                      {rel.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category / Tone Pills */}
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                  Tone &amp; Message Category
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const isActive = selectedCategory === cat.key;
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(cat.key);
                          setActiveWishIndex(0);
                        }}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border text-left transition-all ${
                          isActive
                            ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 font-bold'
                            : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Random Button */}
              <button
                type="button"
                onClick={handleRandomWish}
                className="w-full py-2.5 px-4 rounded-xl font-bold text-white bg-violet-600 hover:bg-violet-700 shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer text-xs"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Next Random Wish</span>
              </button>
            </div>
          </div>

          {/* Featured Wish & Card Preview */}
          <div className="lg:col-span-8 space-y-6">
            {/* Primary Featured Card */}
            <div className="rounded-2xl border border-violet-200 dark:border-violet-900/60 bg-gradient-to-br from-violet-50/40 via-white to-slate-50 dark:from-violet-950/20 dark:via-slate-900 dark:to-slate-950 p-6 sm:p-8 shadow-sm flex flex-col justify-between min-h-[340px]">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300">
                      <Sparkles className="w-3 h-3" />
                      Merry Christmas 2026
                    </span>
                    {currentWish.languageName && currentWish.language !== 'en' && (
                      <span className="text-xs px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                        {currentWish.languageName}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400">
                    Wish {(activeWishIndex % (filteredWishes.length || 1)) + 1} of{' '}
                    {filteredWishes.length || 1}
                  </span>
                </div>

                <blockquote className="text-lg sm:text-xl font-medium text-slate-900 dark:text-slate-100 leading-relaxed italic border-l-4 border-violet-600 pl-4 py-1">
                  "{formattedCurrentText}"
                </blockquote>
              </div>

              {/* Action Toolbar */}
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
                        <span>Copied to Clipboard!</span>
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
                  to={`/christmas-greeting-card-maker?to=${encodeURIComponent(
                    recipientName
                  )}&from=${encodeURIComponent(senderName)}&msg=${encodeURIComponent(
                    formattedCurrentText
                  )}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 dark:text-violet-400 hover:underline"
                >
                  <span>Design Matching Greeting Card</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* List of more matching wishes in this category */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                More {CATEGORIES.find((c) => c.key === selectedCategory)?.label} Christmas Wishes
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredWishes.map((w, idx) => {
                  const txt = formatWish(w.text);
                  const isCurrent = idx === activeWishIndex;
                  return (
                    <div
                      key={w.id}
                      onClick={() => setActiveWishIndex(idx)}
                      className={`p-4 rounded-xl border text-xs cursor-pointer transition-all flex flex-col justify-between gap-3 ${
                        isCurrent
                          ? 'border-red-500 bg-red-50/40 dark:bg-red-950/30'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
                      }`}
                    >
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        "{txt}"
                      </p>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400">
                        <span>Click to preview</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopy(w.id, txt);
                          }}
                          className="hover:text-red-600 font-semibold"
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

      {/* Structured SEO Explanatory Content */}
      <SeasonalToolContentSection tool={tool} />
    </>
  );
}
