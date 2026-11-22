import { useMemo, useRef, useState } from 'react';
import { FileSpreadsheet, Globe, Loader2, Type, Upload, X } from 'lucide-react';
import {
  fetchPublicSpreadsheetCsv,
  ParsedTableResult,
  parseImportedFile,
  parseRawText,
} from '../../lib/import/parser';
import { trackEvent } from '../../lib/analytics/tracker';
import { useDialogFocusTrap } from '../../hooks/useDialogFocusTrap';

interface SmartImportModalProps {
  open: boolean;
  onClose: () => void;
  onConfirmImport: (
    items: Array<{ label: string; weight?: number }>,
    mode: 'replace' | 'append'
  ) => void;
}

export function SmartImportModal({ open, onClose, onConfirmImport }: SmartImportModalProps) {
  const [tab, setTab] = useState<'file' | 'paste' | 'url'>('file');
  const [pasteInput, setPasteInput] = useState('');
  const [sheetUrl, setSheetUrl] = useState('');
  const [loadingStatus, setLoadingStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [parsed, setParsed] = useState<ParsedTableResult | null>(null);
  const [selectedCol, setSelectedCol] = useState(0);
  const [weightCol, setWeightCol] = useState<number>(-1);
  const [excludeHeader, setExcludeHeader] = useState(true);
  const [ignoreEmpty, setIgnoreEmpty] = useState(true);
  const [removeDuplicates, setRemoveDuplicates] = useState(false);
  const [importMode, setImportMode] = useState<'replace' | 'append'>('replace');
  const [editedValues, setEditedValues] = useState<Record<number, string>>({});
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useDialogFocusTrap(dialogRef, open, onClose);

  const previewItems = useMemo(() => {
    if (!parsed) return [];
    const startIdx = excludeHeader && parsed.rows.length > 1 ? 1 : 0;
    const seen = new Set<string>();
    const results: Array<{ rowIdx: number; label: string; weight: number }> = [];

    for (let i = startIdx; i < parsed.rows.length; i++) {
      const raw = editedValues[i] ?? (parsed.rows[i][selectedCol] ?? '');
      const trimmed = raw.trim();
      if (ignoreEmpty && !trimmed) continue;
      if (removeDuplicates) {
        const key = trimmed.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
      }
      let weight = 1;
      if (weightCol >= 0) {
        const wNum = Number(parsed.rows[i][weightCol]);
        if (Number.isFinite(wNum) && wNum > 0) weight = wNum;
      }
      results.push({ rowIdx: i, label: trimmed, weight });
    }
    return results;
  }, [parsed, excludeHeader, selectedCol, weightCol, ignoreEmpty, removeDuplicates, editedValues]);

  if (!open) return null;

  const handleFileChange = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    if (!file) return;
    setError(null);
    setLoadingStatus('Preparing file…');
    try {
      const result = await parseImportedFile(file, (msg) => setLoadingStatus(msg));
      setParsed(result);
      setSelectedCol(result.suggestedColumnIndex);
      setWeightCol(-1);
      setEditedValues({});
      setExcludeHeader(result.rows.length > 1 && result.headers.length > 1);
      trackEvent('file_import_completed', {
        file_type: file.name.split('.').pop()?.toLowerCase() ?? 'unknown',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to parse file.');
    } finally {
      setLoadingStatus(null);
      input.value = '';
    }
  };

  const handlePasteParse = () => {
    setError(null);
    const result = parseRawText(pasteInput, 'Pasted Text');
    if (result.rows.length === 0) {
      setError('Paste at least one entry before previewing.');
      return;
    }
    setParsed(result);
    setSelectedCol(0);
    setWeightCol(-1);
    setEditedValues({});
    setExcludeHeader(result.headers.length > 1);
  };

  const handleFetchUrl = async () => {
    setError(null);
    setLoadingStatus('Fetching public spreadsheet CSV…');
    try {
      const result = await fetchPublicSpreadsheetCsv(sheetUrl);
      if (result.rows.length === 0) {
        throw new Error('The spreadsheet returned zero rows.');
      }
      setParsed(result);
      setSelectedCol(0);
      setWeightCol(-1);
      setEditedValues({});
      setExcludeHeader(result.rows.length > 1);
      trackEvent('file_import_completed', { file_type: 'public_csv_url' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch spreadsheet.');
    } finally {
      setLoadingStatus(null);
    }
  };

  const handleConfirm = () => {
    if (previewItems.length === 0) return;
    onConfirmImport(
      previewItems.map((i) => ({ label: i.label, weight: i.weight })),
      importMode
    );
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="smart-import-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-4"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-3xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden outline-none"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-2 px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="min-w-0">
            <h2 id="smart-import-title" className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50">
              Smart Import
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Import lists from spreadsheets, documents, public sheets, or images.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Smart Import"
            className="shrink-0 p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Source Tabs */}
        <div className="px-4 sm:px-6 pt-3 flex flex-wrap items-center gap-1.5 sm:gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 shrink-0">
          {[
            { id: 'file' as const, label: 'Upload File', icon: Upload },
            { id: 'paste' as const, label: 'Paste List / CSV', icon: Type },
            { id: 'url' as const, label: 'Public Sheet URL', icon: Globe },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setError(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Single Scrollable Content Area */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 py-4 space-y-5">
          {tab === 'file' && (
            <label className="block rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-violet-500 dark:hover:border-violet-500 bg-slate-50/70 dark:bg-slate-950/60 p-6 text-center cursor-pointer transition-colors">
              <FileSpreadsheet className="w-8 h-8 mx-auto text-violet-600 dark:text-violet-400 mb-2" />
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Choose a file or drop it here
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Supports Excel (.xlsx), CSV, TXT, Word (.docx), PDF, and photos (.png, .jpg, .webp) · Max 10 MB
              </p>
              <input
                type="file"
                accept=".csv,.txt,.xlsx,.docx,.pdf,.png,.jpg,.jpeg,.webp"
                onChange={(e) => void handleFileChange(e.target)}
                className="sr-only"
              />
            </label>
          )}

          {tab === 'paste' && (
            <div className="space-y-2.5">
              <textarea
                value={pasteInput}
                onChange={(e) => setPasteInput(e.target.value)}
                rows={5}
                placeholder="Paste newline-separated names, comma-separated items, or tabular CSV data…"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
              <button
                type="button"
                onClick={handlePasteParse}
                className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-violet-600 text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
              >
                Preview Extracted Entries
              </button>
            </div>
          )}

          {tab === 'url' && (
            <div className="space-y-2.5">
              <label htmlFor="public-sheet-url" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Public Google Sheet link or direct CSV URL
              </label>
              <div className="flex gap-2 min-w-0">
                <input
                  id="public-sheet-url"
                  type="url"
                  value={sheetUrl}
                  onChange={(e) => setSheetUrl(e.target.value)}
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  className="flex-1 min-w-0 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
                />
                <button
                  type="button"
                  onClick={() => void handleFetchUrl()}
                  disabled={!sheetUrl.trim() || Boolean(loadingStatus)}
                  className="shrink-0 px-4 h-10 rounded-lg bg-slate-900 dark:bg-violet-600 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  Load CSV
                </button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                The spreadsheet must be shared publicly ("Anyone with the link") or published as CSV.
              </p>
            </div>
          )}

          {loadingStatus && (
            <div className="flex items-center gap-2.5 px-4 py-3 rounded-lg bg-violet-50 dark:bg-violet-950/40 text-violet-800 dark:text-violet-200 text-sm">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>{loadingStatus}</span>
            </div>
          )}

          {error && (
            <div role="alert" className="px-4 py-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 text-sm">
              {error}
            </div>
          )}

          {/* Preview & Column Mapping */}
          {parsed && (
            <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Preview: {parsed.sourceName}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {previewItems.length} entries ready to import
                  </div>
                </div>

                {parsed.headers.length > 1 && (
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <label className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                      <span>Entry Column:</span>
                      <select
                        value={selectedCol}
                        onChange={(e) => setSelectedCol(Number(e.target.value))}
                        className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs"
                      >
                        {parsed.headers.map((h, idx) => (
                          <option key={idx} value={idx}>
                            {h} (Col {idx + 1})
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                      <span>Weight Column:</span>
                      <select
                        value={weightCol}
                        onChange={(e) => setWeightCol(Number(e.target.value))}
                        className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs"
                      >
                        <option value={-1}>None (Equal 1×)</option>
                        {parsed.headers.map((h, idx) => (
                          <option key={idx} value={idx}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                )}
              </div>

              {parsed.notes && (
                <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 px-3 py-2 rounded-lg">
                  {parsed.notes}
                </p>
              )}

              {/* Filter Options */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 dark:text-slate-300">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={excludeHeader}
                    onChange={(e) => setExcludeHeader(e.target.checked)}
                    className="accent-violet-600"
                  />
                  <span>Exclude first row (header)</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ignoreEmpty}
                    onChange={(e) => setIgnoreEmpty(e.target.checked)}
                    className="accent-violet-600"
                  />
                  <span>Ignore empty rows</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={removeDuplicates}
                    onChange={(e) => setRemoveDuplicates(e.target.checked)}
                    className="accent-violet-600"
                  />
                  <span>Remove duplicates</span>
                </label>
              </div>

              {/* Editable Preview Table (scrolls inside main modal body — no nested scrollbar) */}
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                {previewItems.slice(0, 150).map((item, idx) => (
                  <div key={item.rowIdx} className="flex items-center gap-3 px-3 py-1.5 text-sm min-w-0">
                    <span className="w-8 shrink-0 text-xs font-mono tabular-nums text-slate-400">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) =>
                        setEditedValues((prev) => ({ ...prev, [item.rowIdx]: e.target.value }))
                      }
                      className="flex-1 min-w-0 bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none focus:bg-slate-50 dark:focus:bg-slate-800 rounded px-1.5 py-0.5"
                    />
                    {weightCol >= 0 && (
                      <span className="shrink-0 text-xs font-mono tabular-nums text-slate-500">
                        {item.weight}×
                      </span>
                    )}
                  </div>
                ))}
                {previewItems.length > 150 && (
                  <div className="px-3 py-2 text-xs text-slate-500 text-center">
                    Showing first 150 of {previewItems.length} rows…
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Fixed Footer */}
        <div className="shrink-0 px-4 sm:px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/50">
          <div className="flex items-center gap-3 text-xs text-slate-700 dark:text-slate-300">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="import-mode"
                checked={importMode === 'replace'}
                onChange={() => setImportMode('replace')}
                className="accent-violet-600"
              />
              <span>Replace current entries</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="import-mode"
                checked={importMode === 'append'}
                onChange={() => setImportMode('append')}
                className="accent-violet-600"
              />
              <span>Append to list</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={previewItems.length === 0}
              className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Import {previewItems.length > 0 ? `${previewItems.length} Entries` : ''}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
