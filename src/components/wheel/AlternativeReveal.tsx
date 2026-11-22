import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Gift, Layers, Shuffle, Sparkles, SquareStack } from 'lucide-react';
import { RevealStyle, WheelEntry } from '../../types';
import { soundEngine } from '../../lib/sound/audio';
import { REVEAL_STYLE_DEFINITIONS } from '../../lib/reveal/actions';

interface AlternativeRevealProps {
  style: Exclude<RevealStyle, 'wheel'>;
  entries: WheelEntry[];
  isSpinning: boolean;
  soundEnabled: boolean;
  spinRequest: {
    id: number;
    winnerId: string;
    onComplete: () => void;
  } | null;
  onSpinTrigger: () => void;
  compact?: boolean;
}

type RevealPhase = 'idle' | 'active' | 'revealed';

interface SlotReelState {
  prev: string;
  current: string;
  next: string;
  locked: boolean;
}

const DEFAULT_REELS: [SlotReelState, SlotReelState, SlotReelState] = [
  { prev: 'Ready', current: 'Pick', next: 'Spin', locked: false },
  { prev: 'Fair', current: 'Your', next: 'Draw', locked: false },
  { prev: 'Fast', current: 'Winner', next: 'Now', locked: false },
];

export function AlternativeReveal({
  style,
  entries,
  isSpinning,
  soundEnabled,
  spinRequest,
  onSpinTrigger,
  compact = false,
}: AlternativeRevealProps) {
  const active = useMemo(
    () => entries.filter((e) => e.enabled && e.label.trim().length > 0),
    [entries]
  );

  const [phase, setPhase] = useState<RevealPhase>('idle');
  const [displayLabel, setDisplayLabel] = useState<string>(active[0]?.label ?? 'Add entries');
  const [neighborLabels, setNeighborLabels] = useState<[string, string]>([
    active[1]?.label ?? active[0]?.label ?? '',
    active[2]?.label ?? active[0]?.label ?? '',
  ]);
  const [reels, setReels] = useState<[SlotReelState, SlotReelState, SlotReelState]>(DEFAULT_REELS);
  const [spotlightX, setSpotlightX] = useState<number>(50);
  const [shuffleStep, setShuffleStep] = useState<number>(0);

  const lastHandledRef = useRef<number>(0);
  const activeRef = useRef(active);
  activeRef.current = active;

  // Reset stage cleanly whenever reveal style switches while idle
  useEffect(() => {
    if (!isSpinning && !spinRequest) {
      setPhase('idle');
      setSpotlightX(50);
      setShuffleStep(0);
      if (active.length > 0) {
        setDisplayLabel(active[0].label);
        setNeighborLabels([
          active[1 % active.length].label,
          active[2 % active.length].label,
        ]);
        setReels([
          {
            prev: active[active.length - 1].label,
            current: active[0].label,
            next: active[1 % active.length].label,
            locked: false,
          },
          {
            prev: active[0].label,
            current: active[1 % active.length].label,
            next: active[2 % active.length].label,
            locked: false,
          },
          {
            prev: active[1 % active.length].label,
            current: active[2 % active.length].label,
            next: active[3 % active.length].label,
            locked: false,
          },
        ]);
      } else {
        setDisplayLabel('Add entries to begin');
        setReels(DEFAULT_REELS);
      }
    }
  }, [style, active, isSpinning, spinRequest]);

  // Execute reveal choreography toward the predetermined Web Crypto winner
  useEffect(() => {
    if (!spinRequest || spinRequest.id === lastHandledRef.current) return;
    lastHandledRef.current = spinRequest.id;

    const pool = activeRef.current;
    const winner = pool.find((e) => e.id === spinRequest.winnerId) ?? pool[0];
    if (!winner) return;

    const winnerIdx = Math.max(
      0,
      pool.findIndex((e) => e.id === winner.id)
    );
    const getAt = (idx: number) => pool[((idx % pool.length) + pool.length) % pool.length].label;

    let cancelled = false;
    let completed = false;
    const timeouts: number[] = [];
    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
      timeouts.push(id);
      return id;
    };

    const currentRequest = spinRequest;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const finishReveal = (holdMs: number) => {
      if (cancelled) return;
      setPhase('revealed');
      setDisplayLabel(winner.label);
      setNeighborLabels([getAt(winnerIdx - 1), getAt(winnerIdx + 1)]);
      setSpotlightX(50);
      setReels([
        { prev: getAt(winnerIdx - 1), current: winner.label, next: getAt(winnerIdx + 1), locked: true },
        { prev: getAt(winnerIdx - 1), current: winner.label, next: getAt(winnerIdx + 1), locked: true },
        { prev: getAt(winnerIdx - 1), current: winner.label, next: getAt(winnerIdx + 1), locked: true },
      ]);

      schedule(() => {
        if (!cancelled && !completed) {
          completed = true;
          currentRequest.onComplete();
        }
      }, prefersReduced ? 120 : holdMs);
    };

    setPhase('active');

    if (prefersReduced) {
      schedule(() => finishReveal(120), 220);
      return () => {
        cancelled = true;
        timeouts.forEach((id) => window.clearTimeout(id));
      };
    }

    if (style === 'mystery-box') {
      // Suspenseful shake cadence then pop open with bright reveal
      const shakeSteps = 8;
      for (let i = 0; i < shakeSteps; i++) {
        schedule(() => {
          setShuffleStep(i + 1);
          if (soundEnabled && i % 2 === 0) {
            soundEngine.playTick(0.45 + i * 0.05);
          }
        }, i * 165);
      }
      schedule(() => {
        if (soundEnabled) soundEngine.playBoxOpen();
        finishReveal(520);
      }, shakeSteps * 165 + 140);
    } else if (style === 'slot-machine') {
      // Smooth reel cycling with sequential mechanical stops: Reel 0 -> Reel 1 -> Reel 2
      const totalDuration = 2400;
      const stopTimes = [1150, 1750, 2320];
      const lockedFlags: [boolean, boolean, boolean] = [false, false, false];
      const start = performance.now();
      let tick = 0;

      const stepReels = () => {
        if (cancelled) return;
        const elapsed = performance.now() - start;
        tick++;

        const nextReels = [0, 1, 2].map((colIdx) => {
          const shouldLock = elapsed >= stopTimes[colIdx];
          if (shouldLock && !lockedFlags[colIdx]) {
            lockedFlags[colIdx] = true;
            if (soundEnabled) soundEngine.playReelStop(colIdx);
          }
          if (lockedFlags[colIdx]) {
            return {
              prev: getAt(winnerIdx - 1),
              current: winner.label,
              next: getAt(winnerIdx + 1),
              locked: true,
            };
          }
          const offset = tick * (colIdx + 2) + colIdx * 3;
          return {
            prev: getAt(offset - 1),
            current: getAt(offset),
            next: getAt(offset + 1),
            locked: false,
          };
        }) as [SlotReelState, SlotReelState, SlotReelState];

        setReels(nextReels);
        if (soundEnabled && tick % 2 === 0 && !lockedFlags[2]) {
          soundEngine.playTick(Math.max(0.15, 1 - elapsed / totalDuration));
        }

        if (elapsed < totalDuration) {
          const delay = elapsed > 1800 ? 115 : elapsed > 1100 ? 85 : 65;
          schedule(stepReels, delay);
        } else {
          finishReveal(460);
        }
      };

      stepReels();
    } else if (style === 'card-flip') {
      // Brief deck shuffle beats, then crisp 3D card flip
      const shuffleBeats = 6;
      for (let i = 0; i < shuffleBeats; i++) {
        schedule(() => {
          setShuffleStep(i + 1);
          setDisplayLabel(getAt(i * 3 + 1));
          if (soundEnabled && i % 2 === 0) {
            soundEngine.playTick(0.6);
          }
        }, i * 170);
      }
      schedule(() => {
        if (soundEnabled) soundEngine.playCardFlip();
        finishReveal(560);
      }, shuffleBeats * 170 + 140);
    } else if (style === 'spotlight') {
      // Smooth overhead spotlight sweep across stage before locking dead center
      const sweepPositions = [18, 82, 26, 74, 34, 66, 44, 56, 50];
      let elapsedAccum = 0;
      sweepPositions.forEach((pos, idx) => {
        const stepDelay = idx === 0 ? 40 : 165 + idx * 24;
        elapsedAccum += stepDelay;
        schedule(() => {
          setSpotlightX(pos);
          setDisplayLabel(idx === sweepPositions.length - 1 ? winner.label : getAt(idx * 2 + 1));
          if (soundEnabled) {
            soundEngine.playTick(Math.max(0.2, 1 - idx / sweepPositions.length));
          }
        }, elapsedAccum);
      });
      schedule(() => finishReveal(520), elapsedAccum + 240);
    } else {
      // Name Shuffle: smooth ease-out deceleration without strobe flicker
      const totalSteps = 18;
      let elapsedAccum = 0;
      for (let i = 0; i < totalSteps; i++) {
        const progress = i / (totalSteps - 1);
        const stepDelay = Math.round(70 + Math.pow(progress, 2.35) * 210);
        elapsedAccum += stepDelay;
        schedule(() => {
          const idx = i === totalSteps - 1 ? winnerIdx : (winnerIdx + totalSteps - i) % pool.length;
          setDisplayLabel(getAt(idx));
          setNeighborLabels([getAt(idx - 1), getAt(idx + 1)]);
          setShuffleStep(i + 1);
          if (soundEnabled) {
            soundEngine.playTick(Math.max(0.15, 1 - progress));
          }
        }, elapsedAccum);
      }
      schedule(() => finishReveal(460), elapsedAccum + 220);
    }

    return () => {
      cancelled = true;
      timeouts.forEach((id) => window.clearTimeout(id));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinRequest]);

  const styleIcons: Record<Exclude<RevealStyle, 'wheel'>, typeof Gift> = {
    'mystery-box': Gift,
    'slot-machine': Layers,
    'card-flip': SquareStack,
    'name-shuffle': Shuffle,
    spotlight: Sparkles,
  };

  const Icon = styleIcons[style];
  const stageDef = REVEAL_STYLE_DEFINITIONS[style];
  const canInteract = !isSpinning && active.length > 0;

  return (
    <div
      className={`w-full max-w-[490px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-col items-center justify-center text-center ${
        compact ? 'p-3 sm:p-4 min-h-0 space-y-2' : 'p-5 sm:p-7 min-h-[370px] space-y-5'
      }`}
    >
      <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
        <Icon className="w-4 h-4 text-violet-600 dark:text-violet-400" />
        <span>{stageDef.stageTitle}</span>
      </div>

      {/* 1. PREMIUM MYSTERY BOX */}
      {style === 'mystery-box' && (
        <button
          type="button"
          onClick={onSpinTrigger}
          disabled={!canInteract}
          aria-label={canInteract ? stageDef.primaryAction : stageDef.loadingAction}
          className={`group relative w-full max-w-[340px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-b from-white to-slate-100 dark:from-slate-900 dark:to-slate-950 flex flex-col items-center justify-center overflow-hidden cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
            compact ? 'min-h-[148px] p-3' : 'min-h-[240px] p-6'
          }`}
        >
          {/* Celebration Glow Behind Open Box */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
              phase === 'revealed' ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              background:
                'radial-gradient(circle at 50% 42%, rgba(250, 204, 21, 0.28), rgba(124, 58, 237, 0.14) 48%, transparent 74%)',
            }}
          />

          {/* Emerging Winner Card */}
          <motion.div
            initial={false}
            animate={
              phase === 'revealed'
                ? { opacity: 1, y: compact ? -4 : -10, scale: 1 }
                : { opacity: 0, y: 26, scale: 0.85 }
            }
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className={`relative z-20 w-full flex items-center justify-center ${
              compact ? 'mb-1 min-h-[24px]' : 'mb-2 min-h-[56px]'
            }`}
          >
            {phase === 'revealed' && (
              <div className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border-2 border-amber-400 dark:border-amber-500 shadow-lg max-w-full">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  Winner Revealed
                </span>
                <span className={`block font-extrabold text-slate-900 dark:text-white break-words ${compact ? 'text-base' : 'text-lg sm:text-xl'}`}>
                  {displayLabel}
                </span>
              </div>
            )}
          </motion.div>

          {/* 3D Layered Gift Box SVG */}
          <motion.div
            animate={
              phase === 'active'
                ? {
                    rotate: [-4, 4, -5, 5, -3, 3, 0],
                    y: [0, -5, 0, -4, 0],
                  }
                : { rotate: 0, y: 0 }
            }
            transition={{ duration: 0.55, repeat: phase === 'active' ? Infinity : 0 }}
            className={`relative z-10 flex items-center justify-center ${
              compact ? 'w-24 h-20' : 'w-36 h-32'
            }`}
          >
            <svg viewBox="0 0 180 155" className="w-full h-full drop-shadow-lg overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id="rpfBoxFront" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7C3AED" />
                  <stop offset="100%" stopColor="#4C1D95" />
                </linearGradient>
                <linearGradient id="rpfBoxSide" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#5B21B6" />
                  <stop offset="100%" stopColor="#3B0764" />
                </linearGradient>
                <linearGradient id="rpfBoxGold" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#FDE047" />
                  <stop offset="50%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#D97706" />
                </linearGradient>
                <linearGradient id="rpfLidTop" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#A78BFA" />
                  <stop offset="100%" stopColor="#6D28D9" />
                </linearGradient>
              </defs>

              {/* Soft Ground Shadow */}
              <ellipse cx="90" cy="144" rx="58" ry="8" fill="rgba(15,23,42,0.22)" />

              {/* Box Interior Cavity (visible when lid pops open) */}
              <polygon points="34,64 90,48 146,64 90,82" fill="#1E1B4B" />

              {/* Left Front Face */}
              <polygon points="34,64 90,82 90,138 34,120" fill="url(#rpfBoxFront)" />
              {/* Right Shaded Face */}
              <polygon points="90,82 146,64 146,120 90,138" fill="url(#rpfBoxSide)" />

              {/* Vertical Ribbon Strips */}
              <polygon points="56,71 68,75 68,131 56,127" fill="url(#rpfBoxGold)" />
              <polygon points="112,75 124,71 124,127 112,131" fill="url(#rpfBoxGold)" />

              {/* Animated Hinged Lid + Bow */}
              <motion.g
                initial={false}
                animate={
                  phase === 'revealed'
                    ? { y: -30, x: 18, rotate: 24, opacity: 0.92 }
                    : phase === 'active'
                    ? { y: [0, -5, 0], rotate: [0, -2, 2, 0] }
                    : { y: 0, x: 0, rotate: 0, opacity: 1 }
                }
                transition={{
                  duration: phase === 'revealed' ? 0.45 : 0.35,
                  repeat: phase === 'active' ? Infinity : 0,
                }}
                style={{ transformOrigin: '146px 56px' }}
              >
                {/* Lid Top */}
                <polygon points="28,54 90,34 152,54 90,74" fill="url(#rpfLidTop)" />
                {/* Lid Left Skirt */}
                <polygon points="28,54 90,74 90,86 28,66" fill="#6D28D9" />
                {/* Lid Right Skirt */}
                <polygon points="90,74 152,54 152,66 90,86" fill="#4C1D95" />
                {/* Lid Ribbons */}
                <polygon points="52,46 66,42 128,62 114,66" fill="url(#rpfBoxGold)" />
                <polygon points="114,42 128,46 66,66 52,62" fill="url(#rpfBoxGold)" />
                {/* Sculpted Bow */}
                <path
                  d="M90 48 C72 24, 50 38, 72 52 C80 56, 86 52, 90 48 Z"
                  fill="url(#rpfBoxGold)"
                />
                <path
                  d="M90 48 C108 24, 130 38, 108 52 C100 56, 94 52, 90 48 Z"
                  fill="url(#rpfBoxGold)"
                />
                <circle cx="90" cy="49" r="6.5" fill="#FDE047" stroke="#B45309" strokeWidth="1.5" />
              </motion.g>

              {/* Sparkle Bursts on Open */}
              {phase === 'revealed' && (
                <g fill="#F59E0B">
                  <circle cx="32" cy="24" r="3.5" />
                  <circle cx="148" cy="20" r="3" />
                  <circle cx="90" cy="10" r="4" />
                  <circle cx="52" cy="14" r="2.2" fill="#8B5CF6" />
                  <circle cx="132" cy="30" r="2.4" fill="#10B981" />
                </g>
              )}
            </svg>
          </motion.div>

          <span className="relative z-10 mt-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            {phase === 'active'
              ? 'Unsealing mystery box…'
              : phase === 'revealed'
              ? 'Click box to open another draw'
              : active.length > 0
              ? 'Click the mystery box or press the button below'
              : 'Add entries to unlock'}
          </span>
        </button>
      )}

      {/* 2. PREMIUM SLOT MACHINE */}
      {style === 'slot-machine' && (
        <div className={`w-full ${compact ? 'space-y-2' : 'space-y-3'}`}>
          <button
            type="button"
            onClick={onSpinTrigger}
            disabled={!canInteract}
            aria-label={canInteract ? stageDef.primaryAction : stageDef.loadingAction}
            className={`w-full rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 shadow-xl text-left cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
              compact ? 'p-2.5' : 'p-3.5 sm:p-4'
            }`}
          >
            {/* Top Status Light Strip */}
            <div className={`flex items-center justify-between px-1 ${compact ? 'mb-2' : 'mb-3'}`}>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {reels.map((reel, idx) => (
                  <span
                    key={idx}
                    className={`w-2.5 h-2.5 rounded-full transition-colors ${
                      reel.locked
                        ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]'
                        : phase === 'active'
                        ? 'bg-amber-400 animate-pulse'
                        : 'bg-slate-600'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[10px] font-mono font-semibold uppercase tracking-widest text-slate-300">
                {phase === 'active'
                  ? 'Reels Spinning'
                  : phase === 'revealed'
                  ? '3-of-3 Locked'
                  : 'Ready to Spin'}
              </span>
            </div>

            {/* 3 Vertical Cylindrical Reels */}
            <div className="relative grid grid-cols-3 gap-2 sm:gap-2.5">
              {/* Payline Accent Indicator */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-lg border-y z-20 transition-colors ${
                  compact ? 'h-8' : 'h-11'
                } ${
                  phase === 'revealed'
                    ? 'border-amber-400/90 bg-amber-400/10'
                    : 'border-violet-400/45 bg-violet-500/5'
                }`}
              />

              {reels.map((reel, idx) => (
                <div
                  key={idx}
                  className={`relative rounded-xl border overflow-hidden flex flex-col items-center justify-between px-1.5 bg-white dark:bg-slate-900 transition-colors ${
                    compact ? 'h-24 py-1.5' : 'h-32 py-2.5'
                  } ${
                    reel.locked
                      ? 'border-amber-400 shadow-[inset_0_0_0_1px_rgba(251,191,36,0.4)]'
                      : 'border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {/* Cylindrical Top & Bottom Depth Vignette */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-slate-900/25 dark:from-black/60 to-transparent z-10"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-slate-900/25 dark:from-black/60 to-transparent z-10"
                  />

                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 truncate max-w-full select-none">
                    {reel.prev}
                  </span>
                  <span
                    className={`relative z-10 text-xs sm:text-sm font-extrabold truncate max-w-full px-1 transition-transform ${
                      reel.locked
                        ? 'text-violet-700 dark:text-violet-300 scale-105'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {reel.current}
                  </span>
                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 truncate max-w-full select-none">
                    {reel.next}
                  </span>
                </div>
              ))}
            </div>
          </button>

          {/* Full Untruncated Winner Display Strip (handles long names cleanly) */}
          <div
            className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 flex items-center justify-center ${
              compact ? 'min-h-[36px] py-1.5' : 'min-h-[54px] py-2.5'
            }`}
          >
            {phase === 'revealed' ? (
              <div className="flex items-center gap-2 max-w-full">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white break-words">
                  {displayLabel}
                </span>
              </div>
            ) : (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {phase === 'active'
                  ? 'Stopping reels sequentially…'
                  : 'Reels stop one by one to reveal the winner'}
              </span>
            )}
          </div>
        </div>
      )}

      {/* 3. PREMIUM 3D CARD FLIP (NEVER MIRRORED OR UPSIDE DOWN) */}
      {style === 'card-flip' && (
        <div className="w-full flex flex-col items-center">
          <button
            type="button"
            onClick={onSpinTrigger}
            disabled={!canInteract}
            aria-label={canInteract ? stageDef.primaryAction : stageDef.loadingAction}
            className={`relative w-full perspective-1000 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-2xl ${
              compact ? 'max-w-[230px] h-[156px]' : 'max-w-[270px] h-[224px]'
            }`}
          >
            {/* Layered Multi-Card Deck Depth Underneath */}
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-200 dark:bg-slate-800/90"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
            />

            {/* Active 3D Flipping Card */}
            <motion.div
              initial={false}
              animate={{
                rotateY: phase === 'revealed' ? 180 : 0,
                x: phase === 'active' ? [0, -14, 14, -8, 8, 0] : 0,
                rotateZ: phase === 'active' ? [0, -3, 3, -2, 0] : 0,
              }}
              transition={
                phase === 'revealed'
                  ? { duration: 0.62, ease: [0.22, 1, 0.36, 1] }
                  : { duration: 0.55, repeat: phase === 'active' ? Infinity : 0 }
              }
              className="relative w-full h-full preserve-3d"
            >
              {/* CARD BACK (0deg) */}
              <div className="absolute inset-0 backface-hidden rounded-2xl border-2 border-indigo-400/50 bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 text-white p-4 shadow-xl flex flex-col items-center justify-center overflow-hidden">
                <div
                  aria-hidden="true"
                  className="absolute inset-2.5 rounded-xl border border-indigo-300/30"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(45deg, rgba(167,139,250,0.08) 0px, rgba(167,139,250,0.08) 6px, transparent 6px, transparent 12px)',
                  }}
                />
                <div className="relative z-10 w-12 h-12 rounded-xl bg-white/10 border border-white/25 flex items-center justify-center mb-3">
                  <SquareStack className="w-6 h-6 text-violet-200" />
                </div>
                <span className="relative z-10 text-sm font-bold tracking-tight text-white">
                  {phase === 'active' ? 'Shuffling Deck…' : 'Draw a Card'}
                </span>
                <span className="relative z-10 text-[11px] text-indigo-200 mt-1 tabular-nums">
                  {active.length} {active.length === 1 ? 'card' : 'cards'} ready
                </span>
              </div>

              {/* CARD FRONT (pre-rotated 180deg so upright & never mirrored when revealed) */}
              <div
                className="absolute inset-0 backface-hidden rounded-2xl border-2 border-violet-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white p-5 shadow-xl flex flex-col justify-between"
                style={{ transform: 'rotateY(180deg)' }}
              >
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-400">
                  <span>Drawn Card</span>
                  <Sparkles className="w-4 h-4" />
                </div>

                <div className="my-auto py-2 px-1 text-center">
                  <div className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white break-words">
                    {displayLabel}
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2">
                  <span>Verified Draw</span>
                  <span className="font-mono tabular-nums">1 / {Math.max(1, active.length)}</span>
                </div>
              </div>
            </motion.div>
          </button>

          <span className={`${compact ? 'mt-2.5' : 'mt-4'} text-xs text-slate-500 dark:text-slate-400`}>
            {phase === 'active'
              ? `Cutting deck (${shuffleStep})…`
              : phase === 'revealed'
              ? 'Click the card to draw again'
              : 'Click the deck to flip a random card'}
          </span>
        </div>
      )}

      {/* 4. PREMIUM STAGE SPOTLIGHT */}
      {style === 'spotlight' && (
        <button
          type="button"
          onClick={onSpinTrigger}
          disabled={!canInteract}
          aria-label={canInteract ? stageDef.primaryAction : stageDef.loadingAction}
          className={`relative w-full rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden flex flex-col items-center justify-center shadow-xl cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
            compact ? 'min-h-[152px] px-4 py-5' : 'min-h-[230px] px-6 py-10'
          }`}
        >
          {/* Overhead Truss Light Fixture */}
          <div
            aria-hidden="true"
            className="absolute top-2 left-1/2 -translate-x-1/2 w-16 h-2 rounded-full bg-slate-700 border border-slate-600"
          />

          {/* Volumetric Sweeping Spotlight Beam Cone */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-all duration-300 ease-out"
            style={{
              background:
                phase === 'revealed'
                  ? `conic-gradient(from 154deg at 50% 4%, transparent 0deg, rgba(254, 240, 138, 0.34) 24deg, rgba(167, 139, 250, 0.34) 28deg, rgba(254, 240, 138, 0.34) 32deg, transparent 54deg)`
                  : `radial-gradient(ellipse 46% 88% at ${spotlightX}% 42%, rgba(167, 139, 250, 0.42), rgba(56, 189, 248, 0.14) 55%, transparent 78%)`,
            }}
          />

          {/* Stage Floor Pool */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 w-56 h-7 rounded-full blur-md transition-opacity duration-300"
            style={{
              background:
                phase === 'revealed'
                  ? 'rgba(254, 240, 138, 0.35)'
                  : 'rgba(139, 92, 246, 0.25)',
            }}
          />

          <span className="relative z-10 text-[11px] font-semibold uppercase tracking-widest text-amber-300 mb-2">
            {phase === 'active'
              ? 'Scanning Stage…'
              : phase === 'revealed'
              ? 'In The Spotlight'
              : 'Click Stage to Reveal'}
          </span>

          <div
            className={`relative z-10 font-extrabold tracking-tight break-words max-w-full transition-all duration-300 ${
              compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
            } ${
              phase === 'revealed'
                ? 'text-white scale-105 drop-shadow-[0_2px_16px_rgba(254,240,138,0.45)]'
                : 'text-slate-100'
            }`}
          >
            {phase === 'idle' && active.length > 0 ? 'Ready on Stage' : displayLabel}
          </div>
        </button>
      )}

      {/* 5. PREMIUM SMOOTH NAME SHUFFLE (FIXED HEIGHT, ZERO CLS) */}
      {style === 'name-shuffle' && (
        <button
          type="button"
          onClick={onSpinTrigger}
          disabled={!canInteract}
          aria-label={canInteract ? stageDef.primaryAction : stageDef.loadingAction}
          className={`w-full rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
            compact ? 'min-h-[140px] px-4 py-3' : 'min-h-[196px] px-5 py-6 gap-2'
          } ${
            phase === 'revealed'
              ? 'border-emerald-500/80 bg-emerald-50/70 dark:bg-emerald-950/35'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
          }`}
        >
          <span className="text-xs font-medium text-slate-400 dark:text-slate-500 truncate max-w-[85%] h-4 select-none">
            {active.length > 1 ? neighborLabels[0] : ''}
          </span>

          <div
            className={`w-full rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-950/70 flex items-center justify-center ${
              compact ? 'py-2 px-3 min-h-[54px]' : 'py-3 px-4 min-h-[76px]'
            }`}
          >
            <div className="flex items-center justify-center gap-2 max-w-full">
              {phase === 'revealed' && (
                <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              <span
                className={`font-extrabold tracking-tight text-slate-900 dark:text-white break-words ${
                  compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'
                }`}
              >
                {displayLabel}
              </span>
            </div>
          </div>

          <span className="text-xs font-medium text-slate-400 dark:text-slate-500 truncate max-w-[85%] h-4 select-none">
            {active.length > 1 ? neighborLabels[1] : ''}
          </span>
        </button>
      )}

      {!compact && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Every reveal style uses the same fair random selection as the wheel.
        </p>
      )}
    </div>
  );
}
