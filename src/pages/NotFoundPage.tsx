import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { ToolDiscoveryCard } from '../components/tools/ToolDiscoveryCard';
import { TOOLS } from '../config/tools';

export function NotFoundPage() {
  const { pathname } = useLocation();

  return (
    <>
      <SeoHead
        title="Page Not Found | RandomPickFlow"
        description="The page you requested could not be found on RandomPickFlow. Explore our free random picker tools instead."
        noIndex
      />

      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-8 sm:p-10 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 mx-auto">
            <Compass className="w-6 h-6" />
          </div>
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-violet-700 dark:text-violet-400">
            404 · Page Not Found
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            We couldn’t find that page
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            No RandomPickFlow tool or page exists at{' '}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 break-all">
              {pathname}
            </code>
            . Jump back to Spin the Wheel or choose one of our 14 tools below.
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Spin the Wheel</span>
            </Link>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
            All 14 RandomPickFlow Tools
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {TOOLS.map((tool) => (
              <ToolDiscoveryCard key={tool.id} tool={tool} compact />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
