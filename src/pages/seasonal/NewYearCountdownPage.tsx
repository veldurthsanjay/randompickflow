import { useState, useEffect } from 'react';
import { SeoHead } from '../../components/seo/SeoHead';
import { SeasonalToolContentSection } from '../../components/seasonal/SeasonalToolContentSection';
import { getSeasonalToolByPath } from '../../config/seasonal';
import { trackEvent } from '../../lib/analytics/tracker';
import { copyToClipboard } from '../../lib/export/exporter';
import {
  Clock,
  Maximize2,
  Minimize2,
  Share2,
  Check,
  Globe,
  Sparkles,
  PartyPopper,
} from 'lucide-react';
import confetti from 'canvas-confetti';

const TIMEZONES = [
  { id: 'local', name: 'My Local Timezone' },
  { id: 'Pacific/Auckland', name: 'Auckland / New Zealand (UTC+13)' },
  { id: 'Australia/Sydney', name: 'Sydney (AEDT, UTC+11)' },
  { id: 'Asia/Tokyo', name: 'Tokyo (JST, UTC+9)' },
  { id: 'Asia/Singapore', name: 'Singapore (SGT, UTC+8)' },
  { id: 'Asia/Kolkata', name: 'India (IST, UTC+5:30)' },
  { id: 'Asia/Dubai', name: 'Dubai (GST, UTC+4)' },
  { id: 'Europe/Paris', name: 'Paris / Berlin (CET, UTC+1)' },
  { id: 'Europe/London', name: 'London (GMT, UTC+0)' },
  { id: 'America/New_York', name: 'New York (EST, UTC-5)' },
  { id: 'America/Chicago', name: 'Chicago (CST, UTC-6)' },
  { id: 'America/Los_Angeles', name: 'Los Angeles (PST, UTC-8)' },
  { id: 'Pacific/Honolulu', name: 'Honolulu / Hawaii (HST, UTC-10)' },
];

export function NewYearCountdownPage() {
  const tool = getSeasonalToolByPath('/new-year-countdown')!;
  const [selectedTz, setSelectedTz] = useState('local');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);

  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isPast: boolean;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false });

  useEffect(() => {
    function calculate() {
      const now = new Date();
      let targetDate: Date;
      if (selectedTz === 'local') {
        targetDate = new Date(2027, 0, 1, 0, 0, 0); // Jan 1, 2027
      } else {
        const localNow = new Date();
        const tzDateStr = localNow.toLocaleString('en-US', { timeZone: selectedTz });
        const tzOffset = localNow.getTime() - new Date(tzDateStr).getTime();
        targetDate = new Date(new Date(2027, 0, 1, 0, 0, 0).getTime() + tzOffset);
      }

      const diff = targetDate.getTime() - now.getTime();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds, isPast: false });
    }

    calculate();
    const timer = setInterval(calculate, 1000);
    return () => clearInterval(timer);
  }, [selectedTz]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator
        .share({
          title: 'New Year Countdown 2027 Clock',
          text: `Count down to 2027 with me! Only ${timeLeft.days} days and ${timeLeft.hours} hours left!`,
          url,
        })
        .catch((e: unknown) => {
          if ((e as Error)?.name === 'AbortError') return;
          copyToClipboard(url).then((ok) => {
            if (ok) {
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }
          });
        });
      return;
    }

    copyToClipboard(url).then((ok) => {
      if (ok) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    });
    trackEvent('countdown_viewed', { tool_type: 'new_year_countdown' });
  };

  const triggerCelebrationConfetti = () => {
    confetti({
      particleCount: 60,
      spread: 90,
      origin: { y: 0.5 },
      colors: ['#F59E0B', '#8B5CF6', '#EC4899', '#38BDF8', '#FFFFFF'],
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
          { name: 'Happy New Year 2027', path: '/happy-new-year-2027' },
          { name: 'New Year Countdown 2027', path: tool.path },
        ]}
      />

      <div
        className={`mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 space-y-6 ${
          isFullscreen
            ? 'fixed inset-0 z-50 bg-[#0B0F19] flex flex-col justify-center items-center p-8 max-w-none'
            : ''
        }`}
      >
        {!isFullscreen && (
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                {tool.name}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Live countdown clock ticking down to midnight January 1, 2027 with celebration mode.
              </p>
            </div>
          </div>
        )}

        <div className="rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 text-white p-6 sm:p-12 shadow-2xl relative overflow-hidden border border-amber-500/30">
          {/* Background Ambient Glow */}
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 relative z-10 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-amber-400" />
              <select
                value={selectedTz}
                onChange={(e) => setSelectedTz(e.target.value)}
                className="bg-white/10 backdrop-blur-sm border border-white/20 text-white text-xs font-semibold rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz.id} value={tz.id} className="bg-slate-900 text-white">
                    {tz.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleFullscreen}
                title="Toggle fullscreen mode"
                className="p-2 rounded-lg border border-white/20 text-white/80 hover:text-white hover:bg-white/10 transition-all text-xs"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-900 text-xs font-bold transition-all shadow"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied Link' : 'Share Clock'}</span>
              </button>
            </div>
          </div>

          {/* Title Header */}
          <div className="text-center relative z-10 mb-8 space-y-2">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Midnight January 1, 2027
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
              New Year Countdown 2027
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
              Counting down every second to midnight 2027! Accurate live clock for living room TVs, office parties, and midnight celebrations.
            </p>
          </div>

          {/* Digits Display */}
          {timeLeft.isPast ? (
            <div className="text-center py-12 relative z-10 space-y-3">
              <span className="text-6xl sm:text-7xl">🎆</span>
              <h2 className="text-3xl sm:text-5xl font-black text-amber-300">
                HAPPY NEW YEAR 2027!
              </h2>
              <p className="text-white/80 text-sm">
                Welcome to 2027! May this year bring you breakthrough happiness, peace, and new adventures.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 relative z-10 max-w-4xl mx-auto my-6">
              {[
                { label: 'Days', value: timeLeft.days },
                { label: 'Hours', value: timeLeft.hours },
                { label: 'Minutes', value: timeLeft.minutes },
                { label: 'Seconds', value: timeLeft.seconds },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-4 sm:p-6 text-center shadow-inner flex flex-col items-center justify-center"
                >
                  <span className="font-mono text-4xl sm:text-6xl lg:text-7xl font-black text-amber-300 tracking-tight drop-shadow">
                    {String(item.value).padStart(2, '0')}
                  </span>
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-300 mt-2">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Interactive Fireworks / Confetti Button */}
          <div className="text-center mt-8 relative z-10">
            <button
              type="button"
              onClick={triggerCelebrationConfetti}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-bold transition-all cursor-pointer"
            >
              <PartyPopper className="w-4 h-4 text-amber-300" />
              <span>Launch 2027 Celebration Fireworks</span>
            </button>
          </div>
        </div>
      </div>

      {!isFullscreen && <SeasonalToolContentSection tool={tool} />}
    </>
  );
}
