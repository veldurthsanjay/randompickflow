import {
  ClassroomStudent,
  GeneratedTeam,
  TeamConstraint,
  TeamGenerationResult,
  TeamParticipant,
  WheelEntry,
} from '../../types';

const UINT32_RANGE = 0x100000000; // 2^32
const MAX_SAFE_BIGINT = BigInt(Number.MAX_SAFE_INTEGER); // 2^53 - 1
const RANGE_53 = 1n << 53n; // 2^53

/**
 * Generates an unbiased cryptographically secure random integer in [0, max).
 * - Uses fast 32-bit rejection sampling when max <= 2^32.
 * - Uses unbiased 53-bit BigInt rejection sampling when 2^32 < max <= Number.MAX_SAFE_INTEGER.
 * Strictly validates input to prevent infinite loops, NaN, Infinity, or integer overflow.
 */
export function cryptoRandomInt(max: number): number {
  if (typeof max !== 'number' || !Number.isSafeInteger(max) || max <= 0) {
    throw new RangeError(
      `cryptoRandomInt requires a positive safe integer in [1, ${Number.MAX_SAFE_INTEGER}], received ${max}`
    );
  }
  if (max === 1) return 0;

  if (max <= UINT32_RANGE) {
    const limit = UINT32_RANGE - (UINT32_RANGE % max);
    const buffer = new Uint32Array(1);
    while (true) {
      globalThis.crypto.getRandomValues(buffer);
      const value = buffer[0];
      if (value < limit) {
        return value % max;
      }
    }
  }

  // 53-bit unbiased rejection sampling for ranges in (2^32, 2^53 - 1]
  const maxBig = BigInt(max);
  if (maxBig > MAX_SAFE_BIGINT) {
    throw new RangeError(`Range exceeds Number.MAX_SAFE_INTEGER (${Number.MAX_SAFE_INTEGER}).`);
  }
  const limitBig = RANGE_53 - (RANGE_53 % maxBig);
  const buffer = new Uint32Array(2);

  while (true) {
    globalThis.crypto.getRandomValues(buffer);
    // Construct uniform 53-bit unsigned integer: top 21 bits from buffer[0], 32 bits from buffer[1]
    const hi21 = BigInt(buffer[0] >>> 11);
    const lo32 = BigInt(buffer[1]);
    const value = (hi21 << 32n) | lo32;
    if (value < limitBig) {
      return Number(value % maxBig);
    }
  }
}

/**
 * Generates an unbiased cryptographically secure random float in [0, 1).
 * Uses 53 bits of entropy matching IEEE 754 double precision.
 */
export function cryptoRandomFloat(): number {
  const buffer = new Uint32Array(2);
  globalThis.crypto.getRandomValues(buffer);
  const high = buffer[0] >>> 5; // 27 bits
  const low = buffer[1] >>> 6; // 26 bits
  return (high * 67108864 + low) / 9007199254740992; // 2^26, 2^53
}

/**
 * Generates a cryptographically secure random integer in [min, max] inclusive.
 * Validates finite bounds and prevents safe-integer overflow.
 */
export function cryptoRandomRange(min: number, max: number): number {
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    throw new RangeError('Minimum and maximum must be finite numbers.');
  }
  const low = Math.ceil(Math.min(min, max));
  const high = Math.floor(Math.max(min, max));
  if (!Number.isSafeInteger(low) || !Number.isSafeInteger(high)) {
    throw new RangeError('Bounds must be within JavaScript safe integer limits.');
  }
  if (low > high) {
    throw new RangeError('No integer exists within the specified bounds.');
  }
  const spanBig = BigInt(high) - BigInt(low) + 1n;
  if (spanBig <= 0n || spanBig > MAX_SAFE_BIGINT) {
    throw new RangeError(
      `Requested span exceeds maximum safe range (${Number.MAX_SAFE_INTEGER}).`
    );
  }
  return low + cryptoRandomInt(Number(spanBig));
}

/**
 * Unbiased cryptographically secure random BigInt in [0n, max).
 * Uses exact bit-width byte masking + rejection sampling to guarantee zero modulo bias
 * for arbitrary positive ranges (including > 2^32 and > 2^53).
 */
export function cryptoRandomBigInt(max: bigint): bigint {
  if (typeof max !== 'bigint' || max <= 0n) {
    throw new RangeError(`cryptoRandomBigInt requires a positive BigInt, received ${String(max)}`);
  }
  if (max === 1n) return 0n;

  const maxMinusOne = max - 1n;
  const bitLength = maxMinusOne.toString(2).length;
  const byteLength = Math.ceil(bitLength / 8);
  const topBits = bitLength % 8;
  const topMask = topBits === 0 ? 0xff : (1 << topBits) - 1;
  const bytes = new Uint8Array(byteLength);

  while (true) {
    globalThis.crypto.getRandomValues(bytes);
    bytes[0] &= topMask;
    let value = 0n;
    for (let i = 0; i < byteLength; i++) {
      value = (value << 8n) | BigInt(bytes[i]);
    }
    if (value < max) {
      return value;
    }
  }
}

/**
 * Unbiased Floyd's algorithm to draw `count` unique integers from [low, high] inclusive in O(count) time.
 * Works cleanly even when `count` equals the entire span or the span is > 2^32.
 */
export function sampleUniqueIntegers(low: number, high: number, count: number): number[] {
  if (!Number.isSafeInteger(low) || !Number.isSafeInteger(high) || low > high) {
    throw new RangeError('Invalid integer bounds for unique sampling.');
  }
  const spanBig = BigInt(high) - BigInt(low) + 1n;
  if (spanBig > MAX_SAFE_BIGINT) {
    throw new RangeError(`Range span exceeds safe integer limit (${Number.MAX_SAFE_INTEGER}).`);
  }
  const span = Number(spanBig);
  if (!Number.isInteger(count) || count < 1 || count > span) {
    throw new RangeError(`Cannot draw ${count} unique values from a span of ${span}.`);
  }

  const chosen = new Set<number>();
  const result: number[] = [];
  for (let i = span - count; i < span; i++) {
    const candidate = low + cryptoRandomInt(i + 1);
    const finalVal = chosen.has(candidate) ? low + i : candidate;
    chosen.add(finalVal);
    result.push(finalVal);
  }
  return cryptoShuffle(result);
}

/**
 * Unbiased Floyd's algorithm over arbitrary BigInt bounds [low, high] inclusive in O(count) time.
 */
export function sampleUniqueBigInts(low: bigint, high: bigint, count: number): bigint[] {
  if (low > high) {
    throw new RangeError('Invalid BigInt bounds for unique sampling.');
  }
  const span = high - low + 1n;
  if (!Number.isInteger(count) || count < 1 || BigInt(count) > span) {
    throw new RangeError(`Cannot draw ${count} unique values from a span of ${span.toString()}.`);
  }

  const chosen = new Set<bigint>();
  const result: bigint[] = [];
  const start = span - BigInt(count);
  for (let i = start; i < span; i++) {
    const candidate = low + cryptoRandomBigInt(i + 1n);
    const finalVal = chosen.has(candidate) ? low + i : candidate;
    chosen.add(finalVal);
    result.push(finalVal);
  }
  return cryptoShuffle(result);
}

const MAX_DECIMAL_INPUT_MAGNITUDE = 10n ** 21n;

/**
 * Parses a decimal string or finite JS number into an exact scaled BigInt at `10^decimals`,
 * applying exact mathematical `ceil` or `floor` without floating-point rounding loss.
 */
export function parseDecimalToScaledBigInt(
  input: number | string,
  decimals: number,
  rounding: 'ceil' | 'floor'
): bigint {
  let raw: string;
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) {
      throw new RangeError('Minimum and maximum must be valid finite numbers.');
    }
    raw = Object.is(input, -0) ? '0' : String(input);
  } else {
    raw = String(input).trim();
  }

  if (!raw || raw.length > 64) {
    throw new RangeError('Enter valid numeric Minimum and Maximum values.');
  }

  // Normalize scientific notation (e.g. 1e12, -2.5e-3) into exact plain decimal string
  const match = raw.match(/^([+-]?)(\d+)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/);
  const leadingDotMatch = !match ? raw.match(/^([+-]?)\.(\d+)(?:[eE]([+-]?\d+))?$/) : null;
  if (!match && !leadingDotMatch) {
    throw new RangeError(`"${raw}" is not a valid finite decimal number.`);
  }

  const negative = (match ? match[1] : leadingDotMatch![1]) === '-';
  let intPart = match ? match[2] : '0';
  let fracPart = match ? (match[3] ?? '') : leadingDotMatch![2];
  const exp = Number(match ? (match[4] ?? 0) : (leadingDotMatch![3] ?? 0));

  if (!Number.isInteger(exp) || Math.abs(exp) > 24) {
    throw new RangeError('Number magnitude exceeds supported precision limits.');
  }

  // Shift decimal point by exp + decimals
  const totalShift = exp + decimals;
  const digits = `${intPart}${fracPart}`;
  const decimalPos = intPart.length + totalShift;

  let wholeStr: string;
  let remainderStr: string;
  if (decimalPos <= 0) {
    wholeStr = '0';
    remainderStr = '0'.repeat(-decimalPos) + digits;
  } else if (decimalPos >= digits.length) {
    wholeStr = digits + '0'.repeat(decimalPos - digits.length);
    remainderStr = '';
  } else {
    wholeStr = digits.slice(0, decimalPos);
    remainderStr = digits.slice(decimalPos);
  }

  const magnitude = BigInt(wholeStr || '0');
  if (magnitude > MAX_DECIMAL_INPUT_MAGNITUDE * 10n ** BigInt(decimals)) {
    throw new RangeError('Number magnitude exceeds supported safe bounds.');
  }

  const hasNonZeroRemainder = /[1-9]/.test(remainderStr);
  let scaled = negative ? -magnitude : magnitude;

  if (hasNonZeroRemainder) {
    if (!negative && rounding === 'ceil') {
      scaled += 1n;
    } else if (negative && rounding === 'floor') {
      scaled -= 1n;
    }
  }

  return scaled;
}

/**
 * Formats an exact scaled BigInt (`value / 10^decimals`) as a decimal string
 * with zero floating-point conversion or precision loss.
 */
export function formatScaledBigInt(value: bigint, decimals: number): string {
  if (decimals === 0) {
    return value.toString();
  }
  const negative = value < 0n;
  const absStr = (negative ? -value : value).toString().padStart(decimals + 1, '0');
  const splitIdx = absStr.length - decimals;
  const intPart = absStr.slice(0, splitIdx);
  const fracPart = absStr.slice(splitIdx);
  const formatted = `${intPart}.${fracPart}`;
  if (negative && /[1-9]/.test(absStr)) {
    return `-${formatted}`;
  }
  return formatted;
}

export interface RandomNumberRequest {
  min: number | string;
  max: number | string;
  quantity: number;
  uniqueOnly: boolean;
  decimals: number;
  sortOrder?: 'none' | 'asc' | 'desc';
}

export interface RandomNumberResult {
  values: string[];
  error?: string;
}

/**
 * Unified unbiased Random Number Generator using exact BigInt grid sampling and
 * lossless BigInt decimal formatting (prevents IEEE-754 float precision collisions
 * near Number.MAX_SAFE_INTEGER and supports ranges larger than 2^32).
 */
export function generateRandomNumbers(req: RandomNumberRequest): RandomNumberResult {
  const { min, max, quantity, uniqueOnly, decimals, sortOrder = 'none' } = req;

  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 6) {
    return { values: [], error: 'Decimals must be an integer between 0 and 6.' };
  }
  const qty = Math.floor(quantity);
  if (!Number.isFinite(qty) || qty < 1 || qty > 1000) {
    return { values: [], error: 'Quantity must be between 1 and 1,000.' };
  }

  try {
    // Compare exact input bounds using high-precision scaled parsing so reversed min/max works accurately
    const compareScale = Math.max(decimals, 6);
    const minCmp = parseDecimalToScaledBigInt(min, compareScale, 'floor');
    const maxCmp = parseDecimalToScaledBigInt(max, compareScale, 'floor');
    const lowInput = minCmp <= maxCmp ? min : max;
    const highInput = minCmp <= maxCmp ? max : min;

    const scaledLow = parseDecimalToScaledBigInt(lowInput, decimals, 'ceil');
    const scaledHigh = parseDecimalToScaledBigInt(highInput, decimals, 'floor');

    if (scaledLow > scaledHigh) {
      return {
        values: [],
        error:
          decimals === 0
            ? 'No integer exists between Minimum and Maximum.'
            : `No ${decimals}-decimal value exists between ${String(lowInput)} and ${String(highInput)}.`,
      };
    }

    const span = scaledHigh - scaledLow + 1n;
    if (uniqueOnly && BigInt(qty) > span) {
      return {
        values: [],
        error:
          decimals === 0
            ? `Cannot draw ${qty} unique integers from a range of ${span.toString()} possible values.`
            : `Cannot draw ${qty} unique ${decimals}-decimal numbers from ${span.toString()} possible values in this range.`,
      };
    }

    const drawn = uniqueOnly
      ? sampleUniqueBigInts(scaledLow, scaledHigh, qty)
      : Array.from({ length: qty }, () => scaledLow + cryptoRandomBigInt(span));

    if (sortOrder === 'asc') {
      drawn.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    } else if (sortOrder === 'desc') {
      drawn.sort((a, b) => (a > b ? -1 : a < b ? 1 : 0));
    }

    return {
      values: drawn.map((n) => formatScaledBigInt(n, decimals)),
    };
  } catch (err) {
    return {
      values: [],
      error: err instanceof Error ? err.message : 'Unable to generate numbers for the requested range.',
    };
  }
}

/**
 * Unbiased Fisher-Yates shuffle backed by cryptoRandomInt.
 * Returns a new shuffled array without mutating the input.
 */
export function cryptoShuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = cryptoRandomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Normalizes effective weight for an entry.
 */
export function getEffectiveWeight(entry: WheelEntry, weighted: boolean): number {
  if (!weighted) return 1;
  const w = Number(entry.weight);
  return Number.isFinite(w) && w > 0 ? w : 1;
}

/**
 * Computes normalized angle spans [startRad, endRad] for every enabled entry on the wheel.
 * Angle 0 starts at 3 o'clock (canvas standard), clockwise positive.
 */
export interface SegmentArc {
  entry: WheelEntry;
  index: number;
  startAngle: number;
  endAngle: number;
  midAngle: number;
  probability: number;
}

export function computeSegmentArcs(entries: WheelEntry[], weighted: boolean): SegmentArc[] {
  const active = entries.filter((e) => e.enabled && e.label.trim().length > 0);
  if (active.length === 0) return [];

  const totalWeight = active.reduce((acc, item) => acc + getEffectiveWeight(item, weighted), 0);
  const fullCircle = Math.PI * 2;
  let cursor = 0;

  return active.map((entry, index) => {
    const weight = getEffectiveWeight(entry, weighted);
    const probability = weight / totalWeight;
    const sweep = probability * fullCircle;
    const startAngle = cursor;
    const endAngle = cursor + sweep;
    const midAngle = startAngle + sweep / 2;
    cursor = endAngle;
    return { entry, index, startAngle, endAngle, midAngle, probability };
  });
}

/**
 * Picks a single index from active entries using Web Crypto.
 */
export function pickSingleIndex(entries: WheelEntry[], weighted: boolean): number {
  if (entries.length === 0) return -1;
  if (entries.length === 1) return 0;

  if (!weighted) {
    return cryptoRandomInt(entries.length);
  }

  const weights = entries.map((e) => getEffectiveWeight(e, true));
  const total = weights.reduce((sum, w) => sum + w, 0);
  let target = cryptoRandomFloat() * total;

  for (let i = 0; i < weights.length; i++) {
    target -= weights[i];
    if (target < 0) return i;
  }
  return entries.length - 1;
}

/**
 * Picks one or more winners from active entries with or without replacement.
 */
export function pickWinners(
  entries: WheelEntry[],
  options: { count?: number; weighted?: boolean; withReplacement?: boolean } = {}
): WheelEntry[] {
  const active = entries.filter((e) => e.enabled && e.label.trim().length > 0);
  if (active.length === 0) return [];

  const weighted = Boolean(options.weighted);
  const withReplacement = Boolean(options.withReplacement);
  const requestedCount = Math.max(1, Math.floor(options.count ?? 1));
  const effectiveCount = withReplacement ? requestedCount : Math.min(requestedCount, active.length);

  const winners: WheelEntry[] = [];
  const pool = [...active];

  for (let i = 0; i < effectiveCount; i++) {
    if (pool.length === 0) break;
    const idx = pickSingleIndex(pool, weighted);
    if (idx < 0) break;
    winners.push(pool[idx]);
    if (!withReplacement) {
      pool.splice(idx, 1);
    }
  }

  return winners;
}

/**
 * Computes the exact final wheel rotation (in radians) so that the pointer at top (-Math.PI / 2)
 * lands accurately inside the chosen winner's segment, with randomized spin rotations and
 * natural slight offset within the middle 70% of the segment (never ambiguously on a border).
 */
export function computeTargetWheelRotation(params: {
  arcs: SegmentArc[];
  winnerId: string;
  currentRotation: number;
  minFullTurns?: number;
  maxFullTurns?: number;
}): number {
  const { arcs, winnerId, currentRotation, minFullTurns = 5, maxFullTurns = 9 } = params;
  const targetArc = arcs.find((a) => a.entry.id === winnerId);
  if (!targetArc) return currentRotation + Math.PI * 2 * 6;

  // Pointer is fixed at 12 o'clock (-Math.PI / 2 in Canvas coordinates, i.e., 1.5 * Math.PI)
  const pointerAngle = -Math.PI / 2;
  const sweep = targetArc.endAngle - targetArc.startAngle;
  // Land safely inside the central 70% of the winning segment so alignment is unmistakable
  const margin = sweep * 0.15;
  const landingOffset = margin + cryptoRandomFloat() * (sweep - margin * 2);
  const targetSegmentAngle = targetArc.startAngle + landingOffset;

  // We want: (targetSegmentAngle + finalRotation) ≡ pointerAngle (mod 2π)
  // Therefore: finalRotation ≡ pointerAngle - targetSegmentAngle (mod 2π)
  const twoPi = Math.PI * 2;
  const desiredMod = (((pointerAngle - targetSegmentAngle) % twoPi) + twoPi) % twoPi;
  const currentMod = (((currentRotation % twoPi) + twoPi) % twoPi);
  let delta = desiredMod - currentMod;
  if (delta <= 0) delta += twoPi;

  const extraTurns = minFullTurns + cryptoRandomInt(Math.max(1, maxFullTurns - minFullTurns + 1));
  return currentRotation + extraTurns * twoPi + delta;
}

/**
 * Resolves which segment arc currently sits under the 12 o'clock pointer for a given wheel rotation.
 */
export function getArcAtPointer(arcs: SegmentArc[], rotation: number): SegmentArc | null {
  if (arcs.length === 0) return null;
  const twoPi = Math.PI * 2;
  const pointerAngle = -Math.PI / 2;
  const normalized = (((pointerAngle - rotation) % twoPi) + twoPi) % twoPi;
  return (
    arcs.find((arc) => normalized >= arc.startAngle && normalized < arc.endAngle) ??
    arcs[arcs.length - 1]
  );
}

/**
 * Classroom selection: explicitly distinguishes Equal-Probability Random vs Fairness Tracker.
 * In Fairness Tracker mode, students with the lowest pickCount are prioritized proportionally
 * (using inverse-frequency weighting: 1 / (pickCount + 1)^2, or strict lowest-tier priority).
 */
export function pickClassroomStudent(
  students: ClassroomStudent[],
  options: {
    mode: 'equal' | 'fairness';
    excludeIds?: Set<string>;
  }
): { student: ClassroomStudent | null; modeUsed: 'equal' | 'fairness'; candidatePoolSize: number } {
  const present = students.filter((s) => !s.absent && (!options.excludeIds || !options.excludeIds.has(s.id)));
  if (present.length === 0) {
    return { student: null, modeUsed: options.mode, candidatePoolSize: 0 };
  }

  if (options.mode === 'equal') {
    const idx = cryptoRandomInt(present.length);
    return { student: present[idx], modeUsed: 'equal', candidatePoolSize: present.length };
  }

  // Fairness Tracker: strictly prioritize the tier of students with the minimum pickCount
  const minCount = Math.min(...present.map((s) => s.pickCount));
  const lowestTier = present.filter((s) => s.pickCount === minCount);
  const idx = cryptoRandomInt(lowestTier.length);
  return {
    student: lowestTier[idx],
    modeUsed: 'fairness',
    candidatePoolSize: lowestTier.length,
  };
}

const DEFAULT_TEAM_COLORS = [
  '#7C3AED',
  '#2563EB',
  '#059669',
  '#D97706',
  '#DC2626',
  '#0891B2',
  '#9333EA',
  '#4F46E5',
  '#0D9488',
  '#EA580C',
];

/**
 * Advanced Random Team Generator supporting:
 * - Number of teams OR participants per team OR pairs
 * - Balanced team sizes
 * - Attribute balancing (e.g. Skill Tier / Department)
 * - Keep-together & Keep-apart constraints with impossible-constraint warnings
 * - Team captains & custom names/colors
 */
export function generateBalancedTeams(
  participants: TeamParticipant[],
  options: {
    mode: 'team-count' | 'team-size' | 'pairs';
    teamCount?: number;
    teamSize?: number;
    balanceByAttribute?: boolean;
    assignCaptains?: boolean;
    customTeamNames?: string[];
    customTeamColors?: string[];
    constraints?: TeamConstraint[];
  }
): TeamGenerationResult {
  const warnings: string[] = [];
  const cleanParticipants = participants.filter((p) => p.name.trim().length > 0);
  const total = cleanParticipants.length;

  if (total === 0) {
    return { teams: [], warnings: ['Add at least one participant to generate teams.'], timestamp: Date.now() };
  }

  let numTeams = 2;
  if (options.mode === 'pairs') {
    numTeams = Math.max(1, Math.ceil(total / 2));
  } else if (options.mode === 'team-size') {
    const size = Math.max(1, Math.floor(options.teamSize ?? 2));
    numTeams = Math.max(1, Math.ceil(total / size));
  } else {
    numTeams = Math.max(1, Math.min(total, Math.floor(options.teamCount ?? 2)));
  }

  const constraints = options.constraints ?? [];
  const togetherRules = constraints.filter((c) => c.type === 'together');
  const apartRules = constraints.filter((c) => c.type === 'apart');

  // Build connected components for "together" constraints
  const parent = new Map<string, string>();
  const find = (id: string): string => {
    const p = parent.get(id) ?? id;
    if (p === id) return id;
    const root = find(p);
    parent.set(id, root);
    return root;
  };
  const union = (a: string, b: string) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra, rb);
  };

  const participantMap = new Map(cleanParticipants.map((p) => [p.id, p]));
  for (const rule of togetherRules) {
    const [a, b] = rule.participantIds;
    if (participantMap.has(a) && participantMap.has(b)) {
      union(a, b);
    }
  }

  // Detect direct contradictions (both together and apart)
  for (const rule of apartRules) {
    const [a, b] = rule.participantIds;
    if (participantMap.has(a) && participantMap.has(b)) {
      if (find(a) === find(b)) {
        warnings.push(
          `Conflict: "${participantMap.get(a)?.name}" and "${participantMap.get(b)?.name}" are constrained both together and apart.`
        );
      }
    }
  }

  if (apartRules.length > 0 && numTeams === 1) {
    warnings.push('Cannot keep participants apart when generating only 1 team.');
  }

  // Group into atomic units (singletons or together-clusters)
  const clustersMap = new Map<string, TeamParticipant[]>();
  for (const p of cleanParticipants) {
    const root = find(p.id);
    const group = clustersMap.get(root) ?? [];
    group.push(p);
    clustersMap.set(root, group);
  }

  const maxTargetSize = Math.ceil(total / numTeams);
  for (const cluster of clustersMap.values()) {
    if (cluster.length > maxTargetSize && numTeams > 1) {
      warnings.push(
        `A keep-together group of ${cluster.length} members exceeds the balanced team size (${maxTargetSize}); team sizes may be uneven.`
      );
    }
  }

  // Create team buckets
  const teams: GeneratedTeam[] = Array.from({ length: numTeams }, (_, i) => ({
    id: `team-${i + 1}`,
    name: options.customTeamNames?.[i]?.trim() || `Team ${i + 1}`,
    color: options.customTeamColors?.[i] || DEFAULT_TEAM_COLORS[i % DEFAULT_TEAM_COLORS.length],
    members: [],
  }));

  // Build lookup of apart peers per participant id
  const apartMap = new Map<string, Set<string>>();
  for (const rule of apartRules) {
    const [a, b] = rule.participantIds;
    if (!apartMap.has(a)) apartMap.set(a, new Set());
    if (!apartMap.has(b)) apartMap.set(b, new Set());
    apartMap.get(a)!.add(b);
    apartMap.get(b)!.add(a);
  }

  const hasApartConflict = (cluster: TeamParticipant[], team: GeneratedTeam): boolean => {
    for (const candidate of cluster) {
      const forbidden = apartMap.get(candidate.id);
      if (!forbidden) continue;
      if (team.members.some((m) => forbidden.has(m.id))) return true;
    }
    return false;
  };

  // Order clusters: largest together-clusters first, then optionally grouped by attribute for round-robin balance
  const allClusters = Array.from(clustersMap.values());
  const multiClusters = cryptoShuffle(allClusters.filter((c) => c.length > 1)).sort(
    (a, b) => b.length - a.length
  );
  let singleClusters = allClusters.filter((c) => c.length === 1);

  if (options.balanceByAttribute) {
    const byAttr = new Map<string, TeamParticipant[][]>();
    for (const cluster of singleClusters) {
      const attrKey = (cluster[0].attribute || '__unassigned__').trim().toLowerCase();
      const bucket = byAttr.get(attrKey) ?? [];
      bucket.push(cluster);
      byAttr.set(attrKey, bucket);
    }
    const orderedSingles: TeamParticipant[][] = [];
    const attrKeys = cryptoShuffle(Array.from(byAttr.keys()));
    for (const key of attrKeys) {
      orderedSingles.push(...cryptoShuffle(byAttr.get(key)!));
    }
    singleClusters = orderedSingles;
  } else {
    singleClusters = cryptoShuffle(singleClusters);
  }

  const orderedClusters = [...multiClusters, ...singleClusters];

  // Place each cluster on the smallest valid team (breaking ties randomly/by attribute balance)
  for (const cluster of orderedClusters) {
    const attr = cluster[0].attribute?.trim().toLowerCase();

    const scoredTeams = teams.map((team, idx) => {
      const conflict = hasApartConflict(cluster, team) ? 1 : 0;
      const sameAttrCount =
        options.balanceByAttribute && attr
          ? team.members.filter((m) => m.attribute?.trim().toLowerCase() === attr).length
          : 0;
      return {
        team,
        idx,
        conflict,
        sameAttrCount,
        size: team.members.length,
        tieBreak: cryptoRandomFloat(),
      };
    });

    scoredTeams.sort((a, b) => {
      if (a.conflict !== b.conflict) return a.conflict - b.conflict;
      if (options.balanceByAttribute && a.sameAttrCount !== b.sameAttrCount) {
        return a.sameAttrCount - b.sameAttrCount;
      }
      if (a.size !== b.size) return a.size - b.size;
      return a.tieBreak - b.tieBreak;
    });

    const chosen = scoredTeams[0];
    if (chosen.conflict > 0 && numTeams > 1) {
      warnings.push(
        `Could not satisfy all keep-apart rules for "${cluster.map((c) => c.name).join(', ')}" given ${numTeams} teams.`
      );
    }
    chosen.team.members.push(...cluster);
  }

  // Assign captains if requested
  if (options.assignCaptains) {
    for (const team of teams) {
      if (team.members.length > 0) {
        const capIdx = cryptoRandomInt(team.members.length);
        team.captainId = team.members[capIdx].id;
      }
    }
  }

  // Deduplicate warnings
  const uniqueWarnings = Array.from(new Set(warnings));

  return {
    teams: teams.filter((t) => t.members.length > 0),
    warnings: uniqueWarnings,
    timestamp: Date.now(),
  };
}

/**
 * Clamps a numeric entry weight into a safe positive finite range [0.1, 1000].
 */
export function clampWeight(raw: number): number {
  if (!Number.isFinite(raw) || raw <= 0) return 1;
  return Math.max(0.1, Math.min(1000, raw));
}

/**
 * Creates a SHA-256 cryptographic commitment hash for verifiable draw receipts.
 */
export async function createDrawCommitment(payload: {
  timestamp: number;
  entries: string[];
  winners: string[];
  weighted: boolean;
  rulesSummary?: string;
}): Promise<string> {
  try {
    const serialized = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(serialized);
    const hashBuffer = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return '';
  }
}

/**
 * Alias for creating a verifiable SHA-256 giveaway/raffle draw result fingerprint.
 */
export async function createDrawResultFingerprint(payload: {
  timestamp: number;
  entries: string[];
  winners: string[];
  weighted: boolean;
  rulesSummary?: string;
}): Promise<string> {
  return createDrawCommitment(payload);
}
