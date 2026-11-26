import { Link } from 'react-router-dom';
import { SeoHead } from '../../components/seo/SeoHead';
import { getSeasonalEventById } from '../../config/seasonal';
import {
  PartyPopper,
  Sparkles,
  ArrowRight,
  Clock,
  Shuffle,
  Gamepad2,
  Globe,
  Camera,
  Target,
} from 'lucide-react';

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

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 space-y-12">
        {/* Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-amber-500 via-violet-600 to-indigo-900 text-white p-8 sm:p-12 shadow-xl relative overflow-hidden">
          <div className="max-w-3xl relative z-10 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-semibold">
              <PartyPopper className="w-3.5 h-3.5" />
              Happy New Year 2027 Event Collection
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
              Happy New Year 2027 Celebrations &amp; Tools
            </h1>
            <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-2xl">
              Welcome 2027 with fresh multilingual wishes, personalized greeting cards, 2027 photo frames, the resolution wheel, and the live midnight countdown.
            </p>
          </div>
        </div>

        {/* 6 Specialized New Year Tools Grid */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100">
                Explore All 6 New Year Tools
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Completely free, mobile-optimized, and private in your browser.
              </p>
            </div>
            <Link
              to="/seasonal-tools"
              className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline inline-flex items-center gap-1"
            >
              <span>← Back to All Seasonal Tools</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {event.tools.map((tool) => (
              <div
                key={tool.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between hover:border-amber-500/50 hover:shadow-md transition-all space-y-4"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold">
                    {tool.id === 'new-year-wishes-generator' && <Globe className="w-5 h-5" />}
                    {tool.id === 'new-year-wishes-with-name' && <Sparkles className="w-5 h-5" />}
                    {tool.id === 'new-year-photo-maker' && <Camera className="w-5 h-5" />}
                    {tool.id === 'new-year-countdown' && <Clock className="w-5 h-5" />}
                    {tool.id === 'new-year-resolution-wheel' && <Target className="w-5 h-5" />}
                    {tool.id === 'new-year-party-games' && <Gamepad2 className="w-5 h-5" />}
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
                    className="w-full py-2.5 px-3 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-amber-500 to-violet-600 hover:opacity-95 flex items-center justify-center gap-1.5 shadow transition-all"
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
            Happy New Year 2027 Frequently Asked Questions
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
