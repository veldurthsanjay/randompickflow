import { Link } from 'react-router-dom';
import { SeoHead } from '../../components/seo/SeoHead';
import { SeasonalToolDiscoveryCard } from '../../components/seasonal/SeasonalToolDiscoveryCard';
import { getSeasonalEventById } from '../../config/seasonal';

export function NewYearHubPage() {
  const event = getSeasonalEventById('new-year-2027')!;

  const faqs = [
    {
      q: 'What New Year 2027 tools are available on RandomPickFlow?',
      a: 'Happy New Year 2027 includes our multilingual New Year Wishes Generator (in 9 languages), New Year Wishes With Name personalized card maker, New Year Photo Maker 2027, live New Year Countdown clock, New Year Resolution Wheel, and New Year’s Eve Party Games.',
    },
    {
      q: 'Can I generate Happy New Year wishes in Hindi, Telugu, or Tamil?',
      a: 'Yes. Our New Year Wishes Generator provides culturally authentic, human-reviewed wishes in English, Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, and Spanish.',
    },
    {
      q: 'How does the New Year photo maker protect my privacy?',
      a: 'All photo frame positioning and export are performed 100% inside your browser using the HTML5 Canvas API. Your pictures are never uploaded, analyzed, or stored on any server.',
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
          { name: 'Happy New Year 2027', path: event.path },
        ]}
      />

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Minimal Standard Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Happy New Year 2027
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Free online tools, wishes, photo frames, resolution wheel, and countdown for 2027.
            </p>
          </div>
          <Link
            to="/seasonal-tools"
            className="text-xs font-semibold text-violet-700 dark:text-violet-400 hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <span>← Back to Seasonal Tools</span>
          </Link>
        </div>

        {/* 6 Specialized New Year Tools Grid */}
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
