import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { SeoHead } from '../components/seo/SeoHead';
import { SITE_CONFIG } from '../config/site';
import { cryptoRandomInt, pickWinners } from '../lib/random/engine';
import { trackEvent } from '../lib/analytics/tracker';

export const EMBEDDABLE_TOOL_SLUGS = [
  'spin-the-wheel',
  'random-name-picker',
  'random-number-generator',
  'yes-or-no-wheel',
  'coin-flip',
  'dice-roller',
] as const;

export const EMBED_NUMERIC_MIN = -1_000_000_000;
export const EMBED_NUMERIC_MAX = 1_000_000_000;

export function clampEmbedNumber(value: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  const intVal = Math.trunc(value);
  return Math.max(EMBED_NUMERIC_MIN, Math.min(EMBED_NUMERIC_MAX, intVal));
}

export function clampEmbedRange(rawMin: number, rawMax: number): { lo: number; hi: number; span: number } {
  const a = clampEmbedNumber(rawMin, 1);
  const b = clampEmbedNumber(rawMax, 100);
  const lo = Math.min(a, b);
  let hi = Math.max(a, b);
  if (hi - lo > EMBED_NUMERIC_MAX) {
    hi = lo + EMBED_NUMERIC_MAX;
  }
  return { lo, hi, span: Math.max(1, hi - lo + 1) };
}

export type EmbeddableToolSlug = (typeof EMBEDDABLE_TOOL_SLUGS)[number];

const DEFAULT_WHEEL_ITEMS = ['Option A', 'Option B', 'Option C', 'Option D', 'Option E', 'Option F'];
const DEFAULT_NAME_ITEMS = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley'];

export function EmbedToolPage() {
  const { slug = 'spin-the-wheel' } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const themeParam = searchParams.get('theme') === 'dark' ? 'dark' : 'light';

  const isSupported = (EMBEDDABLE_TOOL_SLUGS as readonly string[]).includes(slug);
  const [itemsText, setItemsText] = useState(
    slug === 'random-name-picker' ? DEFAULT_NAME_ITEMS.join('\n') : DEFAULT_WHEEL_ITEMS.join('\n')
  );
  const [minVal, setMinVal] = useState(1);
  const [maxVal, setMaxVal] = useState(100);
  const [dieSides, setDieSides] = useState(6);
  const [result, setResult] = useState<string>('Ready');

  useEffect(() => {
    setResult('Ready');
    if (slug === 'random-name-picker') setItemsText(DEFAULT_NAME_ITEMS.join('\n'));
    else if (slug === 'spin-the-wheel') setItemsText(DEFAULT_WHEEL_ITEMS.join('\n'));
    if (isSupported) {
      trackEvent('embed_loaded', { tool: slug });
    }
  }, [slug, isSupported]);

  const handleRun = () => {
    if (slug === 'coin-flip') {
      setResult(cryptoRandomInt(2) === 0 ? 'Heads' : 'Tails');
      return;
    }
    if (slug === 'dice-roller') {
      setResult(`D${dieSides}: ${1 + cryptoRandomInt(dieSides)}`);
      return;
    }
    if (slug === 'yes-or-no-wheel') {
      setResult(cryptoRandomInt(2) === 0 ? 'Yes' : 'No');
      return;
    }
    if (slug === 'random-number-generator') {
      const { span, lo } = clampEmbedRange(minVal, maxVal);
      setResult(String(lo + cryptoRandomInt(span)));
      return;
    }
    const list = itemsText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 100);
    if (list.length === 0) {
      setResult('Add at least 1 entry');
      return;
    }
    const entries = list.map((label, idx) => ({ id: String(idx), label, weight: 1, enabled: true }));
    const picked = pickWinners(entries, { count: 1, weighted: false, withReplacement: true });
    setResult(picked[0]?.label || 'Ready');
  };

  const titleMap: Record<string, string> = {
    'spin-the-wheel': 'Spin the Wheel',
    'random-name-picker': 'Random Name Picker',
    'random-number-generator': 'Random Number Generator',
    'yes-or-no-wheel': 'Yes or No Wheel',
    'coin-flip': 'Coin Flip',
    'dice-roller': 'Dice Roller',
  };

  const toolName = titleMap[slug] || 'RandomPickFlow Tool';
  const isDark = themeParam === 'dark';

  return (
    <>
      <SeoHead
        title={`${toolName} Embed | ${SITE_CONFIG.name}`}
        description={`Lightweight embeddable ${toolName} powered by RandomPickFlow.`}
        noIndex
      />
      <div
        className={`min-h-screen w-full p-4 flex flex-col justify-between ${
          isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
        }`}
      >
        <div
          className={`max-w-md w-full mx-auto rounded-2xl border p-5 space-y-4 shadow-sm ${
            isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-base font-bold">{toolName}</h1>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-violet-600/15 text-violet-600 dark:text-violet-400">
              Fair RNG
            </span>
          </div>

          {!isSupported ? (
            <p className="text-xs text-rose-500">Unsupported embed tool.</p>
          ) : (
            <>
              {(slug === 'spin-the-wheel' || slug === 'random-name-picker') && (
                <textarea
                  rows={4}
                  aria-label="Entries"
                  value={itemsText}
                  onChange={(e) => setItemsText(e.target.value)}
                  className={`w-full rounded-xl border p-2.5 text-xs font-mono ${
                    isDark ? 'border-slate-700 bg-slate-950 text-slate-100' : 'border-slate-200 bg-slate-50 text-slate-900'
                  }`}
                />
              )}

              {slug === 'random-number-generator' && (
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-xs space-y-1">
                    <span className="block opacity-75">Min</span>
                    <input
                      type="number"
                      min={EMBED_NUMERIC_MIN}
                      max={EMBED_NUMERIC_MAX}
                      value={Number.isFinite(minVal) ? minVal : ''}
                      onChange={(e) => setMinVal(e.target.value === '' ? 0 : clampEmbedNumber(Number(e.target.value), 1))}
                      className={`w-full h-9 rounded-lg border px-2.5 text-xs ${
                        isDark ? 'border-slate-700 bg-slate-950' : 'border-slate-200 bg-slate-50'
                      }`}
                    />
                  </label>
                  <label className="text-xs space-y-1">
                    <span className="block opacity-75">Max</span>
                    <input
                      type="number"
                      min={EMBED_NUMERIC_MIN}
                      max={EMBED_NUMERIC_MAX}
                      value={Number.isFinite(maxVal) ? maxVal : ''}
                      onChange={(e) => setMaxVal(e.target.value === '' ? 0 : clampEmbedNumber(Number(e.target.value), 100))}
                      className={`w-full h-9 rounded-lg border px-2.5 text-xs ${
                        isDark ? 'border-slate-700 bg-slate-950' : 'border-slate-200 bg-slate-50'
                      }`}
                    />
                  </label>
                </div>
              )}

              {slug === 'dice-roller' && (
                <div className="flex flex-wrap gap-1.5">
                  {[4, 6, 8, 10, 12, 20, 100].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDieSides(d)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
                        dieSides === d
                          ? 'border-violet-600 bg-violet-600 text-white'
                          : isDark
                            ? 'border-slate-700 text-slate-300'
                            : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      D{d}
                    </button>
                  ))}
                </div>
              )}

              <div
                aria-live="polite"
                className={`rounded-xl border p-4 text-center text-xl font-extrabold tracking-tight ${
                  isDark ? 'border-slate-800 bg-slate-950 text-violet-300' : 'border-slate-200 bg-slate-50 text-violet-700'
                }`}
              >
                {result}
              </div>

              <button
                type="button"
                onClick={handleRun}
                className="w-full h-10 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold cursor-pointer"
              >
                {slug === 'coin-flip'
                  ? 'Flip Coin'
                  : slug === 'dice-roller'
                    ? `Roll D${dieSides}`
                    : slug === 'random-number-generator'
                      ? 'Generate Number'
                      : 'Pick Result'}
              </button>
            </>
          )}
        </div>

        <footer className="text-center pt-3">
          <a
            href={`${SITE_CONFIG.url}/${slug === 'spin-the-wheel' ? '' : slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-medium text-slate-500 hover:text-violet-600 underline underline-offset-2"
          >
            Powered by RandomPickFlow
          </a>
        </footer>
      </div>
    </>
  );
}
