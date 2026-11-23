import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Dices, Trash2, Volume2, VolumeX } from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { ToolContentSection } from '../components/seo/ToolContentSection';
import { PolyhedralDie, DieSides } from '../components/dice/PolyhedralDie';
import { getToolBySlug } from '../config/tools';
import { cryptoRandomRange } from '../lib/random/engine';
import { soundEngine } from '../lib/sound/audio';
import { trackEvent } from '../lib/analytics/tracker';
import { useWheelStore } from '../stores/useWheelStore';

const DICE_TYPES: readonly DieSides[] = [4, 6, 8, 10, 12, 20, 100];

interface RollSnapshot {
  sides: DieSides;
  count: number;
  modifier: number;
  values: number[];
  total: number;
  notation: string;
}

function formatNotation(count: number, sides: DieSides, modifier: number): string {
  return `${count}d${sides}${modifier > 0 ? `+${modifier}` : modifier < 0 ? `${modifier}` : ''}`;
}

export function DiceRollerPage() {
  const tool = getToolBySlug('dice-roller')!;
  const soundEnabled = useWheelStore((s) => s.customization.soundEnabled);
  const toggleSound = useWheelStore((s) => s.toggleSound);

  const [sides, setSides] = useState<DieSides>(6);
  const [count, setCount] = useState(2);
  const [modifier, setModifier] = useState(0);
  const [lastRoll, setLastRoll] = useState<RollSnapshot>({
    sides: 6,
    count: 2,
    modifier: 0,
    values: [4, 6],
    total: 10,
    notation: '2d6',
  });
  const [rolling, setRolling] = useState(false);
  const [rollKey, setRollKey] = useState(0);
  const [history, setHistory] = useState<Array<RollSnapshot & { id: number; time: string }>>([]);

  const rollTimerRef = useRef<number | null>(null);
  const rollSeqRef = useRef(0);

  useEffect(() => {
    soundEngine.setMuted(!soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      if (rollTimerRef.current !== null) {
        window.clearTimeout(rollTimerRef.current);
      }
    };
  }, []);

  const rollDice = () => {
    if (rolling) return;
    const safeCount = Math.max(1, Math.min(20, count));
    const safeModifier = Math.max(-100, Math.min(100, modifier));

    // Capture immutable roll configuration & Web Crypto outcomes up front
    const drawn = Array.from({ length: safeCount }, () => cryptoRandomRange(1, sides));
    const total = drawn.reduce((a, b) => a + b, 0) + safeModifier;
    const notation = formatNotation(safeCount, sides, safeModifier);
    const snapshot: RollSnapshot = {
      sides,
      count: safeCount,
      modifier: safeModifier,
      values: drawn,
      total,
      notation,
    };

    const nextSeq = ++rollSeqRef.current;
    setRolling(true);
    setRollKey(nextSeq);
    if (soundEnabled) {
      soundEngine.playDice();
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (rollTimerRef.current !== null) window.clearTimeout(rollTimerRef.current);
    rollTimerRef.current = window.setTimeout(() => {
      rollTimerRef.current = null;
      setLastRoll(snapshot);
      setHistory((prev) =>
        [{ ...snapshot, id: nextSeq, time: new Date().toLocaleTimeString() }, ...prev].slice(0, 30)
      );
      setRolling(false);
      trackEvent('dice_roll', { tool: 'dice-roller', entry_count: count });
      trackEvent('tool_used', { tool: 'dice-roller' });
    }, prefersReduced ? 120 : 480);
  };

  const handleSelectDie = (nextSides: DieSides) => {
    if (rolling) return;
    setSides(nextSides);
    const previewValues = Array.from({ length: count }, () => nextSides);
    setLastRoll({
      sides: nextSides,
      count,
      modifier,
      values: previewValues,
      total: previewValues.reduce((a, b) => a + b, 0) + modifier,
      notation: formatNotation(count, nextSides, modifier),
    });
  };

  const handleCountChange = (nextRaw: number) => {
    if (rolling) return;
    const n = Math.max(1, Math.min(20, Number.isFinite(nextRaw) ? Math.round(nextRaw) : 1));
    setCount(n);
    const previewValues = Array.from({ length: n }, (_, idx) =>
      lastRoll.sides === sides && lastRoll.values[idx] !== undefined ? lastRoll.values[idx] : sides
    );
    setLastRoll({
      sides,
      count: n,
      modifier,
      values: previewValues,
      total: previewValues.reduce((a, b) => a + b, 0) + modifier,
      notation: formatNotation(n, sides, modifier),
    });
  };

  const handleModifierChange = (nextRaw: number) => {
    if (rolling) return;
    const m = Math.max(-100, Math.min(100, Number.isFinite(nextRaw) ? Math.round(nextRaw) : 0));
    setModifier(m);
  };

  const dieVisualSize: 'lg' | 'md' | 'sm' =
    lastRoll.values.length <= 2 ? 'lg' : lastRoll.values.length <= 8 ? 'md' : 'sm';

  const pendingNotation = formatNotation(count, sides, modifier);
  const configDiffersFromLast =
    pendingNotation !== lastRoll.notation && !rolling;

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
              Dice Roller Online
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Roll a dice online with 3D virtual D4, D6, D8, D10, D12, D20, and D100 dice and modifier totals.
            </p>
          </div>

          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute dice sound effects' : 'Enable dice sound effects'}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
            <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive 3D Dice Tray */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 sm:p-8 flex flex-col items-center justify-between min-h-[420px] space-y-6">
            <div className="text-center">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 font-mono">
                {rolling ? `Rolling ${pendingNotation}…` : `Result (${lastRoll.notation})`}
              </div>
              <div className="text-5xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                {rolling ? '…' : lastRoll.total}
              </div>
              {configDiffersFromLast && (
                <p className="text-[11px] text-violet-700 dark:text-violet-400 mt-1">
                  Next roll: {pendingNotation}
                </p>
              )}
            </div>

            {/* Tactile Clickable Dice Tray */}
            <button
              type="button"
              onClick={rollDice}
              disabled={rolling}
              aria-label={`Roll ${pendingNotation}`}
              className="w-full min-h-[188px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-b from-slate-100 to-slate-200/70 dark:from-slate-950 dark:to-slate-900 p-5 sm:p-6 flex flex-wrap items-center justify-center gap-3 sm:gap-4 shadow-inner cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 overflow-hidden"
            >
              {lastRoll.values.map((val, idx) => (
                <motion.div
                  key={`${rollKey}-${idx}`}
                  initial={
                    rolling
                      ? { y: -24, rotate: idx % 2 === 0 ? -180 : 180, scale: 0.85 }
                      : { y: 0, rotate: 0, scale: 1 }
                  }
                  animate={
                    rolling
                      ? {
                          y: [-22, 6, -8, 0],
                          rotate: [idx % 2 === 0 ? -160 : 160, idx % 2 === 0 ? 20 : -20, 0],
                          scale: [0.88, 1.06, 0.98, 1],
                        }
                      : { y: 0, rotate: 0, scale: 1 }
                  }
                  transition={{
                    duration: 0.44,
                    delay: Math.min(idx * 0.025, 0.16),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <PolyhedralDie
                    sides={lastRoll.sides}
                    value={val}
                    size={dieVisualSize}
                    rolling={rolling}
                  />
                </motion.div>
              ))}
            </button>

            <button
              type="button"
              onClick={rollDice}
              disabled={rolling}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Dices className="w-4 h-4" />
              <span>{rolling ? 'Rolling Dice…' : `Roll ${pendingNotation}`}</span>
            </button>
          </div>

          {/* Controls & Roll Log */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-5">
            <div>
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Die Type
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                {DICE_TYPES.map((d) => {
                  const selected = sides === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      disabled={rolling}
                      aria-pressed={selected}
                      onClick={() => handleSelectDie(d)}
                      className={`inline-flex items-center justify-center gap-0.5 py-2 rounded-lg text-xs font-mono font-semibold border transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                        selected
                          ? 'border-violet-600 bg-violet-600 text-white shadow-xs'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3 shrink-0" />}
                      <span>D{d}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Number of Dice (1–20)</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  disabled={rolling}
                  value={count}
                  onChange={(e) => handleCountChange(Number(e.target.value))}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 disabled:opacity-55"
                />
              </label>
              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Modifier (-100 to +100)</span>
                <input
                  type="number"
                  min={-100}
                  max={100}
                  disabled={rolling}
                  value={modifier}
                  onChange={(e) => handleModifierChange(Number(e.target.value))}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 disabled:opacity-55"
                />
              </label>
            </div>

            {history.length > 0 && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Roll Log ({history.length})
                  </span>
                  <button
                    type="button"
                    disabled={rolling}
                    onClick={() => setHistory([])}
                    className="inline-flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400 hover:underline disabled:opacity-45 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                </div>
                <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {history.map((h) => (
                    <div key={h.id} className="py-1.5 flex items-center justify-between gap-2">
                      <div className="truncate">
                        <span className="font-mono font-semibold text-violet-700 dark:text-violet-400">
                          {h.notation}
                        </span>{' '}
                        <span className="text-slate-500 dark:text-slate-400 font-mono">
                          [{h.values.join(', ')}]
                        </span>
                      </div>
                      <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-slate-100 shrink-0">
                        = {h.total}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <ToolContentSection tool={tool} />
    </>
  );
}
