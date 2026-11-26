import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import { TOOLS } from '../../config/tools';
import { SITE_CONFIG } from '../../config/site';
import { useAppStore } from '../../stores/useAppStore';

export function Footer() {
  const { presentationMode, setConsentModalOpen } = useAppStore();

  if (presentationMode) return null;

  const primaryTools = TOOLS.slice(0, 7);
  const secondaryTools = TOOLS.slice(7);

  return (
    <footer className="mt-20 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="space-y-3">
            <Link
              to="/"
              aria-label="RandomPickFlow Home"
              className="inline-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 rounded-md"
            >
              <Logo />
            </Link>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xs">
              {SITE_CONFIG.tagline} Free, fair random picker tools with no sign-up required.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {SITE_CONFIG.domain}
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Popular Pickers
            </h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {primaryTools.map((tool) => (
                <li key={tool.id}>
                  <Link to={tool.path} className="hover:text-violet-700 dark:hover:text-violet-400 transition-colors">
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              More Tools & Workflows
            </h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {secondaryTools.map((tool) => (
                <li key={tool.id}>
                  <Link to={tool.path} className="hover:text-violet-700 dark:hover:text-violet-400 transition-colors">
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              Platform & Legal
            </h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/templates" className="hover:text-violet-700 dark:hover:text-violet-400 transition-colors">
                  Template Library
                </Link>
              </li>
              <li>
                <Link to="/seasonal-tools" className="hover:text-violet-700 dark:hover:text-violet-400 transition-colors">
                  Seasonal Tools
                </Link>
              </li>
              <li>
                <Link to="/saved-wheels" className="hover:text-violet-700 dark:hover:text-violet-400 transition-colors">
                  My Saved Wheels
                </Link>
              </li>
              <li>
                <Link to="/wheel-of-names-alternative" className="hover:text-violet-700 dark:hover:text-violet-400 transition-colors">
                  Wheel of Names Alternative
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-violet-700 dark:hover:text-violet-400 transition-colors">
                  About RandomPickFlow
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-violet-700 dark:hover:text-violet-400 transition-colors">
                  Contact & Support
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-violet-700 dark:hover:text-violet-400 transition-colors">
                  Privacy
                </Link>
              </li>
              <li>
                <Link to="/terms-of-service" className="hover:text-violet-700 dark:hover:text-violet-400 transition-colors">
                  Terms
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setConsentModalOpen(true)}
                  className="hover:text-violet-700 dark:hover:text-violet-400 transition-colors cursor-pointer text-left"
                >
                  Cookie preferences
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} RandomPickFlow. Fast, fair random picker tools.</p>
          <div className="flex items-center gap-3">
            <Link to="/privacy-policy" className="hover:text-violet-700 dark:hover:text-violet-400 transition-colors">
              Privacy
            </Link>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">|</span>
            <Link to="/terms-of-service" className="hover:text-violet-700 dark:hover:text-violet-400 transition-colors">
              Terms
            </Link>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">|</span>
            <button
              type="button"
              onClick={() => setConsentModalOpen(true)}
              className="hover:text-violet-700 dark:hover:text-violet-400 transition-colors cursor-pointer"
            >
              Cookie preferences
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
