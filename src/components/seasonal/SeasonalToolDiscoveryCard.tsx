import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { SeasonalToolMeta } from '../../config/seasonal';

interface SeasonalToolDiscoveryCardProps {
  tool: SeasonalToolMeta;
  active?: boolean;
}

/**
 * Illustrated, fully clickable card for Seasonal Tools.
 * - Perfectly mirrors the dimensions, typography, and hover states of ToolDiscoveryCard.
 * - Full-width 16:10 illustration stage with zero CLS.
 * - Clicking anywhere on the card navigates directly to the tool.
 */
export function SeasonalToolDiscoveryCard({
  tool,
  active = false,
}: SeasonalToolDiscoveryCardProps) {
  // Use slug-based SVG from public/illustrations/
  const slug = tool.path.replace(/^\/+/, '');
  const illustrationSrc = `/illustrations/${slug}.svg`;

  return (
    <Link
      to={tool.path}
      aria-current={active ? 'page' : undefined}
      className={`group flex flex-col h-full rounded-2xl border overflow-hidden transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 ${
        active
          ? 'border-violet-500/80 dark:border-violet-500/70 bg-white dark:bg-slate-900 shadow-sm ring-1 ring-violet-500/20'
          : 'border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/75 hover:border-violet-400/90 dark:hover:border-violet-500/70 hover:shadow-md hover:-translate-y-0.5'
      }`}
    >
      {/* 16:10 Edge-to-Edge Illustration Stage */}
      <div className="relative w-full aspect-[16/10] overflow-hidden bg-slate-50 dark:bg-slate-950/70 border-b border-slate-100 dark:border-slate-800/80">
        <img
          src={illustrationSrc}
          alt={`${tool.name} interactive preview illustration`}
          width={320}
          height={200}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            const target = e.currentTarget;
            if (!target.src.includes(`${tool.id}.svg`)) {
              target.src = `/illustrations/${tool.id}.svg`;
            }
          }}
          className="block w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-2">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] font-medium tracking-wide text-slate-500 dark:text-slate-400 mb-1">
            <span className="truncate">{tool.eventId === 'christmas-2026' ? 'Christmas 2026' : 'New Year 2027'}</span>
            {active && (
              <span className="font-semibold text-violet-700 dark:text-violet-400 shrink-0">
                Active
              </span>
            )}
          </div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[15px] leading-snug font-semibold tracking-tight text-slate-900 dark:text-slate-100 group-hover:text-violet-700 dark:group-hover:text-violet-400 transition-colors">
              {tool.name}
            </h3>
            <ArrowUpRight
              aria-hidden="true"
              className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0 mt-0.5"
            />
          </div>
          <p className="text-[13px] line-clamp-2 text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
            {tool.tagline}
          </p>
        </div>
      </div>
    </Link>
  );
}
