import { useState, useRef, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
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
  Check,
  ZoomIn,
  ZoomOut,
  Palette,
  Type,
  Gift,
  RotateCcw,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CardTemplate {
  id: string;
  name: string;
  bgGradient: string;
  borderColor: string;
  textColor: string;
  accentColor: string;
  themeStyle: 'traditional' | 'evergreen' | 'midnight' | 'gold' | 'candycane';
}

const TEMPLATES: CardTemplate[] = [
  {
    id: 'traditional',
    name: 'Festive Red & Gold',
    bgGradient: '#881337',
    borderColor: '#F59E0B',
    textColor: '#FFFFFF',
    accentColor: '#FDE047',
    themeStyle: 'traditional',
  },
  {
    id: 'evergreen',
    name: 'Snowy Evergreen',
    bgGradient: '#064E3B',
    borderColor: '#34D399',
    textColor: '#FFFFFF',
    accentColor: '#A7F3D0',
    themeStyle: 'evergreen',
  },
  {
    id: 'midnight',
    name: 'Midnight Sparkle',
    bgGradient: '#0F172A',
    borderColor: '#93C5FD',
    textColor: '#FFFFFF',
    accentColor: '#60A5FA',
    themeStyle: 'midnight',
  },
  {
    id: 'gold',
    name: 'Warm Champagne Gold',
    bgGradient: '#451A03',
    borderColor: '#FBBF24',
    textColor: '#FFFBEB',
    accentColor: '#FDE68A',
    themeStyle: 'gold',
  },
  {
    id: 'candycane',
    name: 'Candy Cane Red',
    bgGradient: '#991B1B',
    borderColor: '#FECDD3',
    textColor: '#FFFFFF',
    accentColor: '#FFE4E6',
    themeStyle: 'candycane',
  },
];

export function ChristmasGreetingCardPage() {
  const tool = getSeasonalToolByPath('/christmas-greeting-card-maker')!;
  const [searchParams] = useSearchParams();

  const initialTo = searchParams.get('to') || 'My Dear Friend';
  const initialFrom = searchParams.get('from') || 'Your Secret Santa';
  const initialMsg =
    searchParams.get('msg') ||
    'Wishing you a magical Christmas filled with warmth, love, and sweet holiday memories that last all year round!';
  const initialTpl = searchParams.get('tpl') || 'traditional';

  const [recipient, setRecipient] = useState(initialTo);
  const [sender, setSender] = useState(initialFrom);
  const [message, setMessage] = useState(initialMsg);
  const [selectedTemplateId, setSelectedTemplateId] = useState(initialTpl);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoZoom, setPhotoZoom] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const photoImgRef = useRef<HTMLImageElement | null>(null);

  const isSharedView = searchParams.has('to') || searchParams.has('msg');

  useEffect(() => {
    if (isSharedView) {
      confetti({
        particleCount: 70,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#DC2626', '#16A34A', '#F59E0B', '#FFFFFF'],
      });
      trackEvent('personalized_greeting_opened', {
        tool_type: 'christmas_card',
      });
    }
  }, [isSharedView]);

  const currentTemplate =
    TEMPLATES.find((t) => t.id === selectedTemplateId) || TEMPLATES[0];

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert('Please choose an image under 10MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setPhotoUrl(dataUrl);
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

    // Set internal resolution for crisp export (1080x1350 vertical card)
    const width = 1080;
    const height = 1350;
    canvas.width = width;
    canvas.height = height;

    // Background
    ctx.fillStyle = currentTemplate.bgGradient;
    ctx.fillRect(0, 0, width, height);

    // Subtle background festive stars / snowflake circles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    for (let i = 0; i < 40; i++) {
      const sx = (i * 123) % width;
      const sy = (i * 237) % height;
      const sr = (i % 5) + 2;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Outer decorative border
    ctx.lineWidth = 12;
    ctx.strokeStyle = currentTemplate.borderColor;
    ctx.strokeRect(40, 40, width - 80, height - 80);

    // Inner thin border
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.strokeRect(55, 55, width - 110, height - 110);

    // Top Header
    ctx.fillStyle = currentTemplate.accentColor;
    ctx.font = 'bold 36px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🎄 MERRY CHRISTMAS 2026 🎄', width / 2, 130);

    // Recipient line
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 52px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`Dearest ${recipient || 'Friend'},`, width / 2, 210);

    const contentStartY = 270;

    // Render uploaded photo if available
    if (photoImgRef.current) {
      const img = photoImgRef.current;
      const frameW = 520;
      const frameH = 400;
      const frameX = (width - frameW) / 2;
      const frameY = contentStartY;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(frameX, frameY, frameW, frameH, 20);
      ctx.clip();

      // Draw scaled image centered
      const aspect = img.width / img.height;
      let drawW = frameW * photoZoom;
      let drawH = drawW / aspect;
      if (drawH < frameH * photoZoom) {
        drawH = frameH * photoZoom;
        drawW = drawH * aspect;
      }
      const drawX = frameX + (frameW - drawW) / 2;
      const drawY = frameY + (frameH - drawH) / 2;
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
      ctx.restore();

      // Photo border
      ctx.lineWidth = 6;
      ctx.strokeStyle = currentTemplate.borderColor;
      ctx.beginPath();
      ctx.roundRect(frameX, frameY, frameW, frameH, 20);
      ctx.stroke();

      // Continue rendering text below photo
      renderTextAndFooter(frameY + frameH + 70);
    } else {
      // No photo: decorative holiday illustration / ornament
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.beginPath();
      ctx.arc(width / 2, contentStartY + 100, 70, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = currentTemplate.accentColor;
      ctx.font = '64px sans-serif';
      ctx.fillText('🎁', width / 2, contentStartY + 120);

      renderTextAndFooter(contentStartY + 240);
    }

    function renderTextAndFooter(textStartY: number) {
      if (!ctx) return;
      // Message text wrapping
      ctx.fillStyle = currentTemplate.textColor;
      ctx.font = 'italic 34px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';

      const words = (message || 'Merry Christmas!').split(' ');
      let line = '';
      let y = textStartY;
      const maxLineWidth = 820;
      const lineHeight = 54;

      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxLineWidth && n > 0) {
          ctx.fillText(line.trim(), width / 2, y);
          line = words[n] + ' ';
          y += lineHeight;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line.trim(), width / 2, y);

      // Sender sign-off
      const signOffY = Math.max(y + 80, height - 170);
      ctx.fillStyle = currentTemplate.accentColor;
      ctx.font = 'bold 44px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(`With love, ${sender || 'Me'} ✨`, width / 2, signOffY);

      // Discrete footer watermark / attribution
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.font = '22px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('randompickflow.online', width / 2, height - 70);
    }
  }, [currentTemplate, recipient, sender, message, photoUrl, photoZoom]);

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
      (recipient.trim() || 'greeting')
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/gi, '-')
        .replace(/^-|-$/g, '') || 'card';
    link.download = `christmas-card-2026-${safeName}.${format}`;
    link.click();
    soundEngine.unlock();
    soundEngine.playSuccess();

    trackEvent('greeting_card_downloaded', {
      export_format: format,
      tool_type: 'christmas_card',
    });
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/christmas-greeting-card-maker?to=${encodeURIComponent(
      recipient
    )}&from=${encodeURIComponent(sender)}&msg=${encodeURIComponent(
      message
    )}&tpl=${selectedTemplateId}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Merry Christmas 2026 from ${sender}!`,
          text: `${recipient}, here is a Christmas greeting card created especially for you!`,
          url: shareUrl,
        });
        soundEngine.unlock();
        soundEngine.playSuccess();
        trackEvent('greeting_shared', { share_method: 'web_share' });
        return;
      } catch (e: unknown) {
        if ((e as Error)?.name === 'AbortError') {
          return;
        }
        // Fallback to clipboard
      }
    }

    copyToClipboard(shareUrl).then((ok) => {
      if (ok) {
        setCopiedLink(true);
        soundEngine.unlock();
        soundEngine.playSuccess();
        setTimeout(() => setCopiedLink(false), 2500);
        trackEvent('greeting_shared', { share_method: 'clipboard' });
      }
    });
  };

  const handleWhatsAppShare = () => {
    soundEngine.unlock();
    soundEngine.playSuccess();
    const shareUrl = `${window.location.origin}/christmas-greeting-card-maker?to=${encodeURIComponent(
      recipient
    )}&from=${encodeURIComponent(sender)}&msg=${encodeURIComponent(
      message
    )}&tpl=${selectedTemplateId}`;
    const text = `🎄 Merry Christmas, ${recipient}! I created a Christmas greeting card for you: ${shareUrl}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
    trackEvent('greeting_shared', { share_method: 'whatsapp' });
  };

  const handleResetCard = () => {
    setRecipient('My Friend');
    setSender('Me');
    setMessage('Wishing you a Merry Christmas and a joyful holiday season!');
    setSelectedTemplateId('traditional');
    setPhotoUrl(null);
    setPhotoZoom(1);
    photoImgRef.current = null;
    soundEngine.unlock();
    soundEngine.playSuccess();
  };

  return (
    <>
      <SeoHead
        title={tool.seoTitle}
        description={tool.seoDescription}
        noIndex={isSharedView} // Protect personalized URLs from search indexing
        faqs={tool.faqs}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Seasonal Tools', path: '/seasonal-tools' },
          { name: 'Christmas 2026', path: '/christmas-2026' },
          { name: 'Christmas Greeting Card Maker', path: tool.path },
        ]}
      />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Recipient Welcome Alert if opened from shared link */}
        {isSharedView && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-red-600 to-emerald-600 text-white flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-amber-300 shrink-0" />
              <p className="text-sm font-semibold">
                You received a personalized Christmas 2026 card from <strong>{sender}</strong>!
              </p>
            </div>
            <Link
              to="/christmas-greeting-card-maker"
              className="px-3.5 py-1.5 rounded-xl bg-white text-slate-900 font-bold text-xs hover:bg-slate-100 transition-colors shrink-0"
            >
              Create your own free greeting
            </Link>
          </div>
        )}

        {/* Minimal Standard Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {tool.name}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Design custom Christmas cards online with photos, personalized names, and instant high-resolution download.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetCard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors self-start sm:self-auto cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Editor Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Palette className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  <span>Card Customization</span>
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setRecipient('My Friend');
                    setSender('Me');
                    setMessage('Wishing you a Merry Christmas and a joyful holiday season!');
                    setPhotoUrl(null);
                  }}
                  className="text-xs text-slate-400 hover:text-red-600 flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>

              {/* Template selector */}
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                  Design Theme
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setSelectedTemplateId(tpl.id)}
                      className={`p-2.5 rounded-xl border text-xs font-semibold text-left transition-all ${
                        selectedTemplateId === tpl.id
                          ? 'border-violet-600 ring-2 ring-violet-500/30 font-semibold'
                          : 'border-slate-200 dark:border-slate-700 hover:border-violet-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-4 h-4 rounded-full border border-white/50 shrink-0"
                          style={{ backgroundColor: tpl.bgGradient }}
                        />
                        <span className="truncate">{tpl.name}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Names input */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Recipient Name
                  </label>
                  <input
                    type="text"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    placeholder="Recipient's Name"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-violet-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Your Name (Sender)
                  </label>
                  <input
                    type="text"
                    value={sender}
                    onChange={(e) => setSender(e.target.value)}
                    placeholder="Your Name"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-violet-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Message text */}
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Greeting Message
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your warm Christmas message..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-violet-600 focus:outline-none"
                />
              </div>

              {/* Optional Photo Upload */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-violet-600" />
                    <span>Include a Photo (Optional)</span>
                  </label>
                  {photoUrl && (
                    <button
                      type="button"
                      onClick={() => setPhotoUrl(null)}
                      className="text-[11px] text-violet-600 hover:underline"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>

                {!photoUrl ? (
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
                      className="w-full py-2.5 px-3 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-violet-500 hover:text-violet-600 transition-colors flex items-center justify-center gap-2 cursor-pointer bg-slate-50 dark:bg-slate-800/40"
                    >
                      <ImageIcon className="w-4 h-4" />
                      <span>Upload Family or Holiday Picture</span>
                    </button>
                    <p className="text-[11px] text-slate-400 text-center mt-1">
                      Photos are processed locally in your browser and never uploaded to any server.
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                    <ZoomOut className="w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="range"
                      min={0.8}
                      max={2.5}
                      step={0.05}
                      value={photoZoom}
                      onChange={(e) => setPhotoZoom(parseFloat(e.target.value))}
                      className="w-full accent-red-600"
                    />
                    <ZoomIn className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Canvas Live Preview & Download Toolbar */}
          <div className="lg:col-span-7 flex flex-col items-center space-y-4">
            <div className="w-full max-w-[460px] rounded-2xl overflow-hidden shadow-2xl border-4 border-white dark:border-slate-800 bg-slate-900 transition-all">
              <canvas
                ref={canvasRef}
                className="w-full h-auto block select-none"
                style={{ aspectRatio: '1080 / 1350' }}
              />
            </div>

            {/* Action Bar */}
            <div className="w-full max-w-[460px] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownload('png')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 shadow-sm transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Card (PNG)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('jpeg')}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  <span>JPEG</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleWhatsAppShare}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shadow-xs cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </button>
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
                      <span>Share Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <SeasonalToolContentSection tool={tool} />
    </>
  );
}
