import { ArrowRight, Eye } from 'lucide-react';
import { TemplateItem } from '../../types';
import { WHEEL_THEMES } from '../../config/themes';

interface TemplateCardProps {
  template: TemplateItem;
  onLaunch: (template: TemplateItem) => void;
  onPreview?: (template: TemplateItem) => void;
  showEntryPreview?: boolean;
  showThemeSwatches?: boolean;
  ctaLabel?: string;
}

/**
 * Fully clickable illustrated card for RandomPickFlow wheel templates.
 * - Uses a stretched primary action button inside <article> so the entire card
 *   (image, title, description, and whitespace) launches the template with one click
 *   and zero nested interactive button conflicts.
 * - When `onPreview` is provided, the Preview button is elevated above the stretched
 *   hit layer (`relative z-20`) so previewing never triggers a template launch.
 */
export function TemplateCard({
  template,
  onLaunch,
  onPreview,
  showEntryPreview = false,
  showThemeSwatches = false,
  ctaLabel = 'Load into wheel',
}: TemplateCardProps) {
  const theme = WHEEL_THEMES[template.themeId];
  const illustrationSrc = `/illustrations/templates/${template.id}.svg`;

  return (
    <article className="group relative flex flex-col h-full rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/75 overflow-hidden cursor-pointer transition-all duration-200 hover:border-violet-400/90 dark:hover:border-violet-500/70 hover:shadow-lg hover:-translate-y-0.5 focus-within:ring-2 focus-within:ring-violet-600 focus-within:ring-offset-2 dark:focus-within:ring-offset-slate-950">
      {/* Full-Width Edge-to-Edge 16:10 Illustration Stage */}
      <div className="relative w-full aspect-[16/10] overflow-hidden bg-slate-50 dark:bg-slate-950/70 border-b border-slate-100 dark:border-slate-800/80">
        <img
          src={illustrationSrc}
          alt={`${template.name} wheel template illustration`}
          width={320}
          height={200}
          loading="lazy"
          decoding="async"
          className="block w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>

      {/* Compact Card Body (16px padding, consistent row height & bottom-aligned actions) */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="truncate">{template.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums whitespace-nowrap">{template.entries.length} entries</span>
            </div>

            {showThemeSwatches && (
              <div className="flex items-center gap-1 shrink-0" aria-label={`Theme palette: ${theme.name}`}>
                {theme.colors.slice(0, 4).map((hex, i) => (
                  <span
                    key={i}
                    className="w-2 h-2 rounded-xs ring-1 ring-black/10 dark:ring-white/15"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            )}
          </div>

          <h3 className="text-[15px] leading-snug font-semibold tracking-tight text-slate-900 dark:text-slate-100 group-hover:text-violet-700 dark:group-hover:text-violet-400 transition-colors">
            {template.name}
          </h3>

          <p className="text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
            {template.description}
          </p>

          {showEntryPreview && (
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 pt-0.5">
              Includes: {template.entries.slice(0, 5).join(', ')}
              {template.entries.length > 5 ? ` +${template.entries.length - 5} more` : ''}
            </p>
          )}
        </div>

        {/* Action Footer */}
        {onPreview ? (
          <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800/80">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPreview(template);
              }}
              aria-label={`Preview ${template.name} template`}
              className="relative z-20 inline-flex items-center justify-center gap-1.5 min-h-[34px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>
            <button
              type="button"
              onClick={() => onLaunch(template)}
              aria-label={`${ctaLabel}: ${template.name}`}
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none after:content-[''] after:absolute after:inset-0 after:z-10"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="pt-0.5">
            <button
              type="button"
              onClick={() => onLaunch(template)}
              aria-label={`${ctaLabel}: ${template.name}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-violet-400 group-hover:text-violet-900 dark:group-hover:text-violet-300 transition-colors cursor-pointer focus-visible:outline-none rounded-sm whitespace-nowrap after:content-[''] after:absolute after:inset-0 after:z-10"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
