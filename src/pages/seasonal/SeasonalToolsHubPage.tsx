import { Link } from 'react-router-dom';
import { SeoHead } from '../../components/seo/SeoHead';
import { SEASONAL_EVENTS } from '../../config/seasonal';
import {
  Calendar,
  Sparkles,
  Gift,
  PartyPopper,
  ArrowRight,
  ShieldCheck,
  Check,
  Globe,
} from 'lucide-react';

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

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 space-y-12">
        {/* Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-violet-900 via-purple-900 to-indigo-950 text-white p-8 sm:p-12 shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-80 h-80 bg-violet-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-3xl relative z-10 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm text-xs font-semibold text-violet-200">
              <Calendar className="w-3.5 h-3.5 text-violet-300" />
              Holiday &amp; Event Collections
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-balance">
              Seasonal Online Tools
            </h1>
            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
              Celebrate the holidays with fast, fair, and free seasonal pickers, generators, and countdowns. No sign-up required, 100% private in your browser.
            </p>
          </div>
        </div>

        {/* The Two Active Event Collections */}
        <div className="space-y-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-50">
              Active Festive Collections
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Select an upcoming holiday event below to explore its complete collection of specialized tools.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {SEASONAL_EVENTS.map((event) => {
              const isChristmas = event.id === 'christmas-2026';
              return (
                <div
                  key={event.id}
                  className={`rounded-3xl border p-6 sm:p-8 flex flex-col justify-between shadow-sm transition-all hover:shadow-md ${
                    isChristmas
                      ? 'border-red-500/30 bg-gradient-to-br from-red-50/60 via-white to-emerald-50/40 dark:from-red-950/20 dark:via-slate-900 dark:to-emerald-950/20'
                      : 'border-amber-500/30 bg-gradient-to-br from-amber-50/60 via-white to-violet-50/40 dark:from-amber-950/20 dark:via-slate-900 dark:to-violet-950/20'
                  }`}
                >
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                          isChristmas
                            ? 'bg-red-100 dark:bg-red-950/80 text-red-700 dark:text-red-300'
                            : 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {isChristmas ? <Gift className="w-3.5 h-3.5" /> : <PartyPopper className="w-3.5 h-3.5" />}
                        {event.name}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">
                        {event.tools.length} Tools Available
                      </span>
                    </div>

                    <div>
                      <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100">
                        {event.name}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                        {event.intro}
                      </p>
                    </div>

                    {/* Tools quick list */}
                    <div className="space-y-2 pt-2 border-t border-slate-200/60 dark:border-slate-800">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Included Tools:
                      </h4>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {event.tools.map((t) => (
                          <li key={t.id}>
                            <Link
                              to={t.path}
                              className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:text-violet-600 dark:hover:text-violet-400 font-medium transition-colors"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-violet-600 dark:bg-violet-400 shrink-0" />
                              <span className="truncate">{t.name}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-8 pt-4 border-t border-slate-200/60 dark:border-slate-800">
                    <Link
                      to={event.path}
                      className={`w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm text-white flex items-center justify-center gap-2 shadow transition-all ${
                        isChristmas
                          ? 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700'
                          : 'bg-gradient-to-r from-amber-500 to-violet-600 hover:opacity-95'
                      }`}
                    >
                      <span>Explore {event.name} Collection</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Platform Guarantees */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-slate-200 dark:border-slate-800">
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Local Browser Privacy
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Secret Santa rosters, family photos, and greeting messages stay private on your device.
            </p>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-2">
            <Check className="w-5 h-5 text-violet-600" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              No Accounts Required
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Zero registration or passwords. Access every tool instantly from phone, tablet, or desktop.
            </p>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-2">
            <Globe className="w-5 h-5 text-amber-500" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Fast Digital Sharing
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              One-click WhatsApp sharing, Web Share API, and high-resolution PNG downloads.
            </p>
          </div>
        </div>

        {/* FAQs */}
        <div className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Frequently Asked Questions
          </h2>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {faqs.map((f, i) => (
              <div key={i} className="space-y-1.5">
                <dt className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {f.q}
                </dt>
                <dd className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {f.a}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </>
  );
}
