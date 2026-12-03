import { useMemo, useState } from 'react';
import { Check, Copy, Download, QrCode, Share2 } from 'lucide-react';
import { generateQrMatrix } from '../../lib/export/qr';
import { buildSocialShareUrls, downloadQrCodePng, shareNativeOrCopy } from '../../lib/export/share';
import { copyToClipboard } from '../../lib/export/exporter';
import { trackEvent } from '../../lib/analytics/tracker';

interface ShareActionsProps {
  title: string;
  shareText: string;
  url: string;
  toolSlug?: string;
}

export function ShareActions({ title, shareText, url, toolSlug }: ShareActionsProps) {
  const [status, setStatus] = useState<'idle' | 'copied'>('idle');
  const [showQr, setShowQr] = useState(false);

  const socialUrls = useMemo(() => buildSocialShareUrls({ url, text: shareText }), [url, shareText]);
  const qrMatrix = useMemo(() => (showQr ? generateQrMatrix(url) : null), [showQr, url]);

  const handleNativeShare = async () => {
    const res = await shareNativeOrCopy({ title, text: shareText, url });
    if (res === 'native' || res === 'copied') {
      trackEvent('result_shared', {
        tool: toolSlug || 'general',
        share_method: res === 'native' ? 'native' : 'clipboard',
      });
    }
    if (res === 'copied') {
      setStatus('copied');
      window.setTimeout(() => setStatus('idle'), 2000);
    }
  };

  const handleCopyLink = async () => {
    const ok = await copyToClipboard(url);
    if (ok) {
      setStatus('copied');
      trackEvent('result_shared', { tool: toolSlug || 'general', share_method: 'clipboard' });
      window.setTimeout(() => setStatus('idle'), 2000);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => void handleNativeShare()}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Share</span>
        </button>

        <button
          type="button"
          onClick={() => void handleCopyLink()}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          {status === 'copied' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{status === 'copied' ? 'Copied' : 'Copy Link'}</span>
        </button>

        <a
          href={socialUrls.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent('result_shared', { tool: toolSlug || 'general', share_method: 'whatsapp' })}
          className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 text-xs font-medium text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100/80"
        >
          WhatsApp
        </a>

        <a
          href={socialUrls.telegram}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent('result_shared', { tool: toolSlug || 'general', share_method: 'telegram' })}
          className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-sky-200 dark:border-sky-900/60 bg-sky-50/70 dark:bg-sky-950/30 text-xs font-medium text-sky-800 dark:text-sky-300 hover:bg-sky-100/80"
        >
          Telegram
        </a>

        <a
          href={socialUrls.facebook}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent('result_shared', { tool: toolSlug || 'general', share_method: 'facebook' })}
          className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 text-xs font-medium text-blue-800 dark:text-blue-300 hover:bg-blue-100/80"
        >
          Facebook
        </a>

        <button
          type="button"
          onClick={() => setShowQr((v) => !v)}
          aria-expanded={showQr}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>QR</span>
        </button>
      </div>

      {showQr && qrMatrix && (
        <div className="inline-flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
          <svg
            width={108}
            height={108}
            viewBox={`0 0 ${qrMatrix.length + 4} ${qrMatrix.length + 4}`}
            role="img"
            aria-label={`QR code for ${url}`}
            className="rounded bg-white shrink-0"
          >
            <rect width={qrMatrix.length + 4} height={qrMatrix.length + 4} fill="#FFFFFF" />
            {qrMatrix.map((row, r) =>
              row.map((dark, c) =>
                dark ? <rect key={`${r}-${c}`} x={c + 2} y={r + 2} width={1} height={1} fill="#0F172A" /> : null
              )
            )}
          </svg>
          <div className="space-y-1.5 text-left">
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">Scan to open tool</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 max-w-[180px] truncate">{url}</div>
            <button
              type="button"
              onClick={() => {
                downloadQrCodePng(url, `${toolSlug || 'randompickflow'}-qr.png`);
                trackEvent('result_shared', { tool: toolSlug || 'general', share_method: 'qr' });
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-violet-600 hover:bg-violet-700 text-white text-[11px] font-semibold cursor-pointer"
            >
              <Download className="w-3 h-3" />
              <span>Download QR PNG</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
