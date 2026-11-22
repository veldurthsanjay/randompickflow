import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Crown,
  FileJson,
  FileSpreadsheet,
  FileText,
  FileUp,
  Play,
  Plus,
  Save,
  Trash2,
  Workflow,
} from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { ToolContentSection } from '../components/seo/ToolContentSection';
import { SmartImportModal } from '../components/entries/SmartImportModal';
import { getToolBySlug } from '../config/tools';
import {
  createTournamentPresetSteps,
  executePickFlow,
  PICKFLOW_STEP_CATALOG,
  PickFlowExecutionResult,
  validatePickFlowSteps,
} from '../features/pickflow/engine';
import { localDb } from '../lib/storage/db';
import { exportJsonFile, exportReportToPdf, exportRowsToCsv } from '../lib/export/exporter';
import { trackEvent } from '../lib/analytics/tracker';
import { PickFlowStep, PickFlowStepType, PickFlowWorkflow } from '../types';

export function PickFlowPage() {
  const tool = getToolBySlug('pickflow')!;
  const [workflowName, setWorkflowName] = useState('100 → 20 Qualifiers → 4 Teams + Captains');
  const [steps, setSteps] = useState<PickFlowStep[]>(() => createTournamentPresetSteps());
  const [savedWorkflows, setSavedWorkflows] = useState<PickFlowWorkflow[]>([]);
  const [execution, setExecution] = useState<PickFlowExecutionResult | null>(null);
  const [importStepId, setImportStepId] = useState<string | null>(null);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  useEffect(() => {
    void localDb.listWorkflows().then(setSavedWorkflows);
  }, []);

  const validationErrors = useMemo(() => validatePickFlowSteps(steps), [steps]);

  const updateStep = (id: string, patch: Partial<PickFlowStep>) => {
    setExecution(null);
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const updateStepConfig = (id: string, key: string, value: unknown) => {
    setExecution(null);
    setSteps((prev) =>
      prev.map((s) => (s.id === id ? { ...s, config: { ...s.config, [key]: value } } : s))
    );
  };

  const moveStep = (idx: number, dir: -1 | 1) => {
    setExecution(null);
    setSteps((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  const addStep = (type: PickFlowStepType) => {
    setExecution(null);
    const meta = PICKFLOW_STEP_CATALOG.find((c) => c.type === type)!;
    const next: PickFlowStep = {
      id: `step_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      title: meta.label,
      enabled: true,
      config: { ...meta.defaultConfig },
    };
    setSteps((prev) => [...prev, next]);
  };

  const removeStep = (id: string) => {
    setExecution(null);
    setSteps((prev) => prev.filter((s) => s.id !== id));
  };

  const runPipeline = () => {
    const res = executePickFlow(steps);
    setExecution(res);
    if (!res.hasErrors) {
      trackEvent('pickflow_completed', {
        tool: 'pickflow',
        step_count: steps.filter((s) => s.enabled).length,
      });
      trackEvent('tool_used', { tool: 'pickflow' });
    }
  };

  const handleSaveWorkflow = async () => {
    const now = Date.now();
    const wf: PickFlowWorkflow = {
      id: `wf_${now}`,
      name: workflowName.trim() || 'Saved Workflow',
      description: `${steps.length} steps`,
      steps,
      createdAt: now,
      updatedAt: now,
    };
    await localDb.putWorkflow(wf);
    setSavedWorkflows(await localDb.listWorkflows());
    setSaveToast('Workflow saved.');
    window.setTimeout(() => setSaveToast(null), 2000);
  };

  const exportFinalCsv = () => {
    if (!execution || execution.hasErrors) return;
    const { finalState } = execution;
    if (finalState.activeOutputKind === 'assignments' && finalState.assignments.length > 0) {
      exportRowsToCsv(
        ['Subject', 'Assigned Item'],
        finalState.assignments.map((a) => [a.assignedTo, a.item]),
        `pickflow-assignments-${Date.now()}.csv`
      );
    } else if (finalState.activeOutputKind === 'teams' && finalState.teams.length > 0) {
      const rows: Array<Array<string | number>> = [];
      finalState.teams.forEach((t) =>
        t.members.forEach((m) =>
          rows.push([t.name, m.name, t.captainId === m.id ? 'Captain' : 'Member'])
        )
      );
      exportRowsToCsv(['Team', 'Member', 'Role'], rows, `pickflow-teams-${Date.now()}.csv`);
    } else {
      exportRowsToCsv(
        ['Rank', 'Selected Entry'],
        finalState.items.map((item, i) => [i + 1, item]),
        `pickflow-results-${Date.now()}.csv`
      );
    }
    trackEvent('result_exported', { tool: 'pickflow', export_format: 'csv' });
  };

  const exportFinalPdf = async () => {
    if (!execution || execution.hasErrors) return;
    const { finalState, outputs } = execution;
    const sections: Array<{ heading: string; lines: string[] }> = [
      {
        heading: 'Execution Summary',
        lines: outputs.map((o, i) => `${i + 1}. ${o.summary}`),
      },
    ];
    if (finalState.activeOutputKind === 'teams' && finalState.teams.length > 0) {
      finalState.teams.forEach((t) => {
        sections.push({
          heading: `${t.name} (${t.members.length})`,
          lines: t.members.map(
            (m) => `• ${m.name}${t.captainId === m.id ? ' (Captain)' : ''}`
          ),
        });
      });
    } else if (finalState.activeOutputKind === 'assignments' && finalState.assignments.length > 0) {
      sections.push({
        heading: 'Random Assignments',
        lines: finalState.assignments.map((a) => `${a.assignedTo} → ${a.item}`),
      });
    } else if (finalState.items.length > 0) {
      sections.push({
        heading: 'Selected Entries',
        lines: finalState.items.map((item, i) => `${i + 1}. ${item}`),
      });
    }

    await exportReportToPdf({
      title: workflowName || 'PickFlow Results',
      subtitle: 'RandomPickFlow Multi-Step Workflow Summary',
      sections,
      filename: `pickflow-${Date.now()}.pdf`,
    });
    trackEvent('result_exported', { tool: 'pickflow', export_format: 'pdf' });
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

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              PickFlow Builder
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Connect import, filter, duplicate removal, winner picks, team building, captain picks, and export into one workflow.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={workflowName}
              onChange={(e) => setWorkflowName(e.target.value)}
              aria-label="Workflow name"
              className="h-10 w-64 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-medium text-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={() => void handleSaveWorkflow()}
              className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saveToast ? 'Saved' : 'Save Workflow'}</span>
            </button>
            <button
              type="button"
              onClick={runPipeline}
              disabled={validationErrors.length > 0}
              className="inline-flex items-center gap-1.5 h-10 px-5 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Run PickFlow</span>
            </button>
          </div>
        </div>

        {/* Saved Workflows Strip */}
        {savedWorkflows.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-slate-500 dark:text-slate-400">Saved Workflows:</span>
            {savedWorkflows.map((wf) => (
              <div
                key={wf.id}
                className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => {
                    setWorkflowName(wf.name);
                    setSteps(wf.steps);
                    setExecution(null);
                  }}
                  className="px-2.5 py-1 text-slate-700 dark:text-slate-200 hover:text-violet-700 cursor-pointer"
                >
                  {wf.name}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await localDb.deleteWorkflow(wf.id);
                    setSavedWorkflows(await localDb.listWorkflows());
                  }}
                  aria-label={`Delete workflow ${wf.name}`}
                  className="px-1.5 py-1 border-l border-slate-200 dark:border-slate-800 text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {validationErrors.length > 0 && (
          <div
            role="alert"
            className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-4 space-y-1"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-4 h-4" />
              <span>Workflow Validation</span>
            </div>
            <ul className="list-disc pl-5 text-xs text-amber-800 dark:text-amber-200">
              {validationErrors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Step-by-Step Reorderable Workflow Editor */}
          <div className="lg:col-span-7 space-y-3">
            {steps.map((step, idx) => {
              const stepOutput = execution?.outputs.find((o) => o.stepId === step.id);
              return (
                <div
                  key={step.id}
                  className={`rounded-xl border bg-white dark:bg-slate-900/80 p-4 space-y-3 transition-colors ${
                    !step.enabled
                      ? 'opacity-55 border-slate-200 dark:border-slate-800'
                      : stepOutput?.status === 'error'
                      ? 'border-rose-400 dark:border-rose-800'
                      : stepOutput?.status === 'completed'
                      ? 'border-emerald-300 dark:border-emerald-800/70'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono text-xs font-bold text-violet-700 dark:text-violet-400 tabular-nums">
                        0{idx + 1}.
                      </span>
                      <input
                        type="checkbox"
                        checked={step.enabled}
                        onChange={(e) => updateStep(step.id, { enabled: e.target.checked })}
                        aria-label={`Toggle step ${step.title}`}
                        className="accent-violet-600"
                      />
                      <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                        {step.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveStep(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move step up"
                        className="p-1.5 rounded text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveStep(idx, 1)}
                        disabled={idx === steps.length - 1}
                        aria-label="Move step down"
                        className="p-1.5 rounded text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeStep(step.id)}
                        aria-label={`Remove ${step.title}`}
                        className="p-1.5 rounded text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Step-Specific Config Controls */}
                  {step.type === 'import' && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                          {String(step.config.rawText ?? '')
                            .split(/[\r\n,]+/)
                            .filter((s) => s.trim()).length}{' '}
                          entries configured
                        </span>
                        <button
                          type="button"
                          onClick={() => setImportStepId(step.id)}
                          className="inline-flex items-center gap-1 text-violet-700 dark:text-violet-400 font-medium hover:underline cursor-pointer"
                        >
                          <FileUp className="w-3.5 h-3.5" />
                          <span>Smart Import File</span>
                        </button>
                      </div>
                      <textarea
                        rows={4}
                        value={String(step.config.rawText ?? '')}
                        onChange={(e) => updateStepConfig(step.id, 'rawText', e.target.value)}
                        placeholder="Paste participants (one per line or comma-separated)…"
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 p-2.5 text-xs text-slate-900 dark:text-slate-100 font-mono"
                      />
                    </div>
                  )}

                  {step.type === 'filter' && (
                    <div className="grid grid-cols-2 gap-2.5">
                      <select
                        value={String(step.config.mode ?? 'excludes')}
                        onChange={(e) => updateStepConfig(step.id, 'mode', e.target.value)}
                        className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-xs"
                      >
                        <option value="contains">Keep if contains</option>
                        <option value="starts-with">Keep if starts with</option>
                        <option value="excludes">Exclude if contains</option>
                      </select>
                      <input
                        type="text"
                        value={String(step.config.query ?? '')}
                        onChange={(e) => updateStepConfig(step.id, 'query', e.target.value)}
                        placeholder="Keyword…"
                        className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-xs"
                      />
                    </div>
                  )}

                  {step.type === 'multi-winner' && (
                    <label className="flex items-center gap-3 text-xs text-slate-700 dark:text-slate-300">
                      <span>Number of winners to pick:</span>
                      <input
                        type="number"
                        min={1}
                        max={1000}
                        value={Number(step.config.count ?? 20)}
                        onChange={(e) =>
                          updateStepConfig(step.id, 'count', Math.max(1, Number(e.target.value) || 1))
                        }
                        className="w-20 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 font-mono tabular-nums"
                      />
                    </label>
                  )}

                  {step.type === 'team-generate' && (
                    <label className="flex items-center gap-3 text-xs text-slate-700 dark:text-slate-300">
                      <span>Divide into balanced teams:</span>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={Number(step.config.teamCount ?? 4)}
                        onChange={(e) =>
                          updateStepConfig(
                            step.id,
                            'teamCount',
                            Math.max(1, Number(e.target.value) || 1)
                          )
                        }
                        className="w-20 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 font-mono tabular-nums"
                      />
                    </label>
                  )}

                  {step.type === 'random-assign' && (
                    <label className="block space-y-1 text-xs text-slate-600 dark:text-slate-400">
                      <span>Items / prizes / stations to assign (comma or newline separated)</span>
                      <input
                        type="text"
                        value={String(step.config.targets ?? '')}
                        onChange={(e) => updateStepConfig(step.id, 'targets', e.target.value)}
                        className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-xs text-slate-900 dark:text-slate-100"
                      />
                    </label>
                  )}

                  {step.type === 'export' && (
                    <label className="flex items-center gap-3 text-xs text-slate-700 dark:text-slate-300">
                      <span>Preferred output format:</span>
                      <select
                        value={String(step.config.format ?? 'csv')}
                        onChange={(e) => updateStepConfig(step.id, 'format', e.target.value)}
                        className="h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-xs"
                      >
                        <option value="csv">CSV Spreadsheet</option>
                        <option value="pdf">PDF Report</option>
                        <option value="json">JSON Data</option>
                      </select>
                    </label>
                  )}

                  {stepOutput && (
                    <div
                      className={`pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs ${
                        stepOutput.status === 'error'
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{stepOutput.error || stepOutput.summary}</span>
                      </span>
                      {stepOutput.durationMs !== undefined && (
                        <span className="font-mono text-[11px] tabular-nums text-slate-400">
                          {stepOutput.durationMs}ms
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Add Step Palette */}
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4 space-y-2.5">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Add Step to Pipeline
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PICKFLOW_STEP_CATALOG.map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => addStep(item.type)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-violet-500 cursor-pointer"
                  >
                    <Plus className="w-3 h-3 text-violet-600 dark:text-violet-400" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Live Execution Preview & Final Export */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-5 lg:sticky lg:top-20">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Pipeline Output Preview
              </h2>
              {execution && !execution.hasErrors && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={exportFinalCsv}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportJsonFile(execution.finalState, `pickflow-${Date.now()}.json`)
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <FileJson className="w-3.5 h-3.5" />
                    <span>JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void exportFinalPdf()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900 dark:bg-violet-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                </div>
              )}
            </div>

            {!execution ? (
              <div className="py-16 text-center space-y-2.5">
                <Workflow className="w-9 h-9 mx-auto text-slate-300 dark:text-slate-700" />
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Ready to execute pipeline
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                  Click Run PickFlow to run every active step in order and inspect the final teams, captains, or winners.
                </p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
                {execution.finalState.teams.length > 0 && (
                  <div className="space-y-3">
                    {execution.finalState.teams.map((team) => (
                      <div
                        key={team.id}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            {team.name}
                          </span>
                          <span className="text-[11px] font-mono tabular-nums text-slate-400">
                            {team.members.length} members
                          </span>
                        </div>
                        <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                          {team.members.map((m) => (
                            <li key={m.id} className="flex items-center gap-1.5">
                              {team.captainId === m.id && (
                                <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                              )}
                              <span className={team.captainId === m.id ? 'font-semibold text-slate-900 dark:text-white' : ''}>
                                {m.name}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}

                {execution.finalState.teams.length === 0 && execution.finalState.items.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 tabular-nums">
                      Selected Items ({execution.finalState.items.length})
                    </div>
                    <ol className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-xs">
                      {execution.finalState.items.map((item, i) => (
                        <li key={i} className="px-3 py-2 flex items-center gap-2.5">
                          <span className="font-mono text-slate-400 tabular-nums w-6">{i + 1}.</span>
                          <span className="font-medium text-slate-900 dark:text-slate-100">{item}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {execution.finalState.assignments.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                      Random Assignments
                    </div>
                    <ul className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-xs">
                      {execution.finalState.assignments.map((a, i) => (
                        <li key={i} className="px-3 py-2 flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {a.assignedTo}
                          </span>
                          <span className="text-violet-700 dark:text-violet-400 font-medium">
                            → {a.item}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <SmartImportModal
        open={importStepId !== null}
        onClose={() => setImportStepId(null)}
        onConfirmImport={(items, mode) => {
          if (!importStepId) return;
          const target = steps.find((s) => s.id === importStepId);
          const joined = items.map((i) => i.label).join('\n');
          const prev = String(target?.config.rawText ?? '');
          updateStepConfig(
            importStepId,
            'rawText',
            mode === 'replace' ? joined : `${prev}\n${joined}`.trim()
          );
        }}
      />

      <ToolContentSection tool={tool} />
    </>
  );
}
