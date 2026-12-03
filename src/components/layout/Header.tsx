import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, ChevronDown, Download, Globe, Home, Menu, Moon, Sun, X, Sparkles } from 'lucide-react';
import { Logo } from './Logo';
import { TOOLS } from '../../config/tools';
import { ALL_SEASONAL_TOOLS, SEASONAL_EVENTS } from '../../config/seasonal';
import { useAppStore } from '../../stores/useAppStore';
import { normalizeLanguageCode, SITE_LANGUAGES } from '../../lib/i18n/languages';
import { InstallAppModal } from '../pwa/InstallAppModal';

export function Header() {
  const { pathname, key } = useLocation();
  const {
    theme,
    toggleTheme,
    presentationMode,
    preferredLanguage,
    setPreferredLanguage,
    deferredInstallPrompt,
    isAppInstalled,
  } = useAppStore();
  const activeLang = normalizeLanguageCode(preferredLanguage);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [installGuideOpen, setInstallGuideOpen] = useState(false);

  const handleInstallApp = async () => {
    setToolsOpen(false);
    setMobileOpen(false);
    const promptEvt = deferredInstallPrompt as { prompt?: () => Promise<void> } | null;
    if (promptEvt && typeof promptEvt.prompt === 'function') {
      await promptEvt.prompt();
      return;
    }
    setInstallGuideOpen(true);
  };

  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  const isHomeActive = pathname === '/';
  const isTemplatesActive = pathname === '/templates';
  const isSeasonalActive =
    pathname === '/seasonal-tools' ||
    SEASONAL_EVENTS.some((e) => e.path === pathname) ||
    ALL_SEASONAL_TOOLS.some((t) => t.path === pathname);
  const isPickFlowActive = pathname === '/pickflow';
  const isSavedActive = pathname === '/saved-wheels';
  const isAllToolsActive = TOOLS.some(
    (t) => t.path !== '/' && t.path !== '/pickflow' && t.path === pathname
  );

  const updateDropdownAlignment = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger || typeof window === 'undefined') return;
    const rect = trigger.getBoundingClientRect();
    const menuWidth = 440;
    const viewportMargin = 16;
    setAlignRight(rect.left + menuWidth > window.innerWidth - viewportMargin);
  }, []);

  useEffect(() => {
    setToolsOpen(false);
    setMobileOpen(false);
  }, [pathname, key]);

  useEffect(() => {
    if (!toolsOpen) return;
    updateDropdownAlignment();
    window.addEventListener('resize', updateDropdownAlignment);
    return () => window.removeEventListener('resize', updateDropdownAlignment);
  }, [toolsOpen, updateDropdownAlignment]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (toolsOpen) {
          setToolsOpen(false);
          triggerRef.current?.focus();
        }
        if (mobileOpen) {
          setMobileOpen(false);
        }
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [toolsOpen, mobileOpen]);

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setToolsOpen(true);
      window.requestAnimationFrame(() => {
        itemRefs.current[0]?.focus();
      });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setToolsOpen(true);
      window.requestAnimationFrame(() => {
        itemRefs.current[TOOLS.length - 1]?.focus();
      });
    }
  };

  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = itemRefs.current.findIndex((el) => el === document.activeElement);
    if (currentIndex === -1) return;

    const total = TOOLS.length;
    let nextIndex: number | null = null;

    if (e.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % total;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + total) % total;
    } else if (e.key === 'ArrowDown') {
      nextIndex = currentIndex + 2 < total ? currentIndex + 2 : currentIndex % 2;
    } else if (e.key === 'ArrowUp') {
      if (currentIndex - 2 >= 0) {
        nextIndex = currentIndex - 2;
      } else {
        const lastInCol = total - 1 - ((total - 1 - (currentIndex % 2)) % 2);
        nextIndex = lastInCol;
      }
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = total - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      itemRefs.current[nextIndex]?.focus();
    }
  };

  if (presentationMode) return null;

  const navLinkClass = (active: boolean) =>
    `inline-flex items-center gap-1 whitespace-nowrap shrink-0 px-2.5 py-1.5 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 ${active
      ? 'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 font-semibold'
      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-sm">
      <div className="mx-auto max-w-[1440px] px-2.5 sm:px-6 lg:px-8 h-15 flex items-center justify-between gap-1.5 sm:gap-3 lg:gap-6">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          aria-label="RandomPickFlow Home"
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 rounded-md min-w-0 shrink scale-90 sm:scale-100 origin-left rtl:origin-right"
        >
          <Logo />
        </Link>

        {/* Zone 2: Primary Desktop Navigation */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1 xl:gap-3 text-sm font-medium">
          <Link
            to="/"
            aria-current={isHomeActive ? 'page' : undefined}
            className={navLinkClass(isHomeActive)}
          >
            Home
          </Link>

          <div className="relative" ref={dropdownRef}>
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setToolsOpen((o) => !o)}
              onKeyDown={handleTriggerKeyDown}
              aria-expanded={toolsOpen}
              aria-haspopup="menu"
              aria-controls="all-tools-dropdown"
              className={`${navLinkClass(isAllToolsActive || toolsOpen)} cursor-pointer`}
            >
              <span>All Tools</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${toolsOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {toolsOpen && (
              <div
                id="all-tools-dropdown"
                role="menu"
                aria-label="All picker tools"
                onKeyDown={handleMenuKeyDown}
                className={`absolute ${alignRight ? 'right-0' : 'left-0'
                  } mt-2 w-[430px] max-w-[calc(100vw-2rem)] max-h-[min(26rem,calc(100dvh-5.5rem))] overflow-y-auto overscroll-contain rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl p-2 z-50`}
              >
                <div className="grid grid-cols-2 gap-1">
                  {TOOLS.map((tool, idx) => {
                    const active = pathname === tool.path;
                    return (
                      <Link
                        key={tool.id}
                        ref={(el) => {
                          itemRefs.current[idx] = el;
                        }}
                        role="menuitem"
                        to={tool.path}
                        aria-current={active ? 'page' : undefined}
                        className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-[13px] leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 ${active
                            ? 'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 font-semibold'
                            : 'text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                          }`}
                      >
                        <span className="truncate">{tool.name}</span>
                        {active && <Check className="w-3.5 h-3.5 shrink-0 text-violet-600 dark:text-violet-400" />}
                      </Link>
                    );
                  })}
                </div>
                {!isAppInstalled && (
                  <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => void handleInstallApp()}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-violet-700 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-950/50 transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Download className="w-3.5 h-3.5 shrink-0" />
                        <span>Install RandomPickFlow</span>
                      </span>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">App</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <Link
            to="/templates"
            aria-current={isTemplatesActive ? 'page' : undefined}
            className={navLinkClass(isTemplatesActive)}
          >
            Templates
          </Link>

          <Link
            to="/seasonal-tools"
            aria-current={isSeasonalActive ? 'page' : undefined}
            className={navLinkClass(isSeasonalActive)}
          >
            <span>Seasonal Tools</span>
          </Link>

          <Link
            to="/pickflow"
            aria-current={isPickFlowActive ? 'page' : undefined}
            className={navLinkClass(isPickFlowActive)}
          >
            PickFlow
          </Link>

          <Link
            to="/saved-wheels"
            aria-current={isSavedActive ? 'page' : undefined}
            className={navLinkClass(isSavedActive)}
          >
            Saved Wheels
          </Link>
        </nav>

        {/* Zone 3: Language Selector + Theme Switcher + Mobile Menu Toggle */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <label
            data-no-translate="true"
            className="inline-flex items-center gap-1 sm:gap-1.5 h-9 sm:h-10 px-1.5 sm:px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-violet-600 dark:text-violet-400 shrink-0" aria-hidden="true" />
            <select
              aria-label="Select website language"
              value={activeLang}
              onChange={(e) => setPreferredLanguage(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer w-[46px] sm:w-auto max-w-[54px] sm:max-w-[130px] truncate"
            >
              {SITE_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                  {lang.nativeLabel}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
            className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain px-4 py-4 space-y-4"
        >
          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/"
              aria-current={isHomeActive ? 'page' : undefined}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border transition-colors ${isHomeActive
                  ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 font-semibold'
                  : 'border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <Link
              to="/templates"
              aria-current={isTemplatesActive ? 'page' : undefined}
              className={`px-3 py-2 text-center text-sm font-medium rounded-lg border transition-colors ${isTemplatesActive
                  ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 font-semibold'
                  : 'border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
            >
              Templates
            </Link>
            <Link
              to="/seasonal-tools"
              aria-current={isSeasonalActive ? 'page' : undefined}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-center text-sm font-medium rounded-lg border transition-colors ${isSeasonalActive
                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-semibold'
                  : 'border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Seasonal Tools</span>
            </Link>
            <Link
              to="/pickflow"
              aria-current={isPickFlowActive ? 'page' : undefined}
              className={`px-3 py-2 text-center text-sm font-medium rounded-lg border transition-colors ${isPickFlowActive
                  ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 font-semibold'
                  : 'border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
            >
              PickFlow
            </Link>
            <Link
              to="/saved-wheels"
              aria-current={isSavedActive ? 'page' : undefined}
              className={`px-3 py-2 text-center text-sm font-medium rounded-lg border transition-colors ${isSavedActive
                  ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 font-semibold'
                  : 'border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
            >
              Saved Wheels
            </Link>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">All Tools</p>
            <div className="grid grid-cols-2 gap-1">
              {TOOLS.map((tool) => {
                const active = pathname === tool.path;
                return (
                  <Link
                    key={tool.id}
                    to={tool.path}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center justify-between gap-1.5 px-3 py-2 text-xs rounded-lg transition-colors ${active
                        ? 'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 font-semibold'
                        : 'text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                  >
                    <span className="truncate">{tool.name}</span>
                    {active && <Check className="w-3 h-3 shrink-0" />}
                  </Link>
                );
              })}
            </div>
          </div>

          {!isAppInstalled && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => void handleInstallApp()}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>Install RandomPickFlow</span>
              </button>
            </div>
          )}
        </nav>
      )}

      <InstallAppModal open={installGuideOpen} onClose={() => setInstallGuideOpen(false)} />
    </header>
  );
}
