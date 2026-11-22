import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Lock, RotateCw, Unlock } from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { ToolContentSection } from '../components/seo/ToolContentSection';
import { getToolBySlug } from '../config/tools';
import { cryptoRandomInt } from '../lib/random/engine';
import { copyToClipboard } from '../lib/export/exporter';
import { trackEvent } from '../lib/analytics/tracker';
import { contrastRatio, getAccessibleForeground, hexToRgb } from '../lib/a11y/contrast';

interface Swatch {
  id: string;
  hex: string;
  locked: boolean;
}

function hslToHex(h: number, s: number, l: number): string {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const a = sNorm * Math.min(lNorm, 1 - lNorm);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = lNorm - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

function hexToHslString(hex: string): string {
  const { r, g, b } = hexToRgb(hex) ?? { r: 0, g: 0, b: 0 };
  const r1 = r / 255;
  const g1 = g / 255;
  const b1 = b / 255;
  const max = Math.max(r1, g1, b1);
  const min = Math.min(r1, g1, b1);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r1:
        h = (g1 - b1) / d + (g1 < b1 ? 6 : 0);
        break;
      case g1:
        h = (b1 - r1) / d + 2;
        break;
      case b1:
        h = (r1 - g1) / d + 4;
        break;
    }
    h *= 60;
  }
  return `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

function rollHex(tone: 'any' | 'vibrant' | 'pastel' | 'deep'): string {
  const h = cryptoRandomInt(360);
  if (tone === 'vibrant') return hslToHex(h, 70 + cryptoRandomInt(26), 44 + cryptoRandomInt(16));
  if (tone === 'pastel') return hslToHex(h, 45 + cryptoRandomInt(35), 76 + cryptoRandomInt(14));
  if (tone === 'deep') return hslToHex(h, 45 + cryptoRandomInt(40), 16 + cryptoRandomInt(20));
  return hslToHex(h, 20 + cryptoRandomInt(75), 18 + cryptoRandomInt(68));
}

export function ColorPickerPage() {
  const tool = getToolBySlug('random-color-picker')!;
  const [tone, setTone] = useState<'any' | 'vibrant' | 'pastel' | 'deep'>('vibrant');
  const [count, setCount] = useState(5);
  const [swatches, setSwatches] = useState<Swatch[]>([
    { id: 'c1', hex: '#7C3AED', locked: false },
    { id: 'c2', hex: '#2563EB', locked: false },
    { id: 'c3', hex: '#10B981', locked: false },
    { id: 'c4', hex: '#F59E0B', locked: false },
    { id: 'c5', hex: '#EC4899', locked: false },
  ]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const rollPalette = () => {
    setSwatches((prev) => {
      const next: Swatch[] = [];
      for (let i = 0; i < count; i++) {
        const existing = prev[i];
        if (existing?.locked) {
          next.push(existing);
        } else {
          next.push({ id: `c_${i}_${Date.now()}`, hex: rollHex(tone), locked: false });
        }
      }
      return next;
    });
    trackEvent('selection_completed', { tool: 'random-color-picker' });
  };

  const handleCountChange = (n: number) => {
    setCount(n);
    setSwatches((prev) => {
      if (n <= prev.length) return prev.slice(0, n);
      const extra = Array.from({ length: n - prev.length }, (_, i) => ({
        id: `c_add_${Date.now()}_${i}`,
        hex: rollHex(tone),
        locked: false,
      }));
      return [...prev, ...extra];
    });
  };

  const copyValue = async (key: string, text: string) => {
    if (await copyToClipboard(text)) {
      setCopiedId(key);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1500);
    }
  };

  const copyCssVars = () => {
    const css = `:root {\n${swatches.map((s, i) => `  --color-${i + 1}: ${s.hex};`).join('\n')}\n}`;
    void copyValue('css_all', css);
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
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Random Color Picker
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Generate random colors and palettes, lock favorites, check text readability, and copy color codes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as 'any' | 'vibrant' | 'pastel' | 'deep')}
              aria-label="Color tone"
              className="h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-medium"
            >
              <option value="any">Any Tone</option>
              <option value="vibrant">Vibrant</option>
              <option value="pastel">Pastel</option>
              <option value="deep">Deep / Dark</option>
            </select>

            <select
              value={count}
              onChange={(e) => handleCountChange(Number(e.target.value))}
              aria-label="Swatch count"
              className="h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-medium"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Color' : 'Colors'}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={copyCssVars}
              className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {copiedId === 'css_all' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId === 'css_all' ? 'Copied CSS' : 'Copy CSS Vars'}</span>
            </button>

            <button
              type="button"
              onClick={rollPalette}
              className="inline-flex items-center gap-1.5 h-10 px-5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Generate Colors</span>
            </button>
          </div>
        </div>

        {/* Swatch Grid */}
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            count >= 5 ? 'lg:grid-cols-5' : count === 4 ? 'lg:grid-cols-4' : count === 3 ? 'lg:grid-cols-3' : count === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-1 max-w-md mx-auto'
          } gap-4`}
        >
          {swatches.map((sw, idx) => {
            const rgb = hexToRgb(sw.hex) ?? { r: 0, g: 0, b: 0 };
            const rgbStr = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
            const hslStr = hexToHslString(sw.hex);
            const onWhite = contrastRatio(sw.hex, '#FFFFFF');
            const onDark = contrastRatio(sw.hex, '#0F172A');
            const fgOnSwatch = getAccessibleForeground(sw.hex);

            return (
              <div
                key={sw.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col"
              >
                <div
                  className="h-44 p-4 flex flex-col justify-between transition-colors"
                  style={{ backgroundColor: sw.hex, color: fgOnSwatch }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs opacity-80 tabular-nums">0{idx + 1}</span>
                    <button
                      type="button"
                      aria-pressed={sw.locked}
                      onClick={() =>
                        setSwatches((prev) =>
                          prev.map((item) =>
                            item.id === sw.id ? { ...item, locked: !item.locked } : item
                          )
                        )
                      }
                      aria-label={sw.locked ? 'Unlock swatch' : 'Lock swatch'}
                      className="p-1.5 rounded-lg bg-black/15 hover:bg-black/25 cursor-pointer"
                    >
                      {sw.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="font-mono text-xl font-bold tracking-tight">{sw.hex}</div>
                </div>

                <div className="p-4 space-y-2 text-xs">
                  <button
                    type="button"
                    onClick={() => void copyValue(`${sw.id}_hex`, sw.hex)}
                    className="w-full flex items-center justify-between py-1 hover:text-violet-700 dark:hover:text-violet-400 cursor-pointer"
                  >
                    <span className="font-mono text-slate-800 dark:text-slate-200">{sw.hex}</span>
                    <span className="text-[11px] text-slate-400">
                      {copiedId === `${sw.id}_hex` ? 'Copied' : 'HEX'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void copyValue(`${sw.id}_rgb`, rgbStr)}
                    className="w-full flex items-center justify-between py-1 hover:text-violet-700 dark:hover:text-violet-400 cursor-pointer"
                  >
                    <span className="font-mono text-slate-600 dark:text-slate-400 truncate">{rgbStr}</span>
                    <span className="text-[11px] text-slate-400">
                      {copiedId === `${sw.id}_rgb` ? 'Copied' : 'RGB'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void copyValue(`${sw.id}_hsl`, hslStr)}
                    className="w-full flex items-center justify-between py-1 hover:text-violet-700 dark:hover:text-violet-400 cursor-pointer"
                  >
                    <span className="font-mono text-slate-600 dark:text-slate-400 truncate">{hslStr}</span>
                    <span className="text-[11px] text-slate-400">
                      {copiedId === `${sw.id}_hsl` ? 'Copied' : 'HSL'}
                    </span>
                  </button>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    <span>vs White {onWhite.toFixed(1)}:1</span>
                    <span>vs Dark {onDark.toFixed(1)}:1</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <ToolContentSection tool={tool} />
    </>
  );
}
