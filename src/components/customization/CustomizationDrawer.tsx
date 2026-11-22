import { useEffect, useRef, useState } from 'react';
import { Bookmark, Check, Trash2, Upload, X } from 'lucide-react';
import {
  CustomPreset,
  PointerStyle,
  WheelBorderStyle,
  WheelCustomization,
  WheelThemeId,
} from '../../types';
import { PREDEFINED_PALETTES, WHEEL_THEME_LIST } from '../../config/themes';
import { normalizeHex } from '../../lib/a11y/contrast';
import { useDialogFocusTrap } from '../../hooks/useDialogFocusTrap';

const QUICK_TEXT_COLORS: Array<{ label: string; hex: string }> = [
  { label: 'White', hex: '#FFFFFF' },
  { label: 'Black', hex: '#000000' },
  { label: 'Red', hex: '#EF4444' },
  { label: 'Blue', hex: '#2563EB' },
];

interface CustomizationDrawerProps {
  open: boolean;
  onClose: () => void;
  customization: WheelCustomization;
  customPresets: CustomPreset[];
  onChange: (patch: Partial<WheelCustomization>) => void;
  onApplyTheme: (themeId: WheelThemeId) => void;
  onSavePreset: (name: string) => Promise<CustomPreset>;
  onApplyPreset: (preset: CustomPreset) => void;
  onDeletePreset: (id: string) => Promise<void>;
}

export function CustomizationDrawer({
  open,
  onClose,
  customization,
  customPresets,
  onChange,
  onApplyTheme,
  onSavePreset,
  onApplyPreset,
  onDeletePreset,
}: CustomizationDrawerProps) {
  const [presetName, setPresetName] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [lastCustomColor, setLastCustomColor] = useState<string>(() => {
    const norm = customization.textColor !== 'auto' ? normalizeHex(customization.textColor) : null;
    return norm ?? '#FFFFFF';
  });
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const savedTimerRef = useRef<number | null>(null);

  useDialogFocusTrap(drawerRef, open, onClose);

  useEffect(() => {
    if (customization.textColor !== 'auto') {
      const norm = normalizeHex(customization.textColor);
      if (norm) setLastCustomColor(norm);
    }
  }, [customization.textColor]);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current !== null) window.clearTimeout(savedTimerRef.current);
    };
  }, []);

  if (!open) return null;

  const isAutoTextColor = customization.textColor === 'auto';
  const activeCustomColor = isAutoTextColor
    ? lastCustomColor
    : (normalizeHex(customization.textColor) ?? lastCustomColor);

  const selectCustomTextColor = (rawHex: string) => {
    const normalized = normalizeHex(rawHex) ?? '#FFFFFF';
    setLastCustomColor(normalized);
    onChange({ textColor: normalized });
  };

  const handleCenterImageUpload = (file: File | undefined) => {
    if (!file || file.size > 2 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({ centerLogoImage: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSavePreset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!presetName.trim()) return;
    await onSavePreset(presetName.trim());
    setPresetName('');
    setSavedNotice(true);
    if (savedTimerRef.current !== null) window.clearTimeout(savedTimerRef.current);
    savedTimerRef.current = window.setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-wheel-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
    >
      <div
        ref={drawerRef}
        tabIndex={-1}
        className="w-full max-w-md min-w-0 h-[100dvh] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden outline-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="min-w-0">
            <h2 id="customize-wheel-title" className="text-base font-bold text-slate-900 dark:text-slate-50 truncate">
              Customize Appearance
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Changes preview live on the stage.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customization panel"
            className="shrink-0 p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Controls */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-4 sm:px-5 py-5 space-y-6">
          {/* Built-in Themes */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Built-in Themes (10)
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {WHEEL_THEME_LIST.map((theme) => {
                const selected = customization.themeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onApplyTheme(theme.id)}
                    className={`rounded-lg border p-2.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-violet-600 ring-1 ring-violet-600/30 bg-violet-50/70 dark:bg-violet-950/40'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {theme.name}
                      </span>
                      {selected && <Check className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />}
                    </div>
                    <div className="flex items-center gap-1 mt-2">
                      {theme.colors.slice(0, 6).map((hex, i) => (
                        <span
                          key={i}
                          className="w-4 h-2.5 rounded-xs"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Predefined Color Palettes */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Segment Color Palettes
            </h3>
            <div className="space-y-1.5">
              {PREDEFINED_PALETTES.map((pal) => (
                <button
                  key={pal.name}
                  type="button"
                  onClick={() => onChange({ palette: [...pal.colors] })}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-violet-400 transition-colors cursor-pointer min-w-0"
                >
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">{pal.name}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    {pal.colors.map((hex, i) => (
                      <span key={i} className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-xs" style={{ backgroundColor: hex }} />
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Typography & Colors */}
          <section className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Appearance & Geometry
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs text-slate-600 dark:text-slate-400">
                <span>Wheel Background</span>
                <input
                  type="color"
                  value={customization.wheelBackground}
                  onChange={(e) => onChange({ wheelBackground: e.target.value })}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent cursor-pointer"
                />
              </label>

              <label className="block space-y-1 text-xs text-slate-600 dark:text-slate-400">
                <span>Pointer Color</span>
                <input
                  type="color"
                  value={customization.pointerColor}
                  onChange={(e) => onChange({ pointerColor: e.target.value })}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent cursor-pointer"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs text-slate-600 dark:text-slate-400">
                <span>Pointer Style</span>
                <select
                  value={customization.pointerStyle}
                  onChange={(e) => onChange({ pointerStyle: e.target.value as PointerStyle })}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-xs text-slate-900 dark:text-slate-100"
                >
                  <option value="classic">Classic Teardrop</option>
                  <option value="minimal">Minimal Triangle</option>
                  <option value="arrow">Bold Arrow</option>
                </select>
              </label>

              <label className="block space-y-1 text-xs text-slate-600 dark:text-slate-400">
                <span>Wheel Border</span>
                <select
                  value={customization.borderStyle}
                  onChange={(e) => onChange({ borderStyle: e.target.value as WheelBorderStyle })}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-xs text-slate-900 dark:text-slate-100"
                >
                  <option value="subtle">Subtle Ring</option>
                  <option value="bold">Bold Rim</option>
                  <option value="double">Double Rim</option>
                  <option value="none">Borderless</option>
                </select>
              </label>
            </div>

            <label className="block space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex justify-between">
                <span>Label Font Size</span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {customization.fontSize}px
                </span>
              </div>
              <input
                type="range"
                min={11}
                max={22}
                step={1}
                value={customization.fontSize}
                onChange={(e) => onChange({ fontSize: Number(e.target.value) })}
                className="w-full accent-violet-600"
              />
            </label>

            <div className="space-y-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-3">
              <div className="flex items-center justify-between gap-2 min-w-0">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Segment Text Color
                </span>
                <span
                  data-testid="segment-text-color-mode"
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 truncate"
                >
                  {isAutoTextColor ? (
                    <span>Mode: Auto Contrast</span>
                  ) : (
                    <>
                      <span
                        aria-hidden="true"
                        className="w-2.5 h-2.5 rounded-full border border-slate-300 dark:border-slate-600 shrink-0"
                        style={{ backgroundColor: activeCustomColor }}
                      />
                      <span className="font-mono tabular-nums">Custom · {activeCustomColor}</span>
                    </>
                  )}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Segment text color mode">
                <button
                  type="button"
                  aria-pressed={isAutoTextColor}
                  onClick={() => onChange({ textColor: 'auto' })}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                    isAutoTextColor
                      ? 'border-violet-600 bg-violet-50 dark:bg-violet-950 text-violet-700 dark:text-violet-300'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {isAutoTextColor && <Check className="w-3 h-3 shrink-0" />}
                  <span>Auto Contrast</span>
                </button>
                <button
                  type="button"
                  aria-pressed={!isAutoTextColor}
                  onClick={() => selectCustomTextColor(activeCustomColor)}
                  className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                    !isAutoTextColor
                      ? 'border-violet-600 bg-violet-50 dark:bg-violet-950 text-violet-700 dark:text-violet-300'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {!isAutoTextColor && <Check className="w-3 h-3 shrink-0" />}
                  <span>Custom Color</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {QUICK_TEXT_COLORS.map((swatch) => {
                    const active = !isAutoTextColor && activeCustomColor === swatch.hex;
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        aria-label={`Set label color to ${swatch.label}`}
                        aria-pressed={active}
                        title={`${swatch.label} (${swatch.hex})`}
                        onClick={() => selectCustomTextColor(swatch.hex)}
                        className={`w-6 h-6 rounded-md border transition-transform cursor-pointer flex items-center justify-center ${
                          active
                            ? 'ring-2 ring-violet-600 ring-offset-1 dark:ring-offset-slate-900 border-violet-600 scale-105'
                            : 'border-slate-300 dark:border-slate-600 hover:scale-105'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      >
                        {active && (
                          <Check
                            className={`w-3.5 h-3.5 ${
                              swatch.hex === '#FFFFFF' ? 'text-slate-900' : 'text-white'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400 cursor-pointer shrink-0">
                  <span>Picker</span>
                  <input
                    type="color"
                    value={activeCustomColor}
                    onInput={(e) => selectCustomTextColor((e.target as HTMLInputElement).value)}
                    onChange={(e) => selectCustomTextColor(e.target.value)}
                    aria-label="Custom text color"
                    className={`w-8 h-7 rounded border bg-transparent cursor-pointer ${
                      !isAutoTextColor
                        ? 'border-violet-600 ring-1 ring-violet-600/40'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  />
                </label>
              </div>
            </div>

            {/* Center Button / Logo */}
            <div className="space-y-2">
              <label className="block space-y-1 text-xs text-slate-600 dark:text-slate-400">
                <span>Center Hub Label</span>
                <input
                  type="text"
                  maxLength={10}
                  value={customization.centerLogoText}
                  onChange={(e) => onChange({ centerLogoText: e.target.value })}
                  className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-slate-900 dark:text-slate-100"
                />
              </label>

              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Center Logo</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={(e) => handleCenterImageUpload(e.target.files?.[0])}
                    className="sr-only"
                  />
                </label>
                {customization.centerLogoImage && (
                  <button
                    type="button"
                    onClick={() => onChange({ centerLogoImage: undefined })}
                    className="text-xs text-rose-600 hover:underline cursor-pointer"
                  >
                    Remove logo
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Spin Behavior & Audio */}
          <section className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Spin Physics & Celebration
            </h3>

            <label className="block space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex justify-between">
                <span>Spin Duration</span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {customization.spinDuration.toFixed(1)}s
                </span>
              </div>
              <input
                type="range"
                min={1.5}
                max={12}
                step={0.5}
                value={customization.spinDuration}
                onChange={(e) => onChange({ spinDuration: Number(e.target.value) })}
                className="w-full accent-violet-600"
              />
            </label>

            <label className="block space-y-1 text-xs text-slate-600 dark:text-slate-400">
              <span>Winner Announcement Message</span>
              <input
                type="text"
                maxLength={60}
                value={customization.winnerMessage}
                onChange={(e) => onChange({ winnerMessage: e.target.value })}
                className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-slate-900 dark:text-slate-100"
              />
            </label>

            <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={customization.soundEnabled}
                  onChange={(e) => onChange({ soundEnabled: e.target.checked })}
                  className="accent-violet-600"
                />
                <span>Sound effects</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={customization.confettiEnabled}
                  onChange={(e) => onChange({ confettiEnabled: e.target.checked })}
                  className="accent-violet-600"
                />
                <span>Confetti celebration</span>
              </label>
            </div>
          </section>

          {/* Custom Presets */}
          <section className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Saved Style Presets
            </h3>
            <form onSubmit={(e) => void handleSavePreset(e)} className="flex gap-2 min-w-0">
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="Preset name (e.g., Friday Stream)…"
                className="flex-1 min-w-0 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-slate-900 dark:text-slate-100"
              />
              <button
                type="submit"
                className="shrink-0 inline-flex items-center gap-1 px-3 h-9 rounded-lg bg-slate-900 dark:bg-violet-600 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{savedNotice ? 'Saved' : 'Save'}</span>
              </button>
            </form>

            {customPresets.length > 0 && (
              <div className="space-y-1.5">
                {customPresets.map((preset) => (
                  <div
                    key={preset.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800"
                  >
                    <button
                      type="button"
                      onClick={() => onApplyPreset(preset)}
                      className="text-xs font-medium text-slate-800 dark:text-slate-200 hover:text-violet-700 dark:hover:text-violet-400 text-left flex-1 truncate cursor-pointer"
                    >
                      {preset.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDeletePreset(preset.id)}
                      aria-label={`Delete preset ${preset.name}`}
                      className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
