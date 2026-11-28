import { useState, useRef, useEffect, useCallback } from 'react';
import { SeoHead } from '../../components/seo/SeoHead';
import { SeasonalToolContentSection } from '../../components/seasonal/SeasonalToolContentSection';
import { getSeasonalToolByPath } from '../../config/seasonal';
import { trackEvent } from '../../lib/analytics/tracker';
import { soundEngine } from '../../lib/sound/audio';
import { copyToClipboard } from '../../lib/export/exporter';
import {
  Download,
  Share2,
  Image as ImageIcon,
  Sparkles,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Check,
  Type,
  LayoutTemplate,
} from 'lucide-react';

interface FrameTheme {
  id: string;
  name: string;
  borderColor: string;
  accentColor: string;
  badgeText: string;
}

const FRAMES: FrameTheme[] = [
  {
    id: 'gold-sparkler',
    name: 'Golden Sparkler 2027',
    borderColor: '#F59E0B',
    accentColor: '#FDE047',
    badgeText: '✨ HAPPY NEW YEAR 2027 ✨',
  },
  {
    id: 'midnight-fireworks',
    name: 'Midnight Fireworks',
    borderColor: '#38BDF8',
    accentColor: '#67E8F9',
    badgeText: '🎆 WELCOME 2027 🎆',
  },
  {
    id: 'champagne-glow',
    name: 'Champagne Celebration',
    borderColor: '#E879F9',
    accentColor: '#F472B6',
    badgeText: '🥂 CHEERS TO 2027 🥂',
  },
  {
    id: 'emerald-luxury',
    name: 'Emerald Prosperity',
    borderColor: '#10B981',
    accentColor: '#34D399',
    badgeText: '🌿 NEW BEGINNINGS 2027 🌿',
  },
];

type AspectRatio = '9:16' | '1:1' | '16:9';

export function NewYearPhotoMakerPage() {
  const tool = getSeasonalToolByPath('/new-year-photo-maker')!;
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [selectedFrameId, setSelectedFrameId] = useState('gold-sparkler');
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [caption, setCaption] = useState('Happy New Year 2027!');
  const [authorName, setAuthorName] = useState('Alex');
  const [copiedLink, setCopiedLink] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const photoImgRef = useRef<HTMLImageElement | null>(null);

  const currentFrame =
    FRAMES.find((f) => f.id === selectedFrameId) || FRAMES[0];

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) {
      alert('Please upload an image under 12MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setPhotoUrl(dataUrl);
      setZoom(1);
      setPanX(0);
      setPanY(0);
      const img = new Image();
      img.onload = () => {
        photoImgRef.current = img;
        renderCanvas();
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 1080;
    let height = 1920; // 9:16 Status default
    if (aspectRatio === '1:1') {
      width = 1080;
      height = 1080;
    } else if (aspectRatio === '16:9') {
      width = 1920;
      height = 1080;
    }

    canvas.width = width;
    canvas.height = height;

    // Background fill (Deep rich navy / black)
    ctx.fillStyle = '#090D16';
    ctx.fillRect(0, 0, width, height);

    // Inner photo area dimensions
    const borderPadding = 48;
    const headerHeight = 160;
    const footerHeight = 160;
    const photoAreaX = borderPadding + 16;
    const photoAreaY = borderPadding + headerHeight;
    const photoAreaW = width - (borderPadding + 16) * 2;
    const photoAreaH = height - photoAreaY - (borderPadding + footerHeight);

    // Draw uploaded photo or placeholder inside photo area
    if (photoImgRef.current) {
      const img = photoImgRef.current;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(photoAreaX, photoAreaY, photoAreaW, photoAreaH, 24);
      ctx.clip();

      // Calculate aspect fit
      const imgAspect = img.width / img.height;
      let drawW = photoAreaW * zoom;
      let drawH = drawW / imgAspect;
      if (drawH < photoAreaH * zoom) {
        drawH = photoAreaH * zoom;
        drawW = drawH * imgAspect;
      }

      const drawX = photoAreaX + (photoAreaW - drawW) / 2 + panX;
      const drawY = photoAreaY + (photoAreaH - drawH) / 2 + panY;

      ctx.drawImage(img, drawX, drawY, drawW, drawH);
      ctx.restore();

      drawFrameDecorations();
    } else {
      // Placeholder photo area
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.roundRect(photoAreaX, photoAreaY, photoAreaW, photoAreaH, 24);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.font = '36px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('📷 Upload a photo to preview in 2027 frame', width / 2, height / 2);

      drawFrameDecorations();
    }

    function drawFrameDecorations() {
      if (!ctx) return;
      // Decorative border frame
      ctx.lineWidth = 14;
      ctx.strokeStyle = currentFrame.borderColor;
      ctx.strokeRect(borderPadding, borderPadding, width - borderPadding * 2, height - borderPadding * 2);

      // Inner thin gold/neon border
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.strokeRect(borderPadding + 14, borderPadding + 14, width - (borderPadding + 14) * 2, height - (borderPadding + 14) * 2);

      // Top Header Badge
      ctx.fillStyle = currentFrame.accentColor;
      ctx.font = 'bold 36px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(currentFrame.badgeText, width / 2, borderPadding + 75);

      // 2027 Year Header Callout
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'black 54px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('WELCOME 2027', width / 2, borderPadding + 135);

      // Photo frame boundary line
      ctx.lineWidth = 4;
      ctx.strokeStyle = currentFrame.borderColor;
      ctx.beginPath();
      ctx.roundRect(photoAreaX, photoAreaY, photoAreaW, photoAreaH, 24);
      ctx.stroke();

      // Bottom Caption & Personalization Text
      const textCenterY = height - borderPadding - 90;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 38px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(caption || 'Happy New Year 2027!', width / 2, textCenterY);

      if (authorName) {
        ctx.fillStyle = currentFrame.accentColor;
        ctx.font = 'italic 28px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(`— ${authorName} —`, width / 2, textCenterY + 45);
      }
    }
  }, [photoUrl, aspectRatio, selectedFrameId, zoom, panX, panY, caption, authorName, currentFrame]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  const handleDownload = (format: 'png' | 'jpeg') => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const mime = format === 'png' ? 'image/png' : 'image/jpeg';
    const dataUrl = canvas.toDataURL(mime, 0.95);
    const link = document.createElement('a');
    link.href = dataUrl;
    const safeName =
      (authorName.trim() || 'greeting')
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/gi, '-')
        .replace(/^-|-$/g, '') || 'photo';
    link.download = `happy-new-year-2027-${safeName}.${format}`;
    link.click();
    soundEngine.unlock();
    soundEngine.playSuccess();

    trackEvent('greeting_card_downloaded', {
      export_format: format,
      tool_type: 'new_year_photo_maker',
    });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Happy New Year 2027 Photo Frame',
          text: `${caption} — created on RandomPickFlow`,
          url: window.location.href,
        });
        soundEngine.unlock();
        soundEngine.playSuccess();
        trackEvent('greeting_shared', { share_method: 'web_share' });
        return;
      } catch (e: unknown) {
        if ((e as Error)?.name === 'AbortError') {
          return;
        }
        // Fallback
      }
    }

    copyToClipboard(window.location.href).then((ok) => {
      if (ok) {
        setCopiedLink(true);
        soundEngine.unlock();
        soundEngine.playSuccess();
        setTimeout(() => setCopiedLink(false), 2000);
      }
    });
  };

  const handleResetPhoto = () => {
    setPhotoUrl(null);
    photoImgRef.current = null;
    setAspectRatio('9:16');
    setSelectedFrameId('gold-sparkler');
    setZoom(1);
    setPanX(0);
    setPanY(0);
    setCaption('Happy New Year 2027!');
    setAuthorName('Alex');
    soundEngine.unlock();
    soundEngine.playSuccess();
  };

  return (
    <>
      <SeoHead
        title={tool.seoTitle}
        description={tool.seoDescription}
        faqs={tool.faqs}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Seasonal Tools', path: '/seasonal-tools' },
          { name: 'Happy New Year 2027', path: '/happy-new-year-2027' },
          { name: 'New Year Photo Maker 2027', path: tool.path },
        ]}
      />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Minimal Standard Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {tool.name}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Add your photo into festive Happy New Year 2027 frames with custom captions and instant exports.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetPhoto}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors self-start sm:self-auto cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <LayoutTemplate className="w-4 h-4 text-amber-500" />
                  <span>Photo &amp; Frame Settings</span>
                </h2>
                {photoUrl && (
                  <button
                    type="button"
                    onClick={() => setPhotoUrl(null)}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Remove Photo
                  </button>
                )}
              </div>

              {/* Photo Upload Button */}
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-3 px-4 border-2 border-dashed border-amber-500/40 hover:border-amber-500 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-amber-50/30 dark:bg-amber-950/20 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <ImageIcon className="w-4 h-4 text-amber-600" />
                  <span>{photoUrl ? 'Change Selected Photo' : 'Upload Your Photo'}</span>
                </button>
                <p className="text-[11px] text-slate-400 text-center mt-1">
                  100% private: photo is processed locally on your device and never uploaded.
                </p>
              </div>

              {/* Aspect Ratio Picker */}
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  Format / Aspect Ratio
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: '9:16', label: 'Story / Status (9:16)' },
                    { key: '1:1', label: 'Square Post (1:1)' },
                    { key: '16:9', label: 'Banner (16:9)' },
                  ].map((ratio) => (
                    <button
                      key={ratio.key}
                      type="button"
                      onClick={() => setAspectRatio(ratio.key as AspectRatio)}
                      className={`p-2 rounded-xl text-xs font-semibold border text-center transition-all ${
                        aspectRatio === ratio.key
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 font-bold'
                          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      {ratio.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Frame Theme Picker */}
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                  2027 Frame Style
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {FRAMES.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSelectedFrameId(f.id)}
                      className={`p-2.5 rounded-xl border text-xs font-semibold text-left transition-all ${
                        selectedFrameId === f.id
                          ? 'border-amber-500 ring-2 ring-amber-500/30 font-bold'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/40 shrink-0"
                          style={{ backgroundColor: f.borderColor }}
                        />
                        <span className="truncate">{f.name}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Photo Zoom and Adjust controls (if photo uploaded) */}
              {photoUrl && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300">
                    <span>Photo Scale &amp; Zoom</span>
                    <span className="font-mono">{Math.round(zoom * 100)}%</span>
                  </div>
                  <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                    <ZoomOut className="w-4 h-4 text-slate-400" />
                    <input
                      type="range"
                      min={0.8}
                      max={2.5}
                      step={0.05}
                      value={zoom}
                      onChange={(e) => setZoom(parseFloat(e.target.value))}
                      className="w-full accent-violet-600"
                    />
                    <ZoomIn className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              )}

              {/* Text & Name Customization */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Greeting Caption
                  </label>
                  <input
                    type="text"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Happy New Year 2027!"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-violet-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Your Name (Signature)
                  </label>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Your Name"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-violet-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Canvas Live Preview & Export */}
          <div className="lg:col-span-7 flex flex-col items-center space-y-4">
            <div
              className="w-full max-w-[420px] rounded-2xl overflow-hidden shadow-2xl border-4 border-slate-800 bg-slate-950 transition-all flex items-center justify-center"
              style={{
                aspectRatio:
                  aspectRatio === '9:16'
                    ? '9 / 16'
                    : aspectRatio === '1:1'
                    ? '1 / 1'
                    : '16 / 9',
              }}
            >
              <canvas ref={canvasRef} className="w-full h-auto block select-none" />
            </div>

            {/* Action Bar */}
            <div className="w-full max-w-[420px] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownload('png')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 shadow-sm transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Photo (PNG)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('jpeg')}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  <span>JPEG</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <SeasonalToolContentSection tool={tool} />
    </>
  );
}
