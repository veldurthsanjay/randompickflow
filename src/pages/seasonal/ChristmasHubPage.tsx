import { Link } from 'react-router-dom';
import { SeoHead } from '../../components/seo/SeoHead';
import { SeasonalToolDiscoveryCard } from '../../components/seasonal/SeasonalToolDiscoveryCard';
import { getSeasonalEventById } from '../../config/seasonal';

export function ChristmasHubPage() {
  const event = getSeasonalEventById('christmas-2026')!;

  const faqs = [
    {
      q: 'What Christmas tools are available on RandomPickFlow?',
      a: 'Christmas 2026 includes our free Secret Santa Generator with exclusions, Christmas Wishes Generator, Christmas Greeting Card Maker with photo upload, Christmas Countdown timer, Christmas Gift Picker, and Christmas Party Games.',
    },
    {
      q: 'Can I draw Secret Santa names without email addresses?',
      a: 'Yes. RandomPickFlow’s Secret Santa Generator operates 100% in your browser without requiring participants’ email addresses or accounts. You can privately reveal assignments on screen or copy/download the assignment list.',
    },
    {
      q: 'Can I design and download printable Christmas cards?',
      a: 'Yes. The Christmas Greeting Card Maker allows you to upload photos, choose festive holiday templates, write custom greetings, and download high-resolution PNG or JPEG files for printing or digital sharing.',
    },
  ];

  return (
    <>
      <SeoHead
        title={event.seoTitle}
        description={event.seoDescription}
        faqs={faqs}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Seasonal Tools', path: '/seasonal-tools' },
          { name: 'Christmas 2026', path: event.path },
        ]}
      />

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Minimal Standard Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Christmas 2026
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Free online tools, games, wishes, and countdown timer for Christmas 2026.
            </p>
          </div>
          <Link
            to="/seasonal-tools"
            className="text-xs font-semibold text-violet-700 dark:text-violet-400 hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <span>← Back to Seasonal Tools</span>
          </Link>
        </div>

        {/* 6 Specialized Christmas Tools Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {event.tools.map((tool) => (
            <SeasonalToolDiscoveryCard key={tool.id} tool={tool} />
          ))}
        </div>

        {/* FAQs */}
        <div className="pt-8 border-t border-slate-200/80 dark:border-slate-800/80 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {faqs.map((f, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/50 p-4 space-y-1.5"
              >
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {f.q}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {f.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
