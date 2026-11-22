import { describe, expect, it } from 'vitest';
import {
  computeSegmentArcs,
  computeTargetWheelRotation,
  cryptoRandomInt,
  generateBalancedTeams,
  getArcAtPointer,
  pickClassroomStudent,
  pickWinners,
} from '../lib/random/engine';
import { createEntry, decodeSharedWheel, encodeSharedWheel, sanitizeLabel } from '../lib/security/sanitize';
import { parseRawText } from '../lib/import/parser';
import {
  createTournamentPresetSteps,
  executePickFlow,
  validatePickFlowSteps,
} from '../features/pickflow/engine';
import { ClassroomStudent, TeamParticipant } from '../types';

describe('Randomization Engine (Web Crypto)', () => {
  it('generates unbiased integers strictly within [0, max)', () => {
    for (let i = 0; i < 500; i++) {
      const val = cryptoRandomInt(7);
      expect(val).toBeGreaterThanOrEqual(0);
      expect(val).toBeLessThan(7);
      expect(Number.isInteger(val)).toBe(true);
    }
  });

  it('handles empty and single-entry wheels gracefully', () => {
    expect(pickWinners([], { count: 1 })).toEqual([]);
    const single = [createEntry('Solo')];
    const winners = pickWinners(single, { count: 3, withReplacement: false });
    expect(winners).toHaveLength(1);
    expect(winners[0].label).toBe('Solo');
  });

  it('picks multiple unique winners without replacement and allows repeats with replacement', () => {
    const entries = ['A', 'B', 'C', 'D', 'E'].map((l) => createEntry(l));
    const unique = pickWinners(entries, { count: 4, withReplacement: false });
    expect(unique).toHaveLength(4);
    expect(new Set(unique.map((u) => u.id)).size).toBe(4);

    const replaced = pickWinners(entries, { count: 12, withReplacement: true });
    expect(replaced).toHaveLength(12);
  });

  it('respects weighted selection probabilities statistically', () => {
    const entries = [
      createEntry('Heavy', { weight: 90 }),
      createEntry('Light', { weight: 10 }),
    ];
    let heavyWins = 0;
    const trials = 1500;
    for (let i = 0; i < trials; i++) {
      const [w] = pickWinners(entries, { count: 1, weighted: true });
      if (w.label === 'Heavy') heavyWins++;
    }
    const ratio = heavyWins / trials;
    expect(ratio).toBeGreaterThan(0.83);
    expect(ratio).toBeLessThan(0.96);
  });

  it('aligns target wheel rotation accurately with the 12 o’clock pointer', () => {
    const entries = [
      createEntry('Alpha', { weight: 1 }),
      createEntry('Beta', { weight: 3 }),
      createEntry('Gamma', { weight: 2 }),
      createEntry('Delta', { weight: 1 }),
    ];
    const arcs = computeSegmentArcs(entries, true);

    for (const entry of entries) {
      const targetRot = computeTargetWheelRotation({
        arcs,
        winnerId: entry.id,
        currentRotation: 1.234,
      });
      const landed = getArcAtPointer(arcs, targetRot);
      expect(landed?.entry.id).toBe(entry.id);
    }
  });

  it('handles large 2,000-participant lists efficiently', () => {
    const large = Array.from({ length: 2000 }, (_, i) => createEntry(`User ${i + 1}`));
    const t0 = performance.now();
    const picked = pickWinners(large, { count: 25, withReplacement: false });
    const elapsed = performance.now() - t0;
    expect(picked).toHaveLength(25);
    expect(new Set(picked.map((p) => p.id)).size).toBe(25);
    expect(elapsed).toBeLessThan(200);
  });
});

describe('Team Generator & Constraints', () => {
  const sample: TeamParticipant[] = [
    { id: '1', name: 'Alice', attribute: 'Senior' },
    { id: '2', name: 'Bob', attribute: 'Senior' },
    { id: '3', name: 'Cara', attribute: 'Junior' },
    { id: '4', name: 'Dan', attribute: 'Junior' },
    { id: '5', name: 'Eva', attribute: 'Design' },
    { id: '6', name: 'Finn', attribute: 'Design' },
  ];

  it('creates balanced teams with captains and attribute spread', () => {
    const res = generateBalancedTeams(sample, {
      mode: 'team-count',
      teamCount: 2,
      balanceByAttribute: true,
      assignCaptains: true,
    });
    expect(res.teams).toHaveLength(2);
    expect(res.teams[0].members).toHaveLength(3);
    expect(res.teams[1].members).toHaveLength(3);
    expect(res.teams[0].captainId).toBeTruthy();
    expect(res.teams[1].captainId).toBeTruthy();
    expect(res.warnings).toHaveLength(0);
  });

  it('enforces keep-together and keep-apart constraints and warns on contradictions', () => {
    const res = generateBalancedTeams(sample, {
      mode: 'team-count',
      teamCount: 2,
      constraints: [
        { id: 'r1', type: 'together', participantIds: ['1', '2'] },
        { id: 'r2', type: 'apart', participantIds: ['1', '2'] },
      ],
    });
    expect(res.warnings.length).toBeGreaterThan(0);
  });
});

describe('Classroom Fairness Tracker', () => {
  it('prioritizes students with fewest recorded picks in fairness mode', () => {
    const students: ClassroomStudent[] = [
      { id: 's1', name: 'A', pickCount: 3 },
      { id: 's2', name: 'B', pickCount: 0 },
      { id: 's3', name: 'C', pickCount: 2 },
    ];
    for (let i = 0; i < 20; i++) {
      const res = pickClassroomStudent(students, { mode: 'fairness' });
      expect(res.student?.id).toBe('s2');
      expect(res.candidatePoolSize).toBe(1);
    }
  });
});

describe('PickFlow Pipeline Engine', () => {
  it('executes the 100 → 20 → 4 Teams → Captains → Export preset cleanly', () => {
    const steps = createTournamentPresetSteps();
    expect(validatePickFlowSteps(steps)).toEqual([]);
    const res = executePickFlow(steps);
    expect(res.hasErrors).toBe(false);
    expect(res.finalState.items).toHaveLength(20);
    expect(res.finalState.teams).toHaveLength(4);
    res.finalState.teams.forEach((t) => {
      expect(t.members).toHaveLength(5);
      expect(t.captainId).toBeTruthy();
    });
  });
});

describe('Smart Import & Sanitization', () => {
  it('parses comma-separated lists and sanitizes unsafe angle brackets', () => {
    const parsed = parseRawText('Alice, <script>Bob</script>, Charlie');
    expect(parsed.rows.map((r) => r[0])).toEqual(['Alice', 'scriptBob/script', 'Charlie']);
    expect(sanitizeLabel('<b>Hello</b>')).toBe('bHello/b');
  });

  it('round-trips shared wheel URL tokens safely', () => {
    const token = encodeSharedWheel({
      v: 1,
      title: 'Team Lunch',
      themeId: 'classic',
      weighted: false,
      entries: [
        { l: 'Ramen', w: 2 },
        { l: 'Tacos', w: 1 },
      ],
    });
    const decoded = decodeSharedWheel(token);
    expect(decoded?.title).toBe('Team Lunch');
    expect(decoded?.entries).toHaveLength(2);
    expect(decoded?.entries[0].l).toBe('Ramen');
    expect(decoded?.entries[0].w).toBe(2);
  });
});
