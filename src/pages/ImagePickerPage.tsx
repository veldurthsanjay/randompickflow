import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Play, RotateCcw, Trash2 } from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { ToolContentSection } from '../components/seo/ToolContentSection';
import { getToolBySlug } from '../config/tools';
import { cryptoRandomInt } from '../lib/random/engine';
import { soundEngine } from '../lib/sound/audio';
import { sanitizeLabel } from '../lib/security/sanitize';
import { trackEvent } from '../lib/analytics/tracker';
import { useWheelStore } from '../stores/useWheelStore';

import ramenImg from '../assets/images/picker_sample_ramen_1795187935639.jpg';
import pizzaImg from '../assets/images/picker_sample_pizza_1795187947237.jpg';
import tacosImg from '../assets/images/picker_sample_tacos_1795187938719.jpg';
import sushiImg from '../assets/images/picker_sample_sushi_1795187936147.jpg';

interface ImageOption {
  id: string;
  label: string;
  src: string;
  isObjectUrl?: boolean;
  eliminated?: boolean;
}

export const SAMPLE_IMAGES: ImageOption[] = [
  { id: 'sample-ramen', label: 'Tonkotsu Ramen', src: ramenImg },
  { id: 'sample-pizza', label: 'Wood-Fired Margherita', src: pizzaImg },
  { id: 'sample-tacos', label: 'Street Tacos', src: tacosImg },
  { id: 'sample-sushi', label: 'Chef Sushi Platter', src: sushiImg },
];

export function ImagePickerPage() {
  const tool = getToolBySlug('random-image-picker')!;
  const soundEnabled = useWheelStore((s) => s.customization.soundEnabled);

  const [images, setImages] = useState<ImageOption[]>(SAMPLE_IMAGES);
  const [picking, setPicking] = useState(false);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [winner, setWinner] = useState<ImageOption | null>(null);
  const [winnerPoolSize, setWinnerPoolSize] = useState<number>(0);
  const [removeAfterPick, setRemoveAfterPick] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const uploadSeqRef = useRef(0);
  const pickTimerRef = useRef<number | null>(null);
  const objectUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    soundEngine.setMuted(!soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      if (pickTimerRef.current !== null) {
        window.clearTimeout(pickTimerRef.current);
      }
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const activeImages = images.filter((img) => !img.eliminated);

  const handleUpload = (files: FileList | null) => {
    if (!files || picking) return;
    setUploadError(null);
    const added: ImageOption[] = [];
    const skipped: string[] = [];
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) {
        skipped.push(`${file.name} (unsupported file type)`);
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        skipped.push(`${file.name} (exceeds 10 MB limit)`);
        return;
      }
      const url = URL.createObjectURL(file);
      objectUrlsRef.current.add(url);
      const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      added.push({
        id: `img_${Date.now()}_${++uploadSeqRef.current}`,
        label: sanitizeLabel(baseName) || 'Uploaded Image',
        src: url,
        isObjectUrl: true,
      });
    });
    if (added.length > 0) {
      setImages((prev) => [...prev, ...added]);
    }
    if (skipped.length > 0) {
      setUploadError(
        `Skipped ${skipped.length} file${skipped.length === 1 ? '' : 's'}: ${skipped.slice(0, 3).join(', ')}. Please upload PNG, JPG, GIF, or WebP images under 10 MB.`
      );
    }
  };

  const handleDeleteImage = (img: ImageOption) => {
    if (picking) return;
    if (img.isObjectUrl && objectUrlsRef.current.has(img.src)) {
      URL.revokeObjectURL(img.src);
      objectUrlsRef.current.delete(img.src);
    }
    setImages((prev) => prev.filter((item) => item.id !== img.id));
    if (winner?.id === img.id) setWinner(null);
    if (highlightId === img.id) setHighlightId(null);
  };

  const triggerPick = () => {
    if (picking || activeImages.length === 0) return;
    if (soundEnabled) soundEngine.unlock();
    const poolSnapshot = [...activeImages];
    const chosen = poolSnapshot[cryptoRandomInt(poolSnapshot.length)];
    const shouldAutoRemove = removeAfterPick;
    setPicking(true);
    setWinner(null);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const finalizePick = () => {
      pickTimerRef.current = null;
      setHighlightId(chosen.id);
      setWinner(chosen);
      setWinnerPoolSize(poolSnapshot.length);
      setPicking(false);
      if (soundEnabled) soundEngine.playWin();
      if (!prefersReduced) {
        void import('canvas-confetti').then((mod) =>
          mod.default({ particleCount: 55, spread: 60, origin: { y: 0.55 } })
        );
      }
      if (shouldAutoRemove) {
        setImages((prev) =>
          prev.map((img) => (img.id === chosen.id ? { ...img, eliminated: true } : img))
        );
      }
      trackEvent('tool_used', { tool: 'random-image-picker' });
    };

    if (prefersReduced || poolSnapshot.length === 1) {
      finalizePick();
      return;
    }

    let step = 0;
    const totalSteps = 18;
    const runStep = () => {
      const idx = step % poolSnapshot.length;
      setHighlightId(poolSnapshot[idx].id);
      if (soundEnabled) soundEngine.playTick(1 - step / totalSteps);
      step++;
      if (step < totalSteps) {
        pickTimerRef.current = window.setTimeout(runStep, 60 + step * 12);
      } else {
        finalizePick();
      }
    };
    runStep();
  };

  const restoreAll = () => {
    if (picking) return;
    setImages((prev) => prev.map((i) => ({ ...i, eliminated: false })));
  };

  const restoreStarterGallery = () => {
    if (picking) return;
    objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrlsRef.current.clear();
    setUploadError(null);
    setImages(SAMPLE_IMAGES);
    setWinner(null);
    setHighlightId(null);
  };

  const eliminatedCount = images.length - activeImages.length;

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
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Random Image Picker
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Image picker wheel and visual photo selector with custom uploads, labels, and spotlight reveal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label
              className={`inline-flex items-center gap-1.5 px-3.5 h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 ${
                picking ? 'opacity-50 pointer-events-none' : 'cursor-pointer'
              }`}
            >
              <ImagePlus className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              <span>Add Images</span>
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={picking}
                onChange={(e) => {
                  handleUpload(e.target.files);
                  e.target.value = '';
                }}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              onClick={triggerPick}
              disabled={picking || activeImages.length === 0}
              className="inline-flex items-center gap-1.5 px-5 h-10 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{picking ? 'Selecting Image…' : 'Pick Random Image'}</span>
            </button>
          </div>
        </div>

        {uploadError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs text-rose-800 dark:text-rose-200"
          >
            {uploadError}
          </div>
        )}

        {/* Winner Spotlight Banner */}
        {winner && (
          <div className="rounded-2xl border border-violet-300 dark:border-violet-800 bg-white dark:bg-slate-900 p-5 flex flex-col sm:flex-row items-center gap-6">
            <div className="w-44 h-44 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
              <img
                src={winner.src}
                alt={winner.label}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-2 text-center sm:text-left">
              <div className="text-xs font-semibold text-violet-700 dark:text-violet-400">
                Selected Winner
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {winner.label}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Chosen with equal probability from {winnerPoolSize} active {winnerPoolSize === 1 ? 'image' : 'images'}.
              </p>
              <div className="pt-2 flex flex-wrap justify-center sm:justify-start gap-2">
                <button
                  type="button"
                  onClick={triggerPick}
                  disabled={picking || activeImages.length === 0}
                  className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                >
                  Pick Again
                </button>
                {!removeAfterPick && (
                  <button
                    type="button"
                    disabled={picking}
                    onClick={() => {
                      setImages((prev) =>
                        prev.map((img) => (img.id === winner.id ? { ...img, eliminated: true } : img))
                      );
                      setWinner(null);
                    }}
                    className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    Eliminate Selected
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-3 tabular-nums">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {activeImages.length} active {activeImages.length === 1 ? 'image' : 'images'}
            </span>
            {eliminatedCount > 0 && (
              <button
                type="button"
                disabled={picking}
                onClick={restoreAll}
                className="inline-flex items-center gap-1 text-violet-700 dark:text-violet-400 font-medium hover:underline disabled:opacity-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore {eliminatedCount} eliminated</span>
              </button>
            )}
          </div>

          <label className={`inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 ${picking ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'}`}>
            <input
              type="checkbox"
              disabled={picking}
              checked={removeAfterPick}
              onChange={(e) => setRemoveAfterPick(e.target.checked)}
              className="accent-violet-600"
            />
            <span>Remove image automatically after pick</span>
          </label>
        </div>

        {/* Empty State or Image Grid */}
        {images.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/60 p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Your image pool is empty
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Add photos from your device or restore the starter food gallery.
            </p>
            <button
              type="button"
              onClick={restoreStarterGallery}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore Starter Gallery</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((img) => {
              const isHighlighted = highlightId === img.id;
              return (
                <div
                  key={img.id}
                  className={`rounded-xl border overflow-hidden bg-white dark:bg-slate-900 transition-all ${
                    img.eliminated
                      ? 'opacity-40 border-slate-200 dark:border-slate-800'
                      : isHighlighted
                      ? 'border-violet-600 ring-2 ring-violet-500/40 scale-[1.01]'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="aspect-square bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <img
                      src={img.src}
                      alt={img.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-2.5 flex items-center gap-2">
                    <input
                      type="text"
                      disabled={picking}
                      value={img.label}
                      onChange={(e) =>
                        setImages((prev) =>
                          prev.map((item) =>
                            item.id === img.id ? { ...item, label: sanitizeLabel(e.target.value) } : item
                          )
                        )
                      }
                      aria-label="Edit image title"
                      className="flex-1 min-w-0 text-xs font-medium bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none focus:bg-slate-50 dark:focus:bg-slate-800 rounded px-1 py-0.5 disabled:opacity-60"
                    />
                    <button
                      type="button"
                      disabled={picking}
                      onClick={() => handleDeleteImage(img)}
                      aria-label={`Remove ${img.label}`}
                      className="p-1 text-slate-400 hover:text-rose-600 disabled:opacity-40 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ToolContentSection tool={tool} />
    </>
  );
}
