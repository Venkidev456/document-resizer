'use client';

// Brings the download button into view once a result is ready: scrolls it to the centre (only if
// it isn't already fully visible), moves keyboard focus to it, announces it to screen readers, and
// pulses it briefly. Runs only when `ready` turns true, so failures and re-renders never scroll.
import { useEffect, useRef } from 'react';

export const DOWNLOAD_READY_PULSE_CLASS = 'download-ready-pulse';
const PULSE_MS = 2500;
const LIVE_REGION_ID = 'download-ready-announcer';
/** Longer than a smooth scroll takes; if the button still isn't visible by then, the scroll was cut short. */
const SMOOTH_SCROLL_CHECK_MS = 900;

/** One shared, visually hidden live region; it must exist before the message is set to be announced. */
function getLiveRegion(): HTMLElement {
  let region = document.getElementById(LIVE_REGION_ID);
  if (!region) {
    region = document.createElement('div');
    region.id = LIVE_REGION_ID;
    region.setAttribute('role', 'status');
    region.setAttribute('aria-live', 'polite');
    region.setAttribute('data-testid', 'download-ready-announcer');
    Object.assign(region.style, {
      position: 'absolute',
      width: '1px',
      height: '1px',
      margin: '-1px',
      padding: '0',
      overflow: 'hidden',
      clip: 'rect(0 0 0 0)',
      whiteSpace: 'nowrap',
      border: '0',
    });
    document.body.appendChild(region);
  }
  return region;
}

function isFullyVisible(element: HTMLElement): boolean {
  const rect = element.getBoundingClientRect();
  return rect.top >= 0 && rect.bottom <= window.innerHeight;
}

export function useRevealDownload<T extends HTMLElement = HTMLButtonElement>(
  ready: boolean,
  message = 'Your file is ready to download.'
) {
  const ref = useRef<T | null>(null);
  const wasReady = useRef(false);

  useEffect(() => {
    getLiveRegion();
  }, []);

  useEffect(() => {
    const becameReady = ready && !wasReady.current;
    wasReady.current = ready;
    const element = ref.current;
    if (!becameReady || !element) return;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let scrollCheckTimer: number | undefined;
    if (!isFullyVisible(element)) {
      // 'instant' overrides the site-wide `scroll-behavior: smooth` for reduced-motion users.
      element.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'instant' : 'smooth' });
      if (!reduceMotion) {
        // WebKit (Safari) abandons a smooth scroll when the layout shifts under it, which happens
        // here as the result preview loads. Finish the job without animation in that case.
        scrollCheckTimer = window.setTimeout(() => {
          if (element.isConnected && !isFullyVisible(element)) element.scrollIntoView({ block: 'center', behavior: 'instant' });
        }, SMOOTH_SCROLL_CHECK_MS);
      }
    }
    element.focus({ preventScroll: true });

    const region = getLiveRegion();
    region.textContent = '';
    // A short delay makes screen readers treat a repeated message as new.
    const announceTimer = window.setTimeout(() => {
      region.textContent = message;
    }, 100);

    if (reduceMotion) return () => window.clearTimeout(announceTimer);
    element.classList.add(DOWNLOAD_READY_PULSE_CLASS);
    const pulseTimer = window.setTimeout(() => element.classList.remove(DOWNLOAD_READY_PULSE_CLASS), PULSE_MS);
    return () => {
      window.clearTimeout(announceTimer);
      window.clearTimeout(pulseTimer);
      window.clearTimeout(scrollCheckTimer);
      element.classList.remove(DOWNLOAD_READY_PULSE_CLASS);
    };
  }, [ready, message]);

  return ref;
}
