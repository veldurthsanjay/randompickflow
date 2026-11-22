import { useEffect, useRef, useState } from 'react';
import { Calendar, Check, Copy, FileSpreadsheet, RotateCw } from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { ToolContentSection } from '../components/seo/ToolContentSection';
import { getToolBySlug } from '../config/tools';
import { cryptoRandomInt } from '../lib/random/engine';
import { copyToClipboard, exportRowsToCsv } from '../lib/export/exporter';
import { trackEvent } from '../lib/analytics/tracker';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function formatDate(d: Date, fmt: 'long' | 'iso' | 'us' | 'eu'): string {
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  if (fmt === 'iso') return `${yyyy}-${mm}-${dd}`;
  if (fmt === 'us') return `${mm}/${dd}/${yyyy}`;
  if (fmt === 'eu') return `${dd}/${mm}/${yyyy}`;
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function DateGeneratorPage() {
  const tool = getToolBySlug('random-date-generator')!;
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [quantity, setQuantity] = useState(5);
  const [uniqueOnly, setUniqueOnly] = useState(true);
  const [format, setFormat] = useState<'long' | 'iso' | 'us' | 'eu'>('long');
  const [allowedDays, setAllowedDays] = useState<Set<number>>(new Set([0, 1, 2, 3, 4, 5, 6]));
  const [results, setResults] = useState<Date[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const toggleDay = (dayIdx: number) => {
    setAllowedDays((prev) => {
      const next = new Set(prev);
      if (next.has(dayIdx)) next.delete(dayIdx);
      else next.add(dayIdx);
      return next;
    });
  };

  const generate = () => {
    setError(null);
    const s = new Date(`${startDate}T00:00:00Z`);
    const e = new Date(`${endDate}T00:00:00Z`);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) {
      setError('Please enter valid start and end dates.');
      return;
    }
    if (allowedDays.size === 0) {
      setError('Select at least one day of the week.');
      return;
    }

    const low = s <= e ? s : e;
    const high = s <= e ? e : s;
    const dayMs = 86400000;
    const totalDays = Math.floor((high.getTime() - low.getTime()) / dayMs) + 1;

    if (totalDays > 50000) {
      // Rejection sampling for very large date spans (decades/centuries)
      const picked: Date[] = [];
      const seen = new Set<number>();
      let attempts = 0;
      const target = Math.max(1, Math.min(200, quantity));
      while (picked.length < target && attempts < target * 40) {
        attempts++;
        const offset = cryptoRandomInt(totalDays);
        const candidate = new Date(low.getTime() + offset * dayMs);
        if (!allowedDays.has(candidate.getUTCDay())) continue;
        if (uniqueOnly && seen.has(offset)) continue;
        seen.add(offset);
        picked.push(candidate);
      }
      setResults(picked);
      trackEvent('tool_used', { tool: 'random-date-generator' });
      return;
    }

    // Exact candidate pool enumeration for standard spans
    const pool: Date[] = [];
    for (let i = 0; i < totalDays; i++) {
      const d = new Date(low.getTime() + i * dayMs);
      if (allowedDays.has(d.getUTCDay())) {
        pool.push(d);
      }
    }

    if (pool.length === 0) {
      setError('No matching dates exist inside this range for the chosen days of week.');
      return;
    }
    if (uniqueOnly && quantity > pool.length) {
      setError(`Only ${pool.length} matching dates exist in this range.`);
      return;
    }

    const picked: Date[] = [];
    const copyPool = [...pool];
    const target = Math.max(1, Math.min(200, quantity));
    for (let i = 0; i < target; i++) {
      const idx = cryptoRandomInt(copyPool.length);
      picked.push(copyPool[idx]);
      if (uniqueOnly) copyPool.splice(idx, 1);
    }

    setResults(picked);
    trackEvent('tool_used', { tool: 'random-date-generator' });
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
            Random Date Generator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Pick fair random calendar dates across any date range with weekday and weekend filters.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Start Date</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs font-mono"
                />
              </label>
              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>End Date</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs font-mono"
                />
              </label>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Allowed Days</span>
                <div className="flex items-center gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setAllowedDays(new Set([0, 1, 2, 3, 4, 5, 6]))}
                    className="text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
                  >
                    All
                  </button>
                  <button
                    type="button"
                    onClick={() => setAllowedDays(new Set([1, 2, 3, 4, 5]))}
                    className="text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
                  >
                    Weekdays
                  </button>
                  <button
                    type="button"
                    onClick={() => setAllowedDays(new Set([0, 6]))}
                    className="text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
                  >
                    Weekends
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {DAY_NAMES.map((day, idx) => {
                  const selected = allowedDays.has(idx);
                  return (
                    <button
                      key={day}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleDay(idx)}
                      className={`py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                        selected
                          ? 'border-violet-600 bg-violet-600 text-white shadow-xs'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Quantity</span>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Math.min(200, Number(e.target.value) || 1)))}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-mono tabular-nums"
                />
              </label>

              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Display Format</span>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as 'long' | 'iso' | 'us' | 'eu')}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-xs"
                >
                  <option value="long">Long (Thu, May 14, 2026)</option>
                  <option value="iso">ISO (2026-05-14)</option>
                  <option value="us">US (05/14/2026)</option>
                  <option value="eu">EU (14/05/2026)</option>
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
              <span>Unique dates only</span>
            </label>

            {error && (
              <div role="alert" className="px-3 py-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={generate}
              className="w-full inline-flex items-center justify-center gap-2 h-11 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold cursor-pointer"
            >
              <RotateCw className="w-4 h-4" />
              <span>Generate Dates</span>
            </button>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 min-h-[380px] flex flex-col">
            {results.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-14 space-y-2.5">
                <Calendar className="w-9 h-9 text-slate-300 dark:text-slate-700" />
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  No dates generated yet
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Pick your date bounds and click Generate Dates.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                    {results.length} generated {results.length === 1 ? 'date' : 'dates'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const text = results.map((d) => formatDate(d, format)).join('\n');
                        if (await copyToClipboard(text)) {
                          setCopied(true);
                          if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
                          copyTimerRef.current = window.setTimeout(() => setCopied(false), 1600);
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
                          ['Index', 'Date', 'ISO'],
                          results.map((d, i) => [i + 1, formatDate(d, format), formatDate(d, 'iso')]),
                          `random-dates-${Date.now()}.csv`
                        );
                        trackEvent('result_exported', { tool: 'random-date-generator', export_format: 'csv' });
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-violet-700 cursor-pointer"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>CSV</span>
                    </button>
                  </div>
                </div>

                <ol className="mt-3 divide-y divide-slate-100 dark:divide-slate-800 max-h-[380px] overflow-y-auto">
                  {results.map((d, idx) => (
                    <li key={idx} className="py-2.5 flex items-center justify-between text-sm">
                      <span className="flex items-center gap-3">
                        <span className="font-mono text-xs text-slate-400 tabular-nums w-6">
                          {idx + 1}.
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {formatDate(d, format)}
                        </span>
                      </span>
                      <span className="font-mono text-xs tabular-nums text-slate-400">
                        {formatDate(d, 'iso')}
                      </span>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </div>
        </div>
      </section>

      <ToolContentSection tool={tool} />
    </>
  );
}
