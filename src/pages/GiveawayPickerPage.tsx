import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  FileUp,
  Gift,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { ToolContentSection } from '../components/seo/ToolContentSection';
import { SmartImportModal } from '../components/entries/SmartImportModal';
import { getToolBySlug } from '../config/tools';
import { clampWeight, createDrawResultFingerprint, pickWinners } from '../lib/random/engine';
import { createEntry, sanitizeLabel } from '../lib/security/sanitize';
import {
  copyToClipboard,
  downloadWinnerImagePng,
  exportReportToPdf,
  exportRowsToCsv,
} from '../lib/export/exporter';
import { soundEngine } from '../lib/sound/audio';
import { trackEvent } from '../lib/analytics/tracker';
import { WheelEntry } from '../types';

interface GiveawayResult {
  title: string;
  primaryWinners: WheelEntry[];
  backupWinners: WheelEntry[];
  totalEntries: number;
  weighted: boolean;
  timestamp: number;
  fingerprint: string;
}

const DEFAULT_ENTRANTS = [
  '@maya_designs',
  '@lucas_builds',
  '@priya_creates',
  '@noah_stream',
  '@elena_photo',
  '@marcus_audio',
  '@chloe_reads',
  '@devon_codes',
  '@zara_travels',
  '@ethan_games',
  '@sofia_studio',
  '@liam_coffee',
].join('\n');

export function GiveawayPickerPage() {
  const tool = getToolBySlug('giveaway-picker')!;
  const [giveawayTitle, setGiveawayTitle] = useState('Community Prize Draw');
  const [rawInput, setRawInput] = useState(DEFAULT_ENTRANTS);
  const [primaryCount, setPrimaryCount] = useState(3);
  const [backupCount, setBackupCount] = useState(2);
  const [dedupeAutomatically, setDedupeAutomatically] = useState(true);
  const [supportWeights, setSupportWeights] = useState(false);
  const [countdownSeconds, setCountdownSeconds] = useState(2);
  const [countdownLeft, setCountdownLeft] = useState<number | null>(null);
  const [result, setResult] = useState<GiveawayResult | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const countdownTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const isDrawingRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (countdownTimerRef.current) {
        window.clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
      isDrawingRef.current = false;
    };
  }, []);

  const parsedEntries = useMemo(() => {
    const lines = rawInput.split(/\r?\n/);
    const seen = new Set<string>();
    const list: WheelEntry[] = [];

    for (const raw of lines) {
      const trimmed = raw.trim();
      if (!trimmed) continue;

      let label = trimmed;
      let weight = 1;

      if (supportWeights && trimmed.includes(',')) {
        const parts = trimmed.split(',');
        const maybeWeight = Number(parts[parts.length - 1].trim());
        if (Number.isFinite(maybeWeight) && maybeWeight > 0) {
          weight = clampWeight(maybeWeight);
          label = parts.slice(0, -1).join(',').trim();
        }
      }

      const clean = sanitizeLabel(label);
      if (!clean) continue;

      if (dedupeAutomatically) {
        const key = clean.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
      }

      list.push(createEntry(clean, { weight }));
    }
    return list;
  }, [rawInput, dedupeAutomatically, supportWeights]);

  const totalRequested = primaryCount + backupCount;
  const isLocked = countdownLeft !== null;

  const executeDraw = async (snapshotEntries: WheelEntry[]) => {
    const picked = pickWinners(snapshotEntries, {
      count: primaryCount + backupCount,
      weighted: supportWeights,
      withReplacement: false,
    });

    const primaryWinners = picked.slice(0, primaryCount);
    const backupWinners = picked.slice(primaryCount, primaryCount + backupCount);
    const timestamp = Date.now();
    const fingerprint = await createDrawResultFingerprint({
      timestamp,
      entries: snapshotEntries.map((e) => e.label),
      winners: picked.map((p) => p.label),
      weighted: supportWeights,
      rulesSummary: `${primaryCount} primary + ${backupCount} backup, unique without replacement`,
    });

    if (!mountedRef.current) return;

    setResult({
      title: giveawayTitle.trim() || 'Giveaway Draw',
      primaryWinners,
      backupWinners,
      totalEntries: snapshotEntries.length,
      weighted: supportWeights,
      timestamp,
      fingerprint,
    });

    isDrawingRef.current = false;
    soundEngine.playWin();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced) {
      void import('canvas-confetti').then((mod) => {
        if (!mountedRef.current) return;
        void mod.default({ particleCount: 75, spread: 70, origin: { y: 0.55 } });
      });
    }
    trackEvent('giveaway_draw', {
      tool: 'giveaway-picker',
      entry_count: parsedEntries.length,
      weighted: supportWeights,
    });
    trackEvent('tool_used', { tool: 'giveaway-picker' });
  };

  const handleStartDraw = () => {
    if (isDrawingRef.current || countdownLeft !== null) return;
    setValidationError(null);

    if (parsedEntries.length === 0) {
      setValidationError('Add at least one eligible entrant before running the giveaway draw.');
      return;
    }

    if (totalRequested > parsedEntries.length) {
      setValidationError(
        `Requested ${primaryCount} primary + ${backupCount} backup winners (${totalRequested} total), but only ${parsedEntries.length} eligible entrants exist. Reduce winner/backup counts or add more entrants.`
      );
      return;
    }

    isDrawingRef.current = true;
    soundEngine.unlock();
    const snapshot = [...parsedEntries];

    if (countdownSeconds <= 0) {
      void executeDraw(snapshot);
      return;
    }

    setResult(null);
    let left = countdownSeconds;
    setCountdownLeft(left);
    soundEngine.playTick(0.8);

    countdownTimerRef.current = window.setInterval(() => {
      left -= 1;
      if (left <= 0) {
        if (countdownTimerRef.current) {
          window.clearInterval(countdownTimerRef.current);
          countdownTimerRef.current = null;
        }
        setCountdownLeft(null);
        void executeDraw(snapshot);
      } else {
        setCountdownLeft(left);
        soundEngine.playTick(0.4);
      }
    }, 850);
  };

  const handleCopyWinners = async () => {
    if (!result) return;
    const text = [
      `${result.title} - Draw Results`,
      '',
      'Primary Winners:',
      ...result.primaryWinners.map((w, i) => `${i + 1}. ${w.label}`),
      ...(result.backupWinners.length > 0
        ? ['', 'Reserve Backups:', ...result.backupWinners.map((w, i) => `${i + 1}. ${w.label}`)]
        : []),
      '',
      `Eligible entries: ${result.totalEntries}`,
      `Selection Mode: ${result.weighted ? 'Weighted Tickets' : 'Equal Probability'}`,
      `Timestamp: ${new Date(result.timestamp).toLocaleString()}`,
      `Draw Reference Code: ${result.fingerprint}`,
    ].join('\n');
    if (await copyToClipboard(text)) {
      setCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleExportPdf = async () => {
    if (!result) return;
    await exportReportToPdf({
      title: `${result.title} - Draw Receipt`,
      subtitle: 'RandomPickFlow Giveaway Draw Record',
      metadata: [
        { label: 'Timestamp', value: new Date(result.timestamp).toLocaleString() },
        { label: 'Eligible Entries', value: String(result.totalEntries) },
        {
          label: 'Selection Mode',
          value: result.weighted ? 'Weighted Bonus Tickets' : 'Equal Probability',
        },
        {
          label: 'Draw Reference Code',
          value: `${result.fingerprint} (For personal record-keeping; not a third-party audited sweepstakes proof)`,
        },
      ],
      sections: [
        {
          heading: 'Primary Winners',
          lines: result.primaryWinners.map((w, i) => `${i + 1}. ${w.label}`),
        },
        ...(result.backupWinners.length > 0
          ? [
              {
                heading: 'Reserve Alternate Winners',
                lines: result.backupWinners.map((w, i) => `${i + 1}. ${w.label}`),
              },
            ]
          : []),
      ],
      filename: `giveaway-receipt-${result.timestamp}.pdf`,
    });
    trackEvent('result_exported', { tool: 'giveaway-picker', export_format: 'pdf' });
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
            Giveaway Winner Picker
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Random winner generator, raffle winner picker, and online lucky draw tool with downloadable receipts.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Entrant List & Draw Rules */}
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Giveaway Name</span>
                <input
                  type="text"
                  disabled={isLocked}
                  value={giveawayTitle}
                  onChange={(e) => setGiveawayTitle(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100 disabled:opacity-60"
                />
              </label>

              <div className="flex items-end">
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => setImportOpen(true)}
                  className="w-full inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                >
                  <FileUp className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                  <span>Import CSV / Excel / Sheet</span>
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5 text-xs">
                <label htmlFor="giveaway-entrants" className="font-semibold text-slate-700 dark:text-slate-300">
                  Entrants (one per line{supportWeights ? ', optional ", weight"' : ''})
                </label>
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {parsedEntries.length} eligible
                </span>
              </div>
              <textarea
                id="giveaway-entrants"
                rows={10}
                disabled={isLocked}
                value={rawInput}
                onChange={(e) => {
                  setRawInput(e.target.value);
                  setValidationError(null);
                }}
                placeholder="@username1&#10;@username2"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-600 disabled:opacity-60"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Primary Winners</span>
                <input
                  type="number"
                  disabled={isLocked}
                  min={1}
                  max={50}
                  value={primaryCount}
                  onChange={(e) => {
                    setPrimaryCount(Math.max(1, Math.min(50, Math.floor(Number(e.target.value) || 1))));
                    setValidationError(null);
                  }}
                  className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-mono tabular-nums disabled:opacity-60"
                />
              </label>

              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Backup Alternates</span>
                <input
                  type="number"
                  disabled={isLocked}
                  min={0}
                  max={20}
                  value={backupCount}
                  onChange={(e) => {
                    setBackupCount(Math.max(0, Math.min(20, Math.floor(Number(e.target.value) || 0))));
                    setValidationError(null);
                  }}
                  className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-mono tabular-nums disabled:opacity-60"
                />
              </label>

              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Countdown (s)</span>
                <input
                  type="number"
                  disabled={isLocked}
                  min={0}
                  max={10}
                  value={countdownSeconds}
                  onChange={(e) =>
                    setCountdownSeconds(Math.max(0, Math.min(10, Math.floor(Number(e.target.value) || 0))))
                  }
                  className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-mono tabular-nums disabled:opacity-60"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 dark:text-slate-300 pt-1">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={isLocked}
                  checked={dedupeAutomatically}
                  onChange={(e) => setDedupeAutomatically(e.target.checked)}
                  className="accent-violet-600"
                />
                <span>Remove duplicate entrants</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={isLocked}
                  checked={supportWeights}
                  onChange={(e) => setSupportWeights(e.target.checked)}
                  className="accent-violet-600"
                />
                <span>Enable bonus ticket weights (Name, 3)</span>
              </label>
            </div>

            {validationError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-800 dark:text-rose-200"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{validationError}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleStartDraw}
              disabled={parsedEntries.length === 0 || isLocked}
              className="w-full h-11 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {countdownLeft !== null ? `Drawing in ${countdownLeft}…` : 'Run Giveaway Draw'}
            </button>
          </div>

          {/* Right: Live Result & Local Draw Receipt */}
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 min-h-[480px] flex flex-col justify-between">
            {countdownLeft !== null ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-16" aria-live="polite">
                <div className="text-xs font-semibold text-violet-600 dark:text-violet-400">
                  Selecting {primaryCount} primary + {backupCount} backup from {parsedEntries.length} entrants
                </div>
                <div className="mt-3 text-7xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                  {countdownLeft}
                </div>
              </div>
            ) : !result ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-16 space-y-3">
                <Trophy className="w-10 h-10 text-slate-300 dark:text-slate-700" />
                <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Ready for draw
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">
                  Add your entrants and choose how many winners you need, then click Run Giveaway Draw to select unique winners and create a shareable draw receipt.
                </p>
              </div>
            ) : (
              <div className="space-y-5" aria-live="polite">
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Draw Complete</span>
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                      {result.title}
                    </h2>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      Pool: {result.totalEntries} · {result.weighted ? 'Weighted tickets' : 'Equal odds'} ·{' '}
                      {new Date(result.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                    Primary Winners ({result.primaryWinners.length})
                  </h3>
                  <ol className="space-y-2">
                    {result.primaryWinners.map((w, idx) => (
                      <li
                        key={w.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-violet-200 dark:border-violet-800/70 bg-violet-50/60 dark:bg-violet-950/30 px-4 py-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono text-xs font-bold text-violet-700 dark:text-violet-400 tabular-nums">
                            #{idx + 1}
                          </span>
                          <span className="text-base font-bold text-slate-900 dark:text-white truncate">
                            {w.label}
                          </span>
                        </div>
                        {result.weighted && (
                          <span className="text-xs font-mono tabular-nums text-slate-500">
                            {w.weight}×
                          </span>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>

                {result.backupWinners.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                      Reserve Alternate Winners ({result.backupWinners.length})
                    </h3>
                    <ol className="space-y-1.5">
                      {result.backupWinners.map((w, idx) => (
                        <li
                          key={w.id}
                          className="flex items-center gap-3 rounded-lg border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-700 dark:text-slate-300"
                        >
                          <span className="font-mono text-xs text-slate-400 tabular-nums">
                            Alt {idx + 1}
                          </span>
                          <span className="font-medium truncate">{w.label}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 space-y-1">
                  <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Draw Reference Code
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 break-all">
                    {result.fingerprint}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    Unique summary code for the draw time, entrant list, rules, and winners. This code is for personal record-keeping and does not replace a third-party audited sweepstakes service.
                  </p>
                </div>

                {/* Export Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyWinners()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy Summary'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      downloadWinnerImagePng({
                        heading: result.title,
                        winners: result.primaryWinners.map((w) => w.label),
                        totalParticipants: result.totalEntries,
                        weighted: result.weighted,
                        timestamp: result.timestamp,
                        commitmentHash: result.fingerprint,
                      });
                      trackEvent('result_exported', { tool: 'giveaway-picker', export_format: 'png' });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PNG Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      exportRowsToCsv(
                        ['Tier', 'Rank', 'Entrant', 'Weight', 'Timestamp', 'Draw Reference Code'],
                        [
                          ...result.primaryWinners.map((w, i) => [
                            'Primary',
                            i + 1,
                            w.label,
                            w.weight,
                            new Date(result.timestamp).toISOString(),
                            result.fingerprint,
                          ]),
                          ...result.backupWinners.map((w, i) => [
                            'Backup',
                            i + 1,
                            w.label,
                            w.weight,
                            new Date(result.timestamp).toISOString(),
                            result.fingerprint,
                          ]),
                        ],
                        `giveaway-${result.timestamp}.csv`
                      );
                      trackEvent('result_exported', { tool: 'giveaway-picker', export_format: 'csv' });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>CSV Receipt</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleExportPdf()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 dark:bg-violet-600 text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>PDF Receipt</span>
                  </button>
                </div>
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Sparkles className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />
              <span>Fair random selection with timestamped results and instant receipt exports.</span>
            </div>
          </div>
        </div>
      </section>

      <SmartImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onConfirmImport={(items, mode) => {
          const formatted = items
            .map((i) => (i.weight && i.weight !== 1 ? `${i.label}, ${i.weight}` : i.label))
            .join('\n');
          if (items.some((i) => i.weight && i.weight !== 1)) setSupportWeights(true);
          setRawInput((prev) => (mode === 'replace' ? formatted : `${prev}\n${formatted}`.trim()));
        }}
      />

      <section aria-label="Holiday seasonal giveaway recommendation" className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 mt-10">
        <div className="rounded-xl border border-violet-200 dark:border-violet-900/60 bg-gradient-to-r from-violet-50/70 via-white to-purple-50/60 dark:from-violet-950/30 dark:via-slate-900 dark:to-transparent p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm shadow-xs">
          <div className="flex items-center gap-2.5 text-slate-800 dark:text-slate-200">
            <Gift className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
            <span>
              <strong>Running holiday giveaways or Secret Santa?</strong> Draw names fairly with our free Secret Santa Generator or explore curated gift ideas.
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/secret-santa-generator"
              className="font-semibold text-violet-700 dark:text-violet-400 hover:underline"
            >
              Secret Santa &rarr;
            </Link>
            <Link
              to="/christmas-gift-picker"
              className="font-semibold text-violet-700 dark:text-violet-400 hover:underline"
            >
              Holiday Gift Ideas &rarr;
            </Link>
          </div>
        </div>
      </section>

      <ToolContentSection tool={tool} />
    </>
  );
}
