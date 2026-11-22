import { useMemo, useState } from 'react';
import { RotateCcw, RotateCw } from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { ToolContentSection } from '../components/seo/ToolContentSection';
import { getToolBySlug } from '../config/tools';
import { cryptoRandomInt } from '../lib/random/engine';
import { soundEngine } from '../lib/sound/audio';
import { trackEvent } from '../lib/analytics/tracker';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

export function LetterGeneratorPage() {
  const tool = getToolBySlug('random-letter-generator')!;
  const [filter, setFilter] = useState<'all' | 'vowels' | 'consonants'>('all');
  const [letterCase, setLetterCase] = useState<'upper' | 'lower'>('upper');
  const [count, setCount] = useState(1);
  const [noRepeat, setNoRepeat] = useState(true);
  const [excluded, setExcluded] = useState<Set<string>>(new Set());
  const [usedLetters, setUsedLetters] = useState<Set<string>>(new Set());
  const [drawn, setDrawn] = useState<string[]>(['R']);

  const baseEligiblePool = useMemo(() => {
    return ALPHABET.filter((ch) => {
      if (excluded.has(ch)) return false;
      if (filter === 'vowels' && !VOWELS.has(ch)) return false;
      if (filter === 'consonants' && VOWELS.has(ch)) return false;
      return true;
    });
  }, [excluded, filter]);

  const pool = useMemo(() => {
    if (!noRepeat) return baseEligiblePool;
    return baseEligiblePool.filter((ch) => !usedLetters.has(ch));
  }, [baseEligiblePool, noRepeat, usedLetters]);

  const toggleExclude = (letter: string) => {
    setExcluded((prev) => {
      const next = new Set(prev);
      if (next.has(letter)) next.delete(letter);
      else next.add(letter);
      return next;
    });
  };

  const drawLetters = () => {
    let available = [...pool];
    let resetUsed = false;

    if (available.length === 0 && noRepeat) {
      resetUsed = true;
      available = ALPHABET.filter((ch) => {
        if (excluded.has(ch)) return false;
        if (filter === 'vowels' && !VOWELS.has(ch)) return false;
        if (filter === 'consonants' && VOWELS.has(ch)) return false;
        return true;
      });
    }

    if (available.length === 0) return;

    const picked: string[] = [];
    const targetCount = Math.min(count, noRepeat ? available.length : count);

    for (let i = 0; i < targetCount; i++) {
      const idx = cryptoRandomInt(available.length);
      picked.push(available[idx]);
      if (noRepeat) {
        available.splice(idx, 1);
      }
    }

    setDrawn(picked.map((l) => (letterCase === 'lower' ? l.toLowerCase() : l)));
    if (noRepeat) {
      setUsedLetters((prev) => {
        const next = resetUsed ? new Set<string>() : new Set(prev);
        picked.forEach((l) => next.add(l));
        return next;
      });
    }
    soundEngine.playTick(0.7);
    trackEvent('selection_completed', { tool: 'random-letter-generator' });
  };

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
        <div className="mb-5">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Random Letter Generator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Draw A–Z letters with vowel/consonant filters, custom letter exclusions, and no-repeat tracking.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-8 min-h-[370px] flex flex-col items-center justify-between">
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {pool.length} letters available in pool
            </div>

            <div className="py-8 flex flex-wrap items-center justify-center gap-3">
              {drawn.map((ch, idx) => (
                <div
                  key={`${ch}-${idx}`}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-5xl sm:text-6xl font-extrabold text-slate-900 dark:text-white"
                >
                  {ch}
                </div>
              ))}
            </div>

            {baseEligiblePool.length === 0 && (
              <div
                role="alert"
                className="mb-3 px-3.5 py-2 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-xs text-amber-800 dark:text-amber-200 text-center"
              >
                All letters in this filter are currently excluded. Re-enable at least one letter to draw.
              </div>
            )}

            <button
              type="button"
              onClick={drawLetters}
              disabled={baseEligiblePool.length === 0}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold cursor-pointer"
            >
              <RotateCw className="w-4 h-4" />
              <span>Draw {count === 1 ? 'Letter' : `${count} Letters`}</span>
            </button>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-5">
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
              {(
                [
                  ['all', 'All A–Z'],
                  ['vowels', 'Vowels'],
                  ['consonants', 'Consonants'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={filter === id}
                  onClick={() => setFilter(id)}
                  className={`py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                    filter === id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Quantity</span>
                <input
                  type="number"
                  min={1}
                  max={26}
                  value={count}
                  onChange={(e) => setCount(Math.max(1, Math.min(26, Number(e.target.value) || 1)))}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-mono tabular-nums"
                />
              </label>

              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Case</span>
                <select
                  value={letterCase}
                  onChange={(e) => setLetterCase(e.target.value as 'upper' | 'lower')}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-xs"
                >
                  <option value="upper">Uppercase (A–Z)</option>
                  <option value="lower">Lowercase (a–z)</option>
                </select>
              </label>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={noRepeat}
                  onChange={(e) => setNoRepeat(e.target.checked)}
                  className="accent-violet-600"
                />
                <span>No repeats until reset ({usedLetters.size} drawn)</span>
              </label>
              {usedLetters.size > 0 && (
                <button
                  type="button"
                  onClick={() => setUsedLetters(new Set())}
                  className="inline-flex items-center gap-1 text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Click letters to exclude
                </span>
                {excluded.size > 0 && (
                  <button
                    type="button"
                    onClick={() => setExcluded(new Set())}
                    className="text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  >
                    Clear exclusions
                  </button>
                )}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {ALPHABET.map((ch) => {
                  const isExcluded = excluded.has(ch);
                  const isUsed = noRepeat && usedLetters.has(ch);
                  return (
                    <button
                      key={ch}
                      type="button"
                      aria-pressed={isExcluded}
                      aria-label={isExcluded ? `Include letter ${ch}` : `Exclude letter ${ch}`}
                      onClick={() => toggleExclude(ch)}
                      className={`h-8 rounded-md text-xs font-mono font-semibold border transition-colors cursor-pointer ${
                        isExcluded
                          ? 'border-rose-300 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 line-through'
                          : isUsed
                          ? 'border-violet-300 dark:border-violet-800 bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300'
                          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-violet-400'
                      }`}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <ToolContentSection tool={tool} />
    </>
  );
}
