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
  Sparkles,
  Check,
  Palette,
  PartyPopper,
  RotateCcw,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface NYTemplate {
  id: string;
  name: string;
  bgGradient: string;
  borderColor: string;
  textColor: string;
  accentColor: string;
}

const TEMPLATES: NYTemplate[] = [
  {
    id: 'midnight-gold',
    name: 'Midnight Gold 2027',
    bgGradient: '#0B0F19',
    borderColor: '#F59E0B',
    textColor: '#FFFFFF',
    accentColor: '#FDE047',
  },
  {
    id: 'champagne',
    name: 'Champagne Sparkle',
    bgGradient: '#1E1B4B',
    borderColor: '#C084FC',
    textColor: '#FAF5FF',
    accentColor: '#E879F9',
  },
  {
    id: 'fireworks-navy',
    name: 'Celebration Fireworks',
    bgGradient: '#0F172A',
    borderColor: '#38BDF8',
    textColor: '#F0F9FF',
    accentColor: '#67E8F9',
  },
  {
    id: 'emerald-gold',
    name: 'Emerald Prosperity',
    bgGradient: '#064E3B',
    borderColor: '#FBBF24',
    textColor: '#ECFDF5',
    accentColor: '#FDE68A',
  },
];

export function NewYearWishesWithNamePage() {
  const tool = getSeasonalToolByPath('/new-year-wishes-with-name')!;
  const [searchParams] = useSearchParams();

  const initialTo = searchParams.get('to') || 'My Dear Friend';
  const initialFrom = searchParams.get('from') || 'Me';
  const initialMsg =
    searchParams.get('msg') ||
    'May 2027 bring you immense happiness, new achievements, excellent health, and the courage to make every day count!';
  const initialTpl = searchParams.get('tpl') || 'midnight-gold';

  const [recipient, setRecipient] = useState(initialTo);
  const [sender, setSender] = useState(initialFrom);
  const [message, setMessage] = useState(initialMsg);
  const [selectedTemplateId, setSelectedTemplateId] = useState(initialTpl);
  const [copiedLink, setCopiedLink] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isSharedView = searchParams.has('to') || searchParams.has('msg');

  useEffect(() => {
    if (isSharedView) {
      confetti({
        particleCount: 80,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#F59E0B', '#8B5CF6', '#EC4899', '#FFFFFF'],
      });
      trackEvent('personalized_greeting_opened', {
        tool_type: 'new_year_card',
      });
    }
  }, [isSharedView]);

  const currentTemplate =
    TEMPLATES.find((t) => t.id === selectedTemplateId) || TEMPLATES[0];

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 1080;
    const height = 1350;
    canvas.width = width;
    canvas.height = height;

    // Background
    ctx.fillStyle = currentTemplate.bgGradient;
    ctx.fillRect(0, 0, width, height);

    // Glowing background fireworks effect
    ctx.fillStyle = 'rgba(245, 158, 11, 0.08)';
    for (let i = 0; i < 35; i++) {
      const fx = (i * 179) % width;
      const fy = (i * 243) % (height * 0.7);
      const fr = (i % 8) + 2;
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Outer border
    ctx.lineWidth = 10;
    ctx.strokeStyle = currentTemplate.borderColor;
    ctx.strokeRect(40, 40, width - 80, height - 80);

    // Inner thin border
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.strokeRect(55, 55, width - 110, height - 110);

    // Header badge
    ctx.fillStyle = currentTemplate.accentColor;
    ctx.font = 'bold 36px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✨ WELCOME 2027 ✨', width / 2, 140);

    // Huge 2027 Typography
    ctx.fillStyle = currentTemplate.borderColor;
    ctx.font = 'black 130px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('2027', width / 2, 290);

    // Subtitle
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 44px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('HAPPY NEW YEAR', width / 2, 360);

    // Recipient line
    ctx.fillStyle = currentTemplate.accentColor;
    ctx.font = 'bold 50px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`Dear ${recipient || 'Friend'},`, width / 2, 460);

    // Message text wrapping
    ctx.fillStyle = currentTemplate.textColor;
    ctx.font = 'italic 36px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';

    const words = (message || 'Happy New Year 2027!').split(' ');
    let line = '';
    let y = 570;
    const maxLineWidth = 820;
    const lineHeight = 58;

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

    // Sender signature
    const signOffY = Math.max(y + 110, height - 200);
    ctx.fillStyle = currentTemplate.accentColor;
    ctx.font = 'bold 46px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`Warmest wishes from ${sender || 'Me'} ✨`, width / 2, signOffY);

    // Footer link
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.font = '22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('randompickflow.online', width / 2, height - 70);
  }, [currentTemplate, recipient, sender, message]);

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
    link.download = `new-year-2027-${safeName}.${format}`;
    link.click();
    soundEngine.unlock();
    soundEngine.playSuccess();

    trackEvent('greeting_card_downloaded', {
      export_format: format,
      tool_type: 'new_year_card',
    });
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/new-year-wishes-with-name?to=${encodeURIComponent(
      recipient
    )}&from=${encodeURIComponent(sender)}&msg=${encodeURIComponent(
      message
    )}&tpl=${selectedTemplateId}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Happy New Year 2027 from ${sender}!`,
          text: `${recipient}, here is a customized Happy New Year 2027 card for you!`,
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
        // Fallback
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
    const shareUrl = `${window.location.origin}/new-year-wishes-with-name?to=${encodeURIComponent(
      recipient
    )}&from=${encodeURIComponent(sender)}&msg=${encodeURIComponent(
      message
    )}&tpl=${selectedTemplateId}`;
    const text = `🎉 Happy New Year 2027, ${recipient}! I made a personalized greeting card for you: ${shareUrl}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
    trackEvent('greeting_shared', { share_method: 'whatsapp' });
  };

  const handleResetCard = () => {
    setRecipient('My Dear Friend');
    setSender('Me');
    setMessage('May 2027 bring you immense happiness, new achievements, excellent health, and the courage to make every day count!');
    setSelectedTemplateId('midnight-gold');
    soundEngine.unlock();
    soundEngine.playSuccess();
  };

  return (
    <>
      <SeoHead
        title={tool.seoTitle}
        description={tool.seoDescription}
        noIndex={isSharedView}
        faqs={tool.faqs}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Seasonal Tools', path: '/seasonal-tools' },
          { name: 'Happy New Year 2027', path: '/happy-new-year-2027' },
          { name: 'New Year Wishes With Name', path: tool.path },
        ]}
      />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {isSharedView && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500 via-violet-600 to-indigo-900 text-white flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-2">
              <PartyPopper className="w-5 h-5 text-amber-300 shrink-0" />
              <p className="text-sm font-semibold">
                You received a customized Happy New Year 2027 greeting from <strong>{sender}</strong>!
              </p>
            </div>
            <Link
              to="/new-year-wishes-with-name"
              className="px-3.5 py-1.5 rounded-xl bg-white text-slate-900 font-bold text-xs hover:bg-slate-100 transition-colors shrink-0"
            >
              Create your own free 2027 greeting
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
              Personalized Happy New Year 2027 card maker with custom sender and recipient names.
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
                  <Palette className="w-4 h-4 text-amber-500" />
                  <span>Card Design &amp; Personalization</span>
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setRecipient('My Friend');
                    setSender('Me');
                    setMessage('Wishing you a prosperous, healthy, and breakthrough 2027!');
                  }}
                  className="text-xs text-slate-400 hover:text-amber-600 flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>

              {/* Theme selector */}
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                  Theme Preset
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setSelectedTemplateId(tpl.id)}
                      className={`p-2.5 rounded-xl border text-xs font-semibold text-left transition-all ${
                        selectedTemplateId === tpl.id
                          ? 'border-amber-500 ring-2 ring-amber-500/30 font-bold'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-4 h-4 rounded-full border border-white/40 shrink-0"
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
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-amber-500 focus:outline-none"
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
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Message text */}
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  2027 Greeting Message
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your warm New Year message..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2.5 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Canvas Live Preview & Download Toolbar */}
          <div className="lg:col-span-7 flex flex-col items-center space-y-4">
            <div className="w-full max-w-[460px] rounded-2xl overflow-hidden shadow-2xl border-4 border-slate-800 bg-slate-950 transition-all">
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
