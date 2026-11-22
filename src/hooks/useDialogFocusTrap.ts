import { RefObject, useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

let lastFocusedElement: HTMLElement | null = null;
let focusTrackerInstalled = false;

function ensureFocusTracker() {
  if (focusTrackerInstalled || typeof document === 'undefined') return;
  focusTrackerInstalled = true;
  document.addEventListener(
    'focusin',
    (e) => {
      const target = e.target;
      if (target instanceof HTMLElement && !target.closest('[role="dialog"][aria-modal="true"]')) {
        lastFocusedElement = target;
      }
    },
    true
  );
}

/**
 * Traps keyboard Tab navigation inside an open modal/drawer, handles Escape to close,
 * and restores focus to the previously focused trigger element when closed.
 */
export function useDialogFocusTrap(
  containerRef: RefObject<HTMLElement | null>,
  open: boolean,
  onClose?: () => void
) {
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    ensureFocusTracker();
  }, []);

  useEffect(() => {
    if (!open) return;

    const container = containerRef.current;
    const currentActive =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    // If an element inside the dialog already received autoFocus before this effect ran,
    // fall back to the last focused element outside any modal dialog.
    previousFocusRef.current =
      currentActive && (!container || !container.contains(currentActive))
        ? currentActive
        : lastFocusedElement;

    if (container) {
      const alreadyFocusedInside = Boolean(
        currentActive && container.contains(currentActive) && currentActive !== container
      );
      if (!alreadyFocusedInside) {
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);

        if (focusables.length > 0) {
          focusables[0].focus();
        } else {
          container.focus();
        }
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onCloseRef.current) {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (e.key !== 'Tab') return;
      const el = containerRef.current;
      if (!el) return;

      const focusables = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (node) => node.offsetParent !== null
      );
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (e.shiftKey) {
        if (active === first || !el.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !el.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      const prev = previousFocusRef.current;
      if (prev && prev.isConnected) {
        prev.focus();
      }
    };
  }, [open, containerRef]);
}
