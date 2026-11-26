import { Link } from 'react-router-dom';
import { SeoHead } from '../../components/seo/SeoHead';
import { getSeasonalEventById } from '../../config/seasonal';
import {
  Gift,
  Sparkles,
  ArrowRight,
  Clock,
  Shuffle,
  Gamepad2,
  Heart,
  Palette,
} from 'lucide-react';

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

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 space-y-12">
        {/* Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-red-600 via-rose-600 to-emerald-700 text-white p-8 sm:p-12 shadow-xl relative overflow-hidden">
          <div className="max-w-3xl relative z-10 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-semibold">
              <Gift className="w-3.5 h-3.5" />
              Christmas 2026 Event Collection
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
              Christmas 2026 Tools &amp; Celebrations
            </h1>
            <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-2xl">
              Organize your Secret Santa gift exchange, generate meaningful Christmas wishes, create photo greeting cards, and follow the live Christmas countdown.
            </p>
          </div>
        </div>

        {/* 6 Specialized Christmas Tools Grid */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100">
                Explore All 6 Christmas Tools
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Every tool runs instantly in your browser with zero sign-up required.
              </p>
            </div>
            <Link
              to="/seasonal-tools"
              className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1"
            >
              <span>← Back to All Seasonal Tools</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {event.tools.map((tool) => (
              <div
                key={tool.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between hover:border-red-500/50 hover:shadow-md transition-all space-y-4"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center font-bold">
                    {tool.id === 'secret-santa-generator' && <Shuffle className="w-5 h-5" />}
                    {tool.id === 'christmas-wishes-generator' && <Heart className="w-5 h-5" />}
                    {tool.id === 'christmas-greeting-card-maker' && <Palette className="w-5 h-5" />}
                    {tool.id === 'christmas-countdown' && <Clock className="w-5 h-5" />}
                    {tool.id === 'christmas-gift-picker' && <Gift className="w-5 h-5" />}
                    {tool.id === 'christmas-party-games' && <Gamepad2 className="w-5 h-5" />}
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      {tool.name}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      {tool.tagline}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <Link
                    to={tool.path}
                    className="w-full py-2.5 px-3 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 flex items-center justify-center gap-1.5 shadow transition-all"
                  >
                    <span>Launch {tool.name}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQs */}
        <div className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Christmas 2026 Frequently Asked Questions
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
