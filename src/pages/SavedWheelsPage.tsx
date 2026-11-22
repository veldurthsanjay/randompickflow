import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Copy,
  Download,
  FolderOpen,
  Pencil,
  Play,
  Trash2,
  Upload,
} from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { useWheelStore } from '../stores/useWheelStore';
import { exportJsonFile } from '../lib/export/exporter';

export function SavedWheelsPage() {
  const {
    savedWheels,
    loadSavedWheel,
    renameSavedWheel,
    duplicateSavedWheel,
    deleteSavedWheel,
    importSavedWheelJson,
  } = useWheelStore();
  const navigate = useNavigate();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  const handleImportJson = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    if (!file) return;
    setImportError(null);
    try {
      const raw = await file.text();
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        throw new Error('File does not contain valid JSON syntax.');
      }
      await importSavedWheelJson(parsed);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Unable to import JSON file.');
    } finally {
      input.value = '';
    }
  };

  return (
    <>
      <SeoHead
        title="My Saved Wheels | RandomPickFlow"
        description="Manage your saved RandomPickFlow wheels, duplicate favorites, and back up or restore your wheel lists."
        noIndex
      />

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              My Saved Wheels
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Open, rename, duplicate, or export backups of your saved wheels anytime.
            </p>
          </div>

          <label className="self-start inline-flex items-center gap-2 px-4 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap">
            <Upload className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            <span>Import Backup File</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={(e) => void handleImportJson(e.target)}
              className="sr-only"
            />
          </label>
        </div>

        {importError && (
          <div role="alert" className="px-4 py-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-sm text-rose-700 dark:text-rose-300">
            {importError}
          </div>
        )}

        {savedWheels.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-14 text-center space-y-3">
            <FolderOpen className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              No saved wheels yet
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Click Save in Spin the Wheel to keep reusable wheels here, or import a saved backup file.
            </p>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="mt-2 px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold cursor-pointer"
            >
              Go to Spin the Wheel
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {savedWheels.map((wheel) => {
              const isEditing = editingId === wheel.id;
              return (
                <div
                  key={wheel.id}
                  className="h-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>{wheel.entries.length} entries</span>
                      <span>Updated {new Date(wheel.updatedAt).toLocaleDateString()}</span>
                    </div>

                    {isEditing ? (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          await renameSavedWheel(wheel.id, editValue);
                          setEditingId(null);
                        }}
                        className="flex gap-1.5"
                      >
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          autoFocus
                          className="flex-1 h-8 rounded border border-violet-500 bg-white dark:bg-slate-950 px-2 text-sm font-semibold"
                        />
                        <button
                          type="submit"
                          className="px-2.5 h-8 rounded bg-violet-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Save
                        </button>
                      </form>
                    ) : (
                      <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                        {wheel.name}
                      </h2>
                    )}

                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {wheel.entries.slice(0, 6).map((e) => e.label).join(', ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        loadSavedWheel(wheel);
                        navigate('/', { state: { preserveRevealStyle: true } });
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Open</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(wheel.id);
                        setEditValue(wheel.name);
                      }}
                      title="Rename"
                      aria-label={`Rename ${wheel.name}`}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => void duplicateSavedWheel(wheel.id)}
                      title="Duplicate"
                      aria-label={`Duplicate ${wheel.name}`}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        exportJsonFile(wheel, `${wheel.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`)
                      }
                      title="Export JSON"
                      aria-label={`Export ${wheel.name} as JSON`}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => void deleteSavedWheel(wheel.id)}
                      title="Delete"
                      aria-label={`Delete ${wheel.name}`}
                      className="ml-auto p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
