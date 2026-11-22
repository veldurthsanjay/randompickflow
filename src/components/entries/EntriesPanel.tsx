import { useState } from 'react';
import {
  ArrowDown,
  ArrowDownAZ,
  ArrowUp,
  ArrowUpZA,
  FileUp,
  List,
  Plus,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trash2,
  Type,
} from 'lucide-react';
import { WheelEntry } from '../../types';
import { getEffectiveWeight } from '../../lib/random/engine';

interface EntriesPanelProps {
  entries: WheelEntry[];
  eliminatedEntries: WheelEntry[];
  weightedMode: boolean;
  disabled?: boolean;
  onAddEntry: (label: string, weight?: number) => void;
  onUpdateEntry: (id: string, patch: Partial<WheelEntry>) => void;
  onRemoveEntry: (id: string) => void;
  onMoveEntry: (index: number, direction: -1 | 1) => void;
  onReplaceFromText: (text: string) => void;
  onShuffle: () => void;
  onSort: (dir: 'asc' | 'desc') => void;
  onDeduplicate: () => number;
  onRestoreEliminated: (id?: string) => void;
  onOpenSmartImport: () => void;
  onToggleWeighted: (val: boolean) => void;
}

export function EntriesPanel({
  entries,
  eliminatedEntries,
  weightedMode,
  disabled = false,
  onAddEntry,
  onUpdateEntry,
  onRemoveEntry,
  onMoveEntry,
  onReplaceFromText,
  onShuffle,
  onSort,
  onDeduplicate,
  onRestoreEliminated,
  onOpenSmartImport,
  onToggleWeighted,
}: EntriesPanelProps) {
  const [editorMode, setEditorMode] = useState<'list' | 'text'>('list');
  const [newLabel, setNewLabel] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const activeEntries = entries.filter((e) => e.enabled && e.label.trim().length > 0);
  const totalWeight = activeEntries.reduce(
    (sum, e) => sum + getEffectiveWeight(e, weightedMode),
    0
  );

  const flashNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2600);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled || !newLabel.trim()) return;
    if (newLabel.includes(',') || newLabel.includes('\n')) {
      const parts = newLabel
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean);
      parts.forEach((p) => onAddEntry(p));
    } else {
      onAddEntry(newLabel);
    }
    setNewLabel('');
  };

  const handleDedupe = () => {
    if (disabled) return;
    const removed = onDeduplicate();
    flashNotice(removed > 0 ? `Removed ${removed} duplicate ${removed === 1 ? 'entry' : 'entries'}.` : 'No duplicate entries found.');
  };

  const handleSort = () => {
    if (disabled) return;
    onSort(sortAsc ? 'asc' : 'desc');
    setSortAsc((v) => !v);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {activeEntries.length} active
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{entries.length} total</span>
          {weightedMode && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-amber-700 dark:text-amber-400">Weighted Active</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
          <button
            type="button"
            disabled={disabled}
            onClick={() => setEditorMode('list')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${
              editorMode === 'list'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>List</span>
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => setEditorMode('text')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${
              editorMode === 'text'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            <span>Bulk Text</span>
          </button>
        </div>
      </div>

      {/* Utility Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 py-2.5 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          disabled={disabled}
          onClick={onOpenSmartImport}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
        >
          <FileUp className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
          <span>Smart Import</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={onShuffle}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>Shuffle</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={handleSort}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
        >
          {sortAsc ? <ArrowDownAZ className="w-3.5 h-3.5" /> : <ArrowUpZA className="w-3.5 h-3.5" />}
          <span>Sort</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={handleDedupe}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Dedupe</span>
        </button>

        <label className={`ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 select-none whitespace-nowrap ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
          <input
            type="checkbox"
            disabled={disabled}
            checked={weightedMode}
            onChange={(e) => onToggleWeighted(e.target.checked)}
            className="rounded border-slate-300 dark:border-slate-600 accent-violet-600"
          />
          <span>Weights</span>
        </label>
      </div>

      {disabled && (
        <div
          role="status"
          className="mt-2 px-3 py-1.5 rounded-md bg-violet-50 dark:bg-violet-950/40 text-xs text-violet-700 dark:text-violet-300"
        >
          Entries are locked while a spin is in progress.
        </div>
      )}

      {notice && !disabled && (
        <div
          role="status"
          className="mt-2 px-3 py-1.5 rounded-md bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200"
        >
          {notice}
        </div>
      )}

      {/* Editor Body */}
      {editorMode === 'text' ? (
        <div className="pt-3 flex-1 flex flex-col">
          <label htmlFor="bulk-entries-input" className="sr-only">
            Entries, one per line
          </label>
          <textarea
            id="bulk-entries-input"
            disabled={disabled}
            value={entries.map((e) => e.label).join('\n')}
            onChange={(e) => onReplaceFromText(e.target.value)}
            rows={12}
            placeholder="Enter one participant or choice per line..."
            className="w-full flex-1 min-h-[280px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-600 resize-y leading-relaxed disabled:opacity-60"
          />
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            One entry per line. Switch to List mode to reorder, toggle active state, color-code, or edit entry weights.
          </p>
        </div>
      ) : (
        <div className="pt-3 flex-1 flex flex-col min-h-0">
          {/* Quick Add Form */}
          <form onSubmit={handleAdd} className="flex items-center gap-2 mb-3 min-w-0">
            <input
              type="text"
              disabled={disabled}
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Add entry (or comma-separated list)…"
              aria-label="New entry name"
              className="flex-1 min-w-0 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-600 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={disabled}
              className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg bg-slate-900 dark:bg-violet-600 hover:bg-slate-800 dark:hover:bg-violet-700 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </form>

          {/* Scrollable Entries List */}
          <div className="flex-1 max-h-[340px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-950/60">
            {entries.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No entries yet. Add items above or use Smart Import.
              </div>
            ) : (
              entries.map((entry, idx) => {
                const prob =
                  entry.enabled && totalWeight > 0
                    ? (getEffectiveWeight(entry, weightedMode) / totalWeight) * 100
                    : 0;
                return (
                  <div
                    key={entry.id}
                    className="flex items-center gap-2 px-2.5 py-2 hover:bg-slate-50 dark:hover:bg-slate-900/70 transition-colors"
                  >
                    <input
                      type="checkbox"
                      disabled={disabled}
                      checked={entry.enabled}
                      onChange={(e) => onUpdateEntry(entry.id, { enabled: e.target.checked })}
                      title={entry.enabled ? 'Disable entry temporarily' : 'Re-enable entry'}
                      aria-label={`Include ${entry.label} in draw`}
                      className="rounded border-slate-300 dark:border-slate-600 accent-violet-600 shrink-0 disabled:opacity-50"
                    />

                    <input
                      type="color"
                      disabled={disabled}
                      value={entry.color || '#7C3AED'}
                      onChange={(e) => onUpdateEntry(entry.id, { color: e.target.value })}
                      title="Custom segment color"
                      aria-label={`Segment color for ${entry.label}`}
                      className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent shrink-0 disabled:opacity-50"
                    />

                    <input
                      type="text"
                      disabled={disabled}
                      value={entry.label}
                      onChange={(e) => onUpdateEntry(entry.id, { label: e.target.value })}
                      aria-label={`Edit entry ${idx + 1}`}
                      className={`flex-1 min-w-0 bg-transparent text-sm focus:outline-none focus:bg-white dark:focus:bg-slate-900 rounded px-1.5 py-0.5 disabled:opacity-60 ${
                        entry.enabled
                          ? 'text-slate-900 dark:text-slate-100'
                          : 'line-through text-slate-400 dark:text-slate-500'
                      }`}
                    />

                    {weightedMode && (
                      <div className="flex items-center gap-1 shrink-0">
                        <input
                          type="number"
                          disabled={disabled}
                          min={0.1}
                          max={1000}
                          step={0.5}
                          value={entry.weight}
                          onChange={(e) =>
                            onUpdateEntry(entry.id, { weight: Math.max(0.1, Number(e.target.value) || 1) })
                          }
                          aria-label={`Weight for ${entry.label}`}
                          className="w-14 h-7 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 text-xs font-mono tabular-nums text-right text-slate-800 dark:text-slate-200 disabled:opacity-60"
                        />
                        <span className="text-[11px] font-mono tabular-nums text-slate-400 w-10 text-right">
                          {prob.toFixed(0)}%
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onMoveEntry(idx, -1)}
                        disabled={disabled || idx === 0}
                        aria-label="Move up"
                        className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveEntry(idx, 1)}
                        disabled={disabled || idx === entries.length - 1}
                        aria-label="Move down"
                        className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onRemoveEntry(entry.id)}
                        aria-label={`Delete ${entry.label}`}
                        className="p-1 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Eliminated Entries Recovery Drawer */}
      {eliminatedEntries.length > 0 && (
        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
              Eliminated ({eliminatedEntries.length})
            </span>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onRestoreEliminated()}
              className="inline-flex items-center gap-1 text-xs font-medium text-violet-700 dark:text-violet-400 hover:underline disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Restore all</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1.5 max-h-20 overflow-y-auto text-xs text-slate-500 dark:text-slate-400">
            {eliminatedEntries.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={disabled}
                onClick={() => onRestoreEliminated(item.id)}
                title="Click to restore to active wheel"
                className="inline-flex items-center gap-1 hover:text-violet-700 dark:hover:text-violet-300 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="line-through">{item.label}</span>
                <RotateCcw className="w-3 h-3" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
