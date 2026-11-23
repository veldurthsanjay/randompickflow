import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { ToolContentSection } from '../components/seo/ToolContentSection';
import { WheelCanvas } from '../components/wheel/WheelCanvas';
import { getToolBySlug } from '../config/tools';
import { DEFAULT_WHEEL_CUSTOMIZATION } from '../config/themes';
import { pickWinners } from '../lib/random/engine';
import { soundEngine } from '../lib/sound/audio';
import { trackEvent } from '../lib/analytics/tracker';
import { WheelEntry } from '../types';

export function YesNoWheelPage() {
  const tool = getToolBySlug('yes-or-no-wheel')!;
  const [includeMaybe, setIncludeMaybe] = useState(false);
  const [sliceMultiplier, setSliceMultiplier] = useState<1 | 2 | 3 | 4>(3);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isSpinning, setIsSpinning] = useState(false);
  const [lastResult, setLastResult] = useState<'YES' | 'NO' | 'MAYBE' | null>(null);
  const [tally, setTally] = useState({ YES: 0, NO: 0, MAYBE: 0 });
  const [history, setHistory] = useState<Array<{ value: 'YES' | 'NO' | 'MAYBE'; time: string }>>([]);
  const [spinRequest, setSpinRequest] = useState<{
    id: number;
    winnerId: string;
    onComplete: () => void;
  } | null>(null);
  const counterRef = useRef(0);
  const activeSpinIdRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      activeSpinIdRef.current = null;
    };
  }, []);

  const entries: WheelEntry[] = useMemo(() => {
    const base: Array<{ label: 'YES' | 'NO' | 'MAYBE'; color: string }> = includeMaybe
      ? [
          { label: 'YES', color: '#059669' },
          { label: 'NO', color: '#DC2626' },
          { label: 'MAYBE', color: '#4F46E5' },
        ]
      : [
          { label: 'YES', color: '#059669' },
          { label: 'NO', color: '#DC2626' },
        ];

    const list: WheelEntry[] = [];
    for (let r = 0; r < sliceMultiplier; r++) {
      base.forEach((b, idx) => {
        list.push({
          id: `yn_${r}_${idx}_${b.label}`,
          label: b.label,
          weight: 1,
          color: b.color,
          enabled: true,
        });
      });
    }
    return list;
  }, [includeMaybe, sliceMultiplier]);

  const customization = useMemo(
    () => ({
      ...DEFAULT_WHEEL_CUSTOMIZATION,
      fontSize: 18,
      textColor: 'auto',
      spinDuration: 3.4,
      soundEnabled,
      centerLogoText: 'DECIDE',
      pointerColor: '#0F172A',
    }),
    [soundEnabled]
  );

  const triggerSpin = () => {
    if (isSpinning || activeSpinIdRef.current !== null) return;
    const [winner] = pickWinners(entries, { count: 1, weighted: false });
    if (!winner) return;

    const id = ++counterRef.current;
    activeSpinIdRef.current = id;
    setIsSpinning(true);
    soundEngine.setMuted(!soundEnabled);
    if (soundEnabled) soundEngine.unlock();
    trackEvent('wheel_spin', { tool: 'yes-or-no-wheel' });
    trackEvent('tool_used', { tool: 'yes-or-no-wheel' });

    let handled = false;
    const soundSnapshot = soundEnabled;
    setSpinRequest({
      id,
      winnerId: winner.id,
      onComplete: () => {
        if (handled || activeSpinIdRef.current !== id) return;
        handled = true;
        activeSpinIdRef.current = null;
        setIsSpinning(false);
        setSpinRequest(null);
        const val = winner.label as 'YES' | 'NO' | 'MAYBE';
        setLastResult(val);
        setTally((prev) => ({ ...prev, [val]: prev[val] + 1 }));
        setHistory((prev) => [{ value: val, time: new Date().toLocaleTimeString() }, ...prev].slice(0, 40));
        if (soundSnapshot) soundEngine.playWin();
      },
    });
  };

  const totalSpins = tally.YES + tally.NO + tally.MAYBE;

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
              Yes or No Wheel
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Instant yes or no picker and random decision maker with equal {includeMaybe ? '1-in-3' : '50/50'} odds.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="self-start inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 flex flex-col items-center">
            <WheelCanvas
              entries={entries}
              weighted={false}
              customization={customization}
              isSpinning={isSpinning}
              spinRequest={spinRequest}
              onSpinTrigger={triggerSpin}
              size={420}
            />

            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={triggerSpin}
                disabled={isSpinning}
                className="px-6 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
              >
                {isSpinning ? 'Spinning…' : 'Spin Yes / No'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-6">
            {/* Result Banner */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 text-center">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Latest Result</div>
              <div
                className={`mt-1 text-4xl font-extrabold tracking-tight ${
                  lastResult === 'YES'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : lastResult === 'NO'
                    ? 'text-rose-600 dark:text-rose-400'
                    : lastResult === 'MAYBE'
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-400'
                }`}
              >
                {lastResult ?? 'Ready'}
              </div>
            </div>

            {/* Configuration */}
            <div className="space-y-4">
              <div>
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Decision Mode
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={isSpinning}
                    aria-pressed={!includeMaybe}
                    onClick={() => setIncludeMaybe(false)}
                    className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold border cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                      !includeMaybe
                        ? 'border-violet-600 bg-violet-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {!includeMaybe && <Check className="w-3.5 h-3.5 shrink-0" />}
                    <span>Yes / No (50/50)</span>
                  </button>
                  <button
                    type="button"
                    disabled={isSpinning}
                    aria-pressed={includeMaybe}
                    onClick={() => setIncludeMaybe(true)}
                    className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold border cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                      includeMaybe
                        ? 'border-violet-600 bg-violet-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {includeMaybe && <Check className="w-3.5 h-3.5 shrink-0" />}
                    <span>Yes / No / Maybe</span>
                  </button>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Wheel Segments ({entries.length} slices)
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {([1, 2, 3, 4] as const).map((mult) => (
                    <button
                      key={mult}
                      type="button"
                      disabled={isSpinning}
                      aria-pressed={sliceMultiplier === mult}
                      onClick={() => setSliceMultiplier(mult)}
                      className={`py-1.5 rounded-md text-xs font-mono tabular-nums border cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                        sliceMultiplier === mult
                          ? 'border-violet-600 bg-violet-600 text-white font-semibold'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {mult * (includeMaybe ? 3 : 2)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Session Tally */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Session Tally ({totalSpins} spins)
                </span>
                {totalSpins > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setTally({ YES: 0, NO: 0, MAYBE: 0 });
                      setHistory([]);
                      setLastResult(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              <div className={`grid ${includeMaybe ? 'grid-cols-3' : 'grid-cols-2'} gap-2.5 text-center`}>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                  <div className="text-xs text-slate-500 dark:text-slate-400">YES</div>
                  <div className="text-xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                    {tally.YES}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                  <div className="text-xs text-slate-500 dark:text-slate-400">NO</div>
                  <div className="text-xl font-bold font-mono tabular-nums text-rose-600 dark:text-rose-400">
                    {tally.NO}
                  </div>
                </div>
                {includeMaybe && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400">MAYBE</div>
                    <div className="text-xl font-bold font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                      {tally.MAYBE}
                    </div>
                  </div>
                )}
              </div>

              {history.length > 0 && (
                <div className="max-h-36 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs pt-1">
                  {history.map((h, i) => (
                    <div key={i} className="py-1.5 flex items-center justify-between">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{h.value}</span>
                      <span className="font-mono tabular-nums text-slate-400">{h.time}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <ToolContentSection tool={tool} />
    </>
  );
}
