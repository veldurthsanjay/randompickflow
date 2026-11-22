import { RevealStyle, SavedWheel, WheelCustomization, WheelEntry, WheelThemeId } from '../../types';
import { DEFAULT_WHEEL_CUSTOMIZATION, WHEEL_THEMES } from '../../config/themes';

export const MAX_IMPORT_FILE_BYTES = 10 * 1024 * 1024; // 10 MB safety ceiling
export const MAX_ENTRY_LENGTH = 160;
export const MAX_ENTRIES_LIMIT = 5000;
export const MAX_SHARE_URL_LENGTH = 8000;

const VALID_THEME_IDS = new Set<WheelThemeId>(Object.keys(WHEEL_THEMES) as WheelThemeId[]);
const VALID_REVEAL_STYLES = new Set<RevealStyle>([
  'wheel',
  'mystery-box',
  'slot-machine',
  'card-flip',
  'name-shuffle',
  'spotlight',
]);
const VALID_POINTER_STYLES = new Set<WheelCustomization['pointerStyle']>(['classic', 'minimal', 'arrow']);
const VALID_BORDER_STYLES = new Set<WheelCustomization['borderStyle']>(['none', 'subtle', 'bold', 'double']);

/**
 * Strips control characters and unsafe HTML brackets while preserving readable punctuation.
 */
export function sanitizeLabel(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_ENTRY_LENGTH);
}

/**
 * Escapes a single CSV field safely (also neutralizes spreadsheet formula injection).
 */
export function escapeCsvCell(value: string | number): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Validates file size and extension before parsing.
 */
export function validateImportFile(
  file: File,
  allowedExtensions: string[]
): { ok: true } | { ok: false; error: string } {
  if (file.size === 0) {
    return { ok: false, error: 'The selected file is empty.' };
  }
  if (file.size > MAX_IMPORT_FILE_BYTES) {
    return {
      ok: false,
      error: `File exceeds the ${(MAX_IMPORT_FILE_BYTES / (1024 * 1024)).toFixed(0)} MB client-side safety limit.`,
    };
  }
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!allowedExtensions.includes(ext)) {
    return {
      ok: false,
      error: `Unsupported file type ".${ext}". Allowed: ${allowedExtensions.join(', ')}.`,
    };
  }
  return { ok: true };
}

/**
 * Validates actual file magic bytes against the claimed file extension to reject spoofed or corrupted binaries.
 */
export function validateFileMagicBytes(
  bytes: Uint8Array,
  ext: string
): { ok: true } | { ok: false; error: string } {
  const normalized = ext.toLowerCase().replace(/^\./, '');
  if (bytes.length === 0) {
    return { ok: false, error: 'The selected file is empty.' };
  }

  const startsWith = (sig: number[], offset = 0): boolean => {
    if (bytes.length < offset + sig.length) return false;
    for (let i = 0; i < sig.length; i++) {
      if (bytes[offset + i] !== sig[i]) return false;
    }
    return true;
  };

  if (normalized === 'png') {
    if (!startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
      return { ok: false, error: 'File signature does not match a valid PNG image.' };
    }
  } else if (normalized === 'jpg' || normalized === 'jpeg') {
    if (!startsWith([0xff, 0xd8, 0xff])) {
      return { ok: false, error: 'File signature does not match a valid JPEG image.' };
    }
  } else if (normalized === 'webp') {
    // RIFF....WEBP
    if (
      !startsWith([0x52, 0x49, 0x46, 0x46], 0) ||
      !startsWith([0x57, 0x45, 0x42, 0x50], 8)
    ) {
      return { ok: false, error: 'File signature does not match a valid WebP image.' };
    }
  } else if (normalized === 'pdf') {
    // %PDF-
    if (!startsWith([0x25, 0x50, 0x44, 0x46, 0x2d])) {
      return { ok: false, error: 'File signature does not match a valid PDF document.' };
    }
  } else if (normalized === 'xlsx' || normalized === 'docx') {
    // OOXML archives are ZIP containers starting with PK\x03\x04 (or empty/spanned PK\x05\x06 / PK\x07\x08)
    const isZip =
      startsWith([0x50, 0x4b, 0x03, 0x04]) ||
      startsWith([0x50, 0x4b, 0x05, 0x06]) ||
      startsWith([0x50, 0x4b, 0x07, 0x08]);
    if (!isZip) {
      return {
        ok: false,
        error: `File signature does not match a valid .${normalized} archive. Make sure the file is not corrupted or renamed from another format.`,
      };
    }
  } else if (normalized === 'csv' || normalized === 'txt') {
    // Reject obvious binary NUL bytes in plain text / CSV imports
    const sampleLen = Math.min(bytes.length, 4096);
    for (let i = 0; i < sampleLen; i++) {
      if (bytes[i] === 0x00) {
        return {
          ok: false,
          error: `This .${normalized} file contains binary data and cannot be imported as plain text.`,
        };
      }
    }
  }

  return { ok: true };
}

/**
 * Safe compact URL sharing payload (only created when user explicitly confirms sharing).
 * Preserves ALL entries (including disabled state, weights, colors) and draw rules without silent truncation.
 */
export interface SharedWheelPayload {
  v: 1 | 2;
  title?: string;
  entries: Array<{ l: string; w?: number; c?: string; e?: boolean }>;
  themeId?: WheelCustomization['themeId'];
  weighted?: boolean;
  autoRemoveWinner?: boolean;
  winnerCount?: number;
  withReplacement?: boolean;
  revealStyle?: RevealStyle;
}

export function encodeSharedWheel(payload: SharedWheelPayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Builds a complete privacy-preserving shareable URL using a client-only URL fragment (#wheel=...)
 * so participant names are never transmitted in HTTP requests, server logs, or Referer headers.
 * Never silently drops entries; if the encoded URL exceeds safe limits, returns an explicit error.
 */
export function buildShareableWheelUrl(
  origin: string,
  payload: SharedWheelPayload
): { ok: true; url: string; token: string } | { ok: false; error: string; estimatedLength: number } {
  const token = encodeSharedWheel(payload);
  const cleanOrigin = origin.replace(/\/+$/, '');
  const url = `${cleanOrigin}/#wheel=${token}`;
  if (url.length > MAX_SHARE_URL_LENGTH) {
    return {
      ok: false,
      estimatedLength: url.length,
      error: `This wheel (${payload.entries.length} entries) exceeds the safe URL length limit (${MAX_SHARE_URL_LENGTH.toLocaleString()} characters). Export as JSON to share all entries without truncation.`,
    };
  }
  return { ok: true, url, token };
}

/**
 * Extracts a shared wheel token from either the privacy-preserving URL fragment (#wheel=...),
 * a pre-captured legacy query token (window.__RPF_PENDING_SHARE_TOKEN__), or a legacy ?wheel=... query string.
 */
export function extractSharedWheelTokenFromLocation(
  loc: Pick<Location, 'hash' | 'search'>,
  pendingToken?: string | null
): { token: string | null; source: 'fragment' | 'legacy-query' | 'none' } {
  if (pendingToken && pendingToken.trim().length > 0) {
    return { token: pendingToken.trim(), source: 'legacy-query' };
  }

  const rawHash = (loc.hash || '').replace(/^#/, '');
  if (rawHash) {
    const hashParams = new URLSearchParams(rawHash);
    const hashToken = hashParams.get('wheel');
    if (hashToken && hashToken.trim().length > 0) {
      return { token: hashToken.trim(), source: 'fragment' };
    }
  }

  const rawSearch = loc.search || '';
  if (rawSearch) {
    const searchParams = new URLSearchParams(rawSearch);
    const queryToken = searchParams.get('wheel');
    if (queryToken && queryToken.trim().length > 0) {
      return { token: queryToken.trim(), source: 'legacy-query' };
    }
  }

  return { token: null, source: 'none' };
}

export function decodeSharedWheel(token: string): SharedWheelPayload | null {
  try {
    if (!token || typeof token !== 'string') return null;
    const padded = token.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + '='.repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<SharedWheelPayload>;
    if ((parsed?.v !== 1 && parsed?.v !== 2) || !Array.isArray(parsed.entries)) return null;

    const entries = parsed.entries
      .slice(0, MAX_ENTRIES_LIMIT)
      .map((item) => {
        if (!item || typeof item !== 'object') return null;
        const label = sanitizeLabel(String(item.l ?? ''));
        if (!label) return null;
        const weight =
          typeof item.w === 'number' && Number.isFinite(item.w) && item.w > 0
            ? Math.min(1000, item.w)
            : 1;
        const color =
          typeof item.c === 'string' && /^#[0-9a-fA-F]{6}$/.test(item.c) ? item.c : undefined;
        const enabled = item.e === undefined ? true : Boolean(item.e);
        return { l: label, w: weight, c: color, e: enabled };
      })
      .filter((e): e is NonNullable<typeof e> => e !== null);

    const themeId =
      typeof parsed.themeId === 'string' && VALID_THEME_IDS.has(parsed.themeId as WheelThemeId)
        ? (parsed.themeId as WheelThemeId)
        : undefined;
    const revealStyle =
      typeof parsed.revealStyle === 'string' && VALID_REVEAL_STYLES.has(parsed.revealStyle as RevealStyle)
        ? (parsed.revealStyle as RevealStyle)
        : undefined;

    return {
      v: parsed.v,
      title: parsed.title ? sanitizeLabel(String(parsed.title)) : undefined,
      themeId,
      weighted: Boolean(parsed.weighted),
      autoRemoveWinner: Boolean(parsed.autoRemoveWinner),
      winnerCount:
        typeof parsed.winnerCount === 'number' && Number.isFinite(parsed.winnerCount)
          ? Math.max(1, Math.min(50, Math.floor(parsed.winnerCount)))
          : 1,
      withReplacement: Boolean(parsed.withReplacement),
      revealStyle,
      entries,
    };
  } catch {
    return null;
  }
}

function isHexColor(val: unknown): val is string {
  return typeof val === 'string' && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(val);
}

/**
 * Strictly validates an imported SavedWheel JSON object before storing it.
 * Rejects malformed schemas, invalid weights, invalid entry shapes, or non-object payloads.
 */
export function validateSavedWheelJson(
  raw: unknown
): { ok: true; wheel: SavedWheel } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Wheel JSON must be a valid JSON object.' };
  }
  const obj = raw as Record<string, unknown>;

  if (typeof obj.name !== 'string' || sanitizeLabel(obj.name).length === 0) {
    return { ok: false, error: 'Wheel JSON is missing a valid non-empty "name" string.' };
  }

  if (!Array.isArray(obj.entries)) {
    return { ok: false, error: 'Wheel JSON must contain an "entries" array.' };
  }

  if (obj.entries.length > MAX_ENTRIES_LIMIT) {
    return {
      ok: false,
      error: `Wheel JSON exceeds the maximum limit of ${MAX_ENTRIES_LIMIT.toLocaleString()} entries.`,
    };
  }

  const sanitizedEntries: WheelEntry[] = [];
  for (let i = 0; i < obj.entries.length; i++) {
    const item = obj.entries[i];
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      return { ok: false, error: `Entry #${i + 1} is malformed (expected an object).` };
    }
    const rec = item as Record<string, unknown>;
    if (typeof rec.label !== 'string') {
      return { ok: false, error: `Entry #${i + 1} is missing a string "label".` };
    }
    const cleanLabel = sanitizeLabel(rec.label);
    if (!cleanLabel) {
      return { ok: false, error: `Entry #${i + 1} has an empty label.` };
    }
    if (
      rec.weight !== undefined &&
      (typeof rec.weight !== 'number' || !Number.isFinite(rec.weight) || rec.weight <= 0 || rec.weight > 1000)
    ) {
      return { ok: false, error: `Entry #${i + 1} ("${cleanLabel}") has an invalid weight.` };
    }
    if (rec.enabled !== undefined && typeof rec.enabled !== 'boolean') {
      return { ok: false, error: `Entry #${i + 1} ("${cleanLabel}") has a non-boolean "enabled" field.` };
    }
    if (rec.color !== undefined && rec.color !== null && !isHexColor(rec.color)) {
      return { ok: false, error: `Entry #${i + 1} ("${cleanLabel}") has an invalid hex color.` };
    }

    sanitizedEntries.push(
      createEntry(cleanLabel, {
        weight: typeof rec.weight === 'number' ? rec.weight : 1,
        color: typeof rec.color === 'string' ? rec.color : undefined,
        enabled: rec.enabled !== undefined ? rec.enabled : true,
        attribute: typeof rec.attribute === 'string' ? sanitizeLabel(rec.attribute) : undefined,
      })
    );
  }

  if (
    obj.winnerCount !== undefined &&
    (typeof obj.winnerCount !== 'number' || !Number.isInteger(obj.winnerCount) || obj.winnerCount < 1 || obj.winnerCount > 50)
  ) {
    return { ok: false, error: 'Wheel JSON "winnerCount" must be an integer between 1 and 50.' };
  }

  if (obj.weightedMode !== undefined && typeof obj.weightedMode !== 'boolean') {
    return { ok: false, error: 'Wheel JSON "weightedMode" must be a boolean.' };
  }
  if (obj.autoRemoveWinner !== undefined && typeof obj.autoRemoveWinner !== 'boolean') {
    return { ok: false, error: 'Wheel JSON "autoRemoveWinner" must be a boolean.' };
  }
  if (obj.withReplacement !== undefined && typeof obj.withReplacement !== 'boolean') {
    return { ok: false, error: 'Wheel JSON "withReplacement" must be a boolean.' };
  }

  // Validate customization block if present
  const customRaw = obj.customization;
  if (customRaw !== undefined && (typeof customRaw !== 'object' || customRaw === null || Array.isArray(customRaw))) {
    return { ok: false, error: 'Wheel JSON "customization" must be an object.' };
  }
  const c = (customRaw ?? {}) as Record<string, unknown>;
  const safeCustomization: WheelCustomization = {
    ...DEFAULT_WHEEL_CUSTOMIZATION,
    themeId:
      typeof c.themeId === 'string' && VALID_THEME_IDS.has(c.themeId as WheelThemeId)
        ? (c.themeId as WheelThemeId)
        : DEFAULT_WHEEL_CUSTOMIZATION.themeId,
    palette:
      Array.isArray(c.palette) && c.palette.length > 0 && c.palette.every(isHexColor)
        ? c.palette
        : DEFAULT_WHEEL_CUSTOMIZATION.palette,
    textColor:
      c.textColor === 'auto' || isHexColor(c.textColor)
        ? c.textColor
        : DEFAULT_WHEEL_CUSTOMIZATION.textColor,
    fontSize:
      typeof c.fontSize === 'number' && Number.isFinite(c.fontSize) && c.fontSize >= 10 && c.fontSize <= 28
        ? c.fontSize
        : DEFAULT_WHEEL_CUSTOMIZATION.fontSize,
    wheelBackground: isHexColor(c.wheelBackground)
      ? c.wheelBackground
      : DEFAULT_WHEEL_CUSTOMIZATION.wheelBackground,
    borderStyle:
      typeof c.borderStyle === 'string' && VALID_BORDER_STYLES.has(c.borderStyle as WheelCustomization['borderStyle'])
        ? (c.borderStyle as WheelCustomization['borderStyle'])
        : DEFAULT_WHEEL_CUSTOMIZATION.borderStyle,
    borderColor: isHexColor(c.borderColor)
      ? c.borderColor
      : DEFAULT_WHEEL_CUSTOMIZATION.borderColor,
    pointerStyle:
      typeof c.pointerStyle === 'string' && VALID_POINTER_STYLES.has(c.pointerStyle as WheelCustomization['pointerStyle'])
        ? (c.pointerStyle as WheelCustomization['pointerStyle'])
        : DEFAULT_WHEEL_CUSTOMIZATION.pointerStyle,
    pointerColor: isHexColor(c.pointerColor)
      ? c.pointerColor
      : DEFAULT_WHEEL_CUSTOMIZATION.pointerColor,
    spinDuration:
      typeof c.spinDuration === 'number' && Number.isFinite(c.spinDuration) && c.spinDuration >= 1 && c.spinDuration <= 15
        ? c.spinDuration
        : DEFAULT_WHEEL_CUSTOMIZATION.spinDuration,
    soundEnabled:
      typeof c.soundEnabled === 'boolean' ? c.soundEnabled : DEFAULT_WHEEL_CUSTOMIZATION.soundEnabled,
    confettiEnabled:
      typeof c.confettiEnabled === 'boolean'
        ? c.confettiEnabled
        : DEFAULT_WHEEL_CUSTOMIZATION.confettiEnabled,
    winnerMessage:
      typeof c.winnerMessage === 'string'
        ? sanitizeLabel(c.winnerMessage) || DEFAULT_WHEEL_CUSTOMIZATION.winnerMessage
        : DEFAULT_WHEEL_CUSTOMIZATION.winnerMessage,
    centerLogoText:
      typeof c.centerLogoText === 'string'
        ? sanitizeLabel(c.centerLogoText).slice(0, 12)
        : DEFAULT_WHEEL_CUSTOMIZATION.centerLogoText,
    centerLogoImage:
      typeof c.centerLogoImage === 'string' &&
      (c.centerLogoImage.startsWith('data:image/') || c.centerLogoImage.startsWith('https://'))
        ? c.centerLogoImage
        : undefined,
    revealStyle:
      typeof c.revealStyle === 'string' && VALID_REVEAL_STYLES.has(c.revealStyle as RevealStyle)
        ? (c.revealStyle as RevealStyle)
        : DEFAULT_WHEEL_CUSTOMIZATION.revealStyle,
  };

  const now = Date.now();
  return {
    ok: true,
    wheel: {
      id: typeof crypto?.randomUUID === 'function' ? crypto.randomUUID() : `wheel_${now}`,
      name: sanitizeLabel(obj.name),
      description: typeof obj.description === 'string' ? sanitizeLabel(obj.description) : undefined,
      entries: sanitizedEntries,
      customization: safeCustomization,
      weightedMode: Boolean(obj.weightedMode),
      autoRemoveWinner: Boolean(obj.autoRemoveWinner),
      winnerCount: typeof obj.winnerCount === 'number' ? obj.winnerCount : 1,
      withReplacement: Boolean(obj.withReplacement),
      createdAt: now,
      updatedAt: now,
    },
  };
}

export function createEntry(label: string, extra?: Partial<WheelEntry>): WheelEntry {
  const safeLabel = sanitizeLabel(label);
  const id =
    typeof globalThis.crypto?.randomUUID === 'function'
      ? globalThis.crypto.randomUUID()
      : `entry_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  return {
    id,
    label: safeLabel,
    weight: extra?.weight && extra.weight > 0 ? extra.weight : 1,
    color: extra?.color,
    imageUrl: extra?.imageUrl,
    attribute: extra?.attribute,
    enabled: extra?.enabled ?? true,
  };
}
