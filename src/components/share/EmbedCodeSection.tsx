import { useState } from 'react';
import { Check, Code2, Copy, Eye } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { copyToClipboard } from '../../lib/export/exporter';

const EMBEDDABLE_TOOL_SLUGS = [
  'spin-the-wheel',
  'random-name-picker',
  'random-number-generator',
  'yes-or-no-wheel',
  'coin-flip',
  'dice-roller',
] as const;

export function EmbedCodeSection({ toolSlug, toolName }: { toolSlug: string; toolName: string }) {
  const isEmbeddable = (EMBEDDABLE_TOOL_SLUGS as readonly string[]).includes(toolSlug);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [showPreview, setShowPreview] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isEmbeddable) return null;

  const embedUrl = `${SITE_CONFIG.url}/embed/${toolSlug}?theme=${theme}`;
  const localPreviewUrl = `/embed/${toolSlug}?theme=${theme}`;
  const iframeCode = `<iframe src="${embedUrl}" title="${toolName} — RandomPickFlow" width="100%" height="420" style="border:0;border-radius:12px;max-width:480px;" loading="lazy"></iframe>`;

  const handleCopy = async () => {
    const ok = await copyToClipboard(iframeCode);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Code2 className="w-4 h-4 text-violet-600" />
            <span>Embed {toolName} on your website</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Ad-free, responsive iframe widget with zero access to your saved lists.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            Theme: {theme === 'light' ? 'Light' : 'Dark'}
          </button>
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            aria-expanded={showPreview}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{showPreview ? 'Hide Preview' : 'Live Preview'}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied Embed Code' : 'Copy Embed Code'}</span>
          </button>
        </div>
      </div>

      <pre className="rounded-xl bg-slate-950 text-slate-200 p-3 text-[11px] font-mono overflow-x-auto">
        {iframeCode}
      </pre>

      {showPreview && (
        <div className="pt-2 flex justify-center">
          <iframe
            src={localPreviewUrl}
            title={`${toolName} live embed preview`}
            className="w-full max-w-[480px] h-[380px] rounded-xl border border-slate-200 dark:border-slate-700"
          />
        </div>
      )}
    </section>
  );
}
