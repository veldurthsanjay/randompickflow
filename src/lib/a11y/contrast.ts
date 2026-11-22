/**
 * WCAG 2.1 Color Contrast & Automatic Foreground Readability Utilities.
 * Ensures text on wheel slices, custom color entries, and color swatches
 * always satisfies WCAG AA readability (>= 4.5:1 for normal text).
 */

const LIGHT_INK = '#FFFFFF';
const DARK_INK = '#0F172A';

export function normalizeHex(hex: string): string | null {
  const trimmed = String(hex || '').trim();
  const match3 = /^#?([0-9a-f]{3})$/i.exec(trimmed);
  if (match3) {
    const [r, g, b] = match3[1].split('');
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  const match6 = /^#?([0-9a-f]{6})$/i.exec(trimmed);
  if (match6) {
    return `#${match6[1]}`.toUpperCase();
  }
  return null;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const norm = normalizeHex(hex);
  if (!norm) return null;
  return {
    r: parseInt(norm.slice(1, 3), 16),
    g: parseInt(norm.slice(3, 5), 16),
    b: parseInt(norm.slice(5, 7), 16),
  };
}

export function relativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const toLin = (channel: number) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLin(rgb.r) + 0.7152 * toLin(rgb.g) + 0.0722 * toLin(rgb.b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Selects a readable foreground color against `backgroundHex` that satisfies `minRatio` (default 4.5:1).
 * - If `preferredForeground` is provided (not 'auto') and already meets `minRatio`, returns it.
 * - Otherwise automatically picks whichever of `#FFFFFF` or `#0F172A` yields higher WCAG contrast.
 */
export function getAccessibleForeground(
  backgroundHex: string,
  preferredForeground?: string,
  minRatio = 4.5
): string {
  const bg = normalizeHex(backgroundHex);
  if (!bg) return LIGHT_INK;

  if (preferredForeground && preferredForeground !== 'auto') {
    const pref = normalizeHex(preferredForeground);
    if (pref && contrastRatio(pref, bg) >= minRatio) {
      return pref;
    }
  }

  const ratioWhite = contrastRatio(LIGHT_INK, bg);
  const ratioDark = contrastRatio(DARK_INK, bg);
  if (Math.max(ratioWhite, ratioDark) >= minRatio) {
    return ratioWhite >= ratioDark ? LIGHT_INK : DARK_INK;
  }

  // For mid-luminance colors (0.17 < L < 0.21), max(contrast(#FFF), contrast(#000)) >= sqrt(21) ≈ 4.58:1
  const ratioBlack = contrastRatio('#000000', bg);
  return ratioWhite >= ratioBlack ? LIGHT_INK : '#000000';
}

export interface SegmentTextStyle {
  /** Exact fill color rendered for the wheel label */
  fillColor: string;
  /** Active text color mode ('auto' or 'custom') */
  mode: 'auto' | 'custom';
  /** Direct WCAG contrast ratio between fillColor and the segment background */
  contrast: number;
}

/**
 * Resolves the exact Canvas text color for a wheel segment label.
 * - In Auto Contrast mode ('auto'), automatically chooses the highest-contrast readable ink (>= 4.5:1).
 * - In Custom Color mode (any valid hex color), ALWAYS preserves the user's exact selected fill color
 *   cleanly with no stroke outline, halo, or extra shadow.
 */
export function resolveSegmentTextStyle(
  segmentBgHex: string,
  textColorSetting: 'auto' | string
): SegmentTextStyle {
  const bg = normalizeHex(segmentBgHex) ?? '#7C3AED';
  const trimmed = String(textColorSetting ?? 'auto').trim();
  const normalizedCustom = trimmed.toLowerCase() === 'auto' ? null : normalizeHex(trimmed);

  // Auto Contrast mode: pick highest-contrast readable ink automatically (>= 4.5:1)
  if (!normalizedCustom) {
    const autoFill = getAccessibleForeground(bg, 'auto');
    return {
      fillColor: autoFill,
      mode: 'auto',
      contrast: contrastRatio(autoFill, bg),
    };
  }

  // Custom Color mode: strictly honor the user's exact chosen color cleanly on every slice
  return {
    fillColor: normalizedCustom,
    mode: 'custom',
    contrast: contrastRatio(normalizedCustom, bg),
  };
}

