'use client';

import { useEffect, useState, type RefObject } from 'react';
import { isBottomAnchorAd, shouldShowActionBar } from './mobileTools';

const BODY_CLASS = 'has-mobile-action-bar';

function bottomAnchorAdOnScreen(): boolean {
  return Array.from(document.querySelectorAll<HTMLElement>('ins.adsbygoogle')).some((ad) => {
    const style = getComputedStyle(ad);
    const rect = ad.getBoundingClientRect();
    return isBottomAnchorAd(
      { position: style.position, display: style.display, visibility: style.visibility, top: rect.top, bottom: rect.bottom, height: rect.height },
      window.innerHeight
    );
  });
}

/** Tracks whether a Google auto-ads bottom anchor is showing, so the bar never sits on or against it. */
function useBottomAnchorAd(active: boolean): boolean {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!active || typeof MutationObserver === 'undefined') return;
    const check = () => setShown(bottomAnchorAdOnScreen());
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class', 'data-anchor-status'],
    });
    document.addEventListener('transitionend', check, true);
    window.addEventListener('resize', check);
    return () => {
      observer.disconnect();
      document.removeEventListener('transitionend', check, true);
      window.removeEventListener('resize', check);
    };
  }, [active]);

  return active && shown;
}

/**
 * Phone-only shortcut to a tool's main button: pinned to the bottom of the screen while there's
 * something to process and the real button (`targetRef`, in the settings panel) is scrolled out of
 * view. It's a visual duplicate, so it's hidden from assistive tech; the real button stays the
 * accessible control. Hidden from `lg` up, where the settings panel sits beside the files.
 */
export default function MobileActionBar({
  active,
  targetRef,
  label,
  status,
  disabled = false,
  onAction,
}: {
  /** Files are queued and no result is shown yet. */
  active: boolean;
  targetRef: RefObject<HTMLElement | null>;
  label: string;
  status?: string;
  disabled?: boolean;
  onAction: () => void;
}) {
  const [targetInView, setTargetInView] = useState(false);
  const bottomAdShown = useBottomAnchorAd(active);

  useEffect(() => {
    const target = targetRef.current;
    if (!active || !target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setTargetInView(entry.isIntersecting), { threshold: 0.6 });
    observer.observe(target);
    return () => observer.disconnect();
  }, [active, targetRef]);

  // Reserve room at the end of the page so the bar never covers the footer.
  useEffect(() => {
    if (!active) return;
    document.body.classList.add(BODY_CLASS);
    return () => document.body.classList.remove(BODY_CLASS);
  }, [active]);

  if (!shouldShowActionBar(active, targetInView, bottomAdShown)) return null;

  return (
    <div
      aria-hidden="true"
      data-testid="mobile-action-bar"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 px-4 pt-3 shadow-[0_-4px_12px_rgba(0,0,0,0.08)] backdrop-blur lg:hidden"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <div className="mx-auto flex max-w-5xl items-center gap-3">
        {status && <p className="min-w-0 flex-1 truncate text-sm font-semibold text-gray-900">{status}</p>}
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={() => {
            onAction();
            // Keep the settings panel, progress and result in view once processing starts.
            targetRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
          }}
          className={`min-h-11 bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-400 ${status ? 'flex-none' : 'w-full'}`}
        >
          {label}
        </button>
      </div>
    </div>
  );
}
