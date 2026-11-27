import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { SeoHead } from '../../components/seo/SeoHead';
import { SEASONAL_EVENTS } from '../../config/seasonal';

export function SeasonalToolsHubPage() {
  const seoTitle = 'Seasonal Tools: Free Holiday, Christmas & New Year Pickers | RandomPickFlow';
  const seoDescription =
    'Discover free seasonal online tools for Christmas 2026 and Happy New Year 2027. Includes Secret Santa generator, holiday wishes, greeting cards, resolution wheels, and live countdown timers.';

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
  ];

  return (
    <>
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        faqs={faqs}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Seasonal Tools', path: '/seasonal-tools' },
        ]}
      />

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Minimal Standard Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Seasonal Tools
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Select a seasonal collection below to explore its tools.
            </p>
          </div>
        </div>

        {/* The Two Active Event Collections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SEASONAL_EVENTS.map((event) => {
            const slug = event.path.replace(/^\/+/, '');
            const illustrationSrc = `/illustrations/${slug}.svg`;
            return (
              <Link
                key={event.id}
                to={event.path}
                className="group flex flex-col h-full rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/75 overflow-hidden transition-all duration-200 hover:border-violet-400/90 dark:hover:border-violet-500/70 hover:shadow-md hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
              >
                {/* 16:10 Ratio Illustration */}
                <div className="relative w-full aspect-[16/10] overflow-hidden bg-slate-50 dark:bg-slate-950/70 border-b border-slate-100 dark:border-slate-800/80">
                  <img
                    src={illustrationSrc}
                    alt={`${event.name} collection preview`}
                    width={320}
                    height={200}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (!target.src.includes(`${event.id}.svg`)) {
                        target.src = `/illustrations/${event.id}.svg`;
                      }
                    }}
                    className="block w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                      <span>Upcoming Event</span>
                      <span className="tabular-nums font-semibold text-violet-700 dark:text-violet-400">
                        {event.tools.length} Tools
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 group-hover:text-violet-700 dark:group-hover:text-violet-400 transition-colors">
                        {event.name}
                      </h2>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="w-5 h-5 text-slate-400 dark:text-slate-500 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0 mt-0.5"
                      />
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                      {event.intro}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Visible, Meaningful Semantic SEO Content Below Workspace */}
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
        </section>
      </section>
    </>
  );
}
