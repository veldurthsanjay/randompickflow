import { copyToClipboard, downloadBlob } from './exporter';
import { generateQrMatrix } from './qr';
import { SITE_CONFIG } from '../../config/site';

export function buildSocialShareUrls(options: { url: string; text: string }) {
  const encodedUrl = encodeURIComponent(options.url);
  const encodedText = encodeURIComponent(options.text);
  const fullMessage = encodeURIComponent(`${options.text} ${options.url}`);
  return {
    whatsapp: `https://api.whatsapp.com/send?text=${fullMessage}`,
    telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
  };
}

export async function shareNativeOrCopy(options: {
  title: string;
  text: string;
  url: string;
}): Promise<'native' | 'copied' | 'cancelled' | 'failed'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: options.title, text: options.text, url: options.url });
      return 'native';
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return 'cancelled';
    }
  }
  const ok = await copyToClipboard(`${options.text} ${options.url}`.trim());
  return ok ? 'copied' : 'failed';
}

export function downloadQrCodePng(url: string, filename = 'randompickflow-qr.png') {
  const matrix = generateQrMatrix(url);
  const scale = 10;
  const quiet = 4;
  const dim = (matrix.length + quiet * 2) * scale;
  const canvas = document.createElement('canvas');
  canvas.width = dim;
  canvas.height = dim;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, dim, dim);
  ctx.fillStyle = '#0F172A';
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix.length; c++) {
      if (matrix[r][c]) {
        ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
      }
    }
  }

  canvas.toBlob((blob) => {
    if (blob) downloadBlob(blob, filename);
  }, 'image/png');
}

export function downloadTeamResultImagePng(options: {
  heading: string;
  teams: Array<{ name: string; captain?: string; members: Array<{ label: string }> }>;
  timestamp: number;
  includeBranding?: boolean;
}) {
  const width = 1200;
  const height = 675;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, width - 64, height - 64);

  ctx.fillStyle = '#7C3AED';
  ctx.fillRect(32, 32, width - 64, 6);

  if (options.includeBranding !== false) {
    ctx.fillStyle = '#A78BFA';
    ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`RandomPickFlow · ${SITE_CONFIG.domain}`, 64, 86);
  }

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(options.heading, 64, 138);

  const visibleTeams = options.teams.slice(0, 6);
  const cols = visibleTeams.length <= 2 ? visibleTeams.length : 3;
  const colW = Math.floor((width - 128 - (cols - 1) * 20) / Math.max(1, cols));

  visibleTeams.forEach((team, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = 64 + col * (colW + 20);
    const y = 175 + row * 215;

    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x, y, colW, 195);
    ctx.fillStyle = '#C4B5FD';
    ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(team.name.slice(0, 24), x + 16, y + 32, colW - 32);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '400 15px "Plus Jakarta Sans", system-ui, sans-serif';
    team.members.slice(0, 5).forEach((m, mi) => {
      const cap = team.captain === m.label ? ' ★' : '';
      ctx.fillText(`${m.label}${cap}`.slice(0, 28), x + 16, y + 64 + mi * 24, colW - 32);
    });
    if (team.members.length > 5) {
      ctx.fillStyle = '#94A3B8';
      ctx.fillText(`+${team.members.length - 5} more`, x + 16, y + 184);
    }
  });

  if (options.teams.length > 6) {
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 16px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`Showing 6 of ${options.teams.length} generated teams`, 64, 622);
  }

  canvas.toBlob((blob) => {
    if (blob) downloadBlob(blob, `randompickflow-teams-${options.timestamp}.png`);
  }, 'image/png');
}
