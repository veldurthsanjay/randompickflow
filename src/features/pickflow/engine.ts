import {
  GeneratedTeam,
  PickFlowStep,
  PickFlowStepOutput,
  PickFlowStepType,
} from '../../types';
import {
  cryptoRandomInt,
  cryptoShuffle,
  generateBalancedTeams,
} from '../../lib/random/engine';
import { sanitizeLabel } from '../../lib/security/sanitize';

export interface PickFlowPipelineState {
  items: string[];
  teams: GeneratedTeam[];
  assignments: Array<{ item: string; assignedTo: string }>;
  activeOutputKind: 'items' | 'teams' | 'assignments';
}

export interface PickFlowExecutionResult {
  outputs: PickFlowStepOutput[];
  finalState: PickFlowPipelineState;
  hasErrors: boolean;
}

const PARTICIPANT_MUTATING_STEPS = new Set<PickFlowStepType>([
  'import',
  'filter',
  'deduplicate',
  'random-select',
  'multi-winner',
]);

/**
 * Validates PickFlow step ordering and downstream dependencies.
 * Ensures Captain Selection always has a fresh Team Generation step without an intervening
 * participant-mutating step, and ensures workflows begin with an Import step.
 */
export function validatePickFlowSteps(steps: PickFlowStep[]): string[] {
  const errors: string[] = [];
  const active = steps.filter((s) => s.enabled);

  if (active.length === 0) {
    errors.push('Enable at least one workflow step.');
    return errors;
  }

  if (active[0].type !== 'import') {
    errors.push('Workflow must begin with an "Import Entries" step to supply participants.');
  }

  let hasFreshTeams = false;
  let exportCount = 0;

  active.forEach((step, idx) => {
    const stepNum = idx + 1;
    if (PARTICIPANT_MUTATING_STEPS.has(step.type)) {
      // Modifying the participant list invalidates any teams generated earlier in the pipeline
      hasFreshTeams = false;
    }

    if (step.type === 'team-generate') {
      hasFreshTeams = true;
    }

    if (step.type === 'captain-select' && !hasFreshTeams) {
      errors.push(
        `Step ${stepNum} (${step.title}) requires a Team Generation step immediately before it (without later participant-modifying steps).`
      );
    }

    if (step.type === 'export') {
      exportCount++;
      if (idx < active.length - 1) {
        errors.push(
          `Step ${stepNum} (${step.title}) should be placed at the end of the pipeline so exported results match the final state.`
        );
      }
    }
  });

  if (exportCount > 1) {
    errors.push('Use at most one Export Results step at the end of your workflow.');
  }

  return errors;
}

/**
 * Executes a PickFlow pipeline step-by-step using the Web Crypto engine.
 * Strictly invalidates stale teams, captains, and assignments whenever subsequent steps
 * modify the participant list or rebuild teams so exports always reflect the true final state.
 */
export function executePickFlow(steps: PickFlowStep[]): PickFlowExecutionResult {
  const outputs: PickFlowStepOutput[] = [];
  const state: PickFlowPipelineState = {
    items: [],
    teams: [],
    assignments: [],
    activeOutputKind: 'items',
  };
  let hasErrors = false;

  const invalidateDerivedStructures = () => {
    state.teams = [];
    state.assignments = [];
    state.activeOutputKind = 'items';
  };

  for (const step of steps) {
    if (!step.enabled) continue;
    const t0 = performance.now();

    try {
      switch (step.type) {
        case 'import': {
          const rawText = String(step.config.rawText ?? '');
          const items = rawText
            .split(/[\r\n,]+/)
            .map((s) => sanitizeLabel(s))
            .filter(Boolean);
          if (items.length === 0) {
            throw new Error('Import step contains 0 entries. Add participants first.');
          }
          state.items = items;
          invalidateDerivedStructures();
          outputs.push({
            stepId: step.id,
            stepType: step.type,
            status: 'completed',
            summary: `Imported ${items.length} entries`,
            items: [...state.items],
            durationMs: Math.round(performance.now() - t0),
          });
          break;
        }

        case 'filter': {
          const mode = String(step.config.mode ?? 'contains');
          const query = String(step.config.query ?? '').trim().toLowerCase();
          const before = state.items.length;
          if (query) {
            state.items = state.items.filter((item) => {
              const lower = item.toLowerCase();
              if (mode === 'starts-with') return lower.startsWith(query);
              if (mode === 'excludes') return !lower.includes(query);
              return lower.includes(query);
            });
          }
          // Participant list changed — invalidate any previously generated teams/captains/assignments
          invalidateDerivedStructures();
          outputs.push({
            stepId: step.id,
            stepType: step.type,
            status: 'completed',
            summary: `Filtered ${before} → ${state.items.length} entries`,
            items: [...state.items],
            durationMs: Math.round(performance.now() - t0),
          });
          break;
        }

        case 'deduplicate': {
          const before = state.items.length;
          const seen = new Set<string>();
          state.items = state.items.filter((item) => {
            const key = item.toLowerCase();
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
          invalidateDerivedStructures();
          outputs.push({
            stepId: step.id,
            stepType: step.type,
            status: 'completed',
            summary: `Removed ${before - state.items.length} duplicates (${state.items.length} unique)`,
            items: [...state.items],
            durationMs: Math.round(performance.now() - t0),
          });
          break;
        }

        case 'random-select': {
          if (state.items.length === 0) {
            throw new Error('No entries available for Random Selection.');
          }
          const picked = state.items[cryptoRandomInt(state.items.length)];
          state.items = [picked];
          invalidateDerivedStructures();
          outputs.push({
            stepId: step.id,
            stepType: step.type,
            status: 'completed',
            summary: `Selected winner: ${picked}`,
            items: [picked],
            durationMs: Math.round(performance.now() - t0),
          });
          break;
        }

        case 'multi-winner': {
          if (state.items.length === 0) {
            throw new Error('No entries available for Multiple Winner Selection.');
          }
          const count = Math.max(1, Math.floor(Number(step.config.count) || 1));
          const shuffled = cryptoShuffle(state.items);
          const winners = shuffled.slice(0, Math.min(count, shuffled.length));
          state.items = winners;
          invalidateDerivedStructures();
          outputs.push({
            stepId: step.id,
            stepType: step.type,
            status: 'completed',
            summary: `Selected ${winners.length} winners from ${shuffled.length}`,
            items: [...winners],
            durationMs: Math.round(performance.now() - t0),
          });
          break;
        }

        case 'team-generate': {
          if (state.items.length === 0) {
            throw new Error('No entries available to form teams.');
          }
          const teamCount = Math.max(1, Math.floor(Number(step.config.teamCount) || 2));
          const participants = state.items.map((name, i) => ({
            id: `pf_p_${i}`,
            name,
          }));
          const res = generateBalancedTeams(participants, {
            mode: 'team-count',
            teamCount,
            assignCaptains: false,
          });
          state.teams = res.teams;
          // Rebuilding teams invalidates any earlier assignments
          state.assignments = [];
          state.activeOutputKind = 'teams';
          outputs.push({
            stepId: step.id,
            stepType: step.type,
            status: 'completed',
            summary: `Divided ${state.items.length} participants into ${res.teams.length} balanced teams`,
            teams: res.teams.map((t) => ({ ...t, members: [...t.members] })),
            durationMs: Math.round(performance.now() - t0),
          });
          break;
        }

        case 'captain-select': {
          if (state.teams.length === 0) {
            throw new Error(
              'Captain Selection requires active teams from a preceding Team Generation step.'
            );
          }
          state.teams = state.teams.map((team) => {
            if (team.members.length === 0) return team;
            const cap = team.members[cryptoRandomInt(team.members.length)];
            return { ...team, captainId: cap.id };
          });
          state.activeOutputKind = 'teams';
          const captainNames = state.teams
            .map((t) => t.members.find((m) => m.id === t.captainId)?.name)
            .filter(Boolean);
          outputs.push({
            stepId: step.id,
            stepType: step.type,
            status: 'completed',
            summary: `Elected ${captainNames.length} captains (${captainNames.join(', ')})`,
            teams: state.teams.map((t) => ({ ...t, members: [...t.members] })),
            durationMs: Math.round(performance.now() - t0),
          });
          break;
        }

        case 'random-assign': {
          const targets = String(step.config.targets ?? '')
            .split(/[\r\n,]+/)
            .map((s) => sanitizeLabel(s))
            .filter(Boolean);
          if (targets.length === 0) {
            throw new Error('Add at least one target item (task, topic, or prize) to assign.');
          }
          const subjects =
            state.teams.length > 0 ? state.teams.map((t) => t.name) : state.items;
          if (subjects.length === 0) {
            throw new Error('No participants or teams available for assignment.');
          }
          const shuffledTargets = cryptoShuffle(targets);
          state.assignments = subjects.map((subj, idx) => ({
            assignedTo: subj,
            item: shuffledTargets[idx % shuffledTargets.length],
          }));
          state.activeOutputKind = 'assignments';
          outputs.push({
            stepId: step.id,
            stepType: step.type,
            status: 'completed',
            summary: `Randomly assigned ${state.assignments.length} items`,
            assignments: [...state.assignments],
            durationMs: Math.round(performance.now() - t0),
          });
          break;
        }

        case 'export': {
          const format = String(step.config.format ?? 'csv').toUpperCase();
          const summaryLabel =
            state.activeOutputKind === 'assignments'
              ? `${state.assignments.length} assignments`
              : state.activeOutputKind === 'teams'
              ? `${state.teams.length} teams`
              : `${state.items.length} entries`;

          outputs.push({
            stepId: step.id,
            stepType: step.type,
            status: 'completed',
            summary: `Prepared ${format} export bundle (${summaryLabel})`,
            items: [...state.items],
            teams: state.teams.length > 0 ? state.teams.map((t) => ({ ...t, members: [...t.members] })) : undefined,
            assignments: state.assignments.length > 0 ? [...state.assignments] : undefined,
            durationMs: Math.round(performance.now() - t0),
          });
          break;
        }
      }
    } catch (err) {
      hasErrors = true;
      outputs.push({
        stepId: step.id,
        stepType: step.type,
        status: 'error',
        summary: 'Step failed',
        error: err instanceof Error ? err.message : 'Execution error',
        durationMs: Math.round(performance.now() - t0),
      });
      break;
    }
  }

  return { outputs, finalState: state, hasErrors };
}

export const PICKFLOW_STEP_CATALOG: Array<{
  type: PickFlowStepType;
  label: string;
  description: string;
  defaultConfig: Record<string, unknown>;
}> = [
  {
    type: 'import',
    label: 'Import Entries',
    description: 'Supply starting participants or choices.',
    defaultConfig: { rawText: '' },
  },
  {
    type: 'filter',
    label: 'Filter Entries',
    description: 'Include or exclude entries matching a keyword.',
    defaultConfig: { mode: 'excludes', query: '' },
  },
  {
    type: 'deduplicate',
    label: 'Remove Duplicates',
    description: 'Scrub duplicate names (case-insensitive).',
    defaultConfig: {},
  },
  {
    type: 'random-select',
    label: 'Random Selection (1)',
    description: 'Pick a single fair random winner.',
    defaultConfig: {},
  },
  {
    type: 'multi-winner',
    label: 'Multiple Winner Selection',
    description: 'Select N unique finalists from the pool.',
    defaultConfig: { count: 20 },
  },
  {
    type: 'team-generate',
    label: 'Team Generation',
    description: 'Split remaining entries into balanced teams.',
    defaultConfig: { teamCount: 4 },
  },
  {
    type: 'captain-select',
    label: 'Captain Selection',
    description: 'Elect one random captain for every team.',
    defaultConfig: {},
  },
  {
    type: 'random-assign',
    label: 'Random Assignment',
    description: 'Randomly assign topics, prizes, or stations.',
    defaultConfig: { targets: 'Station A, Station B, Station C, Station D' },
  },
  {
    type: 'export',
    label: 'Export Results',
    description: 'Package final output for CSV, JSON, or PDF download.',
    defaultConfig: { format: 'csv' },
  },
];

export function createTournamentPresetSteps(): PickFlowStep[] {
  const sample100 = Array.from(
    { length: 100 },
    (_, i) => `Participant ${String(i + 1).padStart(3, '0')}`
  ).join('\n');

  return [
    {
      id: 'step_import',
      type: 'import',
      title: 'Import 100 Participants',
      enabled: true,
      config: { rawText: sample100 },
    },
    {
      id: 'step_dedupe',
      type: 'deduplicate',
      title: 'Remove Duplicates',
      enabled: true,
      config: {},
    },
    {
      id: 'step_multi',
      type: 'multi-winner',
      title: 'Select 20 Qualifiers',
      enabled: true,
      config: { count: 20 },
    },
    {
      id: 'step_teams',
      type: 'team-generate',
      title: 'Divide into 4 Teams',
      enabled: true,
      config: { teamCount: 4 },
    },
    {
      id: 'step_captains',
      type: 'captain-select',
      title: 'Elect Team Captains',
      enabled: true,
      config: {},
    },
    {
      id: 'step_export',
      type: 'export',
      title: 'Export Final Roster',
      enabled: true,
      config: { format: 'csv' },
    },
  ];
}
