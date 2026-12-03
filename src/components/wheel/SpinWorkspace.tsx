import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Check,
  Download,
  History,
  Maximize2,
  Minimize2,
  Palette,
  Save,
  Share2,
  SlidersHorizontal,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useWheelStore } from '../../stores/useWheelStore';
import { useAppStore } from '../../stores/useAppStore';
import { WheelCanvas } from './WheelCanvas';
import { EntriesPanel } from '../entries/EntriesPanel';
import { WinnerModal } from '../winner/WinnerModal';

const AlternativeReveal = lazy(() =>
  import('./AlternativeReveal').then((m) => ({ default: m.AlternativeReveal }))
);
const SmartImportModal = lazy(() =>
  import('../entries/SmartImportModal').then((m) => ({ default: m.SmartImportModal }))
);
const CustomizationDrawer = lazy(() =>
  import('../customization/CustomizationDrawer').then((m) => ({ default: m.CustomizationDrawer }))
);
import { createDrawCommitment, pickWinners } from '../../lib/random/engine';
import { soundEngine } from '../../lib/sound/audio';
import { buildShareableWheelUrl } from '../../lib/security/sanitize';
import { copyToClipboard, exportJsonFile } from '../../lib/export/exporter';
import { bucketEntryCount, trackEvent } from '../../lib/analytics/tracker';
import { getRevealActionMeta, REVEAL_STYLE_LIST } from '../../lib/reveal/actions';
import { useDialogFocusTrap } from '../../hooks/useDialogFocusTrap';
import { RevealStyle, SavedWheel, WinnerRecord } from '../../types';

interface SpinWorkspaceProps {
  toolSlug?: string;
  heading?: string;
  subheading?: string;
  defaultRevealStyle?: RevealStyle;
}

export function SpinWorkspace({
  toolSlug = 'spin-the-wheel',
  heading,
  subheading,
  defaultRevealStyle,
}: SpinWorkspaceProps) {
  const location = useLocation();
  const {
    hydrated,
    preserveHydratedRevealStyle,
    clearPreserveHydratedRevealStyle,
    wheelTitle,
    entries,
    eliminatedEntries,
    history,
    customization,
    weightedMode,
    autoRemoveWinner,
    winnerCount,
    withReplacement,
    customPresets,
    addEntry,
    updateEntry,
    removeEntry,
    moveEntry,
    replaceFromText,
    importEntries,
    shuffleEntries,
    sortEntries,
    deduplicateEntries,
    eliminateEntries,
    restoreEliminated,
    recordWinner,
    clearHistory,
    setCustomization,
    applyTheme,
    toggleSound,
    setWeightedMode,
    setAutoRemoveWinner,
    setWinnerCount,
    setWithReplacement,
    saveCurrentWheel,
    saveCustomPreset,
    applyCustomPreset,
    deleteCustomPreset,
  } = useWheelStore();

  const { presentationMode, setPresentationMode, consentModalOpen } = useAppStore();

  const [rightTab, setRightTab] = useState<'entries' | 'history' | 'options'>('entries');
  const [showAdvancedRules, setShowAdvancedRules] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinRequest, setSpinRequest] = useState<{
    id: number;
    winnerId: string;
    onComplete: () => void;
  } | null>(null);
  const [activeWinnerRecord, setActiveWinnerRecord] = useState<WinnerRecord | null>(null);

  const [importOpen, setImportOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [saveName, setSaveName] = useState(wheelTitle);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [shareConfirmed, setShareConfirmed] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 1024,
    height: 768,
  });

  const spinCounterRef = useRef(0);
  const activeSpinIdRef = useRef<number | null>(null);
  const presentationStageRef = useRef<HTMLDivElement | null>(null);
  const saveDialogRef = useRef<HTMLFormElement | null>(null);
  const shareDialogRef = useRef<HTMLDivElement | null>(null);
  const statusTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useDialogFocusTrap(saveDialogRef, saveDialogOpen, () => setSaveDialogOpen(false));
  useDialogFocusTrap(shareDialogRef, shareDialogOpen, () => setShareDialogOpen(false));

  // Track exact available Presentation Mode stage width & height across window resize, orientation change, and browser fullscreen
  useEffect(() => {
    if (!presentationMode) return;
    const el = presentationStageRef.current;

    const measure = () => {
      const w = el?.clientWidth || window.innerWidth;
      const h = el?.clientHeight || Math.max(200, window.innerHeight - 56);
      setStageSize({ width: w, height: h });
    };

    measure();
    const rafId = window.requestAnimationFrame(measure);

    let observer: ResizeObserver | null = null;
    if (el && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure);
      observer.observe(el);
    }

    window.addEventListener('resize', measure);
    document.addEventListener('fullscreenchange', measure);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', measure);
      document.removeEventListener('fullscreenchange', measure);
    };
  }, [presentationMode]);

  // Sync default reveal style when navigating to a tool route or after hydration (never triggers a spin)
  useEffect(() => {
    if (!defaultRevealStyle || isSpinning) return;
    const preserveFromState = Boolean(
      (location.state as { preserveRevealStyle?: boolean } | null)?.preserveRevealStyle
    );
    if (preserveFromState) return;
    if (preserveHydratedRevealStyle) {
      clearPreserveHydratedRevealStyle();
      return;
    }
    if (customization.revealStyle !== defaultRevealStyle) {
      activeSpinIdRef.current = null;
      setSpinRequest(null);
      setCustomization({ revealStyle: defaultRevealStyle });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultRevealStyle, toolSlug, location.key, hydrated]);

  // Clear any in-flight spin ID and local timers if the workspace unmounts
  useEffect(() => {
    return () => {
      activeSpinIdRef.current = null;
      if (statusTimerRef.current !== null) window.clearTimeout(statusTimerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const activeEntries = entries.filter((e) => e.enabled && e.label.trim().length > 0);
  const actionMeta = getRevealActionMeta(customization.revealStyle, winnerCount, isSpinning);

  const handleRevealStyleChange = (nextStyle: RevealStyle) => {
    if (isSpinning) return;
    // Always ensure stale completed spinRequest is cleared so switching reveal styles NEVER re-executes a draw
    activeSpinIdRef.current = null;
    setSpinRequest(null);
    setCustomization({ revealStyle: nextStyle });
  };

  const triggerSpin = useCallback(() => {
    if (isSpinning || activeSpinIdRef.current !== null || activeEntries.length === 0) return;

    const chosen = pickWinners(activeEntries, {
      count: winnerCount,
      weighted: weightedMode,
      withReplacement,
    });
    if (chosen.length === 0) return;

    const spinId = ++spinCounterRef.current;
    activeSpinIdRef.current = spinId;
    setIsSpinning(true);
    setActiveWinnerRecord(null);
    if (customization.soundEnabled) {
      soundEngine.unlock();
    }

    trackEvent('wheel_spin', {
      tool: toolSlug,
      reveal_style: customization.revealStyle,
      entry_count: activeEntries.length,
      entry_count_bucket: bucketEntryCount(activeEntries.length),
      weighted: weightedMode,
    });
    trackEvent('tool_used', {
      tool: toolSlug,
      reveal_style: customization.revealStyle,
      entry_count: activeEntries.length,
    });
    if (toolSlug === 'random-name-picker') {
      trackEvent('name_pick', {
        tool: 'random-name-picker',
        reveal_style: customization.revealStyle,
        entry_count: activeEntries.length,
      });
    }

    const primaryWinner = chosen[0];
    const poolSnapshot = activeEntries.map((e) => e.label);
    const totalParticipantsSnapshot = activeEntries.length;
    const weightedSnapshot = weightedMode;
    const autoRemoveSnapshot = autoRemoveWinner;
    const revealStyleSnapshot = customization.revealStyle;
    const soundEnabledSnapshot = customization.soundEnabled;
    const ts = Date.now();

    let handled = false;

    setSpinRequest({
      id: spinId,
      winnerId: primaryWinner.id,
      onComplete: () => {
        // Strict single-execution guard: prevents duplicate winner callbacks or stale reveals
        if (handled || activeSpinIdRef.current !== spinId) return;
        handled = true;
        activeSpinIdRef.current = null;
        setIsSpinning(false);
        setSpinRequest(null);

        if (soundEnabledSnapshot) {
          soundEngine.playWin();
        }
        void createDrawCommitment({
          timestamp: ts,
          entries: poolSnapshot,
          winners: chosen.map((w) => w.label),
          weighted: weightedSnapshot,
        }).then((commitmentHash) => {
          const record: WinnerRecord = {
            id: `win_${ts}_${spinId}`,
            winners: chosen,
            timestamp: ts,
            totalParticipants: totalParticipantsSnapshot,
            weighted: weightedSnapshot,
            revealStyle: revealStyleSnapshot,
            commitmentHash,
          };
          recordWinner(record);
          setActiveWinnerRecord(record);
          if (autoRemoveSnapshot) {
            eliminateEntries(chosen.map((w) => w.id));
          }
          trackEvent('selection_completed', {
            tool: toolSlug,
            reveal_style: revealStyleSnapshot,
            weighted: weightedSnapshot,
          });
        });
      },
    });
  }, [
    isSpinning,
    activeEntries,
    winnerCount,
    weightedMode,
    withReplacement,
    toolSlug,
    customization.revealStyle,
    customization.soundEnabled,
    recordWinner,
    autoRemoveWinner,
    eliminateEntries,
  ]);

  // Keyboard shortcuts: Escape closes presentation mode; Space/Ctrl+Enter triggers draw safely
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && presentationMode) {
        setPresentationMode(false);
        return;
      }

      if (e.repeat) return;

      const target = e.target as HTMLElement | null;
      const isInteractiveTarget = Boolean(
        target &&
          (target.isContentEditable ||
            target.closest(
              'input, textarea, select, button, a, summary, [role="button"], [role="tab"], [role="menuitem"], [role="option"], [role="switch"], [role="checkbox"], [role="radio"], [contenteditable]'
            ))
      );

      const hasOpenDialog =
        importOpen ||
        customizeOpen ||
        saveDialogOpen ||
        shareDialogOpen ||
        consentModalOpen ||
        Boolean(activeWinnerRecord) ||
        Boolean(document.querySelector('[role="dialog"][aria-modal="true"]'));

      if (!isInteractiveTarget && !isSpinning && !hasOpenDialog) {
        if (e.code === 'Space' || (e.key === 'Enter' && (e.metaKey || e.ctrlKey))) {
          e.preventDefault();
          triggerSpin();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    triggerSpin,
    isSpinning,
    presentationMode,
    setPresentationMode,
    importOpen,
    customizeOpen,
    saveDialogOpen,
    shareDialogOpen,
    consentModalOpen,
    activeWinnerRecord,
  ]);

  const handleSaveWheel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!saveName.trim()) return;
    await saveCurrentWheel(saveName.trim());
    setSaveStatus('Saved to My Saved Wheels.');
    if (statusTimerRef.current !== null) window.clearTimeout(statusTimerRef.current);
    statusTimerRef.current = window.setTimeout(() => {
      setSaveStatus(null);
      setSaveDialogOpen(false);
    }, 1100);
  };

  const shareResult = useMemo(() => {
    if (!shareConfirmed) return null;
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://randompickflow.online';
    return buildShareableWheelUrl(origin, {
      v: 2,
      title: wheelTitle,
      themeId: customization.themeId,
      weighted: weightedMode,
      autoRemoveWinner,
      winnerCount,
      withReplacement,
      revealStyle: customization.revealStyle,
      entries: entries.map((e) => ({
        l: e.label,
        w: e.weight !== 1 ? e.weight : undefined,
        c: e.color,
        e: e.enabled === false ? false : undefined,
      })),
    });
  }, [
    shareConfirmed,
    wheelTitle,
    customization.themeId,
    customization.revealStyle,
    weightedMode,
    autoRemoveWinner,
    winnerCount,
    withReplacement,
    entries,
  ]);

  const handleCopyShareLink = async () => {
    if (!shareResult || !shareResult.ok) return;
    const ok = await copyToClipboard(shareResult.url);
    if (ok) {
      setShareCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setShareCopied(false), 2200);
    }
  };

  const handleExportCurrentWheelJson = () => {
    const now = Date.now();
    const wheelExport: SavedWheel = {
      id: `wheel_${now}`,
      name: wheelTitle || 'Shared Wheel',
      entries,
      customization,
      weightedMode,
      autoRemoveWinner,
      winnerCount,
      withReplacement,
      createdAt: now,
      updatedAt: now,
    };
    const slug = (wheelTitle || 'randompickflow-wheel').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    exportJsonFile(wheelExport, `${slug}.json`);
    trackEvent('result_exported', { tool: toolSlug, export_format: 'json' });
  };

  const compactPresentation = presentationMode && stageSize.height > 0 && stageSize.height < 560;
  const presentationVerticalReserve = weightedMode
    ? compactPresentation
      ? 112
      : 132
    : compactPresentation
    ? 68
    : 92;
  const presentationWheelMaxHeight = presentationMode
    ? Math.max(176, Math.min(540, stageSize.height - presentationVerticalReserve))
    : undefined;
  const presentationWheelSize = presentationMode
    ? Math.max(176, Math.min(520, stageSize.width - 24, presentationWheelMaxHeight ?? 520))
    : 440;

  return (
    <section
      className={
        presentationMode
          ? 'fixed inset-0 z-50 h-[100dvh] w-full bg-[#F8FAFC] dark:bg-[#0F172A] flex flex-col overflow-hidden'
          : 'mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7'
      }
    >
      {/* Dedicated Non-Overlapping Presentation Mode Header Bar */}
      {presentationMode && (
        <div className="shrink-0 w-full flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 py-2 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs">
          <div className="min-w-0 flex items-center gap-2">
            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
              {heading || wheelTitle}
            </span>
          </div>
          <div className="shrink-0 flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={customization.soundEnabled ? 'Mute sound' : 'Enable sound'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {customization.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setPresentationMode(false)}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 h-9 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              <Minimize2 className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">Exit</span>
              <span className="hidden sm:inline">Exit Presentation</span>
              <span className="hidden md:inline">(Esc)</span>
            </button>
          </div>
        </div>
      )}

      {/* Compact Workspace Header Bar (keeps tool immediately above the fold) */}
      {!presentationMode && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 truncate">
              {heading || wheelTitle}
            </h1>
            {subheading && (
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{subheading}</p>
            )}
          </div>

          {/* Primary Workspace Action Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={customization.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              {customization.soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              )}
              <span>{customization.soundEnabled ? 'Sound On' : 'Muted'}</span>
            </button>

            <button
              type="button"
              disabled={isSpinning}
              onClick={() => setCustomizeOpen(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Palette className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
              <span>Customize</span>
            </button>

            <button
              type="button"
              disabled={isSpinning}
              onClick={() => {
                setSaveName(wheelTitle);
                setSaveDialogOpen(true);
              }}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>

            <button
              type="button"
              disabled={isSpinning}
              onClick={() => {
                setShareConfirmed(false);
                setShareCopied(false);
                setShareDialogOpen(true);
              }}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>

            <button
              type="button"
              onClick={() => setPresentationMode(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Present</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Split Layout: Desktop side-by-side, Mobile wheel first; Presentation Mode centered stage */}
      <div
        ref={presentationMode ? presentationStageRef : undefined}
        className={
          presentationMode
            ? 'flex-1 min-h-0 w-full overflow-y-auto overscroll-contain flex flex-col items-center px-3 py-2 sm:p-5'
            : 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'
        }
      >
        {/* Left / Primary Focal Anchor: Interactive Wheel or Reveal Stage */}
        <div
          className={
            presentationMode
              ? 'my-auto w-full max-w-3xl flex flex-col items-center justify-center'
              : 'lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 sm:p-7 flex flex-col items-center justify-center overflow-hidden'
          }
        >
          {/* Single Authoritative Reveal Style Selector */}
          {!presentationMode && (
            <div
              role="radiogroup"
              aria-label="Reveal style"
              className="w-full flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-3"
            >
              {REVEAL_STYLE_LIST.map((mode) => {
                const selected = customization.revealStyle === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={isSpinning}
                    onClick={() => handleRevealStyleChange(mode.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed ${
                      selected
                        ? 'border-violet-600 bg-violet-600 text-white shadow-xs'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                    <span>{mode.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          )}

          {weightedMode && (
            <div
              className={`text-xs font-medium text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/70 rounded-lg px-3 py-1 text-center ${
                compactPresentation ? 'mb-1.5 text-[11px]' : 'mb-3 py-1.5'
              }`}
            >
              Weighted mode is on: entries with higher weights have a greater chance of being picked.
            </div>
          )}

          {customization.revealStyle === 'wheel' ? (
            <WheelCanvas
              entries={entries}
              weighted={weightedMode}
              customization={customization}
              isSpinning={isSpinning}
              spinRequest={spinRequest}
              onSpinTrigger={triggerSpin}
              size={presentationWheelSize}
              maxHeight={presentationWheelMaxHeight}
            />
          ) : (
            <Suspense
              fallback={
                <div
                  className={`w-full max-w-[490px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 animate-pulse ${
                    compactPresentation ? 'min-h-[210px]' : 'min-h-[370px]'
                  }`}
                />
              }
            >
              <AlternativeReveal
                style={customization.revealStyle}
                entries={entries}
                isSpinning={isSpinning}
                soundEnabled={customization.soundEnabled}
                spinRequest={spinRequest}
                onSpinTrigger={triggerSpin}
                compact={compactPresentation}
              />
            </Suspense>
          )}

          {/* Single Prominent Primary Action Button (dynamically labeled per reveal mode) */}
          <div
            className={`flex flex-wrap items-center justify-center gap-3 ${
              compactPresentation ? 'mt-2.5' : 'mt-5'
            }`}
          >
            <button
              type="button"
              onClick={triggerSpin}
              disabled={isSpinning || activeEntries.length === 0}
              className={`rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap ${
                compactPresentation ? 'px-5 py-2' : 'px-6 py-2.5'
              }`}
            >
              {actionMeta.buttonLabel}
            </button>

            {!presentationMode && (
              <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
                Press <kbd className="font-mono px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px]">Space</kbd> to {actionMeta.shortcutVerb}
              </span>
            )}
          </div>
        </div>

        {/* Right Side Panel: Entries, History & Draw Options */}
        {!presentationMode && (
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 sm:p-5 flex flex-col min-h-[540px] min-w-0">
            {/* Panel Tabs */}
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/90 mb-4">
              <button
                type="button"
                onClick={() => setRightTab('entries')}
                className={`flex-1 py-1.5 px-1.5 sm:px-2.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  rightTab === 'entries'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Entries ({activeEntries.length})
              </button>
              <button
                type="button"
                onClick={() => setRightTab('history')}
                className={`flex-1 inline-flex items-center justify-center gap-1 sm:gap-1.5 py-1.5 px-1.5 sm:px-2.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  rightTab === 'history'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <History className="w-3.5 h-3.5 shrink-0 hidden sm:inline" />
                <span>History ({history.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setRightTab('options')}
                className={`flex-1 inline-flex items-center justify-center gap-1 sm:gap-1.5 py-1.5 px-1.5 sm:px-2.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  rightTab === 'options'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0 hidden sm:inline" />
                <span>Draw Rules</span>
              </button>
            </div>

            {rightTab === 'entries' && (
              <EntriesPanel
                entries={entries}
                eliminatedEntries={eliminatedEntries}
                weightedMode={weightedMode}
                disabled={isSpinning}
                onAddEntry={addEntry}
                onUpdateEntry={updateEntry}
                onRemoveEntry={removeEntry}
                onMoveEntry={moveEntry}
                onReplaceFromText={replaceFromText}
                onShuffle={shuffleEntries}
                onSort={sortEntries}
                onDeduplicate={deduplicateEntries}
                onRestoreEliminated={restoreEliminated}
                onOpenSmartImport={() => setImportOpen(true)}
                onToggleWeighted={setWeightedMode}
              />
            )}

            {rightTab === 'history' && (
              <div className="flex-1 flex flex-col">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Recent selections
                  </span>
                  {history.length > 0 && (
                    <button
                      type="button"
                      disabled={isSpinning}
                      onClick={clearHistory}
                      className="inline-flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400 hover:underline disabled:opacity-45 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>

                {history.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center text-center p-8 text-sm text-slate-500 dark:text-slate-400">
                    Spin the wheel to record your winner history here.
                  </div>
                ) : (
                  <ol className="mt-3 space-y-2 max-h-[420px] overflow-y-auto">
                    {history.map((rec, i) => (
                      <li
                        key={rec.id}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span data-no-translate="true" className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {rec.winners.map((w) => w.label).join(', ')}
                          </span>
                          <span className="font-mono text-[11px] tabular-nums text-slate-400 shrink-0">
                            #{history.length - i}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                          <span>{new Date(rec.timestamp).toLocaleTimeString()}</span>
                          <span aria-hidden="true">·</span>
                          <span>Pool {rec.totalParticipants}</span>
                          {rec.weighted && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-600 dark:text-amber-400">Weighted</span>
                            </>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            )}

            {rightTab === 'options' && (
              <div className="space-y-4 text-sm">
                {isSpinning && (
                  <div
                    role="status"
                    className="px-3 py-1.5 rounded-md bg-violet-50 dark:bg-violet-950/40 text-xs text-violet-700 dark:text-violet-300"
                  >
                    Draw rules and reveal styles are locked during an active spin.
                  </div>
                )}

                {/* Basic Controls */}
                <div className="space-y-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Basic Draw Controls
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="winner-count-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Winners per spin
                    </label>
                    <input
                      id="winner-count-input"
                      type="number"
                      disabled={isSpinning}
                      min={1}
                      max={Math.max(1, activeEntries.length)}
                      value={winnerCount}
                      onChange={(e) => setWinnerCount(Number(e.target.value))}
                      className="w-28 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 disabled:opacity-55"
                    />
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Pick a single winner or draw multiple winners at once.
                    </p>
                  </div>

                  <label className={`flex items-start gap-2.5 ${isSpinning ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'}`}>
                    <input
                      type="checkbox"
                      disabled={isSpinning}
                      checked={autoRemoveWinner}
                      onChange={(e) => setAutoRemoveWinner(e.target.checked)}
                      className="mt-1 accent-violet-600"
                    />
                    <span>
                      <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100">
                        Automatically remove winner after draw
                      </span>
                      <span className="block text-xs text-slate-500 dark:text-slate-400">
                        Eliminated entries move to the recovery drawer and can be restored anytime.
                      </span>
                    </span>
                  </label>
                </div>

                {/* Advanced Controls */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <button
                    type="button"
                    onClick={() => setShowAdvancedRules((v) => !v)}
                    aria-expanded={showAdvancedRules}
                    className="w-full flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-violet-700 dark:hover:text-violet-400 cursor-pointer"
                  >
                    <span>Advanced Draw Options</span>
                    <span className="text-[11px] font-normal text-slate-400">
                      {showAdvancedRules ? 'Hide' : 'Show'}
                    </span>
                  </button>

                  {showAdvancedRules && (
                    <div className="space-y-3 pt-1">
                      <label className={`flex items-start gap-2.5 ${isSpinning ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'}`}>
                        <input
                          type="checkbox"
                          disabled={isSpinning}
                          checked={withReplacement}
                          onChange={(e) => setWithReplacement(e.target.checked)}
                          className="mt-1 accent-violet-600"
                        />
                        <span>
                          <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100">
                            Allow the same entry to win more than once
                          </span>
                          <span className="block text-xs text-slate-500 dark:text-slate-400">
                            Leave unchecked to make sure every winner in a multi-winner draw is unique.
                          </span>
                        </span>
                      </label>

                      <label className={`flex items-start gap-2.5 ${isSpinning ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'}`}>
                        <input
                          type="checkbox"
                          disabled={isSpinning}
                          checked={weightedMode}
                          onChange={(e) => setWeightedMode(e.target.checked)}
                          className="mt-1 accent-violet-600"
                        />
                        <span>
                          <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100">
                            Enable weighted entry probabilities
                          </span>
                          <span className="block text-xs text-slate-500 dark:text-slate-400">
                            Assign custom numeric multipliers per entry. Weighted mode is always clearly disclosed.
                          </span>
                        </span>
                      </label>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals & Drawers */}
      {importOpen && !isSpinning && (
        <Suspense fallback={null}>
          <SmartImportModal
            open={importOpen && !isSpinning}
            onClose={() => setImportOpen(false)}
            onConfirmImport={(items, mode) => importEntries(items, mode)}
          />
        </Suspense>
      )}

      {customizeOpen && !isSpinning && (
        <Suspense fallback={null}>
          <CustomizationDrawer
            open={customizeOpen && !isSpinning}
            onClose={() => setCustomizeOpen(false)}
            customization={customization}
            customPresets={customPresets}
            onChange={(patch) => {
              if (patch.revealStyle !== undefined) {
                handleRevealStyleChange(patch.revealStyle);
                const rest = { ...patch };
                delete rest.revealStyle;
                if (Object.keys(rest).length > 0) setCustomization(rest);
              } else {
                setCustomization(patch);
              }
            }}
            onApplyTheme={applyTheme}
            onSavePreset={saveCustomPreset}
            onApplyPreset={applyCustomPreset}
            onDeletePreset={deleteCustomPreset}
          />
        </Suspense>
      )}

      <WinnerModal
        record={activeWinnerRecord}
        heading={customization.winnerMessage || 'Selected Winner'}
        retryLabel={actionMeta.retryLabel}
        confettiEnabled={customization.confettiEnabled}
        canRemoveWinners={!autoRemoveWinner && activeEntries.length > 0}
        onClose={() => setActiveWinnerRecord(null)}
        onRemoveWinners={eliminateEntries}
        onSpinAgain={triggerSpin}
      />

      {/* Save Wheel Local Modal */}
      {saveDialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="save-wheel-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSaveDialogOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-4"
        >
          <form
            ref={saveDialogRef}
            tabIndex={-1}
            onSubmit={(e) => void handleSaveWheel(e)}
            className="w-full max-w-md max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden outline-none"
          >
            <div className="shrink-0 flex items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
              <h2 id="save-wheel-title" className="text-base font-bold text-slate-900 dark:text-slate-50">
                Save Wheel
              </h2>
              <button
                type="button"
                aria-label="Close save dialog"
                onClick={() => setSaveDialogOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4 space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Saves your entries, weights, and draw settings so you can reuse this wheel anytime.
              </p>
              <input
                type="text"
                required
                autoFocus
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                placeholder="e.g., Friday Giveaway Wheel"
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-slate-100"
              />
              {saveStatus && (
                <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{saveStatus}</p>
              )}
            </div>
            <div className="shrink-0 flex justify-end gap-2 px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
              <button
                type="button"
                onClick={() => setSaveDialogOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold cursor-pointer"
              >
                Save Wheel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Privacy-Confirmed Share Link Modal */}
      {shareDialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-wheel-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShareDialogOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-4"
        >
          <div
            ref={shareDialogRef}
            tabIndex={-1}
            className="w-full max-w-md max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden outline-none"
          >
            <div className="shrink-0 flex items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
              <h2 id="share-wheel-title" className="text-base font-bold text-slate-900 dark:text-slate-50">
                Share Wheel Link
              </h2>
              <button
                type="button"
                aria-label="Close share dialog"
                onClick={() => setShareDialogOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4 space-y-4">
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Shareable links encode your configuration client-side in the URL fragment (<code className="font-mono text-[11px]">#wheel=</code>) and are never sent to our servers or search indexes.
              </p>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3 space-y-1.5 text-xs">
                <div className="font-semibold text-slate-800 dark:text-slate-200">What will be included in this link:</div>
                <ul className="space-y-1 text-slate-600 dark:text-slate-400 list-disc pl-4">
                  <li>Title: <strong className="text-slate-800 dark:text-slate-200">{wheelTitle}</strong></li>
                  <li>Entries: <strong className="text-slate-800 dark:text-slate-200">{entries.length}</strong> items ({weightedMode ? 'weighted' : 'equal'} odds)</li>
                  <li>Theme &amp; Reveal Style: <strong className="text-slate-800 dark:text-slate-200">{customization.themeId} / {customization.revealStyle}</strong></li>
                  {entries.length > 0 && (
                    <li className="truncate">
                      Preview: {entries.slice(0, 4).map((e) => e.label).join(', ')}{entries.length > 4 ? ` (+${entries.length - 4} more)` : ''}
                    </li>
                  )}
                </ul>
              </div>

              <label className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={shareConfirmed}
                  onChange={(e) => setShareConfirmed(e.target.checked)}
                  className="mt-0.5 shrink-0 accent-violet-600"
                />
                <span>
                  I confirm these entries do not contain private personal data I wish to keep confidential.
                </span>
              </label>

              {shareConfirmed && shareResult && (
                shareResult.ok ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      readOnly
                      aria-label="Shareable wheel URL"
                      value={shareResult.url}
                      className="w-full h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-xs font-mono text-slate-700 dark:text-slate-300"
                    />
                    <button
                      type="button"
                      onClick={() => void handleCopyShareLink()}
                      className="w-full inline-flex items-center justify-center gap-1.5 h-9 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      {shareCopied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                      <span>{shareCopied ? 'Link Copied to Clipboard' : 'Copy Shareable Link'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div
                      role="alert"
                      className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs text-amber-800 dark:text-amber-200"
                    >
                      {shareResult.error}
                    </div>
                    <button
                      type="button"
                      onClick={handleExportCurrentWheelJson}
                      className="w-full inline-flex items-center justify-center gap-1.5 h-9 rounded-lg bg-slate-900 dark:bg-violet-600 hover:opacity-90 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export Full Wheel as JSON ({entries.length} entries)</span>
                    </button>
                  </div>
                )
              )}
            </div>

            <div className="shrink-0 flex justify-end gap-2 px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
              <button
                type="button"
                onClick={() => setShareDialogOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
