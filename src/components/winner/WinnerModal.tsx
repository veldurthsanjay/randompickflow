import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  RotateCw,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { WinnerRecord } from '../../types';
import {
  copyToClipboard,
  downloadWinnerImagePng,
  exportReportToPdf,
  exportRowsToCsv,
} from '../../lib/export/exporter';
import { trackEvent } from '../../lib/analytics/tracker';
import { useDialogFocusTrap } from '../../hooks/useDialogFocusTrap';
import { ShareActions } from '../share/ShareActions';
import { SITE_CONFIG } from '../../config/site';

interface WinnerModalProps {
  record: WinnerRecord | null;
  heading: string;
  retryLabel?: string;
  confettiEnabled: boolean;
  canRemoveWinners: boolean;
  onClose: () => void;
  onRemoveWinners: (ids: string[]) => void;
  onSpinAgain: () => void;
}

/**
 * Winner Reveal Studio Modal.
 * Strictly zero advertisements inside winner announcements.
 */
export function WinnerModal({
  record,
  heading,
  retryLabel = 'Spin Again',
  confettiEnabled,
  canRemoveWinners,
  onClose,
  onRemoveWinners,
  onSpinAgain,
}: WinnerModalProps) {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const copiedTimerRef = useRef<number | null>(null);
  const sharedTimerRef = useRef<number | null>(null);

  useDialogFocusTrap(dialogRef, Boolean(record), onClose);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
      if (sharedTimerRef.current !== null) window.clearTimeout(sharedTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!record || !confettiEnabled) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let cancelled = false;
    void import('canvas-confetti').then((mod) => {
      if (cancelled) return;
      void mod.default({
        particleCount: 70,
        spread: 68,
        origin: { y: 0.58 },
        colors: ['#7C3AED', '#6366F1', '#10B981', '#F59E0B'],
      });
    });
    return () => {
      cancelled = true;
    };
  }, [record, confettiEnabled]);

  if (!record) return null;

  const winnerLabels = record.winners.map((w) => w.label);

  const handleCopy = async () => {
    const ok = await copyToClipboard(winnerLabels.join('\n'));
    if (ok) {
      setCopied(true);
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleShareSummary = async () => {
    const summary = `${heading}: ${winnerLabels.join(', ')} (drawn from ${record.totalParticipants} entries via RandomPickFlow)`;
    if (navigator.share) {
      try {
        await navigator.share({ title: heading, text: summary });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    const ok = await copyToClipboard(summary);
    if (ok) {
      setShared(true);
      if (sharedTimerRef.current !== null) window.clearTimeout(sharedTimerRef.current);
      sharedTimerRef.current = window.setTimeout(() => setShared(false), 2000);
    }
  };

  const handleExportCsv = () => {
    exportRowsToCsv(
      ['Rank', 'Winner', 'Weight', 'Timestamp', 'Pool Size', 'Selection Mode'],
      record.winners.map((w, i) => [
        i + 1,
        w.label,
        w.weight,
        new Date(record.timestamp).toISOString(),
        record.totalParticipants,
        record.weighted ? 'Weighted' : 'Equal Probability',
      ]),
      `randompickflow-winners-${record.timestamp}.csv`
    );
    trackEvent('result_exported', { export_format: 'csv' });
  };

  const handleExportPdf = async () => {
    await exportReportToPdf({
      title: heading,
      subtitle: 'Draw Result Summary',
      metadata: [
        { label: 'Timestamp', value: new Date(record.timestamp).toLocaleString() },
        { label: 'Eligible Pool', value: `${record.totalParticipants} entries` },
        {
          label: 'Selection Mode',
          value: record.weighted ? 'Weighted Odds' : 'Equal Probability',
        },
        ...(record.commitmentHash
          ? [{ label: 'Draw Reference Code', value: record.commitmentHash }]
          : []),
      ],
      sections: [
        {
          heading: `Selected ${record.winners.length === 1 ? 'Winner' : 'Winners'}`,
          lines: record.winners.map((w, i) => `${i + 1}. ${w.label}`),
        },
      ],
      filename: `randompickflow-result-${record.timestamp}.pdf`,
    });
    trackEvent('result_exported', { export_format: 'pdf' });
  };

  const handleDownloadPng = () => {
    downloadWinnerImagePng({
      heading,
      winners: winnerLabels,
      totalParticipants: record.totalParticipants,
      weighted: record.weighted,
      timestamp: record.timestamp,
      commitmentHash: record.commitmentHash,
    });
    trackEvent('result_exported', { export_format: 'png' });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="winner-reveal-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-3 sm:p-4"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-lg max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden outline-none"
      >
        <div className="h-1.5 shrink-0 bg-violet-600" />

        {/* Fixed Modal Header */}
        <div className="shrink-0 flex items-start justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <div className="min-w-0">
            <p id="winner-reveal-heading" className="text-xs font-semibold text-violet-700 dark:text-violet-400 truncate">
              {heading}
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              <span>Pool: {record.totalParticipants}</span>
              <span aria-hidden="true">·</span>
              <span>{record.weighted ? 'Weighted odds' : 'Equal probability'}</span>
              <span aria-hidden="true">·</span>
              <span>{new Date(record.timestamp).toLocaleTimeString()}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close winner announcement"
            className="shrink-0 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Single Scrollable Winner Showcase */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 py-4 sm:py-5">
          <div data-no-translate="true" className="py-5 sm:py-6 px-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-center">
            {record.winners.length === 1 ? (
              <div className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white break-words">
                {record.winners[0].label}
              </div>
            ) : (
              <ol className="space-y-2 text-left px-1">
                {record.winners.map((w, idx) => (
                  <li
                    key={`${w.id}-${idx}`}
                    className="flex items-center gap-3 text-base sm:text-lg font-bold text-slate-900 dark:text-white"
                  >
                    <span className="font-mono text-xs text-violet-600 dark:text-violet-400 tabular-nums w-6 shrink-0">
                      #{idx + 1}
                    </span>
                    <span className="break-words min-w-0">{w.label}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>

        {/* Fixed Modal Footer: Primary Actions + Export Bar */}
        <div className="shrink-0 px-4 sm:px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onSpinAgain();
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCw className="w-4 h-4 shrink-0" />
              <span>{retryLabel}</span>
            </button>

            {canRemoveWinners && (
              <button
                type="button"
                onClick={() => {
                  onRemoveWinners(record.winners.map((w) => w.id));
                  onClose();
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>Remove {record.winners.length === 1 ? 'Winner' : 'Winners'}</span>
              </button>
            )}
          </div>

          <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PNG Card</span>
              </button>

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>CSV</span>
              </button>

              <button
                type="button"
                onClick={() => void handleExportPdf()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>PDF</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => void handleShareSummary()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-violet-700 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/50 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{shared ? 'Summary Copied' : 'Share'}</span>
            </button>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
            <ShareActions
              title={heading}
              shareText={`${heading}: ${winnerLabels.join(', ')} (via RandomPickFlow)`}
              url={typeof window !== 'undefined' ? `${SITE_CONFIG.url}${window.location.pathname}` : SITE_CONFIG.url}
              toolSlug="winner-modal"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
