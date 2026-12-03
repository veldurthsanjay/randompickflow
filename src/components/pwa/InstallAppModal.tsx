import { useEffect } from 'react';
import { Download, Laptop, Smartphone, X } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';

interface InstallAppModalProps {
  open: boolean;
  onClose: () => void;
}

export function InstallAppModal({ open, onClose }: InstallAppModalProps) {
  const { deferredInstallPrompt, setDeferredInstallPrompt } = useAppStore();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleNativeInstall = async () => {
    const promptEvt = deferredInstallPrompt as {
      prompt?: () => Promise<void>;
      userChoice?: Promise<{ outcome: string }>;
    } | null;
    if (!promptEvt || typeof promptEvt.prompt !== 'function') return;
    await promptEvt.prompt();
    if (promptEvt.userChoice) {
      try {
        const choice = await promptEvt.userChoice;
        if (choice.outcome === 'accepted') {
          setDeferredInstallPrompt(null);
          onClose();
        }
      } catch {
        // Ignore browser-specific userChoice rejection
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Install RandomPickFlow"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl p-5 sm:p-6 text-slate-900 dark:text-slate-100">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/icon-192.png"
              alt="RandomPickFlow icon"
              width={40}
              height={40}
              className="rounded-xl border border-slate-200 dark:border-slate-700"
            />
            <div>
              <h2 className="text-base sm:text-lg font-bold">Install RandomPickFlow</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Launch faster and use local random picker tools offline.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close installation guide"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {deferredInstallPrompt && (
          <div className="mt-4 p-3 rounded-xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800 flex items-center justify-between gap-3">
            <p className="text-xs font-medium text-violet-900 dark:text-violet-200">
              One-click browser installation is ready on this device.
            </p>
            <button
              type="button"
              onClick={() => void handleNativeInstall()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Install Now
            </button>
          </div>
        )}

        <div className="mt-4 space-y-3 text-xs leading-relaxed">
          <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
            <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white mb-1">
              <Smartphone className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              <span>Android (Chrome or Edge)</span>
            </div>
            <p className="text-slate-600 dark:text-slate-400">
              Open the browser menu (three dots), then tap Install app or Add to Home screen.
            </p>
          </div>

          <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
            <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white mb-1">
              <Smartphone className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              <span>iPhone &amp; iPad (Safari)</span>
            </div>
            <p className="text-slate-600 dark:text-slate-400">
              Tap the Share icon at the bottom of Safari, scroll down, and tap Add to Home Screen.
            </p>
          </div>

          <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
            <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white mb-1">
              <Laptop className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              <span>Desktop (Chrome &amp; Edge)</span>
            </div>
            <p className="text-slate-600 dark:text-slate-400">
              Click the Install icon in the address bar, or open the browser menu and select Save and share, then Create shortcut or Install RandomPickFlow.
            </p>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
