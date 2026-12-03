import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Gift, PartyPopper } from 'lucide-react';
import { SeoHead } from '../../components/seo/SeoHead';
import { SeasonalToolDiscoveryCard } from '../../components/seasonal/SeasonalToolDiscoveryCard';
import { CHRISTMAS_2026_TOOLS, NEW_YEAR_2027_TOOLS } from '../../config/seasonal';

interface SeasonalToolsHubPageProps {
  defaultTab?: 'christmas-2026' | 'new-year-2027';
  canonicalPath?: string;
  customTitle?: string;
  customDescription?: string;
}

export function SeasonalToolsHubPage({
  defaultTab = 'christmas-2026',
  canonicalPath = '/seasonal-tools',
  customTitle,
  customDescription,
}: SeasonalToolsHubPageProps) {
  const [activeTab, setActiveTab] = useState<'christmas-2026' | 'new-year-2027'>(defaultTab);

  const seoTitle =
    customTitle ||
    (canonicalPath === '/christmas-2026'
      ? 'Christmas 2026: Secret Santa, Wishes & Tools | RandomPickFlow'
      : canonicalPath === '/happy-new-year-2027'
        ? 'Happy New Year 2027: Wishes, Cards & Tools | RandomPickFlow'
        : 'Seasonal Tools: Christmas & New Year 2027 | RandomPickFlow');

  const seoDescription =
    customDescription ||
    (canonicalPath === '/christmas-2026'
      ? 'Celebrate Christmas 2026 with free online tools: Secret Santa generator, holiday wishes, card maker, gift ideas, party games, and countdown.'
      : canonicalPath === '/happy-new-year-2027'
        ? 'Ring in 2027 with free New Year tools: multilingual wishes, personalized greeting cards, photo frames, live countdown, and resolution wheel.'
        : 'Free seasonal tools for Christmas 2026 and Happy New Year 2027: Secret Santa, holiday wishes, greeting cards, resolution wheel, and countdowns.');

  const h1Title =
    canonicalPath === '/christmas-2026'
      ? 'Christmas 2026 Tools'
      : canonicalPath === '/happy-new-year-2027'
        ? 'Happy New Year 2027 Tools'
        : 'Seasonal Tools';

  const faqs = [
    {
      q: 'What are Seasonal Tools on RandomPickFlow?',
      a: 'Seasonal Tools is a dedicated category of free, privacy-first web tools designed specifically for holidays and festive events like Christmas and New Year. They help you organize Secret Santa draws, send personalized wishes, make custom greeting cards, and celebrate with live countdowns.',
    },
    {
      q: 'Do I need to sign up or create an account to use seasonal tools?',
      a: 'No. All seasonal tools on RandomPickFlow are 100% free with no registration, no app downloads, and no credit card required.',
    },
    {
      q: 'Are my uploaded photos or participant names stored on your servers?',
      a: 'No. All photo editing and participant drawings run strictly inside your browser using local browser storage and canvas APIs. Your private holiday memories and lists never leave your device.',
    },
    {
      q: 'How do Secret Santa exclusion rules work?',
      a: 'Exclusion rules let you prevent specific participants from drawing one another (e.g., spouses, past year matches, or siblings). The derangement algorithm validates matching constraints automatically.',
    },
  ];

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Seasonal Tools', path: '/seasonal-tools' },
  ];
  if (canonicalPath === '/christmas-2026') {
    breadcrumbs.push({ name: 'Christmas 2026', path: '/christmas-2026' });
  } else if (canonicalPath === '/happy-new-year-2027') {
    breadcrumbs.push({ name: 'Happy New Year 2027', path: '/happy-new-year-2027' });
  }

  const activeTools = activeTab === 'christmas-2026' ? CHRISTMAS_2026_TOOLS : NEW_YEAR_2027_TOOLS;

  return (
    <>
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        faqs={faqs}
        breadcrumbs={breadcrumbs}
      />

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Minimal Standard Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-100 dark:bg-violet-950/80 text-violet-700 dark:text-violet-300 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Holiday 2026 &ndash; 2027</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {h1Title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Free privacy-first holiday generators, Secret Santa picker, greeting cards, and countdown timers.
            </p>
          </div>
        </div>

        {/* Compact Single-Interface Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Seasonal holiday selection"
          className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3"
        >
          <Link
            to="/christmas-2026"
            role="tab"
            aria-selected={activeTab === 'christmas-2026'}
            onClick={() => setActiveTab('christmas-2026')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'christmas-2026'
                ? 'bg-violet-600 text-white shadow-sm ring-1 ring-violet-600'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-violet-400 dark:hover:border-violet-500'
            }`}
          >
            <Gift className="w-4 h-4" />
            <span>Christmas 2026</span>
            <span
              className={`text-xs px-1.5 py-0.5 rounded-full ${
                activeTab === 'christmas-2026'
                  ? 'bg-violet-700 text-violet-100'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              6 tools
            </span>
          </Link>

          <Link
            to="/happy-new-year-2027"
            role="tab"
            aria-selected={activeTab === 'new-year-2027'}
            onClick={() => setActiveTab('new-year-2027')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'new-year-2027'
                ? 'bg-violet-600 text-white shadow-sm ring-1 ring-violet-600'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-violet-400 dark:hover:border-violet-500'
            }`}
          >
            <PartyPopper className="w-4 h-4" />
            <span>Happy New Year 2027</span>
            <span
              className={`text-xs px-1.5 py-0.5 rounded-full ${
                activeTab === 'new-year-2027'
                  ? 'bg-violet-700 text-violet-100'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              6 tools
            </span>
          </Link>
        </div>

        {/* Specialized Tools Grid for Active Tab (matches homepage 4-card row layout) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {activeTools.map((tool) => (
            <SeasonalToolDiscoveryCard key={tool.id} tool={tool} />
          ))}
        </div>

        {/* Visible, Semantic SEO Content Below Tool Grid */}
        <section className="pt-8 border-t border-slate-200/80 dark:border-slate-800/80 space-y-6">
          <div className="max-w-3xl space-y-2">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Free Holiday Random Pickers &amp; Party Generators
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              RandomPickFlow provides free seasonal generators and decision tools designed for festive celebrations. Whether you are coordinating a holiday gift exchange, writing multilingual greetings, customizing greeting cards, or hosting virtual party games, all calculations run in your web browser with zero registration required.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Frequently Asked Questions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/50 p-4 space-y-1.5"
                >
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {faq.q}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Explore Evergreen Tools:</span>
            <Link to="/" className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-violet-400 text-slate-700 dark:text-slate-300">Spin the Wheel</Link>
            <Link to="/random-name-picker" className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-violet-400 text-slate-700 dark:text-slate-300">Random Name Picker</Link>
            <Link to="/random-team-generator" className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-violet-400 text-slate-700 dark:text-slate-300">Random Team Generator</Link>
            <Link to="/giveaway-picker" className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-violet-400 text-slate-700 dark:text-slate-300">Giveaway Picker</Link>
          </div>
        </section>
      </section>
    </>
  );
}
