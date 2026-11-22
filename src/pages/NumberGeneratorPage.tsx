import { useState } from 'react';
import { Check, Copy, FileSpreadsheet, RotateCw } from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { ToolContentSection } from '../components/seo/ToolContentSection';
import { getToolBySlug } from '../config/tools';
import { generateRandomNumbers } from '../lib/random/engine';
import { copyToClipboard, exportRowsToCsv } from '../lib/export/exporter';
import { soundEngine } from '../lib/sound/audio';
import { trackEvent } from '../lib/analytics/tracker';

const PRESETS = [
  { label: '1 – 100', min: 1, max: 100, count: 1, unique: true, decimals: 0 },
  { label: 'Lottery 6 / 49', min: 1, max: 49, count: 6, unique: true, decimals: 0 },
  { label: '4-Digit PIN', min: 1000, max: 9999, count: 1, unique: false, decimals: 0 },
  { label: 'Decimal 0.00 – 1.00', min: 0, max: 1, count: 5, unique: true, decimals: 2 },
  { label: 'Large Range (1 – 10B)', min: 1, max: 10000000000, count: 3, unique: true, decimals: 0 },
];

export function NumberGeneratorPage() {
  const tool = getToolBySlug('random-number-generator')!;
  const [minInput, setMinInput] = useState('1');
  const [maxInput, setMaxInput] = useState('100');
  const [quantity, setQuantity] = useState(1);
  const [uniqueOnly, setUniqueOnly] = useState(true);
  const [decimals, setDecimals] = useState(0);
  const [sortOrder, setSortOrder] = useState<'none' | 'asc' | 'desc'>('none');
  const [results, setResults] = useState<string[]>(['42']);
  const [history, setHistory] = useState<Array<{ values: string[]; time: string }>>([]);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const generate = () => {
    setError(null);
    const cleanMin = minInput.trim();
    const cleanMax = maxInput.trim();
    if (cleanMin === '' || cleanMax === '') {
      setError('Enter valid numeric Minimum and Maximum values.');
      return;
    }

    const res = generateRandomNumbers({
      min: cleanMin,
      max: cleanMax,
      quantity,
      uniqueOnly,
      decimals,
      sortOrder,
    });

    if (res.error) {
      setError(res.error);
      return;
    }

    setResults(res.values);
    setHistory((prev) => [{ values: res.values, time: new Date().toLocaleTimeString() }, ...prev].slice(0, 30));
    soundEngine.playTick(0.6);
    trackEvent('number_generated', {
      tool: 'random-number-generator',
      entry_count: res.values.length,
    });
    trackEvent('tool_used', { tool: 'random-number-generator' });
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
            Random Number Generator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Generate fair random whole numbers or decimals with custom ranges, no-repeat options, and easy sorting.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Output Stage */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 sm:p-8 flex flex-col justify-between min-h-[380px]">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                {minInput.trim() !== '' && maxInput.trim() !== ''
                  ? `Range ${minInput.trim()} to ${maxInput.trim()}`
                  : 'Enter range'}{' '}
                · {results.length} {results.length === 1 ? 'number' : 'numbers'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    if (await copyToClipboard(results.join(', '))) {
                      setCopied(true);
                      window.setTimeout(() => setCopied(false), 1600);
                    }
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-violet-700 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    exportRowsToCsv(
                      ['Index', 'Value'],
                      results.map((v, i) => [i + 1, v]),
                      `random-numbers-${Date.now()}.csv`
                    );
                    trackEvent('result_exported', { tool: 'random-number-generator', export_format: 'csv' });
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-violet-700 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>CSV</span>
                </button>
              </div>
            </div>

            <div aria-live="polite" aria-atomic="true" className="py-10 flex flex-wrap items-center justify-center gap-3">
              {results.length === 1 ? (
                <div className="text-4xl sm:text-6xl font-extrabold font-mono tabular-nums tracking-tight text-slate-900 dark:text-white break-all text-center">
                  {results[0]}
                </div>
              ) : (
                results.map((val, idx) => (
                  <div
                    key={`${val}_${idx}`}
                    className="min-w-[68px] px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-center text-xl sm:text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white"
                  >
                    {val}
                  </div>
                ))
              )}
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={generate}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold cursor-pointer"
              >
                <RotateCw className="w-4 h-4" />
                <span>Generate Numbers</span>
              </button>
            </div>
          </div>

          {/* Controls */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-5">
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMinInput(String(p.min));
                    setMaxInput(String(p.max));
                    setQuantity(p.count);
                    setUniqueOnly(p.unique);
                    setDecimals(p.decimals);
                  }}
                  className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-violet-400 cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Minimum</span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={minInput}
                  onChange={(e) => setMinInput(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-mono tabular-nums"
                />
              </label>
              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Maximum</span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={maxInput}
                  onChange={(e) => setMaxInput(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-mono tabular-nums"
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Quantity</span>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Math.min(1000, Math.floor(Number(e.target.value)) || 1)))}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-mono tabular-nums"
                />
              </label>
              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Decimals</span>
                <select
                  value={decimals}
                  onChange={(e) => setDecimals(Number(e.target.value))}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 text-xs"
                >
                  <option value={0}>Integer</option>
                  <option value={1}>1 decimal</option>
                  <option value={2}>2 decimals</option>
                  <option value={4}>4 decimals</option>
                </select>
              </label>
              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Sort</span>
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as 'none' | 'asc' | 'desc')}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 text-xs"
                >
                  <option value="none">Draw Order</option>
                  <option value="asc">Low → High</option>
                  <option value="desc">High → Low</option>
                </select>
              </label>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={uniqueOnly}
                onChange={(e) => setUniqueOnly(e.target.checked)}
                className="accent-violet-600"
              />
              <span>Unique numbers only (no duplicates, supports whole numbers &amp; decimals)</span>
            </label>

            {error && (
              <div role="alert" className="px-3 py-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            {history.length > 0 && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Recent Draws
                </div>
                <div className="max-h-40 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {history.map((item, idx) => (
                    <div key={idx} className="py-1.5 flex items-center justify-between gap-2">
                      <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200 truncate">
                        {item.values.join(', ')}
                      </span>
                      <span className="font-mono tabular-nums text-slate-400 shrink-0">{item.time}</span>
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
