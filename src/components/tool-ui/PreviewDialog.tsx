'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface PreviewDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Extra controls (zoom, page buttons) shown in the header. */
  toolbar?: ReactNode;
  children: ReactNode;
}

/** Full-screen on phones, large and centred on desktop. Native <dialog>: focus trap, Esc, inert background. */
export default function PreviewDialog({ open, onClose, title, toolbar, children }: PreviewDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return undefined;
    if (open && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    if (!open && dialog.open) dialog.close();
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className="m-0 h-[100dvh] max-h-none w-screen max-w-none border-0 bg-transparent p-0 backdrop:bg-black/70 md:m-auto md:h-[90vh] md:w-[min(64rem,92vw)]"
    >
      {open && (
        <div className="flex h-full flex-col bg-white pb-[env(safe-area-inset-bottom)] md:border md:border-gray-300">
          <div className="flex flex-none items-center justify-between gap-2 border-b border-gray-200 px-3 py-2">
            <p className="min-w-0 flex-1 truncate text-sm font-semibold text-gray-900">{title}</p>
            {toolbar}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="inline-flex min-h-11 min-w-11 flex-none items-center justify-center border border-gray-300 bg-white hover:border-blue-500"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div className="min-h-0 flex-1">{children}</div>
        </div>
      )}
    </dialog>
  );
}
