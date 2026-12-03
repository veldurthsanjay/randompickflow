import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { useAppStore } from './stores/useAppStore';
import { trackEvent } from './lib/analytics/tracker';

if (typeof window !== 'undefined') {
  const isStandalone =
    (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches) ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (isStandalone) {
    useAppStore.getState().setIsAppInstalled(true);
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    useAppStore.getState().setDeferredInstallPrompt(e);
  });

  window.addEventListener('appinstalled', () => {
    useAppStore.getState().setDeferredInstallPrompt(null);
    useAppStore.getState().setIsAppInstalled(true);
    trackEvent('pwa_installed');
  });

  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    });
  }
}

createRoot(document.getElementById('root')!).render(<App />);
