import { Link } from 'react-router-dom';
import { ArrowUpRight, Star } from 'lucide-react';
import { ToolMeta } from '../../types';
import { useAppStore } from '../../stores/useAppStore';

interface ToolDiscoveryCardProps {
  tool: ToolMeta;
  /** Compact variant for related tools / 404 grids */
  compact?: boolean;
  /** Mark current active route on homepage directory */
  active?: boolean;
  /** Load above-the-fold cards eagerly when explicitly requested */
  eager?: boolean;
}

/**
 * Illustrated discovery card for RandomPickFlow tools.
 * - Uses original local SVG artwork (/illustrations/<slug>.svg) with explicit 320x200 dimensions for zero CLS.
 * - Follows clean unboxed typography (no static decorative pills) and balanced light/dark surfaces.
 */
export function ToolDiscoveryCard({
  tool,
  compact = false,
  active = false,
  eager = false,
}: ToolDiscoveryCardProps) {
  const illustrationSrc = `/illustrations/${tool.slug}.svg`;
  const favoriteTools = useAppStore((s) => s.favoriteTools);
  const toggleFavoriteTool = useAppStore((s) => s.toggleFavoriteTool);
  const isFav = favoriteTools.includes(tool.path);

  return (
    <div className="relative h-full">
      {!compact && (
        <button
          type="button"
          onClick={() => toggleFavoriteTool(tool.path)}
          aria-label={isFav ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
          aria-pressed={isFav}
          className={`absolute top-2.5 right-2.5 z-10 w-7 h-7 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
            isFav
              ? 'bg-amber-400/95 border-amber-500 text-slate-900 shadow-xs'
              : 'bg-white/85 dark:bg-slate-900/85 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
          }`}
        >
          <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
        </button>
      )}
      <Link
        to={tool.path}
        aria-current={active ? 'page' : undefined}
        className={`group flex flex-col h-full rounded-2xl border overflow-hidden transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 ${
          active
            ? 'border-violet-500/80 dark:border-violet-500/70 bg-white dark:bg-slate-900 shadow-sm ring-1 ring-violet-500/20'
            : 'border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/75 hover:border-violet-400/90 dark:hover:border-violet-500/70 hover:shadow-md hover:-translate-y-0.5'
        }`}
      >
      {/* Full-Width Edge-to-Edge Illustration Artwork Stage (exact 16:10 ratio, zero padding/letterboxing) */}
      <div className="relative w-full aspect-[16/10] overflow-hidden bg-slate-50 dark:bg-slate-950/70 border-b border-slate-100 dark:border-slate-800/80">
        <img
          src={illustrationSrc}
          alt={`${tool.name} interactive preview illustration`}
          width={320}
          height={200}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="block w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>

      {/* Compact Editorial Card Body (16px padding, consistent row height) */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-2">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] font-medium tracking-wide text-slate-500 dark:text-slate-400 mb-1">
            <span className="truncate">{tool.category}</span>
            {active && (
              <span className="font-semibold text-violet-700 dark:text-violet-400 shrink-0">
                Active
              </span>
            )}
          </div>
          <div className="flex items-start justify-between gap-2">
            <h3
              className={`${
                compact ? 'text-sm' : 'text-[15px]'
              } leading-snug font-semibold tracking-tight text-slate-900 dark:text-slate-100 group-hover:text-violet-700 dark:group-hover:text-violet-400 transition-colors`}
            >
              {tool.name}
            </h3>
            <ArrowUpRight
              aria-hidden="true"
              className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0 mt-0.5"
            />
          </div>
          <p
            className={`${
              compact ? 'text-xs' : 'text-[13px]'
            } line-clamp-2 text-slate-600 dark:text-slate-400 mt-1 leading-relaxed`}
          >
            {tool.tagline}
          </p>
        </div>
      </div>
    </Link>
    </div>
  );
}
