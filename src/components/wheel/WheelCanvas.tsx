import { useEffect, useMemo, useRef, useState } from 'react';
import { WheelCustomization, WheelEntry } from '../../types';
import {
  computeSegmentArcs,
  computeTargetWheelRotation,
  getArcAtPointer,
} from '../../lib/random/engine';
import { soundEngine } from '../../lib/sound/audio';
import { normalizeHex, resolveSegmentTextStyle } from '../../lib/a11y/contrast';

interface WheelCanvasProps {
  entries: WheelEntry[];
  weighted: boolean;
  customization: WheelCustomization;
  isSpinning: boolean;
  spinRequest: {
    id: number;
    winnerId: string;
    onComplete: () => void;
  } | null;
  onSpinTrigger: () => void;
  size?: number;
  maxHeight?: number;
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

const POINTER_CLEARANCE_PX = 16;

export function WheelCanvas({
  entries,
  weighted,
  customization,
  isSpinning,
  spinRequest,
  onSpinTrigger,
  size = 460,
  maxHeight,
}: WheelCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotationRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);
  const bounceTimerRef = useRef<number | null>(null);
  const lastHandledSpinIdRef = useRef<number>(0);
  const centerImgRef = useRef<HTMLImageElement | null>(null);
  const customizationRef = useRef<WheelCustomization>(customization);
  customizationRef.current = customization;
  const [pointerBounce, setPointerBounce] = useState(false);
  const [renderedSize, setRenderedSize] = useState<number>(size);

  const arcs = useMemo(() => computeSegmentArcs(entries, weighted), [entries, weighted]);

  // Keep wheel canvas crisply responsive to both available width and height (including fullscreen & landscape mobile)
  useEffect(() => {
    const el = wrapperRef.current;
    const computeAvailable = () => {
      const parentWidth = el?.parentElement?.clientWidth ?? size;
      const maxByWidth = Math.floor(parentWidth - 8);
      const maxByHeight =
        typeof maxHeight === 'number' && Number.isFinite(maxHeight)
          ? Math.floor(maxHeight - POINTER_CLEARANCE_PX)
          : size;
      const available = Math.max(160, Math.min(size, maxByWidth, maxByHeight));
      setRenderedSize(available);
    };

    computeAvailable();

    let observer: ResizeObserver | null = null;
    if (el?.parentElement && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(computeAvailable);
      observer.observe(el.parentElement);
    }

    window.addEventListener('resize', computeAvailable);
    document.addEventListener('fullscreenchange', computeAvailable);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', computeAvailable);
      document.removeEventListener('fullscreenchange', computeAvailable);
    };
  }, [size, maxHeight]);

  // Preload custom center image if provided
  useEffect(() => {
    if (!customization.centerLogoImage) {
      centerImgRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      centerImgRef.current = img;
      drawWheel(rotationRef.current);
    };
    img.src = customization.centerLogoImage;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customization.centerLogoImage]);

  const drawWheel = (rotation: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const displaySize = renderedSize;
    if (canvas.width !== displaySize * dpr || canvas.height !== displaySize * dpr) {
      canvas.width = displaySize * dpr;
      canvas.height = displaySize * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, displaySize, displaySize);

    const cx = displaySize / 2;
    const cy = displaySize / 2;
    const padding = 14;
    const radius = displaySize / 2 - padding;

    const activeCustomization = customizationRef.current;

    // Outer subtle backdrop ring
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 5, 0, Math.PI * 2);
    ctx.fillStyle = activeCustomization.wheelBackground;
    ctx.fill();

    if (arcs.length === 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#E2E8F0';
      ctx.fill();
      ctx.fillStyle = '#64748B';
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Add entries to spin', cx, cy - 48);
      ctx.restore();
      return;
    }

    const palette = activeCustomization.palette.length > 0 ? activeCustomization.palette : ['#7C3AED', '#6366F1'];

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);

    const showAllLabels = arcs.length <= 72;
    const labelStep = arcs.length > 160 ? Math.ceil(arcs.length / 72) : arcs.length > 72 ? 2 : 1;

    for (let i = 0; i < arcs.length; i++) {
      const arc = arcs[i];
      const segColor = arc.entry.color || palette[i % palette.length];
      const sweep = arc.endAngle - arc.startAngle;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, arc.startAngle, arc.endAngle);
      ctx.closePath();
      ctx.fillStyle = segColor;
      ctx.fill();

      // Subtle segment divider line
      if (arcs.length > 1 && arcs.length <= 150) {
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = arcs.length > 40 ? 0.75 : 1.5;
        ctx.stroke();
      }

      // Draw text label if sweep is large enough
      const shouldDrawLabel = showAllLabels || i % labelStep === 0;
      if (shouldDrawLabel && sweep > 0.045) {
        ctx.save();
        ctx.rotate(arc.midAngle);
        const textStyle = resolveSegmentTextStyle(segColor, activeCustomization.textColor);

        const baseFontSize = activeCustomization.fontSize || 15;
        const sizeScale = Math.min(1, displaySize / 420);
        const dynamicScale =
          (arcs.length > 48 ? 0.65 : arcs.length > 24 ? 0.8 : arcs.length > 14 ? 0.9 : 1) * sizeScale;
        const fontSize = Math.max(9.5, Math.round(baseFontSize * dynamicScale));
        ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';

        const maxTextWidth = radius * 0.62;
        let label = arc.entry.label;
        if (weighted && arc.entry.weight !== 1 && arcs.length <= 24) {
          label = `${label} (${arc.entry.weight}×)`;
        }

        if (ctx.measureText(label).width > maxTextWidth) {
          while (label.length > 2 && ctx.measureText(label + '…').width > maxTextWidth) {
            label = label.slice(0, -1);
          }
          label += '…';
        }

        ctx.fillStyle = textStyle.fillColor;
        ctx.fillText(label, radius - 14, 0);
        ctx.restore();
      }
    }

    // Rim / Border styles
    if (activeCustomization.borderStyle !== 'none') {
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.strokeStyle = activeCustomization.borderColor;
      ctx.lineWidth = activeCustomization.borderStyle === 'bold' ? 6 : 2.5;
      ctx.stroke();

      if (activeCustomization.borderStyle === 'double') {
        ctx.beginPath();
        ctx.arc(0, 0, radius - 6, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    ctx.restore();

    // Center hub visual backing (button sits cleanly over center)
    const hubRadius = Math.max(20, Math.round(radius * 0.17));
    ctx.beginPath();
    ctx.arc(cx, cy, hubRadius + 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.fill();

    if (centerImgRef.current) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, hubRadius, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(
        centerImgRef.current,
        cx - hubRadius,
        cy - hubRadius,
        hubRadius * 2,
        hubRadius * 2
      );
      ctx.restore();
    }

    ctx.restore();
  };

  // Re-draw on any customization, entry, or responsive size change
  useEffect(() => {
    drawWheel(rotationRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arcs, customization, weighted, renderedSize]);

  // Execute physics-based spin animation when spinRequest arrives
  useEffect(() => {
    if (!spinRequest || spinRequest.id === lastHandledSpinIdRef.current) return;
    lastHandledSpinIdRef.current = spinRequest.id;

    let cancelled = false;
    let completed = false;
    const currentRequest = spinRequest;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const startRotation = rotationRef.current;
    const targetRotation = computeTargetWheelRotation({
      arcs,
      winnerId: currentRequest.winnerId,
      currentRotation: startRotation,
      minFullTurns: prefersReduced ? 1 : 5,
      maxFullTurns: prefersReduced ? 1 : 8,
    });

    const durationMs = prefersReduced
      ? 320
      : Math.max(1500, Math.min(12000, (customization.spinDuration || 4.5) * 1000));
    const startTime = performance.now();
    let prevArcId = getArcAtPointer(arcs, startRotation)?.entry.id;

    const step = (now: number) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = easeOutQuart(progress);
      const currentRot = startRotation + (targetRotation - startRotation) * eased;
      rotationRef.current = currentRot;

      drawWheel(currentRot);

      const currentArc = getArcAtPointer(arcs, currentRot);
      if (currentArc && currentArc.entry.id !== prevArcId) {
        prevArcId = currentArc.entry.id;
        if (customization.soundEnabled && !prefersReduced) {
          soundEngine.playTick(1 - progress);
        }
        if (!prefersReduced) {
          setPointerBounce(true);
          if (bounceTimerRef.current) window.clearTimeout(bounceTimerRef.current);
          bounceTimerRef.current = window.setTimeout(() => {
            if (!cancelled) setPointerBounce(false);
          }, 55);
        }
      }

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        animFrameRef.current = null;
        rotationRef.current = targetRotation;
        drawWheel(targetRotation);
        if (!cancelled && !completed) {
          completed = true;
          currentRequest.onComplete();
        }
      }
    };

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = requestAnimationFrame(step);

    return () => {
      cancelled = true;
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      if (bounceTimerRef.current) {
        window.clearTimeout(bounceTimerRef.current);
        bounceTimerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinRequest]);

  const pointerFill = customization.pointerColor || '#0F172A';
  const hubBtnSize = Math.max(44, Math.min(84, Math.round(renderedSize * 0.19)));
  const pointerScale = renderedSize < 240 ? 0.72 : renderedSize < 320 ? 0.85 : 1;

  return (
    <div
      ref={wrapperRef}
      className="relative inline-flex flex-col items-center justify-center pt-4 select-none max-w-full"
    >
      {/* 12 o'clock Pointer (fully contained inside wrapper bounds so it never clips) */}
      <div
        aria-hidden="true"
        data-wheel-pointer="true"
        className="absolute top-0 left-1/2 z-20 transition-transform duration-75"
        style={{
          transform: `translateX(-50%) scale(${pointerScale}) rotate(${pointerBounce ? '-11deg' : '0deg'})`,
          transformOrigin: '50% 10%',
        }}
      >
        {customization.pointerStyle === 'minimal' ? (
          <svg width="26" height="32" viewBox="0 0 26 32" fill="none">
            <path d="M13 30L3 4H23L13 30Z" fill={pointerFill} stroke="#FFFFFF" strokeWidth="2" />
          </svg>
        ) : customization.pointerStyle === 'arrow' ? (
          <svg width="34" height="38" viewBox="0 0 34 38" fill="none">
            <path
              d="M17 36L5 14H12V2H22V14H29L17 36Z"
              fill={pointerFill}
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg width="36" height="42" viewBox="0 0 36 42" fill="none" className="drop-shadow-md">
            <path
              d="M18 40L4 12C4 6.477 8.477 2 14 2H22C27.523 2 32 6.477 32 12L18 40Z"
              fill={pointerFill}
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
            <circle cx="18" cy="13" r="4" fill="#FFFFFF" />
          </svg>
        )}
      </div>

      {/* Canvas & Centered Interactive Hub */}
      <div className="relative inline-flex items-center justify-center max-w-full">
        <canvas
          ref={canvasRef}
          style={{ width: `${renderedSize}px`, height: `${renderedSize}px` }}
          className="max-w-full h-auto block rounded-full"
          role="img"
          aria-label={`Spinning decision wheel with ${arcs.length} entries`}
          data-text-color-mode={customization.textColor === 'auto' ? 'auto' : 'custom'}
          data-text-color={
            customization.textColor === 'auto'
              ? 'auto'
              : (normalizeHex(customization.textColor) ?? customization.textColor)
          }
        />

        {/* Central Interactive Spin Button */}
        <button
          type="button"
          onClick={onSpinTrigger}
          disabled={isSpinning || arcs.length === 0}
          aria-label="Spin the wheel"
          className={`absolute z-10 rounded-full flex items-center justify-center font-bold tracking-wide shadow-lg border-white dark:border-slate-900 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-500/50 cursor-pointer disabled:cursor-not-allowed ${
            renderedSize < 240 ? 'text-[11px] border-2' : 'text-sm border-4'
          } ${
            isSpinning
              ? 'scale-95 bg-slate-800 text-slate-300'
              : 'bg-slate-900 hover:bg-violet-700 active:scale-95 text-white'
          }`}
          style={{
            width: `${hubBtnSize}px`,
            height: `${hubBtnSize}px`,
            ...(customization.centerLogoImage
              ? { background: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(2px)' }
              : {}),
          }}
        >
          <span className="truncate px-1">
            {isSpinning ? '…' : customization.centerLogoText || 'SPIN'}
          </span>
        </button>
      </div>
    </div>
  );
}
