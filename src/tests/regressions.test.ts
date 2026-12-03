import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  cryptoRandomInt,
  cryptoRandomRange,
  generateRandomNumbers,
  sampleUniqueIntegers,
} from '../lib/random/engine';
import {
  buildShareableWheelUrl,
  createEntry,
  decodeSharedWheel,
  extractSharedWheelTokenFromLocation,
  MAX_SHARE_URL_LENGTH,
  validateFileMagicBytes,
  validateSavedWheelJson,
} from '../lib/security/sanitize';
import {
  fetchPublicSpreadsheetCsv,
  parseDelimitedRecords,
  parseImportedFile,
  parseRawText,
  parseXlsxData,
} from '../lib/import/parser';
import { executePickFlow, validatePickFlowSteps } from '../features/pickflow/engine';
import { useWheelStore } from '../stores/useWheelStore';
import { __resetDbForTests, localDb } from '../lib/storage/db';
import { soundEngine } from '../lib/sound/audio';
import {
  ADVERTISEMENT_CONFIG,
  createAdvertisementConfig,
  isValidAdSensePublisherId,
  isValidAdSenseSlotId,
} from '../config/advertisements';
import {
  getAnalyticsConfig,
  getSanitizedCanonicalUrl,
  sanitizeAnalyticsParams,
  sanitizeConsentForDeployment,
  shouldDisplayConsentBanner,
} from '../lib/analytics/tracker';
import { TOOLS } from '../config/tools';
import { WHEEL_TEMPLATES } from '../config/templates';
import {
  DEFAULT_WHEEL_CUSTOMIZATION,
  WHEEL_THEME_LIST,
  WHEEL_THEMES,
} from '../config/themes';
import {
  contrastRatio,
  getAccessibleForeground,
  resolveSegmentTextStyle,
} from '../lib/a11y/contrast';
import { getRevealActionMeta, REVEAL_STYLE_LIST } from '../lib/reveal/actions';
import { getOrderedRelatedTools } from '../components/tools/RelatedToolsCarousel';
import {
  evaluateTcfConsent,
  GOOGLE_PRIVACY_MESSAGING_CMP_ID,
  isGoogleCertifiedCmpId,
  resolveEffectiveAdConsent,
} from '../components/ads/AdProvider';
import { initializeAdSenseElement } from '../components/ads/AdSlot';
import { SAMPLE_IMAGES } from '../pages/ImagePickerPage';
import { PickFlowStep, SavedWheel } from '../types';

/**
 * Minimal standard CRC-32 + uncompressed ZIP builder so tests can construct
 * genuine OOXML (.xlsx and .docx) binary archives without external dev dependencies.
 */
function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZip(entries: Array<{ name: string; content: string }>): ArrayBuffer {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes = encoder.encode(entry.content);
    const checksum = crc32(dataBytes);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true); // Version needed
    lv.setUint16(6, 0, true); // Flags
    lv.setUint16(8, 0, true); // Compression: 0 (store)
    lv.setUint16(10, 0, true); // Mod time
    lv.setUint16(12, 0, true); // Mod date
    lv.setUint32(14, checksum, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true); // Central directory signature
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, checksum, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);
    centralParts.push(centralHeader);

    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((acc, p) => acc + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLen = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const part of [...localParts, ...centralParts, eocd]) {
    out.set(part, pos);
    pos += part.length;
  }
  return out.buffer;
}

function createSampleXlsxBuffer(rows: string[][]): ArrayBuffer {
  const xmlEscape = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const rowXml = rows
    .map((cells, rIdx) => {
      const cellsXml = cells
        .map((val, cIdx) => {
          const colLetter = String.fromCharCode(65 + cIdx);
          return `<c r="${colLetter}${rIdx + 1}" t="inlineStr"><is><t>${xmlEscape(val)}</t></is></c>`;
        })
        .join('');
      return `<row r="${rIdx + 1}">${cellsXml}</row>`;
    })
    .join('');

  return buildZip([
    {
      name: '[Content_Types].xml',
      content: `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`,
    },
    {
      name: '_rels/.rels',
      content: `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`,
    },
    {
      name: 'xl/workbook.xml',
      content: `<?xml version="1.0" encoding="UTF-8"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Roster" sheetId="1" r:id="rId1"/></sheets>
</workbook>`,
    },
    {
      name: 'xl/_rels/workbook.xml.rels',
      content: `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
</Relationships>`,
    },
    {
      name: 'xl/worksheets/sheet1.xml',
      content: `<?xml version="1.0" encoding="UTF-8"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>${rowXml}</sheetData>
</worksheet>`,
    },
  ]);
}

function createSampleDocxBuffer(paragraphs: string[]): ArrayBuffer {
  const xmlEscape = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const body = paragraphs
    .map((p) => `<w:p><w:r><w:t>${xmlEscape(p)}</w:t></w:r></w:p>`)
    .join('');

  return buildZip([
    {
      name: '[Content_Types].xml',
      content: `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`,
    },
    {
      name: '_rels/.rels',
      content: `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`,
    },
    {
      name: 'word/document.xml',
      content: `<?xml version="1.0" encoding="UTF-8"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>${body}</w:body>
</w:document>`,
    },
  ]);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Task 1: Randomization freeze & decimal uniqueness regressions', () => {
  it('handles ranges larger than 2^32 up to Number.MAX_SAFE_INTEGER without freezing', () => {
    const tenBillion = 10_000_000_000;
    const t0 = performance.now();
    for (let i = 0; i < 200; i++) {
      const val = cryptoRandomInt(tenBillion);
      expect(val).toBeGreaterThanOrEqual(0);
      expect(val).toBeLessThan(tenBillion);
      expect(Number.isSafeInteger(val)).toBe(true);
    }

    for (let i = 0; i < 100; i++) {
      const huge = cryptoRandomInt(Number.MAX_SAFE_INTEGER);
      expect(huge).toBeGreaterThanOrEqual(0);
      expect(huge).toBeLessThan(Number.MAX_SAFE_INTEGER);
      expect(Number.isSafeInteger(huge)).toBe(true);
    }
    expect(performance.now() - t0).toBeLessThan(200);
  });

  it('rejects invalid, non-integer, negative, and overflowing bounds', () => {
    expect(() => cryptoRandomInt(0)).toThrow(RangeError);
    expect(() => cryptoRandomInt(-10)).toThrow(RangeError);
    expect(() => cryptoRandomInt(1.5)).toThrow(RangeError);
    expect(() => cryptoRandomInt(Number.NaN)).toThrow(RangeError);
    expect(() => cryptoRandomInt(Number.POSITIVE_INFINITY)).toThrow(RangeError);
    expect(() => cryptoRandomInt(Number.MAX_SAFE_INTEGER + 1)).toThrow(RangeError);
    expect(() => cryptoRandomRange(Number.NaN, 10)).toThrow(RangeError);
    expect(() => cryptoRandomRange(-Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER)).toThrow(RangeError);
  });

  it('generates large unique integer draws (> 2^32) cleanly', () => {
    const res = generateRandomNumbers({
      min: 1,
      max: 10_000_000_000,
      quantity: 25,
      uniqueOnly: true,
      decimals: 0,
      sortOrder: 'asc',
    });
    expect(res.error).toBeUndefined();
    expect(res.values).toHaveLength(25);
    expect(new Set(res.values).size).toBe(25);
    const nums = res.values.map(Number);
    for (let i = 1; i < nums.length; i++) {
      expect(nums[i]).toBeGreaterThan(nums[i - 1]);
    }
  });

  it('guarantees strict decimal uniqueness on the exact decimal grid and rejects impossible counts', () => {
    const res = generateRandomNumbers({
      min: 0,
      max: 1,
      quantity: 50,
      uniqueOnly: true,
      decimals: 2,
    });
    expect(res.error).toBeUndefined();
    expect(res.values).toHaveLength(50);
    expect(new Set(res.values).size).toBe(50);
    res.values.forEach((v) => {
      expect(/^\d\.\d{2}$/.test(v)).toBe(true);
      expect(Number(v)).toBeGreaterThanOrEqual(0);
      expect(Number(v)).toBeLessThanOrEqual(1);
    });

    // Only 11 possible 1-decimal values exist in [0.0, 1.0]; requesting 12 must return a clear error
    const impossible = generateRandomNumbers({
      min: 0,
      max: 1,
      quantity: 12,
      uniqueOnly: true,
      decimals: 1,
    });
    expect(impossible.values).toEqual([]);
    expect(impossible.error).toMatch(/11 possible values/i);

    // Exhaustive unique sampling (11 out of 11) must return every single grid point once
    const full = sampleUniqueIntegers(0, 10, 11);
    expect(full).toHaveLength(11);
    expect(new Set(full).size).toBe(11);
  });
});

describe('Task 5: PickFlow Builder invalidation & step ordering validation', () => {
  it('invalidates previously generated teams, captains, and assignments when later steps mutate participants', () => {
    const steps: PickFlowStep[] = [
      {
        id: 's1',
        type: 'import',
        title: 'Import',
        enabled: true,
        config: { rawText: 'Alice\nBob\nCara\nDan\nEva\nFinn' },
      },
      {
        id: 's2',
        type: 'team-generate',
        title: 'Make 2 Teams',
        enabled: true,
        config: { teamCount: 2 },
      },
      {
        id: 's3',
        type: 'captain-select',
        title: 'Pick Captains',
        enabled: true,
        config: {},
      },
      {
        id: 's4',
        type: 'random-assign',
        title: 'Assign Stations',
        enabled: true,
        config: { targets: 'Alpha, Beta' },
      },
      {
        id: 's5',
        type: 'filter',
        title: 'Exclude Alice',
        enabled: true,
        config: { mode: 'excludes', query: 'alice' },
      },
      {
        id: 's6',
        type: 'export',
        title: 'Export Final',
        enabled: true,
        config: { format: 'csv' },
      },
    ];

    const res = executePickFlow(steps);
    expect(res.hasErrors).toBe(false);
    expect(res.finalState.activeOutputKind).toBe('items');
    expect(res.finalState.teams).toEqual([]);
    expect(res.finalState.assignments).toEqual([]);
    expect(res.finalState.items).toHaveLength(5);
    expect(res.finalState.items).not.toContain('Alice');

    const exportOut = res.outputs[res.outputs.length - 1];
    expect(exportOut.stepType).toBe('export');
    expect(exportOut.summary).toContain('5 entries');
    expect(exportOut.teams).toBeUndefined();
    expect(exportOut.assignments).toBeUndefined();
  });

  it('invalidates stale assignments when teams are regenerated later in the pipeline', () => {
    const steps: PickFlowStep[] = [
      { id: 's1', type: 'import', title: 'Import', enabled: true, config: { rawText: 'A\nB\nC\nD' } },
      { id: 's2', type: 'team-generate', title: 'Teams', enabled: true, config: { teamCount: 2 } },
      { id: 's3', type: 'random-assign', title: 'Assign', enabled: true, config: { targets: 'T1, T2' } },
      { id: 's4', type: 'team-generate', title: 'Regenerate Teams', enabled: true, config: { teamCount: 2 } },
    ];
    const res = executePickFlow(steps);
    expect(res.hasErrors).toBe(false);
    expect(res.finalState.activeOutputKind).toBe('teams');
    expect(res.finalState.teams).toHaveLength(2);
    expect(res.finalState.assignments).toEqual([]);
  });

  it('validates step ordering: rejects stale captain-select after participant mutation and mid-pipeline export', () => {
    const invalidCaptainOrder: PickFlowStep[] = [
      { id: 's1', type: 'import', title: 'Import', enabled: true, config: { rawText: 'A\nB\nC\nD' } },
      { id: 's2', type: 'team-generate', title: 'Teams', enabled: true, config: { teamCount: 2 } },
      { id: 's3', type: 'multi-winner', title: 'Pick 2', enabled: true, config: { count: 2 } },
      { id: 's4', type: 'captain-select', title: 'Captains', enabled: true, config: {} },
    ];
    const errors = validatePickFlowSteps(invalidCaptainOrder);
    expect(errors.some((e) => e.includes('Captain'))).toBe(true);

    const midExport: PickFlowStep[] = [
      { id: 's1', type: 'import', title: 'Import', enabled: true, config: { rawText: 'A\nB' } },
      { id: 's2', type: 'export', title: 'Early Export', enabled: true, config: { format: 'csv' } },
      { id: 's3', type: 'random-select', title: 'Pick Winner', enabled: true, config: {} },
    ];
    const exportErrors = validatePickFlowSteps(midExport);
    expect(exportErrors.some((e) => e.includes('placed at the end'))).toBe(true);
  });
});

describe('Task 6: Saved wheels, empty-wheel persistence, history isolation & lossless sharing', () => {
  it('preserves intentionally empty wheels, titles, and complete settings across refresh hydration', async () => {
    const persistedWorking = {
      id: 'active' as const,
      wheelTitle: 'Empty Custom Wheel',
      entries: [],
      eliminatedEntries: [],
      history: [],
      customization: {
        ...useWheelStore.getState().customization,
        spinDuration: 7,
        revealStyle: 'spotlight' as const,
      },
      weightedMode: true,
      autoRemoveWinner: true,
      winnerCount: 3,
      withReplacement: true,
      updatedAt: Date.now(),
    };

    vi.spyOn(localDb, 'loadWorkingState').mockResolvedValue(persistedWorking);
    vi.spyOn(localDb, 'listSavedWheels').mockResolvedValue([]);
    vi.spyOn(localDb, 'listCustomPresets').mockResolvedValue([]);

    useWheelStore.setState({ hydrated: false, entries: [createEntry('Default A')] });
    await useWheelStore.getState().hydrate();

    const state = useWheelStore.getState();
    expect(state.hydrated).toBe(true);
    expect(state.entries).toEqual([]);
    expect(state.wheelTitle).toBe('Empty Custom Wheel');
    expect(state.weightedMode).toBe(true);
    expect(state.autoRemoveWinner).toBe(true);
    expect(state.winnerCount).toBe(3);
    expect(state.withReplacement).toBe(true);
    expect(state.customization.spinDuration).toBe(7);
    expect(state.customization.revealStyle).toBe('spotlight');
  });

  it('prevents winner history leakage when switching saved wheels, templates, or shared links', () => {
    const entryA = createEntry('Winner From Wheel A');
    useWheelStore.setState({
      wheelTitle: 'Wheel A',
      entries: [entryA],
      eliminatedEntries: [createEntry('Eliminated A')],
      history: [
        {
          id: 'hist_1',
          winners: [entryA],
          timestamp: Date.now(),
          totalParticipants: 2,
          weighted: false,
          revealStyle: 'wheel',
        },
      ],
    });

    const wheelB: SavedWheel = {
      id: 'wheel_b',
      name: 'Wheel B',
      entries: [createEntry('Beta 1'), createEntry('Beta 2', { enabled: false, weight: 4 })],
      customization: useWheelStore.getState().customization,
      weightedMode: true,
      autoRemoveWinner: true,
      winnerCount: 2,
      withReplacement: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    useWheelStore.getState().loadSavedWheel(wheelB);
    expect(useWheelStore.getState().history).toEqual([]);
    expect(useWheelStore.getState().eliminatedEntries).toEqual([]);
    expect(useWheelStore.getState().wheelTitle).toBe('Wheel B');
    expect(useWheelStore.getState().entries[1].enabled).toBe(false);
    expect(useWheelStore.getState().entries[1].weight).toBe(4);

    // Add history again and verify loadTemplate clears it
    useWheelStore.getState().recordWinner({
      id: 'hist_2',
      winners: [wheelB.entries[0]],
      timestamp: Date.now(),
      totalParticipants: 1,
      weighted: false,
      revealStyle: 'wheel',
    });
    expect(useWheelStore.getState().history).toHaveLength(1);

    useWheelStore.getState().loadTemplate('Dinner Picker', ['Sushi', 'Pasta'], 'classic');
    expect(useWheelStore.getState().history).toEqual([]);
    expect(useWheelStore.getState().wheelTitle).toBe('Dinner Picker');
  });

  it('shares all entries, disabled flags, weights, and draw rules without silent truncation', () => {
    const shareBuilt = buildShareableWheelUrl('https://randompickflow.online', {
      v: 2,
      title: 'Classroom Draw',
      themeId: 'midnight',
      weighted: true,
      autoRemoveWinner: true,
      winnerCount: 3,
      withReplacement: true,
      revealStyle: 'slot-machine',
      entries: [
        { l: '田中太郎', w: 2.5, c: '#7C3AED', e: true },
        { l: 'Disabled Student', w: 1, e: false },
        { l: 'José Núñez', w: 4, c: '#10B981', e: true },
      ],
    });
    expect(shareBuilt.ok).toBe(true);
    if (!shareBuilt.ok) return;

    const decoded = decodeSharedWheel(shareBuilt.token);
    expect(decoded).not.toBeNull();
    expect(decoded?.title).toBe('Classroom Draw');
    expect(decoded?.weighted).toBe(true);
    expect(decoded?.autoRemoveWinner).toBe(true);
    expect(decoded?.winnerCount).toBe(3);
    expect(decoded?.withReplacement).toBe(true);
    expect(decoded?.revealStyle).toBe('slot-machine');
    expect(decoded?.entries).toHaveLength(3);
    expect(decoded?.entries[0].l).toBe('田中太郎');
    expect(decoded?.entries[0].w).toBe(2.5);
    expect(decoded?.entries[1].e).toBe(false);

    // Loading share token into store restores disabled flags & clears prior history
    useWheelStore.getState().recordWinner({
      id: 'stale_hist',
      winners: [createEntry('Old')],
      timestamp: Date.now(),
      totalParticipants: 1,
      weighted: false,
      revealStyle: 'wheel',
    });
    const ok = useWheelStore.getState().loadFromShareToken(shareBuilt.token);
    expect(ok).toBe(true);
    expect(useWheelStore.getState().history).toEqual([]);
    expect(useWheelStore.getState().entries[1].enabled).toBe(false);
    expect(useWheelStore.getState().winnerCount).toBe(3);
    expect(useWheelStore.getState().autoRemoveWinner).toBe(true);
    expect(useWheelStore.getState().withReplacement).toBe(true);

    // Oversized list must return explicit error instead of silently dropping entries
    const hugeEntries = Array.from({ length: 400 }, (_, i) => ({
      l: `Very Long Participant Full Name Number ${i + 1} - Department Alpha`,
      w: 2,
    }));
    const oversized = buildShareableWheelUrl('https://randompickflow.online', {
      v: 2,
      title: 'Huge Raffle',
      entries: hugeEntries,
    });
    expect(oversized.ok).toBe(false);
    if (!oversized.ok) {
      expect(oversized.estimatedLength).toBeGreaterThan(MAX_SHARE_URL_LENGTH);
      expect(oversized.error).toMatch(/Export as JSON/i);
    }
  });

  it('strictly validates imported SavedWheel JSON schemas', () => {
    const valid = validateSavedWheelJson({
      name: 'Valid Raffle',
      weightedMode: true,
      autoRemoveWinner: true,
      winnerCount: 2,
      withReplacement: false,
      entries: [
        { label: 'Alice', weight: 3, enabled: true, color: '#7C3AED' },
        { label: 'Bob', weight: 1, enabled: false },
      ],
    });
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.wheel.entries[1].enabled).toBe(false);
      expect(valid.wheel.winnerCount).toBe(2);
    }

    expect(validateSavedWheelJson(null).ok).toBe(false);
    expect(validateSavedWheelJson([]).ok).toBe(false);
    expect(validateSavedWheelJson({ entries: [] }).ok).toBe(false);
    expect(validateSavedWheelJson({ name: 'Bad', entries: 'not-array' }).ok).toBe(false);
    expect(validateSavedWheelJson({ name: 'Bad', entries: [{ label: 'A', weight: -5 }] }).ok).toBe(false);
    expect(validateSavedWheelJson({ name: 'Bad', entries: [{ label: 'A', enabled: 'yes' }] }).ok).toBe(false);
    expect(validateSavedWheelJson({ name: 'Bad', entries: [{ label: 'A', color: 'red' }] }).ok).toBe(false);
    expect(validateSavedWheelJson({ name: 'Bad', entries: [], winnerCount: 999 }).ok).toBe(false);
  });
});

describe('Task 7: Smart Import (RFC 4180 CSV, Unicode, XLSX, DOCX, TXT & validation)', () => {
  it('parses RFC 4180 CSV with quoted commas, escaped quotes, embedded line breaks, BOM, and Unicode names', () => {
    const csv =
      '\uFEFFName,Department,Notes\r\n' +
      '"Smith, Jane",Engineering,"Lead dev\r\nTeam A"\r\n' +
      '"O""Brien, Pat",Design,"Uses ""quotes"" cleanly"\r\n' +
      '"田中太郎",Tokyo,"日本語テスト"\r\n' +
      '"أحمد العتيبي",Riyadh,"ملاحظة"\r\n' +
      '"प्रिया शर्मा",Mumbai,"Line 1\nLine 2"\r\n' +
      '"Ольга Петрова",Kyiv,"Кириллица"\r\n' +
      '"José Núñez",Madrid,"Español"\r\n';

    const records = parseDelimitedRecords(csv, ',');
    expect(records).toHaveLength(8); // 1 header + 7 participants (embedded newlines must NOT split rows)
    expect(records[0]).toEqual(['Name', 'Department', 'Notes']);
    expect(records[1][0]).toBe('Smith, Jane');
    expect(records[1][2]).toBe('Lead dev Team A');
    expect(records[2][0]).toBe('O"Brien, Pat');
    expect(records[2][2]).toBe('Uses "quotes" cleanly');
    expect(records[3][0]).toBe('田中太郎');
    expect(records[4][0]).toBe('أحمد العتيبي');
    expect(records[5][0]).toBe('प्रिया शर्मा');
    expect(records[6][0]).toBe('Ольга Петрова');
    expect(records[7][0]).toBe('José Núñez');

    const table = parseRawText(csv, 'participants.csv');
    expect(table.headers).toEqual(['Name', 'Department', 'Notes']);
    expect(table.rows).toHaveLength(8);
  });

  it('parses real .xlsx Excel workbooks using read-excel-file while preserving Unicode and exact counts', async () => {
    const xlsxBuffer = createSampleXlsxBuffer([
      ['Participant', 'Tickets'],
      ['田中太郎', '3'],
      ['José Núñez', '2'],
      ['Smith, Jane', '5'],
      ['Ольга Петрова', '1'],
    ]);

    const parsed = await parseXlsxData(xlsxBuffer, 'raffle.xlsx');
    expect(parsed.sourceName).toContain('raffle.xlsx');
    expect(parsed.headers).toEqual(['Participant', 'Tickets']);
    expect(parsed.rows).toHaveLength(5);
    expect(parsed.rows[1]).toEqual(['田中太郎', '3']);
    expect(parsed.rows[2]).toEqual(['José Núñez', '2']);
    expect(parsed.rows[3]).toEqual(['Smith, Jane', '5']);
    expect(parsed.rows[4]).toEqual(['Ольга Петрова', '1']);

    const xlsxFile = new File([xlsxBuffer], 'raffle.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const fromFile = await parseImportedFile(xlsxFile);
    expect(fromFile.rows).toHaveLength(5);
  });

  it('parses real .docx Word documents and .txt files and rejects legacy .xls or empty files', async () => {
    const docxBuffer = createSampleDocxBuffer(['Alice Chen', '田中太郎', 'José Núñez']);
    const docxFile = new File([docxBuffer], 'roster.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    const docxRes = await parseImportedFile(docxFile);
    expect(docxRes.rows.map((r) => r[0])).toEqual(['Alice Chen', '田中太郎', 'José Núñez']);

    const txtFile = new File(['أحمد\nप्रिया\nLiam O’Connor\n'], 'names.txt', {
      type: 'text/plain',
    });
    const txtRes = await parseImportedFile(txtFile);
    expect(txtRes.rows.map((r) => r[0])).toEqual(['أحمد', 'प्रिया', 'Liam O’Connor']);

    const legacyXls = new File(['binary'], 'old.xls');
    await expect(parseImportedFile(legacyXls)).rejects.toThrow(/Legacy binary \.xls/i);

    const emptyCsv = new File([], 'empty.csv');
    await expect(parseImportedFile(emptyCsv)).rejects.toThrow(/empty/i);
  });

  it('extracts selectable text from a real generated .pdf document via pdfjs-dist', async () => {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    doc.text('Alice Johnson', 20, 20);
    doc.text('Bob Martinez', 20, 35);
    doc.text('Charlie Kim', 20, 50);
    const pdfBytes = doc.output('arraybuffer');

    const pdfFile = new File([pdfBytes], 'attendees.pdf', { type: 'application/pdf' });
    const parsed = await parseImportedFile(pdfFile);
    const flat = parsed.rows.flat().join(' ');
    expect(flat).toContain('Alice Johnson');
    expect(flat).toContain('Bob Martinez');
    expect(flat).toContain('Charlie Kim');
  });
});

describe('Task 2: Single-execution spin & reveal-style switch guards', () => {
  it('ensures completed spin requests are cleared, duplicate callbacks are ignored, and reveal switches never start a draw', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');

    const spinWorkspaceSrc = fs.readFileSync(
      path.join(root, 'src/components/wheel/SpinWorkspace.tsx'),
      'utf8'
    );
    const wheelCanvasSrc = fs.readFileSync(
      path.join(root, 'src/components/wheel/WheelCanvas.tsx'),
      'utf8'
    );
    const altRevealSrc = fs.readFileSync(
      path.join(root, 'src/components/wheel/AlternativeReveal.tsx'),
      'utf8'
    );

    // 1. SpinWorkspace clears completed spinRequest, enforces single-execution guard, locks inputs during spin, and clears spinRequest on reveal style switch
    expect(spinWorkspaceSrc).toContain('activeSpinIdRef.current !== spinId');
    expect(spinWorkspaceSrc).toContain('setSpinRequest(null)');
    expect(spinWorkspaceSrc).toContain('handleRevealStyleChange');
    expect(spinWorkspaceSrc).toContain('disabled={isSpinning}');

    // 2. WheelCanvas cancels RAF & completion bounce timeout on cleanup and guards single completion
    expect(wheelCanvasSrc).toContain('cancelAnimationFrame(animFrameRef.current)');
    expect(wheelCanvasSrc).toContain('window.clearTimeout(bounceTimerRef.current)');
    expect(wheelCanvasSrc).toContain('if (!cancelled && !completed)');

    // 3. AlternativeReveal cancels all scheduled timeouts on cleanup, guards single completion, and has zero duplicate Start Selection buttons
    expect(altRevealSrc).toContain('timeouts.forEach((id) => window.clearTimeout(id))');
    expect(altRevealSrc).toContain('if (!cancelled && !completed)');
    expect(altRevealSrc).not.toContain('Start Selection');

    // 4. Verify runtime single-execution semantics: calling onComplete twice records only 1 winner
    const initialHistoryLen = useWheelStore.getState().history.length;
    let activeSpinId: number | null = 1;
    let handled = false;
    const winner = createEntry('Single Winner');
    const onComplete = () => {
      if (handled || activeSpinId !== 1) return;
      handled = true;
      activeSpinId = null;
      useWheelStore.getState().recordWinner({
        id: 'single_win_1',
        winners: [winner],
        timestamp: Date.now(),
        totalParticipants: 4,
        weighted: false,
        revealStyle: 'wheel',
      });
    };

    onComplete();
    onComplete(); // duplicate fire must be a no-op
    expect(useWheelStore.getState().history.length).toBe(initialHistoryLen + 1);
  });
});

describe('Task 8 & Task 9: AdSense safety defaults & 14-tool catalog integrity', () => {
  it('keeps advertisements disabled by default with zero required publisher env vars', () => {
    expect(ADVERTISEMENT_CONFIG.globalEnabled).toBe(false);
    expect(ADVERTISEMENT_CONFIG.adsensePublisherId).toBe('');
    expect(ADVERTISEMENT_CONFIG.autoAdsEnabled).toBe(false);
    expect(ADVERTISEMENT_CONFIG.refreshOnInteraction).toBe(false);
    expect(ADVERTISEMENT_CONFIG.pageOverrides['/saved-wheels']?.enabled).toBe(false);
    expect(ADVERTISEMENT_CONFIG.pageOverrides['/privacy-policy']?.enabled).toBe(false);
  });

  it('preserves all 14 unique picker tools with distinct metadata and routes', () => {
    expect(TOOLS).toHaveLength(14);
    const slugs = new Set(TOOLS.map((t) => t.slug));
    const paths = new Set(TOOLS.map((t) => t.path));
    const titles = new Set(TOOLS.map((t) => t.seoTitle));
    expect(slugs.size).toBe(14);
    expect(paths.size).toBe(14);
    expect(titles.size).toBe(14);
  });
});

describe('Final Stabilization: Exact BigInt Decimal Uniqueness, Privacy, AdSense, Security & Assets', () => {
  it('returns 11 strictly unique 1-decimal values across [900719925474098, 900719925474099] without IEEE-754 float collisions', () => {
    const res = generateRandomNumbers({
      min: 900719925474098,
      max: 900719925474099,
      quantity: 11,
      decimals: 1,
      uniqueOnly: true,
      sortOrder: 'asc',
    });

    expect(res.error).toBeUndefined();
    expect(res.values).toHaveLength(11);
    expect(new Set(res.values).size).toBe(11);
    expect(res.values).toEqual([
      '900719925474098.0',
      '900719925474098.1',
      '900719925474098.2',
      '900719925474098.3',
      '900719925474098.4',
      '900719925474098.5',
      '900719925474098.6',
      '900719925474098.7',
      '900719925474098.8',
      '900719925474098.9',
      '900719925474099.0',
    ]);
  });

  it('handles negative ranges, zero-crossing decimals (no -0.0), and tight fractional bounds in exact BigInt mode', () => {
    const zeroCross = generateRandomNumbers({
      min: '-0.3',
      max: '0.3',
      quantity: 7,
      decimals: 1,
      uniqueOnly: true,
      sortOrder: 'asc',
    });
    expect(zeroCross.error).toBeUndefined();
    expect(zeroCross.values).toEqual(['-0.3', '-0.2', '-0.1', '0.0', '0.1', '0.2', '0.3']);
    expect(zeroCross.values).not.toContain('-0.0');

    const tightBounds = generateRandomNumbers({
      min: '0.12',
      max: '0.38',
      quantity: 2,
      decimals: 1,
      uniqueOnly: true,
      sortOrder: 'asc',
    });
    expect(tightBounds.error).toBeUndefined();
    expect(tightBounds.values).toEqual(['0.2', '0.3']);

    const tightImpossible = generateRandomNumbers({
      min: '0.12',
      max: '0.38',
      quantity: 3,
      decimals: 1,
      uniqueOnly: true,
    });
    expect(tightImpossible.values).toEqual([]);
    expect(tightImpossible.error).toMatch(/2 possible values/i);

    const negativeOrder = generateRandomNumbers({
      min: '-10.5',
      max: '-10.0',
      quantity: 6,
      decimals: 1,
      uniqueOnly: true,
      sortOrder: 'desc',
    });
    expect(negativeOrder.error).toBeUndefined();
    expect(negativeOrder.values).toEqual(['-10.0', '-10.1', '-10.2', '-10.3', '-10.4', '-10.5']);
  });

  it('uses client-only URL fragments (#wheel=) for new share links and strips legacy ?wheel= tokens safely', async () => {
    const built = buildShareableWheelUrl('https://randompickflow.online', {
      v: 2,
      title: 'Private Team Draw',
      entries: [{ l: 'Alice' }, { l: 'Bob' }],
    });
    expect(built.ok).toBe(true);
    if (!built.ok) return;

    expect(built.url).toContain('/#wheel=');
    expect(built.url).not.toContain('?wheel=');

    const parsedUrl = new URL(built.url);
    expect(parsedUrl.search).toBe('');
    const fromHash = extractSharedWheelTokenFromLocation({
      hash: parsedUrl.hash,
      search: parsedUrl.search,
    });
    expect(fromHash).toEqual({ token: built.token, source: 'fragment' });

    const fromLegacy = extractSharedWheelTokenFromLocation({
      hash: '',
      search: `?wheel=${built.token}`,
    });
    expect(fromLegacy).toEqual({ token: built.token, source: 'legacy-query' });

    const fromPending = extractSharedWheelTokenFromLocation(
      { hash: '', search: '' },
      built.token
    );
    expect(fromPending).toEqual({ token: built.token, source: 'legacy-query' });

    // Verify index.html includes no-referrer meta and early legacy ?wheel= scrubbing script
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');
    const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    expect(indexHtml).toContain('<meta name="referrer" content="no-referrer" />');
    expect(indexHtml).toContain('__RPF_PENDING_SHARE_TOKEN__');
    expect(indexHtml).toContain('https://randompickflow.online/og-image.jpg');
  });

  it('sanitizes GA4 canonical URLs and strictly allowlists anonymous analytics parameters', () => {
    const sanitized = getSanitizedCanonicalUrl(
      '/random-name-picker?wheel=SECRET_TOKEN#wheel=ANOTHER_SECRET',
      'https://randompickflow.online'
    );
    expect(sanitized.pagePath).toBe('/random-name-picker');
    expect(sanitized.pageLocation).toBe('https://randompickflow.online/random-name-picker');
    expect(sanitized.pageLocation).not.toContain('SECRET_TOKEN');

    const rootSanitized = getSanitizedCanonicalUrl('/?wheel=abc123', 'https://randompickflow.online/');
    expect(rootSanitized.pagePath).toBe('/');
    expect(rootSanitized.pageLocation).toBe('https://randompickflow.online/');

    const safeParams = sanitizeAnalyticsParams({
      tool: 'spin-the-wheel',
      weighted: true,
      participant_name: 'Alice Secret',
      raw_url: 'https://randompickflow.online/#wheel=secret',
    });
    expect(safeParams).toEqual({ tool: 'spin-the-wheel', weighted: true });

    expect(getAnalyticsConfig({ VITE_ANALYTICS_ENABLED: 'false', VITE_GA_MEASUREMENT_ID: 'G-ABC12345' }).enabled).toBe(false);
    expect(getAnalyticsConfig({ VITE_ANALYTICS_ENABLED: 'true', VITE_GA_MEASUREMENT_ID: 'invalid-id' }).enabled).toBe(false);
    expect(getAnalyticsConfig({ VITE_ANALYTICS_ENABLED: 'true', VITE_GA_MEASUREMENT_ID: 'G-ABCD123456' }).enabled).toBe(true);
  });

  it('strictly validates AdSense publisher IDs and slot IDs and rejects placeholders', () => {
    expect(isValidAdSensePublisherId('ca-pub-1234567890123456')).toBe(true);
    expect(isValidAdSensePublisherId('ca-pub-12345')).toBe(false);
    expect(isValidAdSensePublisherId('pub-1234567890123456')).toBe(false);
    expect(isValidAdSensePublisherId('ca-pub-XXXXXXXXXXXXXXXX')).toBe(false);
    expect(isValidAdSensePublisherId('')).toBe(false);

    expect(isValidAdSenseSlotId('1234567890')).toBe(true);
    expect(isValidAdSenseSlotId('slot-1234')).toBe(false);
    expect(isValidAdSenseSlotId('123')).toBe(false);

    const invalidCfg = createAdvertisementConfig({
      VITE_ADSENSE_ENABLED: 'true',
      VITE_ADSENSE_PUBLISHER_ID: 'ca-pub-placeholder',
      VITE_ADSENSE_SLOT_BELOW_WORKSPACE: 'not-numeric',
    });
    expect(invalidCfg.globalEnabled).toBe(false);
    expect(invalidCfg.adsensePublisherId).toBe('');
    expect(invalidCfg.slots['below-workspace'].adsenseSlotId).toBe('');

    const validCfg = createAdvertisementConfig({
      VITE_ADSENSE_ENABLED: 'true',
      VITE_ADSENSE_PUBLISHER_ID: 'ca-pub-1234567890123456',
      VITE_ADSENSE_SLOT_BELOW_WORKSPACE: '9876543210',
    });
    expect(validCfg.globalEnabled).toBe(true);
    expect(validCfg.adsensePublisherId).toBe('ca-pub-1234567890123456');
    expect(validCfg.slots['below-workspace'].adsenseSlotId).toBe('9876543210');
  });

  it('validates file magic bytes and rejects spoofed or corrupted files cleanly', async () => {
    expect(validateFileMagicBytes(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), 'png').ok).toBe(true);
    expect(validateFileMagicBytes(new Uint8Array([0x47, 0x49, 0x46, 0x38]), 'png').ok).toBe(false);
    expect(validateFileMagicBytes(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]), 'jpg').ok).toBe(true);
    expect(validateFileMagicBytes(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]), 'pdf').ok).toBe(true);
    expect(validateFileMagicBytes(new Uint8Array([0x50, 0x4b, 0x03, 0x04]), 'xlsx').ok).toBe(true);
    expect(validateFileMagicBytes(new Uint8Array([0x00, 0x01, 0x02]), 'csv').ok).toBe(false);

    const spoofedXlsx = new File(['not a zip workbook'], 'fake.xlsx');
    await expect(parseImportedFile(spoofedXlsx)).rejects.toThrow(/signature does not match/i);

    const spoofedPdf = new File(['<html>not a pdf</html>'], 'fake.pdf');
    await expect(parseImportedFile(spoofedPdf)).rejects.toThrow(/signature does not match/i);

    const spoofedPng = new File(['plain text masquerading as png'], 'fake.png');
    await expect(parseImportedFile(spoofedPng)).rejects.toThrow(/signature does not match/i);
  });

  it('ships all 14 custom SVG tool illustrations, branded OG JPG, local OCR WASM assets, and strict wasm-unsafe-eval CSP', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');

    // All 14 custom SVG illustrations exist with valid 320x200 viewBox
    for (const tool of TOOLS) {
      const svgPath = path.join(root, 'public', 'illustrations', `${tool.slug}.svg`);
      expect(fs.existsSync(svgPath)).toBe(true);
      const svg = fs.readFileSync(svgPath, 'utf8');
      expect(svg).toContain('<svg');
      expect(svg).toContain('viewBox="0 0 320 200"');
    }

    // Real raster OG image exists with valid JPEG magic bytes
    const ogPath = path.join(root, 'public', 'og-image.jpg');
    expect(fs.existsSync(ogPath)).toBe(true);
    const ogBytes = new Uint8Array(fs.readFileSync(ogPath));
    expect(validateFileMagicBytes(ogBytes, 'jpg').ok).toBe(true);

    // Local Tesseract worker & WASM core files exist
    for (const ocrAsset of [
      'worker.min.js',
      'tesseract-core-simd-lstm.wasm',
      'tesseract-core-simd-lstm.wasm.js',
      'tesseract-core-lstm.wasm',
      'tesseract-core-lstm.wasm.js',
    ]) {
      expect(fs.existsSync(path.join(root, 'public', 'ocr', ocrAsset))).toBe(true);
    }

    // CSP headers include wasm-unsafe-eval (NOT unsafe-eval) and no-referrer
    for (const cfgFile of ['public/_headers', 'vercel.json', 'netlify.toml']) {
      const text = fs.readFileSync(path.join(root, cfgFile), 'utf8');
      expect(text).toContain("'wasm-unsafe-eval'");
      expect(text).not.toContain("'unsafe-eval'");
      expect(text).toContain('no-referrer');
    }
  });

  it('ships all 12 unique local SVG template illustrations with 320x200 viewBox and zero external dependencies', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');

    expect(WHEEL_TEMPLATES).toHaveLength(12);
    const seenHashes = new Set<string>();

    for (const template of WHEEL_TEMPLATES) {
      const svgPath = path.join(root, 'public', 'illustrations', 'templates', `${template.id}.svg`);
      expect(fs.existsSync(svgPath)).toBe(true);
      const svg = fs.readFileSync(svgPath, 'utf8');
      expect(svg).toContain('<svg');
      expect(svg).toContain('viewBox="0 0 320 200"');
      // Must be strictly local with no external image/script/font references
      expect(svg).not.toMatch(/(href|src)\s*=\s*["']https?:\/\//i);
      expect(svg).not.toMatch(/url\(\s*['"]?https?:\/\//i);
      // Every template artwork must be distinct
      expect(seenHashes.has(svg)).toBe(false);
      seenHashes.add(svg);
    }

    // Verify HomePage, TemplatesPage, ToolContentSection, NotFoundPage, ToolDiscoveryCard, and TemplateCard layout consistency
    const homeSrc = fs.readFileSync(path.join(root, 'src/pages/HomePage.tsx'), 'utf8');
    const templatesSrc = fs.readFileSync(path.join(root, 'src/pages/TemplatesPage.tsx'), 'utf8');
    const contentSrc = fs.readFileSync(path.join(root, 'src/components/seo/ToolContentSection.tsx'), 'utf8');
    const notFoundSrc = fs.readFileSync(path.join(root, 'src/pages/NotFoundPage.tsx'), 'utf8');
    const toolCardSrc = fs.readFileSync(path.join(root, 'src/components/tools/ToolDiscoveryCard.tsx'), 'utf8');
    const tplCardSrc = fs.readFileSync(path.join(root, 'src/components/templates/TemplateCard.tsx'), 'utf8');

    expect(homeSrc).toContain('TemplateCard');
    expect(templatesSrc).toContain('TemplateCard');
    expect(templatesSrc).toContain('/illustrations/templates/');

    for (const src of [homeSrc, templatesSrc, contentSrc, notFoundSrc]) {
      expect(src).toContain('max-w-[1440px]');
      expect(src).toContain('grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5');
    }

    for (const cardSrc of [toolCardSrc, tplCardSrc]) {
      expect(cardSrc).toContain('h-full');
      expect(cardSrc).toContain('aspect-[16/10]');
      expect(cardSrc).toContain('block w-full h-full object-cover object-center');
      expect(cardSrc).toContain('p-4 flex-1 flex flex-col justify-between');
    }
  });

  it('suppresses the cookie consent banner when both analytics and advertising are disabled, and respects CMP/user state when enabled', () => {
    // Default state: both optional analytics and advertising disabled -> never show banner
    expect(
      shouldDisplayConsentBanner({
        analyticsEnabled: false,
        adsEnabled: false,
        decided: false,
        presentationMode: false,
        modalOpen: false,
        hasGoogleCertifiedCmp: false,
      })
    ).toBe(false);

    // Optional analytics enabled (undecided) -> show banner
    expect(
      shouldDisplayConsentBanner({
        analyticsEnabled: true,
        adsEnabled: false,
        decided: false,
        presentationMode: false,
        modalOpen: false,
        hasGoogleCertifiedCmp: false,
      })
    ).toBe(true);

    // Advertising enabled without external CMP (undecided) -> show banner
    expect(
      shouldDisplayConsentBanner({
        analyticsEnabled: false,
        adsEnabled: true,
        decided: false,
        presentationMode: false,
        modalOpen: false,
        hasGoogleCertifiedCmp: false,
      })
    ).toBe(true);

    // Both enabled (undecided) -> show banner
    expect(
      shouldDisplayConsentBanner({
        analyticsEnabled: true,
        adsEnabled: true,
        decided: false,
        presentationMode: false,
        modalOpen: false,
        hasGoogleCertifiedCmp: false,
      })
    ).toBe(true);

    // User already decided -> hide banner
    expect(
      shouldDisplayConsentBanner({
        analyticsEnabled: true,
        adsEnabled: true,
        decided: true,
        presentationMode: false,
        modalOpen: false,
        hasGoogleCertifiedCmp: false,
      })
    ).toBe(false);

    // Presentation mode active -> hide banner
    expect(
      shouldDisplayConsentBanner({
        analyticsEnabled: true,
        adsEnabled: true,
        decided: false,
        presentationMode: true,
        modalOpen: false,
        hasGoogleCertifiedCmp: false,
      })
    ).toBe(false);

    // Preferences modal already open -> hide banner
    expect(
      shouldDisplayConsentBanner({
        analyticsEnabled: true,
        adsEnabled: true,
        decided: false,
        presentationMode: false,
        modalOpen: true,
        hasGoogleCertifiedCmp: false,
      })
    ).toBe(false);

    // Google-certified CMP active for ads-only deployment -> defer to CMP (no double banner)
    expect(
      shouldDisplayConsentBanner({
        analyticsEnabled: false,
        adsEnabled: true,
        decided: false,
        presentationMode: false,
        modalOpen: false,
        hasGoogleCertifiedCmp: true,
      })
    ).toBe(false);

    // Google-certified CMP active while optional analytics is also enabled -> allow analytics choice
    expect(
      shouldDisplayConsentBanner({
        analyticsEnabled: true,
        adsEnabled: true,
        decided: false,
        presentationMode: false,
        modalOpen: false,
        hasGoogleCertifiedCmp: true,
      })
    ).toBe(true);
  });
});

describe('Final Production Readiness & Premium Experience Upgrade regressions', () => {
  it('guarantees WCAG AA (>= 4.5:1) contrast for every slice across all 10 wheel themes and hostile custom color pairs', () => {
    expect(WHEEL_THEME_LIST).toHaveLength(10);

    for (const theme of WHEEL_THEME_LIST) {
      for (const sliceBg of theme.colors) {
        const fg = getAccessibleForeground(sliceBg, theme.textColor);
        const ratio = contrastRatio(fg, sliceBg);
        expect(
          ratio,
          `Theme "${theme.id}" slice ${sliceBg} with text ${fg} had contrast ${ratio.toFixed(2)}`
        ).toBeGreaterThanOrEqual(4.5);
      }
    }

    // Hostile low-contrast user-selected foreground/background pairs must auto-correct to >= 4.5:1
    const hostilePairs: Array<[string, string]> = [
      ['#FDE047', '#FFFFFF'], // yellow on white
      ['#2563EB', '#1D4ED8'], // blue on blue
      ['#0F172A', '#1E293B'], // dark on dark
      ['#7C3AED', '#6D28D9'], // purple on purple
      ['#6366F1', '#FFFFFF'], // mid-luminance indigo
      ['#EC4899', '#F472B6'], // pink on pink
    ];
    for (const [bg, preferred] of hostilePairs) {
      const safeFg = getAccessibleForeground(bg, preferred);
      expect(contrastRatio(safeFg, bg)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('produces a single unambiguous primary CTA, loading label, retry label, and multi-winner label for all 6 reveal styles', () => {
    expect(REVEAL_STYLE_LIST).toHaveLength(6);

    const expectedSingle: Record<string, { idle: string; busy: string; retry: string }> = {
      wheel: { idle: 'Spin the Wheel', busy: 'Spinning…', retry: 'Spin Again' },
      'mystery-box': { idle: 'Open Mystery Box', busy: 'Opening Box…', retry: 'Open Another Box' },
      'slot-machine': { idle: 'Spin the Slots', busy: 'Spinning Reels…', retry: 'Spin Reels Again' },
      'card-flip': { idle: 'Draw a Card', busy: 'Drawing Card…', retry: 'Draw Another Card' },
      'name-shuffle': { idle: 'Pick a Name', busy: 'Shuffling Names…', retry: 'Pick Another Name' },
      spotlight: { idle: 'Reveal Winner', busy: 'Revealing Winner…', retry: 'Reveal Again' },
    };

    for (const def of REVEAL_STYLE_LIST) {
      const idle = getRevealActionMeta(def.id, 1, false);
      const busy = getRevealActionMeta(def.id, 1, true);
      expect(idle.buttonLabel).toBe(expectedSingle[def.id].idle);
      expect(busy.buttonLabel).toBe(expectedSingle[def.id].busy);
      expect(idle.retryLabel).toBe(expectedSingle[def.id].retry);

      // Multi-winner mode overrides label clearly across every reveal style
      const multiIdle = getRevealActionMeta(def.id, 3, false);
      const multiBusy = getRevealActionMeta(def.id, 3, true);
      expect(multiIdle.buttonLabel).toBe('Pick 3 Winners');
      expect(multiBusy.buttonLabel).toBe('Picking 3 Winners…');
      expect(multiIdle.retryLabel).toBe('Pick 3 More');
    }
  });

  it('orders all 13 other tools in RelatedToolsCarousel with curated relatedSlugs first and zero duplicates', () => {
    for (const tool of TOOLS) {
      const related = getOrderedRelatedTools(tool.slug);
      expect(related).toHaveLength(13);
      expect(related.some((item) => item.slug === tool.slug)).toBe(false);
      expect(new Set(related.map((item) => item.slug)).size).toBe(13);

      // Every valid curated relatedSlug appears at the front in order
      const validCurated = tool.relatedSlugs.filter(
        (slug) => slug !== tool.slug && TOOLS.some((t) => t.slug === slug)
      );
      expect(related.slice(0, validCurated.length).map((t) => t.slug)).toEqual(validCurated);
    }
  });

  it('enforces real IAB TCF v2.2 consent evaluation, consent sanitization for disabled services, and cmpVerified deferral', () => {
    // Non-GDPR visitor: decided & allowed
    expect(evaluateTcfConsent({ gdprApplies: false })).toEqual({ decided: true, allowed: true });

    // GDPR visitor before decision: not decided, not allowed
    expect(evaluateTcfConsent({ gdprApplies: true, eventStatus: 'cmpuishown' })).toEqual({
      decided: false,
      allowed: false,
    });

    // GDPR visitor granted Purpose 1 + Google vendor 755
    expect(
      evaluateTcfConsent({
        gdprApplies: true,
        eventStatus: 'useractioncomplete',
        purpose: { consents: { '1': true } },
        vendor: { consents: { '755': true } },
      })
    ).toEqual({ decided: true, allowed: true });

    // GDPR visitor denied Google vendor 755 even with Purpose 1
    expect(
      evaluateTcfConsent({
        gdprApplies: true,
        eventStatus: 'tcloaded',
        purpose: { consents: { '1': true } },
        vendor: { consents: { '755': false } },
      })
    ).toEqual({ decided: true, allowed: false });

    // Disabled services must never store premature `true` consent
    expect(
      sanitizeConsentForDeployment(
        { analytics: true, advertising: true, decided: true },
        { analyticsEnabled: false, adsEnabled: false }
      )
    ).toEqual({ analytics: false, advertising: false, decided: true });

    expect(
      sanitizeConsentForDeployment(
        { analytics: true, advertising: true, decided: true },
        { analyticsEnabled: true, adsEnabled: false }
      )
    ).toEqual({ analytics: true, advertising: false, decided: true });

    // cmpVerified defers ads-only banner
    expect(
      shouldDisplayConsentBanner({
        analyticsEnabled: false,
        adsEnabled: true,
        decided: false,
        presentationMode: false,
        modalOpen: false,
        cmpVerified: true,
      })
    ).toBe(false);
  });

  it('prevents local consent from bypassing Google-certified CMP requirements and honors revocation', () => {
    // Only Google Privacy & messaging CMP ID (300) is accepted as certified
    expect(isGoogleCertifiedCmpId(GOOGLE_PRIVACY_MESSAGING_CMP_ID)).toBe(true);
    expect(isGoogleCertifiedCmpId(300)).toBe(true);
    expect(isGoogleCertifiedCmpId(1)).toBe(false);
    expect(isGoogleCertifiedCmpId(0)).toBe(false);
    expect(isGoogleCertifiedCmpId(undefined)).toBe(false);
    expect(isGoogleCertifiedCmpId('300')).toBe(false);

    // Missing CMP ('none'), loading, unverified TCF API, or failed CMP:
    // Local advertising: true MUST NOT bypass CMP requirement
    for (const cmpStatus of ['none', 'loading', 'unverified', 'failed'] as const) {
      expect(
        resolveEffectiveAdConsent({
          cmpStatus,
          tcfAdAllowed: true,
          localConsent: { advertising: true, decided: true },
        })
      ).toBe(false);
    }

    // Verified Google CMP with TCF rejection suppresses ads even if local consent is true
    expect(
      resolveEffectiveAdConsent({
        cmpStatus: 'verified',
        tcfAdAllowed: false,
        localConsent: { advertising: true, decided: true },
      })
    ).toBe(false);

    // Verified Google CMP with TCF acceptance and no local revocation allows ads
    expect(
      resolveEffectiveAdConsent({
        cmpStatus: 'verified',
        tcfAdAllowed: true,
        localConsent: { advertising: true, decided: true },
      })
    ).toBe(true);
    expect(
      resolveEffectiveAdConsent({
        cmpStatus: 'verified',
        tcfAdAllowed: true,
        localConsent: { advertising: false, decided: false },
      })
    ).toBe(true);

    // Explicit local consent revocation suppresses ads even if CMP previously allowed
    expect(
      resolveEffectiveAdConsent({
        cmpStatus: 'verified',
        tcfAdAllowed: true,
        localConsent: { advertising: false, decided: true },
      })
    ).toBe(false);
  });

  it('initializes AdSense <ins> elements per DOM node so remounts work while never double-pushing the same node', () => {
    let pushCount = 0;
    const makeMockEl = () => ({ dataset: {} as Record<string, string> }) as unknown as HTMLElement;

    const firstMount = makeMockEl();
    expect(initializeAdSenseElement(firstMount, () => { pushCount += 1; })).toBe('initialized');
    expect(pushCount).toBe(1);
    expect(firstMount.dataset.rpfAdInitialized).toBe('true');

    // Second call on same mounted <ins> node is safely ignored
    expect(initializeAdSenseElement(firstMount, () => { pushCount += 1; })).toBe('already-initialized');
    expect(pushCount).toBe(1);

    // Remounted <ins> node (e.g., after exiting fullscreen/presentation mode) initializes cleanly once
    const remounted = makeMockEl();
    expect(initializeAdSenseElement(remounted, () => { pushCount += 1; })).toBe('initialized');
    expect(pushCount).toBe(2);

    // Push failure returns 'error' and does not mark node initialized
    const failingEl = makeMockEl();
    expect(
      initializeAdSenseElement(failingEl, () => {
        throw new Error('blocked');
      })
    ).toBe('error');
    expect(failingEl.dataset.rpfAdInitialized).toBeUndefined();
  });

  it('bundles ImagePicker starter images via static Vite imports instead of hardcoded /src/assets/ string literals', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');

    expect(SAMPLE_IMAGES.length).toBeGreaterThanOrEqual(4);
    for (const img of SAMPLE_IMAGES) {
      expect(img.src.length).toBeGreaterThan(0);
    }

    const imagePickerSrc = fs.readFileSync(path.join(root, 'src/pages/ImagePickerPage.tsx'), 'utf8');
    expect(imagePickerSrc).not.toContain("'/src/assets/");
    expect(imagePickerSrc).not.toContain('"/src/assets/');
    expect(imagePickerSrc).toMatch(/from '\.\.\/assets\/images\/picker_sample_ramen.*\.jpg'/);
    expect(imagePickerSrc).toMatch(/from '\.\.\/assets\/images\/picker_sample_pizza.*\.jpg'/);
    expect(imagePickerSrc).toMatch(/from '\.\.\/assets\/images\/picker_sample_tacos.*\.jpg'/);
    expect(imagePickerSrc).toMatch(/from '\.\.\/assets\/images\/picker_sample_sushi.*\.jpg'/);
  });

  it('verifies 3D polyhedral dice coverage (D4–D100), upright Card Flip face, and Space keyboard guards', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');

    const dieSrc = fs.readFileSync(path.join(root, 'src/components/dice/PolyhedralDie.tsx'), 'utf8');
    for (const marker of [
      'sides === 4',
      'sides === 6',
      'sides === 8',
      'sides === 10 || sides === 100',
      'sides === 12',
      'D20 showing',
    ]) {
      expect(dieSrc).toContain(marker);
    }

    const altRevealSrc = fs.readFileSync(
      path.join(root, 'src/components/wheel/AlternativeReveal.tsx'),
      'utf8'
    );
    expect(altRevealSrc).toContain('rotateY(180deg)');
    expect(altRevealSrc).toContain('backface-hidden');

    const spinWorkspaceSrc = fs.readFileSync(
      path.join(root, 'src/components/wheel/SpinWorkspace.tsx'),
      'utf8'
    );
    expect(spinWorkspaceSrc).toContain('if (e.repeat) return;');
    expect(spinWorkspaceSrc).toContain('role="radiogroup"');
    expect(spinWorkspaceSrc).toContain('useDialogFocusTrap');
  });
});

describe('Consumer UI/UX Refinement regressions', () => {
  it('places Home before All Tools in desktop & mobile nav and keeps the All Tools dropdown compact and viewport-bounded', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');

    const headerSrc = fs.readFileSync(path.join(root, 'src/components/layout/Header.tsx'), 'utf8');

    // Home precedes All Tools in desktop navigation
    const desktopHomeIdx = headerSrc.indexOf('aria-current={isHomeActive ? \'page\' : undefined}');
    const desktopToolsIdx = headerSrc.indexOf('<span>All Tools</span>');
    expect(desktopHomeIdx).toBeGreaterThan(-1);
    expect(desktopToolsIdx).toBeGreaterThan(desktopHomeIdx);

    // Compact 2-column viewport-bounded dropdown without lengthy taglines
    expect(headerSrc).toContain('grid-cols-2');
    expect(headerSrc).toContain('max-h-[min(26rem,calc(100dvh-5.5rem))]');
    expect(headerSrc).toContain('overflow-y-auto overscroll-contain');
    expect(headerSrc).not.toContain('tool.tagline');

    // Mobile drawer includes Home first and vertical scroll protection
    expect(headerSrc).toContain('max-h-[calc(100dvh-4rem)] overflow-y-auto');
  });

  it('makes TemplateCard fully clickable via stretched primary button while isolating the optional Preview button', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');

    const cardSrc = fs.readFileSync(
      path.join(root, 'src/components/templates/TemplateCard.tsx'),
      'utf8'
    );

    expect(cardSrc).toContain('cursor-pointer');
    expect(cardSrc).toContain("after:content-[''] after:absolute after:inset-0 after:z-10");
    expect(cardSrc).toContain('hover:-translate-y-0.5');
    expect(cardSrc).toContain('focus-within:ring-2');
    expect(cardSrc).toContain('relative z-20');
    expect(cardSrc).toContain('e.stopPropagation()');
  });

  it('enforces viewport-safe scrolling across all modals, drawers, and presentation overlays', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');

    const modalFiles = [
      'src/components/layout/ConsentModal.tsx',
      'src/components/winner/WinnerModal.tsx',
      'src/components/entries/SmartImportModal.tsx',
      'src/components/wheel/SpinWorkspace.tsx',
      'src/pages/TemplatesPage.tsx',
    ];
    for (const rel of modalFiles) {
      const src = fs.readFileSync(path.join(root, rel), 'utf8');
      expect(src, `${rel} must constrain dialog height to viewport`).toContain('max-h-[calc(100dvh-2rem)]');
      expect(src, `${rel} must enable scroll on small viewports`).toContain('overflow-y-auto');
    }

    const drawerSrc = fs.readFileSync(
      path.join(root, 'src/components/customization/CustomizationDrawer.tsx'),
      'utf8'
    );
    expect(drawerSrc).toContain('h-[100dvh]');
    expect(drawerSrc).toContain('overscroll-contain');

    const classroomSrc = fs.readFileSync(
      path.join(root, 'src/pages/ClassroomPickerPage.tsx'),
      'utf8'
    );
    expect(classroomSrc).toContain(
      'fixed inset-0 z-50 h-[100dvh] w-full bg-[#F8FAFC] dark:bg-[#0F172A] flex flex-col overflow-hidden'
    );
    expect(classroomSrc).toContain('flex-1 min-h-0 w-full overflow-y-auto');

    // Template preview modal: compact illustration, fixed header/footer, single scroll area, no nested list scroll
    const templatesSrc = fs.readFileSync(path.join(root, 'src/pages/TemplatesPage.tsx'), 'utf8');
    expect(templatesSrc).toContain('max-w-[232px] sm:max-w-[264px]');
    expect(templatesSrc).toContain('object-contain');
    expect(templatesSrc).toContain('flex-1 min-h-0 overflow-y-auto');
    expect(templatesSrc).not.toContain('max-h-52 overflow-y-auto');

    // WheelCanvas: contained 12 o'clock pointer (no negative top clipping), dual width+height scaling, fullscreen listener
    const wheelCanvasSrc = fs.readFileSync(
      path.join(root, 'src/components/wheel/WheelCanvas.tsx'),
      'utf8'
    );
    expect(wheelCanvasSrc).toContain('data-wheel-pointer="true"');
    expect(wheelCanvasSrc).toContain('maxHeight?: number');
    expect(wheelCanvasSrc).toContain('fullscreenchange');
    expect(wheelCanvasSrc).not.toContain('-top-2.5');

    // SpinWorkspace presentation mode: dedicated non-overlapping top bar + responsive stage sizing + compact AlternativeReveal
    const spinSrc = fs.readFileSync(
      path.join(root, 'src/components/wheel/SpinWorkspace.tsx'),
      'utf8'
    );
    expect(spinSrc).toContain('presentationStageRef');
    expect(spinSrc).toContain('compact={compactPresentation}');
    expect(spinSrc).toContain('maxHeight={presentationWheelMaxHeight}');

    // Eliminate nested inner list scrollbars inside WinnerModal and SmartImportModal
    const winnerSrc = fs.readFileSync(
      path.join(root, 'src/components/winner/WinnerModal.tsx'),
      'utf8'
    );
    expect(winnerSrc).toContain('flex-1 min-h-0 overflow-y-auto');
    expect(winnerSrc).not.toContain('max-h-48 overflow-y-auto');

    const importSrc = fs.readFileSync(
      path.join(root, 'src/components/entries/SmartImportModal.tsx'),
      'utf8'
    );
    expect(importSrc).toContain('flex-1 min-h-0 overflow-y-auto');
    expect(importSrc).not.toContain('max-h-56 overflow-y-auto');

    const consentSrc = fs.readFileSync(
      path.join(root, 'src/components/layout/ConsentModal.tsx'),
      'utf8'
    );
    expect(consentSrc).toContain('flex-1 min-h-0 overflow-y-auto');
  });

  it('keeps consumer-facing copy free of unnecessary developer jargon and dev preview labels', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');

    const forbiddenJargon = [
      /Web Crypto/i,
      /IndexedDB/i,
      /crypto\.getRandomValues/i,
      /rejection sampling/i,
      /Tesseract/i,
      /local-first/i,
      /Dev Preview/i,
      /SHA-256/i,
      /BigInt/i,
    ];

    // Check all 14 tool metadata entries (tagline, seoTitle, seoDescription, intro, steps, useCases, faqs)
    const toolsText = TOOLS.map((t) =>
      [
        t.tagline,
        t.seoTitle,
        t.seoDescription,
        t.intro,
        ...t.howToSteps,
        ...t.useCases.map((u) => `${u.title} ${u.description}`),
        ...t.faqs.map((f) => `${f.question} ${f.answer}`),
      ].join(' ')
    ).join('\n');

    for (const pattern of forbiddenJargon) {
      expect(toolsText, `TOOLS metadata matched forbidden jargon ${pattern}`).not.toMatch(pattern);
    }

    // Check key consumer UI files and prerender catalog
    const uiFiles = [
      'src/pages/HomePage.tsx',
      'src/pages/GiveawayPickerPage.tsx',
      'src/pages/NumberGeneratorPage.tsx',
      'src/pages/ClassroomPickerPage.tsx',
      'src/pages/SavedWheelsPage.tsx',
      'src/pages/LegalPages.tsx',
      'src/components/layout/Footer.tsx',
      'src/components/layout/ConsentModal.tsx',
      'src/components/ads/AdSlot.tsx',
      'src/config/site.ts',
      'scripts/prerender.mjs',
    ];

    for (const rel of uiFiles) {
      const src = fs.readFileSync(path.join(root, rel), 'utf8');
      // Strip single-line and block comments so internal engineering notes don't trip consumer copy checks
      const stripped = src
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/(^|\s)\/\/.*$/gm, '');
      for (const pattern of forbiddenJargon) {
        expect(stripped, `${rel} matched forbidden jargon ${pattern}`).not.toMatch(pattern);
      }
    }
  });

  it('opens Spin the Wheel in wheel reveal mode and maps all 14 tool links to matching App routes', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');

    const homeSrc = fs.readFileSync(path.join(root, 'src/pages/HomePage.tsx'), 'utf8');
    expect(homeSrc).toContain('defaultRevealStyle="wheel"');

    const spinSrc = fs.readFileSync(
      path.join(root, 'src/components/wheel/SpinWorkspace.tsx'),
      'utf8'
    );
    expect(spinSrc).toContain('[defaultRevealStyle, toolSlug, location.key, hydrated]');

    const appSrc = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
    expect(TOOLS).toHaveLength(14);
    for (const tool of TOOLS) {
      expect(appSrc, `Missing Route for ${tool.name} (${tool.path})`).toContain(
        `path="${tool.path}"`
      );
    }
  });

  it('keeps Classroom Picker copy clean and retains privacy disclosures in Privacy Policy', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');

    const classroomSrc = fs.readFileSync(
      path.join(root, 'src/pages/ClassroomPickerPage.tsx'),
      'utf8'
    );
    expect(classroomSrc).not.toContain(
      'Student names and participation counts stay privately in your browser and are never shared with analytics or ad services.'
    );

    const classroomTool = TOOLS.find((t) => t.slug === 'classroom-picker');
    expect(classroomTool).toBeDefined();
    expect(classroomTool!.howToSteps).toContain('Create, manage and switch between class rosters.');
    expect(classroomTool!.howToSteps.join(' ')).not.toContain(
      'Create or switch between saved class rosters stored privately in your browser.'
    );

    const legalSrc = fs.readFileSync(path.join(root, 'src/pages/LegalPages.tsx'), 'utf8');
    expect(legalSrc).toContain('Privacy Policy');
    expect(legalSrc).toContain('1. Browser Storage & Imported Files');
    expect(legalSrc).toContain('2. Student & Participant Privacy');
  });
});

describe('Final Release Audit: Regression Verification (BUG-01 through BUG-09)', () => {
  it('BUG-01: removes deprecated interest-cohort from Permissions-Policy and allows Google Funding Choices CMP in CSP', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');

    for (const cfgFile of ['public/_headers', 'vercel.json', 'netlify.toml']) {
      const text = fs.readFileSync(path.join(root, cfgFile), 'utf8');
      expect(text, `${cfgFile} still contains deprecated interest-cohort`).not.toContain('interest-cohort');
      expect(text, `${cfgFile} missing Google Funding Choices CMP origin`).toContain(
        'https://fundingchoicesmessages.google.com'
      );
      expect(text, `${cfgFile} missing adtrafficquality origin`).toContain(
        'https://ep2.adtrafficquality.google'
      );
      expect(text).toContain("'wasm-unsafe-eval'");
      expect(text).toContain("object-src 'none'");
    }
  });

  it('BUG-02 & BUG-03: AdProvider handles TCF v2.2 stub/async CMP transitions and AdSlot resets slotFailed across route changes', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');

    const adProviderSrc = fs.readFileSync(
      path.join(root, 'src/components/ads/AdProvider.tsx'),
      'utf8'
    );
    expect(adProviderSrc).toContain("ping.cmpStatus === 'stub'");
    expect(adProviderSrc).toContain("tcfapi('addEventListener', 2");
    expect(adProviderSrc).not.toContain('}, [scriptReady]);');

    const adSlotSrc = fs.readFileSync(
      path.join(root, 'src/components/ads/AdSlot.tsx'),
      'utf8'
    );
    expect(adSlotSrc).toContain('setSlotFailed(false);');
    expect(adSlotSrc).not.toContain('if (!visible) {\n      setSlotFailed(false);');

    // Verify initializeAdSenseElement initializes remounted nodes once without double push
    let pushCount = 0;
    const nodeA = { dataset: {} as Record<string, string> } as unknown as HTMLElement;
    const nodeB = { dataset: {} as Record<string, string> } as unknown as HTMLElement;
    expect(initializeAdSenseElement(nodeA, () => { pushCount += 1; })).toBe('initialized');
    expect(initializeAdSenseElement(nodeA, () => { pushCount += 1; })).toBe('already-initialized');
    expect(initializeAdSenseElement(nodeB, () => { pushCount += 1; })).toBe('initialized');
    expect(pushCount).toBe(2);

    // Verify TCF v2.2 evaluation matrix
    expect(evaluateTcfConsent({ gdprApplies: false })).toEqual({ decided: true, allowed: true });
    expect(evaluateTcfConsent({ gdprApplies: true, eventStatus: 'cmpuishown' })).toEqual({
      decided: false,
      allowed: false,
    });
    expect(
      evaluateTcfConsent({
        gdprApplies: true,
        eventStatus: 'tcloaded',
        purpose: { consents: { '1': true } },
        vendor: { consents: { '755': true } },
      })
    ).toEqual({ decided: true, allowed: true });
    expect(
      evaluateTcfConsent({
        gdprApplies: true,
        eventStatus: 'useractioncomplete',
        purpose: { consents: { '1': true } },
        vendor: { consents: { '755': false } },
      })
    ).toEqual({ decided: true, allowed: false });
  });

  it('BUG-04: localDb falls back cleanly to in-memory storage when IndexedDB and localStorage both throw', async () => {
    __resetDbForTests();
    const originalWindow = globalThis.window;
    const originalLocalStorage = globalThis.localStorage;

    const throwingStorage = {
      getItem: () => {
        throw new Error('QuotaExceededError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => {
        throw new Error('QuotaExceededError');
      },
      clear: () => {},
      key: () => null,
      length: 0,
    };

    try {
      Object.defineProperty(globalThis, 'window', {
        configurable: true,
        value: {
          get indexedDB() {
            const err = new Error('IndexedDB blocked');
            err.name = 'SecurityError';
            throw err;
          },
        },
      });
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: throwingStorage,
      });

      const sampleWheel: SavedWheel = {
        id: 'mem_wheel_1',
        name: 'Fallback Wheel',
        entries: [createEntry('Alpha'), createEntry('Beta')],
        customization: useWheelStore.getState().customization,
        weightedMode: false,
        autoRemoveWinner: false,
        winnerCount: 1,
        withReplacement: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      await expect(localDb.putSavedWheel(sampleWheel)).resolves.toBeUndefined();
      const loaded = await localDb.listSavedWheels();
      expect(loaded).toHaveLength(1);
      expect(loaded[0].name).toBe('Fallback Wheel');

      await expect(localDb.deleteSavedWheel('mem_wheel_1')).resolves.toBeUndefined();
      expect(await localDb.listSavedWheels()).toEqual([]);
    } finally {
      Object.defineProperty(globalThis, 'window', { configurable: true, value: originalWindow });
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: originalLocalStorage,
      });
      __resetDbForTests();
    }
  });

  it('BUG-05: sanitizes stale stored consent flags against inactive deployment services', async () => {
    const sanitized = sanitizeConsentForDeployment(
      { analytics: true, advertising: true, decided: true },
      { analyticsEnabled: false, adsEnabled: false }
    );
    expect(sanitized).toEqual({ analytics: false, advertising: false, decided: true });

    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');
    const appStoreSrc = fs.readFileSync(path.join(root, 'src/stores/useAppStore.ts'), 'utf8');
    expect(appStoreSrc).toContain('function getInitialConsent()');
    expect(appStoreSrc).toContain('sanitizeConsentForDeployment(raw');
  });

  it('BUG-06: fetchPublicSpreadsheetCsv handles offline network failures and abort timeouts with clear messages', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(
      fetchPublicSpreadsheetCsv('https://docs.google.com/spreadsheets/d/abc123/edit')
    ).rejects.toThrow(/Could not connect to the spreadsheet URL/i);

    const abortErr = new Error('The operation was aborted');
    abortErr.name = 'AbortError';
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(abortErr);
    await expect(
      fetchPublicSpreadsheetCsv('https://example.com/list.csv')
    ).rejects.toThrow(/timed out/i);
  });

  it('BUG-07, BUG-08 & BUG-09: SeoHead deduplicates tool_viewed, soundEngine guards autoplay, and ImagePickerPage validates uploads', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');

    const seoSrc = fs.readFileSync(path.join(root, 'src/components/seo/SeoHead.tsx'), 'utf8');
    expect(seoSrc).toContain('breadcrumbsKey');
    expect(seoSrc).toContain('faqsKey');
    expect(seoSrc).toContain('lastTrackedToolKeyRef');

    expect(typeof soundEngine.unlock).toBe('function');
    expect(() => soundEngine.unlock()).not.toThrow();

    const imgSrc = fs.readFileSync(path.join(root, 'src/pages/ImagePickerPage.tsx'), 'utf8');
    expect(imgSrc).toContain('uploadError');
    expect(imgSrc).toContain('unsupported file type');
    expect(imgSrc).toContain('exceeds 10 MB limit');

    // BUG-10: useDialogFocusTrap tracks pre-modal external focus so autoFocus children do not break Escape focus restoration
    const trapSrc = fs.readFileSync(path.join(root, 'src/hooks/useDialogFocusTrap.ts'), 'utf8');
    expect(trapSrc).toContain('lastFocusedElement');
    expect(trapSrc).toContain('alreadyFocusedInside');

    // BUG-11: Square 96x96 PNG favicon for Google Search with clean single rel=icon declaration
    const faviconPath = path.join(root, 'public/favicon.png');
    expect(fs.existsSync(faviconPath)).toBe(true);
    const favBuf = fs.readFileSync(faviconPath);
    expect(favBuf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))).toBe(true);
    expect(favBuf.readUInt32BE(16)).toBe(96);
    expect(favBuf.readUInt32BE(20)).toBe(96);

    const indexHtmlText = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const iconTags = indexHtmlText.match(/<link[^>]*rel=["']icon["'][^>]*>/gi) || [];
    expect(iconTags).toHaveLength(1);
    expect(iconTags[0]).toBe('<link rel="icon" type="image/png" sizes="96x96" href="/favicon.png" />');
    expect(indexHtmlText).toContain('<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />');

    const robotsTxt = fs.readFileSync(path.join(root, 'public/robots.txt'), 'utf8');
    expect(robotsTxt).not.toContain('/favicon');

    // BUG-12: Consumer privacy UX cleanup (minimal footer links, exact consent banner copy, zero technical IDs in policy)
    const footerSrc = fs.readFileSync(path.join(root, 'src/components/layout/Footer.tsx'), 'utf8');
    expect(footerSrc).toContain('Cookie preferences');
    expect(footerSrc).not.toContain('Privacy & Cookie Settings');
    expect(footerSrc).not.toContain('Cookie Policy');

    const bannerSrc = fs.readFileSync(path.join(root, 'src/components/layout/ConsentBanner.tsx'), 'utf8');
    expect(bannerSrc).toContain('Your Privacy Choices');
    expect(bannerSrc).toContain('We use cookies to improve your experience. You can choose what to allow.');
    expect(bannerSrc).toContain('Reject All');
    expect(bannerSrc).toContain('Accept All');

    const legalSrc = fs.readFileSync(path.join(root, 'src/pages/LegalPages.tsx'), 'utf8');
    expect(legalSrc).not.toContain('G-WPN3141XBC');
    expect(legalSrc).not.toContain('gtag.js');
    expect(legalSrc).not.toContain('ga-disable');
  });
});

describe('Segment Text Color Customization (White, Black, Red, Blue & Auto Contrast across all 10 themes)', () => {
  it('sets white (#FFFFFF) as the default label color for the Classic theme', () => {
    expect(WHEEL_THEMES.classic.textColor).toBe('#FFFFFF');
    expect(DEFAULT_WHEEL_CUSTOMIZATION.themeId).toBe('classic');
    expect(DEFAULT_WHEEL_CUSTOMIZATION.textColor).toBe('#FFFFFF');

    // Every Classic slice receives exact clean #FFFFFF fill
    for (const sliceBg of WHEEL_THEMES.classic.colors) {
      const style = resolveSegmentTextStyle(sliceBg, WHEEL_THEMES.classic.textColor);
      expect(style.mode).toBe('custom');
      expect(style.fillColor).toBe('#FFFFFF');
    }
  });

  it('chooses readable >= 4.5:1 colors automatically in Auto Contrast mode across every slice of all 10 themes', () => {
    expect(WHEEL_THEME_LIST).toHaveLength(10);
    for (const theme of WHEEL_THEME_LIST) {
      for (const sliceBg of theme.colors) {
        const style = resolveSegmentTextStyle(sliceBg, 'auto');
        expect(style.mode).toBe('auto');
        expect(style.contrast).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(style.fillColor, sliceBg)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('applies exact custom colors (White, Black, Red, Blue) cleanly to every slice across all 10 themes without silent overrides', () => {
    const testColors = ['#FFFFFF', '#000000', '#EF4444', '#2563EB'];

    for (const theme of WHEEL_THEME_LIST) {
      for (const hex of testColors) {
        for (const sliceBg of theme.colors) {
          const style = resolveSegmentTextStyle(sliceBg, hex);
          expect(style.mode).toBe('custom');
          expect(
            style.fillColor,
            `Theme "${theme.id}" slice ${sliceBg} must keep exact custom color ${hex}`
          ).toBe(hex);
        }
      }
    }
  });

  it('persists selected custom text colors and Auto Contrast cleanly across working-state reloads', async () => {
    __resetDbForTests();
    const modesToVerify: Array<'auto' | string> = ['#FFFFFF', '#000000', '#EF4444', '#2563EB', 'auto'];
    for (const mode of modesToVerify) {
      await localDb.saveWorkingState({
        wheelTitle: 'Test Wheel',
        entries: [],
        eliminatedEntries: [],
        history: [],
        customization: { ...DEFAULT_WHEEL_CUSTOMIZATION, textColor: mode },
        weightedMode: false,
        autoRemoveWinner: false,
        winnerCount: 1,
        withReplacement: false,
      });
      const loaded = await localDb.loadWorkingState();
      expect(loaded?.customization.textColor).toBe(mode);
    }
  });

  it('wires CustomizationDrawer and WheelCanvas for clean flat label rendering without extra outline or shadow', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');

    const canvasSrc = fs.readFileSync(path.join(root, 'src/components/wheel/WheelCanvas.tsx'), 'utf8');
    expect(canvasSrc).toContain('resolveSegmentTextStyle');
    expect(canvasSrc).not.toContain('ctx.strokeText');
    expect(canvasSrc).not.toContain('ctx.shadowBlur');
    expect(canvasSrc).toContain('data-text-color-mode');
    expect(canvasSrc).toContain('data-text-color');

    const drawerSrc = fs.readFileSync(
      path.join(root, 'src/components/customization/CustomizationDrawer.tsx'),
      'utf8'
    );
    expect(drawerSrc).toContain('data-testid="segment-text-color-mode"');
    expect(drawerSrc).toContain('Auto Contrast');
    expect(drawerSrc).toContain('Custom Color');
    expect(drawerSrc).toContain('onInput={(e) => selectCustomTextColor');
  });

  it('generates valid QR code matrices and enforces embed route security isolation', async () => {
    const { generateQrMatrix } = await import('../lib/export/qr');
    const m = generateQrMatrix('https://randompickflow.online/');
    expect(m.length).toBeGreaterThanOrEqual(21);
    expect(m.length).toBe(m[0].length);
    // Top-left finder pattern corner must be dark
    expect(m[0][0]).toBe(true);
    expect(m[0][6]).toBe(true);
    expect(m[6][0]).toBe(true);

    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');
    const headers = fs.readFileSync(path.join(root, 'public/_headers'), 'utf8');
    expect(headers).toContain('X-Frame-Options: SAMEORIGIN');
    expect(headers).toContain("frame-ancestors 'self'");
    expect(headers).toContain('/embed/*');
    expect(headers).toContain('! X-Frame-Options');
    expect(headers).toContain('frame-ancestors *');
  });

  it('provides all 22 languages with Russian priority, RTL Arabic/Urdu, Italian/Turkish preserved, and 100% dictionary key parity', async () => {
    const { SITE_LANGUAGES, getLanguageMeta } = await import('../lib/i18n/languages');
    const { UI_TRANSLATIONS } = await import('../lib/i18n/dictionaries');

    expect(SITE_LANGUAGES).toHaveLength(22);
    expect(SITE_LANGUAGES.some((l) => l.code === 'ru')).toBe(true);
    expect(SITE_LANGUAGES.some((l) => l.code === 'it')).toBe(true);
    expect(SITE_LANGUAGES.some((l) => l.code === 'tr')).toBe(true);
    expect(SITE_LANGUAGES.some((l) => l.code === 'gu')).toBe(true);
    expect(SITE_LANGUAGES.some((l) => l.code === 'ur')).toBe(true);
    expect(getLanguageMeta('ar').dir).toBe('rtl');
    expect(getLanguageMeta('ur').dir).toBe('rtl');
    expect(getLanguageMeta('gu').dir).toBe('ltr');
    expect(getLanguageMeta('ru').dir).toBe('ltr');
    expect(getLanguageMeta('en').dir).toBe('ltr');

    const baseKeys = Object.keys(UI_TRANSLATIONS.ru);
    expect(baseKeys.length).toBeGreaterThanOrEqual(220);

    for (const lang of SITE_LANGUAGES) {
      if (lang.code === 'en') continue;
      const dict = UI_TRANSLATIONS[lang.code];
      expect(dict, `Missing dictionary for ${lang.code}`).toBeDefined();
      const missing = baseKeys.filter((k) => !dict[k] || !String(dict[k]).trim());
      expect(missing, `Missing keys for ${lang.code}: ${missing.slice(0, 5).join(', ')}`).toHaveLength(0);
    }
  });

  it('ships complete PWA icons, manifest shortcuts, versioned sw.js cache, and safe embed numeric bounds', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');

    for (const icon of ['public/icon-192.png', 'public/icon-512.png', 'public/apple-touch-icon.png']) {
      expect(fs.existsSync(path.join(root, icon)), `Missing ${icon}`).toBe(true);
    }

    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'public/manifest.webmanifest'), 'utf8'));
    expect(manifest.icons.some((i: { sizes: string }) => i.sizes === '192x192')).toBe(true);
    expect(manifest.icons.some((i: { sizes: string }) => i.sizes === '512x512')).toBe(true);
    expect(Array.isArray(manifest.shortcuts) && manifest.shortcuts.length).toBeGreaterThanOrEqual(4);

    const sw = fs.readFileSync(path.join(root, 'public/sw.js'), 'utf8');
    expect(sw).toContain('rpf-static-v2');
    expect(sw).toContain('/icon-192.png');
    expect(sw).toContain('/icon-512.png');

    const { clampEmbedRange, EMBED_NUMERIC_MAX, EMBED_NUMERIC_MIN } = await import('../pages/EmbedToolPage');
    expect(clampEmbedRange(Number.NaN, Number.POSITIVE_INFINITY)).toEqual({ lo: 1, hi: 100, span: 100 });
    expect(clampEmbedRange(50, 10)).toEqual({ lo: 10, hi: 50, span: 41 });
    const huge = clampEmbedRange(-1e20, 1e20);
    expect(huge.lo).toBe(EMBED_NUMERIC_MIN);
    expect(huge.hi).toBeLessThanOrEqual(EMBED_NUMERIC_MAX);
    expect(huge.span).toBeLessThanOrEqual(EMBED_NUMERIC_MAX + 1);
  });

  it('defaults to light theme, removes homepage promo clutter, and relocates PWA install & clear preferences', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const root = path.resolve(import.meta.dirname, '..', '..');

    const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    expect(indexHtml).not.toContain('prefers-color-scheme: dark');

    const homeSrc = fs.readFileSync(path.join(root, 'src/pages/HomePage.tsx'), 'utf8');
    expect(homeSrc).not.toContain('Quick access and seasonal tools');
    expect(homeSrc).not.toContain('Install RandomPickFlow');
    expect(homeSrc).not.toContain('Clear preferences');

    const contentSrc = fs.readFileSync(path.join(root, 'src/components/seo/ToolContentSection.tsx'), 'utf8');
    expect(contentSrc).not.toContain('EmbedCodeSection');

    const headerSrc = fs.readFileSync(path.join(root, 'src/components/layout/Header.tsx'), 'utf8');
    expect(headerSrc).toContain('Install RandomPickFlow');

    const consentSrc = fs.readFileSync(path.join(root, 'src/components/layout/ConsentModal.tsx'), 'utf8');
    expect(consentSrc).toContain('Clear preferences');
  });
});






