import { useState, useEffect, useMemo } from 'react';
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
  Snowflake,
  Volume2,
  VolumeX,
} from 'lucide-react';
import confetti from 'canvas-confetti';

const TIMEZONES = [
  { id: 'local', name: 'My Local Timezone' },
  { id: 'America/New_York', name: 'New York (EST/EDT)' },
  { id: 'America/Los_Angeles', name: 'Los Angeles (PST/PDT)' },
  { id: 'America/Chicago', name: 'Chicago (CST/CDT)' },
  { id: 'Europe/London', name: 'London (GMT/BST)' },
  { id: 'Europe/Paris', name: 'Paris / Berlin (CET)' },
  { id: 'Asia/Kolkata', name: 'India (IST)' },
  { id: 'Asia/Tokyo', name: 'Tokyo (JST)' },
  { id: 'Asia/Dubai', name: 'Dubai (GST)' },
  { id: 'Australia/Sydney', name: 'Sydney (AEST/AEDT)' },
  { id: 'Pacific/Auckland', name: 'Auckland (NZST/NZDT)' },
];

export function ChristmasCountdownPage() {
  const tool = getSeasonalToolByPath('/christmas-countdown')!;
  const [selectedTz, setSelectedTz] = useState('local');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [copied, setCopied] = useState(false);

  // Target: December 25, 2026 at 00:00:00
  const targetIso = '2026-12-25T00:00:00';

  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isPast: boolean;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false });

  // Calculate remaining time
  useEffect(() => {
    function calculate() {
      const now = new Date();
      // Target time in target timezone
      let targetDate: Date;
      if (selectedTz === 'local') {
        targetDate = new Date(2026, 11, 25, 0, 0, 0); // Dec 25, 2026
      } else {
        // Approximate timezone offset calculation
        const localNow = new Date();
        const tzDateStr = localNow.toLocaleString('en-US', { timeZone: selectedTz });
        const tzOffset = localNow.getTime() - new Date(tzDateStr).getTime();
        targetDate = new Date(new Date(2026, 11, 25, 0, 0, 0).getTime() + tzOffset);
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
          title: 'Christmas 2026 Countdown Clock',
          text: `Count down to Christmas 2026 with me! Only ${timeLeft.days} days and ${timeLeft.hours} hours left!`,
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
    trackEvent('countdown_viewed', { tool_type: 'christmas_countdown' });
  };

  const triggerSnowConfetti = () => {
    confetti({
      particleCount: 40,
      spread: 80,
      origin: { y: 0.2 },
      colors: ['#FFFFFF', '#E0F2FE', '#BAE6FD'],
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
          { name: 'Christmas 2026', path: '/christmas-2026' },
          { name: 'Christmas Countdown', path: tool.path },
        ]}
      />

      {/* Main Countdown Canvas / Container */}
      <div
        className={`mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 space-y-6 ${
          isFullscreen
            ? 'fixed inset-0 z-50 bg-[#0F172A] flex flex-col justify-center items-center p-8 max-w-none'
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
                Live countdown timer to December 25, 2026 with worldwide timezones and party mode.
              </p>
            </div>
          </div>
        )}

        {/* Main Countdown Display Card */}
        <div className="rounded-3xl bg-gradient-to-br from-red-950 via-slate-900 to-emerald-950 text-white p-6 sm:p-12 shadow-2xl relative overflow-hidden border border-red-500/30">
          {/* Subtle animated snowflake styling */}
          {snowEnabled && (
            <div className="absolute inset-0 pointer-events-none opacity-40 overflow-hidden">
              <div className="absolute top-4 left-10 text-white animate-pulse">❄</div>
              <div className="absolute top-12 right-20 text-white animate-bounce text-sm">❅</div>
              <div className="absolute top-24 left-1/3 text-white text-xs">❆</div>
              <div className="absolute bottom-10 right-1/4 text-white text-sm">❄</div>
              <div className="absolute top-1/2 left-16 text-white text-lg">❅</div>
            </div>
          )}

          {/* Top Bar: Timezone + Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 relative z-10 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-400" />
              <select
                value={selectedTz}
                onChange={(e) => setSelectedTz(e.target.value)}
                className="bg-white/10 backdrop-blur-sm border border-white/20 text-white text-xs font-semibold rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-red-400"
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
                onClick={() => setSnowEnabled((s) => !s)}
                title="Toggle snowfall"
                className={`p-2 rounded-lg border text-xs font-medium transition-all ${
                  snowEnabled
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                    : 'border-white/20 text-white/60 hover:text-white'
                }`}
              >
                <Snowflake className="w-4 h-4" />
              </button>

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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all shadow"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied Link' : 'Share Clock'}</span>
              </button>
            </div>
          </div>

          {/* Heading */}
          <div className="text-center relative z-10 mb-8 space-y-2">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-violet-500/20 text-violet-300 border border-violet-500/30">
              December 25, 2026
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
              Christmas 2026 Countdown
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
              How many days, hours, and minutes until Santa arrives? Ticking live every second!
            </p>
          </div>

          {/* Time digits */}
          {timeLeft.isPast ? (
            <div className="text-center py-12 relative z-10 space-y-3">
              <span className="text-6xl sm:text-7xl">🎄</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-amber-300">
                Merry Christmas 2026!
              </h2>
              <p className="text-white/80 text-sm">
                The holiday season is here! Enjoy peace, warmth, and joyful moments with family.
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

          {/* Bottom Interactive Cheer Button */}
          <div className="text-center mt-8 relative z-10">
            <button
              type="button"
              onClick={triggerSnowConfetti}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-bold transition-all cursor-pointer"
            >
              <span>❄️ Send Snow Flurry Cheer</span>
            </button>
          </div>
        </div>
      </div>

      {!isFullscreen && <SeasonalToolContentSection tool={tool} />}
    </>
  );
}
