import { useEffect, useId, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { RotateCcw, RotateCw, Volume2, VolumeX } from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { ToolContentSection } from '../components/seo/ToolContentSection';
import { getToolBySlug } from '../config/tools';
import { cryptoRandomInt } from '../lib/random/engine';
import { soundEngine } from '../lib/sound/audio';
import { trackEvent } from '../lib/analytics/tracker';
import { useWheelStore } from '../stores/useWheelStore';

type CoinSide = 'H' | 'T';

interface RealisticCoinProps {
  side: CoinSide;
  headsLabel: string;
  tailsLabel: string;
  rotationDeg: number;
  flipping: boolean;
  index: number;
  size: 'lg' | 'md' | 'sm';
  reducedMotion: boolean;
}

const COIN_SIZE_CLASS: Record<'lg' | 'md' | 'sm', string> = {
  lg: 'w-40 h-40 sm:w-44 sm:h-44',
  md: 'w-28 h-28 sm:w-32 sm:h-32',
  sm: 'w-20 h-20 sm:w-24 sm:h-24',
};

function RealisticCoin({
  side,
  headsLabel,
  tailsLabel,
  rotationDeg,
  flipping,
  index,
  size,
  reducedMotion,
}: RealisticCoinProps) {
  const uid = useId().replace(/:/g, '');
  const sizeClass = COIN_SIZE_CLASS[size];
  const displayHeads = headsLabel.trim() || 'Heads';
  const displayTails = tailsLabel.trim() || 'Tails';

  return (
    <div
      className={`${sizeClass} relative perspective-1000 select-none`}
      aria-label={`Coin ${index + 1}: ${side === 'H' ? displayHeads : displayTails}`}
    >
      {/* Dynamic floor shadow that shrinks when coin lifts into the air */}
      <motion.div
        aria-hidden="true"
        animate={
          flipping && !reducedMotion
            ? { scaleX: [1, 0.58, 1], opacity: [0.32, 0.14, 0.32] }
            : { scaleX: 1, opacity: 0.3 }
        }
        transition={{ duration: 0.72, ease: 'easeInOut' }}
        className="pointer-events-none absolute -bottom-3.5 left-1/2 -translate-x-1/2 w-[78%] h-3 rounded-full bg-slate-900/45 dark:bg-black/70 blur-[4px]"
      />

      {/* 3D Toss Arc + Multi-Turn Rotation */}
      <motion.div
        initial={false}
        animate={{
          y: flipping && !reducedMotion ? [0, -54, -64, -18, 0] : 0,
          rotateX: rotationDeg,
          scale: flipping && !reducedMotion ? [1, 1.08, 1.04, 1] : 1,
        }}
        transition={{
          duration: reducedMotion ? 0.12 : 0.74,
          delay: Math.min(index * 0.04, 0.2),
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative w-full h-full preserve-3d"
      >
        {/* Metallic Edge Thickness Stack */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-amber-700/90 border border-amber-500/80"
          style={{ transform: 'translateZ(-2.5px)' }}
        />

        {/* HEADS FACE (0deg) — Brushed Gold Embossed Medallion */}
        <div
          className="absolute inset-0 backface-hidden rounded-full overflow-hidden shadow-[0_8px_20px_rgba(120,53,15,0.32)]"
          style={{ transform: 'translateZ(2.5px)' }}
        >
          <svg viewBox="0 0 160 160" className="w-full h-full">
            <defs>
              <radialGradient id={`goldRim-${uid}`} cx="32%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#FEF08A" />
                <stop offset="45%" stopColor="#EAB308" />
                <stop offset="82%" stopColor="#B45309" />
                <stop offset="100%" stopColor="#78350F" />
              </radialGradient>
              <linearGradient id={`goldFace-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FEF9C3" />
                <stop offset="38%" stopColor="#FACC15" />
                <stop offset="72%" stopColor="#D97706" />
                <stop offset="100%" stopColor="#FDE047" />
              </linearGradient>
              <linearGradient id={`goldSheen-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.52" />
                <stop offset="42%" stopColor="#FFFFFF" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Outer metallic rim */}
            <circle cx="80" cy="80" r="78" fill={`url(#goldRim-${uid})`} />
            {/* Reeded/ridged coin edge pattern */}
            <circle
              cx="80"
              cy="80"
              r="73.5"
              fill="none"
              stroke="#FEF08A"
              strokeWidth="2.5"
              strokeDasharray="2.8 2.8"
              opacity="0.85"
            />
            {/* Inner recessed metallic field */}
            <circle cx="80" cy="80" r="66" fill={`url(#goldFace-${uid})`} stroke="#92400E" strokeWidth="1.8" />
            <circle cx="80" cy="80" r="60" fill="none" stroke="#FEF9C3" strokeWidth="1.2" opacity="0.7" />

            {/* Crown Emblem */}
            <path
              d="M62 56 L68 42 L80 51 L92 42 L98 56 Z"
              fill="#78350F"
              stroke="#FEF08A"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Bold Embossed H */}
            <text
              x="80"
              y="91"
              textAnchor="middle"
              dominantBaseline="central"
              fill="#451A03"
              fontSize="44"
              fontWeight="900"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
              style={{ filter: 'drop-shadow(0 1px 0 rgba(254,249,195,0.8))' }}
            >
              H
            </text>
            {/* Custom Label */}
            <text
              x="80"
              y="124"
              textAnchor="middle"
              fill="#451A03"
              fontSize="13"
              fontWeight="800"
              letterSpacing="0.06em"
            >
              {displayHeads.slice(0, 12).toUpperCase()}
            </text>

            {/* Specular Light Reflection */}
            <ellipse cx="56" cy="48" rx="44" ry="26" transform="rotate(-28 56 48)" fill={`url(#goldSheen-${uid})`} />
          </svg>
        </div>

        {/* TAILS FACE (pre-rotated 180deg along X so upright when landing on 180deg) — Brushed Silver */}
        <div
          className="absolute inset-0 backface-hidden rounded-full overflow-hidden shadow-[0_8px_20px_rgba(15,23,42,0.3)]"
          style={{ transform: 'rotateX(180deg) translateZ(2.5px)' }}
        >
          <svg viewBox="0 0 160 160" className="w-full h-full">
            <defs>
              <radialGradient id={`silverRim-${uid}`} cx="32%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#F8FAFC" />
                <stop offset="45%" stopColor="#CBD5E1" />
                <stop offset="82%" stopColor="#64748B" />
                <stop offset="100%" stopColor="#334155" />
              </radialGradient>
              <linearGradient id={`silverFace-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="40%" stopColor="#E2E8F0" />
                <stop offset="76%" stopColor="#94A3B8" />
                <stop offset="100%" stopColor="#F1F5F9" />
              </linearGradient>
              <linearGradient id={`silverSheen-${uid}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
                <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
            </defs>

            <circle cx="80" cy="80" r="78" fill={`url(#silverRim-${uid})`} />
            <circle
              cx="80"
              cy="80"
              r="73.5"
              fill="none"
              stroke="#F8FAFC"
              strokeWidth="2.5"
              strokeDasharray="2.8 2.8"
              opacity="0.9"
            />
            <circle cx="80" cy="80" r="66" fill={`url(#silverFace-${uid})`} stroke="#475569" strokeWidth="1.8" />
            <circle cx="80" cy="80" r="60" fill="none" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.8" />

            {/* Compass Star Emblem */}
            <polygon
              points="80,34 85,46 97,49 85,53 80,64 75,53 63,49 75,46"
              fill="#334155"
              stroke="#F8FAFC"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Bold Embossed T */}
            <text
              x="80"
              y="91"
              textAnchor="middle"
              dominantBaseline="central"
              fill="#0F172A"
              fontSize="44"
              fontWeight="900"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
              style={{ filter: 'drop-shadow(0 1px 0 rgba(255,255,255,0.85))' }}
            >
              T
            </text>
            <text
              x="80"
              y="124"
              textAnchor="middle"
              fill="#0F172A"
              fontSize="13"
              fontWeight="800"
              letterSpacing="0.06em"
            >
              {displayTails.slice(0, 12).toUpperCase()}
            </text>

            <ellipse cx="56" cy="48" rx="44" ry="26" transform="rotate(-28 56 48)" fill={`url(#silverSheen-${uid})`} />
          </svg>
        </div>
      </motion.div>
    </div>
  );
}

export function CoinFlipPage() {
  const tool = getToolBySlug('coin-flip')!;
  const soundEnabled = useWheelStore((s) => s.customization.soundEnabled);
  const toggleSound = useWheelStore((s) => s.toggleSound);

  const [coinCount, setCoinCount] = useState(1);
  const [headsLabel, setHeadsLabel] = useState('Heads');
  const [tailsLabel, setTailsLabel] = useState('Tails');
  const [flipping, setFlipping] = useState(false);
  const [coins, setCoins] = useState<CoinSide[]>(['H']);
  const [rotations, setRotations] = useState<number[]>([0]);
  const [stats, setStats] = useState({ H: 0, T: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  const flipTimerRef = useRef<number | null>(null);

  useEffect(() => {
    soundEngine.setMuted(!soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }
    return () => {
      if (flipTimerRef.current !== null) {
        window.clearTimeout(flipTimerRef.current);
      }
    };
  }, []);

  const flip = () => {
    if (flipping) return;
    const safeCount = Math.max(1, Math.min(10, coinCount));
    const outcomes: CoinSide[] = Array.from({ length: safeCount }, () =>
      cryptoRandomInt(2) === 0 ? 'H' : 'T'
    );

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReducedMotion(prefersReduced);

    setFlipping(true);
    if (soundEnabled) {
      soundEngine.playCoin();
    }

    // Advance each coin by full 360-degree turns so it always lands strictly on 0deg (Heads) or 180deg (Tails)
    setRotations((prev) =>
      outcomes.map((side, idx) => {
        const current = prev[idx] ?? 0;
        const baseTurns = Math.floor(current / 360) * 360;
        const extraTurns = prefersReduced ? 0 : 1440; // 4 full flips
        const targetOffset = side === 'H' ? 0 : 180;
        return baseTurns + extraTurns + targetOffset;
      })
    );
    setCoins(outcomes);

    if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
    flipTimerRef.current = window.setTimeout(() => {
      flipTimerRef.current = null;
      setStats((prev) => ({
        H: prev.H + outcomes.filter((o) => o === 'H').length,
        T: prev.T + outcomes.filter((o) => o === 'T').length,
      }));
      setFlipping(false);
      trackEvent('coin_flip', { tool: 'coin-flip', entry_count: coinCount });
      trackEvent('tool_used', { tool: 'coin-flip' });
    }, prefersReduced ? 130 : 760);
  };

  const handleCoinCountChange = (nextCount: number) => {
    if (flipping) return;
    const clamped = Math.max(1, Math.min(10, nextCount));
    setCoinCount(clamped);
    setCoins(Array.from({ length: clamped }, () => 'H'));
    setRotations(Array.from({ length: clamped }, () => 0));
  };

  const totalFlips = stats.H + stats.T;
  const headsPct = totalFlips > 0 ? Math.round((stats.H / totalFlips) * 100) : 50;
  const coinVisualSize: 'lg' | 'md' | 'sm' =
    coins.length === 1 ? 'lg' : coins.length <= 4 ? 'md' : 'sm';

  const latestHeads = coins.filter((c) => c === 'H').length;
  const latestTails = coins.length - latestHeads;

  return (
    <>
      <SeoHead
        title={tool.seoTitle}
        description={tool.seoDescription}
        toolSlug={tool.slug}
        faqs={tool.faqs}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: tool.name, path: tool.path },
        ]}
      />

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Coin Flip Online
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Flip a coin online with realistic 3D animation, custom labels, and 1 to 10 coin toss counts.
            </p>
          </div>

          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute coin flip sound' : 'Enable coin flip sound'}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
            <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Metallic Coin Stage */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 sm:p-8 flex flex-col items-center justify-between min-h-[420px] space-y-6">
            <div className="text-center min-h-[44px]">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {flipping
                  ? 'Tossing in mid-air…'
                  : coins.length === 1
                  ? 'Landed Side'
                  : `Latest Toss (${coins.length} coins)`}
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                {flipping
                  ? '…'
                  : coins.length === 1
                  ? coins[0] === 'H'
                    ? headsLabel.trim() || 'Heads'
                    : tailsLabel.trim() || 'Tails'
                  : `${latestHeads} ${headsLabel.trim() || 'Heads'} · ${latestTails} ${tailsLabel.trim() || 'Tails'}`}
              </div>
            </div>

            <button
              type="button"
              onClick={flip}
              disabled={flipping}
              aria-label={`Flip ${coinCount === 1 ? 'coin' : `${coinCount} coins`}`}
              className="w-full min-h-[215px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-b from-slate-50 to-slate-100/90 dark:from-slate-950 dark:to-slate-900 p-6 flex flex-wrap items-center justify-center gap-6 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
            >
              {coins.map((side, idx) => (
                <RealisticCoin
                  key={idx}
                  side={side}
                  headsLabel={headsLabel}
                  tailsLabel={tailsLabel}
                  rotationDeg={rotations[idx] ?? 0}
                  flipping={flipping}
                  index={idx}
                  size={coinVisualSize}
                  reducedMotion={reducedMotion}
                />
              ))}
            </button>

            <button
              type="button"
              onClick={flip}
              disabled={flipping}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              <RotateCw className="w-4 h-4" />
              <span>
                {flipping
                  ? 'Flipping…'
                  : `Flip ${coinCount === 1 ? 'Coin' : `${coinCount} Coins`}`}
              </span>
            </button>
          </div>

          {/* Controls & Stats */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-5">
            <label className="block space-y-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
              <div className="flex justify-between">
                <span>Number of Coins</span>
                <span className="font-mono tabular-nums font-semibold">{coinCount}</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                disabled={flipping}
                value={coinCount}
                onChange={(e) => handleCoinCountChange(Number(e.target.value))}
                className="w-full accent-violet-600 disabled:opacity-55"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Heads Label (Gold)</span>
                <input
                  type="text"
                  maxLength={20}
                  disabled={flipping}
                  value={headsLabel}
                  onChange={(e) => setHeadsLabel(e.target.value)}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-slate-900 dark:text-slate-100 disabled:opacity-55"
                />
              </label>
              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Tails Label (Silver)</span>
                <input
                  type="text"
                  maxLength={20}
                  disabled={flipping}
                  value={tailsLabel}
                  onChange={(e) => setTailsLabel(e.target.value)}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-slate-900 dark:text-slate-100 disabled:opacity-55"
                />
              </label>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                  Distribution ({totalFlips} total coins)
                </span>
                {totalFlips > 0 && (
                  <button
                    type="button"
                    disabled={flipping}
                    onClick={() => setStats({ H: 0, T: 0 })}
                    className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 disabled:opacity-45 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              <div className="h-2.5 rounded-full bg-slate-400 dark:bg-slate-600 overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-all duration-300"
                  style={{ width: `${headsPct}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                  <div className="text-xs text-slate-600 dark:text-slate-400 truncate">
                    {headsLabel.trim() || 'Heads'}
                  </div>
                  <div className="text-xl font-bold font-mono tabular-nums text-amber-700 dark:text-amber-400">
                    {stats.H} ({totalFlips ? `${headsPct}%` : '0%'})
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                  <div className="text-xs text-slate-600 dark:text-slate-400 truncate">
                    {tailsLabel.trim() || 'Tails'}
                  </div>
                  <div className="text-xl font-bold font-mono tabular-nums text-slate-700 dark:text-slate-200">
                    {stats.T} ({totalFlips ? `${100 - headsPct}%` : '0%'})
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ToolContentSection tool={tool} />
    </>
  );
}
