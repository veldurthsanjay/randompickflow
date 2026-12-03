import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  Copy,
  Crown,
  FileSpreadsheet,
  FileText,
  FileUp,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { ToolContentSection } from '../components/seo/ToolContentSection';
import { SmartImportModal } from '../components/entries/SmartImportModal';
import { getToolBySlug } from '../config/tools';
import { generateBalancedTeams } from '../lib/random/engine';
import { sanitizeLabel } from '../lib/security/sanitize';
import { copyToClipboard, exportReportToPdf, exportRowsToCsv } from '../lib/export/exporter';
import { downloadTeamResultImagePng } from '../lib/export/share';
import { ShareActions } from '../components/share/ShareActions';
import { SITE_CONFIG } from '../config/site';
import { trackEvent } from '../lib/analytics/tracker';
import { TeamConstraint, TeamGenerationResult, TeamParticipant } from '../types';

const DEFAULT_TEAM_INPUT = [
  'Olivia Chen | Engineer',
  'Marcus Vance | Design',
  'Priya Patel | Engineer',
  'Liam O’Connor | Product',
  'Sofia Morales | Design',
  'Noah Takahashi | Engineer',
  'Hannah Brooks | Product',
  'Daniel Kim | Engineer',
  'Aarav Mehta | Design',
  'Chloe Bennett | Product',
  'Lucas Silva | Engineer',
  'Zara Ahmed | Design',
].join('\n');

export function TeamGeneratorPage() {
  const tool = getToolBySlug('random-team-generator')!;
  const [rawInput, setRawInput] = useState(DEFAULT_TEAM_INPUT);
  const [mode, setMode] = useState<'team-count' | 'team-size' | 'pairs'>('team-count');
  const [teamCount, setTeamCount] = useState(3);
  const [teamSize, setTeamSize] = useState(4);
  const [balanceByAttribute, setBalanceByAttribute] = useState(true);
  const [assignCaptains, setAssignCaptains] = useState(true);
  const [customNamesInput, setCustomNamesInput] = useState('Aurora, Horizon, Meridian');
  const [constraints, setConstraints] = useState<TeamConstraint[]>([]);
  const [newRuleType, setNewRuleType] = useState<'together' | 'apart'>('apart');
  const [personA, setPersonA] = useState('');
  const [personB, setPersonB] = useState('');
  const [result, setResult] = useState<TeamGenerationResult | null>(null);
  const [copiedTeamId, setCopiedTeamId] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const participants: TeamParticipant[] = useMemo(() => {
    const list: TeamParticipant[] = [];
    rawInput.split(/\r?\n/).forEach((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) return;
      const [namePart, attrPart] = trimmed.split('|');
      const name = sanitizeLabel(namePart || '');
      if (!name) return;
      list.push({
        id: `p_${idx}_${name.toLowerCase().replace(/\s+/g, '_')}`,
        name,
        attribute: attrPart ? sanitizeLabel(attrPart) : undefined,
      });
    });
    return list;
  }, [rawInput]);

  const handleGenerate = () => {
    const customTeamNames = customNamesInput
      .split(',')
      .map((s) => sanitizeLabel(s))
      .filter(Boolean);

    const generated = generateBalancedTeams(participants, {
      mode,
      teamCount,
      teamSize,
      balanceByAttribute,
      assignCaptains,
      customTeamNames,
      constraints,
    });
    setResult(generated);
    trackEvent('team_generated', {
      tool: 'random-team-generator',
      team_count: generated.teams.length,
      entry_count: participants.length,
    });
    trackEvent('tool_used', { tool: 'random-team-generator' });
  };

  const handleAddConstraint = () => {
    if (!personA || !personB || personA === personB) return;
    const rule: TeamConstraint = {
      id: `rule_${Date.now()}`,
      type: newRuleType,
      participantIds: [personA, personB],
    };
    setConstraints((prev) => [...prev, rule]);
    setPersonA('');
    setPersonB('');
  };

  const handleCopyTeam = async (teamId: string, text: string) => {
    if (await copyToClipboard(text)) {
      setCopiedTeamId(teamId);
      window.setTimeout(() => setCopiedTeamId(null), 1600);
    }
  };

  const handleExportCsv = () => {
    if (!result) return;
    const rows: Array<Array<string | number>> = [];
    for (const team of result.teams) {
      for (const m of team.members) {
        rows.push([
          team.name,
          m.name,
          m.attribute || '',
          team.captainId === m.id ? 'Captain' : 'Member',
        ]);
      }
    }
    exportRowsToCsv(['Team', 'Participant', 'Attribute', 'Role'], rows, `teams-${result.timestamp}.csv`);
    trackEvent('result_exported', { tool: 'random-team-generator', export_format: 'csv' });
  };

  const handleExportPdf = async () => {
    if (!result) return;
    await exportReportToPdf({
      title: 'Random Team Assignment',
      subtitle: `${participants.length} participants divided into ${result.teams.length} balanced teams`,
      metadata: [
        { label: 'Generated', value: new Date(result.timestamp).toLocaleString() },
        { label: 'Attribute Balance', value: balanceByAttribute ? 'Enabled' : 'Disabled' },
        { label: 'Captains Assigned', value: assignCaptains ? 'Yes' : 'No' },
      ],
      sections: result.teams.map((t) => ({
        heading: `${t.name} (${t.members.length})`,
        lines: t.members.map(
          (m) =>
            `• ${m.name}${t.captainId === m.id ? ' (Captain)' : ''}${
              m.attribute ? ` (${m.attribute})` : ''
            }`
        ),
      })),
      filename: `random-teams-${result.timestamp}.pdf`,
    });
    trackEvent('result_exported', { tool: 'random-team-generator', export_format: 'pdf' });
  };

  const participantById = useMemo(
    () => new Map(participants.map((p) => [p.id, p])),
    [participants]
  );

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
            Random Team Generator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Random group generator and team picker with skill balancing, captains, and pairing rules.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Configuration Column */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-5">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="team-participants" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Participants ({participants.length})
                </label>
                <button
                  type="button"
                  onClick={() => setImportOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
                >
                  <FileUp className="w-3.5 h-3.5" />
                  <span>Smart Import</span>
                </button>
              </div>
              <textarea
                id="team-participants"
                rows={9}
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                placeholder="Name or Name | Attribute (e.g., Alex | Engineer)"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Tip: Add <code className="font-mono">| Role</code> or <code className="font-mono">| Skill</code> to balance groups across attributes.
              </p>
            </div>

            {/* Grouping Mode */}
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                {(
                  [
                    ['team-count', 'By # Teams'],
                    ['team-size', 'By Team Size'],
                    ['pairs', 'Random Pairs'],
                  ] as const
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`py-1.5 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      mode === m
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {mode === 'team-count' && (
                <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>Number of teams</span>
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, participants.length)}
                    value={teamCount}
                    onChange={(e) => setTeamCount(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-mono tabular-nums"
                  />
                </label>
              )}

              {mode === 'team-size' && (
                <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>Participants per team</span>
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, participants.length)}
                    value={teamSize}
                    onChange={(e) => setTeamSize(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-mono tabular-nums"
                  />
                </label>
              )}

              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Custom team names (comma-separated, optional)</span>
                <input
                  type="text"
                  value={customNamesInput}
                  onChange={(e) => setCustomNamesInput(e.target.value)}
                  placeholder="Team Alpha, Team Beta, Team Gamma"
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-slate-900 dark:text-slate-100"
                />
              </label>

              <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-700 dark:text-slate-300">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={balanceByAttribute}
                    onChange={(e) => setBalanceByAttribute(e.target.checked)}
                    className="accent-violet-600"
                  />
                  <span>Balance by attributes</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={assignCaptains}
                    onChange={(e) => setAssignCaptains(e.target.checked)}
                    className="accent-violet-600"
                  />
                  <span>Assign team captains</span>
                </label>
              </div>
            </div>

            {/* Advanced Constraints */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Pairing Constraints (Optional)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={newRuleType}
                  onChange={(e) => setNewRuleType(e.target.value as 'together' | 'apart')}
                  className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 text-xs"
                >
                  <option value="apart">Keep Apart</option>
                  <option value="together">Keep Together</option>
                </select>
                <select
                  value={personA}
                  onChange={(e) => setPersonA(e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 text-xs"
                >
                  <option value="">Person A…</option>
                  {participants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <select
                  value={personB}
                  onChange={(e) => setPersonB(e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 text-xs"
                >
                  <option value="">Person B…</option>
                  {participants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={handleAddConstraint}
                disabled={!personA || !personB || personA === personB}
                className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 dark:text-violet-400 disabled:opacity-40 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add constraint rule</span>
              </button>

              {constraints.length > 0 && (
                <ul className="space-y-1.5 pt-1">
                  {constraints.map((c) => {
                    const a = participantById.get(c.participantIds[0])?.name ?? 'Unknown';
                    const b = participantById.get(c.participantIds[1])?.name ?? 'Unknown';
                    return (
                      <li
                        key={c.id}
                        className="flex items-center justify-between gap-2 text-xs px-2.5 py-1.5 rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                      >
                        <span className="truncate text-slate-700 dark:text-slate-300">
                          <strong className={c.type === 'together' ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
                            {c.type === 'together' ? 'Together:' : 'Apart:'}
                          </strong>{' '}
                          {a} & {b}
                        </span>
                        <button
                          type="button"
                          onClick={() => setConstraints((prev) => prev.filter((r) => r.id !== c.id))}
                          aria-label="Remove constraint"
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={participants.length === 0}
              className="w-full inline-flex items-center justify-center gap-2 h-11 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{result ? 'Regenerate Balanced Teams' : 'Generate Teams'}</span>
            </button>
          </div>

          {/* Right Results Grid */}
          <div className="lg:col-span-7 space-y-4">
            {result && result.warnings.length > 0 && (
              <div
                role="alert"
                className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-4 space-y-1.5"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Constraint Warnings</span>
                </div>
                <ul className="list-disc pl-5 text-xs text-amber-800 dark:text-amber-200 space-y-1">
                  {result.warnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            {!result ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-12 text-center space-y-3 min-h-[420px] flex flex-col items-center justify-center">
                <Users className="w-10 h-10 text-slate-300 dark:text-slate-700" />
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Ready to build balanced teams
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">
                  Review your participant list and click Generate Teams to divide everyone fairly with optional captains and attribute balance.
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                    <strong className="text-slate-900 dark:text-slate-100">{result.teams.length} teams</strong> generated from {participants.length} participants
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        downloadTeamResultImagePng({
                          heading: 'Generated Teams',
                          teams: result.teams.map((t) => ({
                            name: t.name,
                            captain: t.members.find((m) => m.id === t.captainId)?.name,
                            members: t.members.map((m) => ({ label: m.name })),
                          })),
                          timestamp: result.timestamp,
                        });
                        trackEvent('result_exported', { tool: 'random-team-generator', export_format: 'png' });
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <span>PNG Image</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>Export CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleExportPdf()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-violet-600 text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Export PDF</span>
                    </button>
                  </div>
                </div>

                <ShareActions
                  title="Random Team Generator | RandomPickFlow"
                  shareText={`Generated ${result.teams.length} balanced teams from ${participants.length} participants using RandomPickFlow`}
                  url={`${SITE_CONFIG.url}/random-team-generator`}
                  toolSlug="random-team-generator"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {result.teams.map((team) => {
                    const copyPayload = `${team.name}\n${team.members
                      .map((m) => `- ${m.name}${team.captainId === m.id ? ' (Captain)' : ''}${m.attribute ? ` [${m.attribute}]` : ''}`)
                      .join('\n')}`;
                    return (
                      <div
                        key={team.id}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 overflow-hidden"
                      >
                        <div className="h-1.5" style={{ backgroundColor: team.color }} />
                        <div className="p-4">
                          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                            <div>
                              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                {team.name}
                              </h3>
                              <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                                {team.members.length} members
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleCopyTeam(team.id, copyPayload)}
                              aria-label={`Copy ${team.name}`}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              {copiedTeamId === team.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                              <span>{copiedTeamId === team.id ? 'Copied' : 'Copy'}</span>
                            </button>
                          </div>

                          <ul className="mt-3 space-y-2">
                            {team.members.map((member) => {
                              const isCaptain = team.captainId === member.id;
                              return (
                                <li
                                  key={member.id}
                                  className="flex items-center justify-between gap-2 text-sm"
                                >
                                  <span className="flex items-center gap-1.5 min-w-0 text-slate-900 dark:text-slate-100 font-medium">
                                    {isCaptain && (
                                      <Crown
                                        className="w-3.5 h-3.5 text-amber-500 shrink-0"
                                        aria-label="Team Captain"
                                      />
                                    )}
                                    <span className="truncate">{member.name}</span>
                                  </span>
                                  {member.attribute && (
                                    <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
                                      {member.attribute}
                                    </span>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <SmartImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onConfirmImport={(items, importMode) => {
          const text = items.map((i) => i.label).join('\n');
          setRawInput((prev) => (importMode === 'replace' ? text : `${prev}\n${text}`.trim()));
        }}
      />

      <section aria-label="Holiday party team activities" className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 mt-10">
        <div className="rounded-xl border border-violet-200 dark:border-violet-900/60 bg-gradient-to-r from-violet-50/70 via-white to-purple-50/60 dark:from-violet-950/30 dark:via-slate-900 dark:to-transparent p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm shadow-xs">
          <div className="flex items-center gap-2.5 text-slate-800 dark:text-slate-200">
            <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
            <span>
              <strong>Forming squads for holiday celebrations?</strong> Play interactive Christmas trivia, charades, and party wheel games with your teams.
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/christmas-party-games"
              className="font-semibold text-violet-700 dark:text-violet-400 hover:underline"
            >
              Christmas Party Games &rarr;
            </Link>
            <Link
              to="/new-year-party-games"
              className="font-semibold text-violet-700 dark:text-violet-400 hover:underline"
            >
              New Year Games &rarr;
            </Link>
          </div>
        </div>
      </section>

      <ToolContentSection tool={tool} />
    </>
  );
}
